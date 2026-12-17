import { unzipSync, strFromU8 } from 'fflate';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync, backup } from 'node:sqlite';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';

async function availablePort() {
  const listener = createServer().listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const { port } = listener.address();
  await new Promise(resolve => listener.close(resolve));
  return String(port);
}

async function stop(server) {
  if (!server || server.exitCode !== null || server.signalCode !== null) return;
  const closed = once(server, 'close');
  server.kill();
  await closed;
}

test('production defaults to browsing and explicit cash on delivery records one pending live order', { timeout: 60000 }, async () => {
  const folder = mkdtempSync(join(tmpdir(), 'varsha-checkout-'));
  const database = join(folder, 'shop.sqlite');
  const port = await availablePort();
  const origin = 'http://127.0.0.1:' + port;
  const env = { ...process.env, SHOP_DB: database, SHOP_CHECKOUT_MODE:'disabled', SHOP_DEMO_DB:join(folder,'demo.sqlite'), SHOP_ORIGIN: origin, OWNER_PASSWORD: randomBytes(20).toString('hex') };
  let app;
  let db;
  let cookie = '';
  const send = (path, fields) => fetch(origin + path, {
    headers: { cookie, origin },
    method: fields ? 'POST' : 'GET',
    body: fields ? new URLSearchParams(fields) : undefined,
    redirect: 'manual',
    signal: AbortSignal.timeout(5000)
  });
  const start = async mode => {
    app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', port], {
      env: { ...env, SHOP_CHECKOUT_MODE: mode }, stdio: 'ignore'
    });
    for (let attempt = 0; attempt < 40; attempt++) {
      if (app.exitCode !== null) throw new Error('The test shop server exited before becoming ready.');
      try {
        const response = await send('/');
        if (response.ok) return;
      } catch {}
      await delay(250);
    }
    throw new Error('The test shop server did not become ready.');
  };
  const delivery = {
    name: 'Test Customer', email: 'customer@example.invalid', phone: '9876543210',
    address: 'Example Road', city: 'Ahmedabad', state: 'Gujarat', pin: '380049'
  };
  try {
    execFileSync(process.execPath, ['scripts/shop.mjs', 'seed'], { env });
    execFileSync(process.execPath, ['scripts/shop.mjs', 'owner', 'owner@example.invalid'], { env });
    db = new DatabaseSync(database);
    db.prepare("UPDATE settings SET value=? WHERE key='shippingPins'").run('380, 382350');
    db.prepare("UPDATE products SET purchase_cost=12345 WHERE slug='moonstone-ring'").run();
    const variant = db.prepare("SELECT v.id,v.stock FROM variants v JOIN products p ON p.id=v.product WHERE p.slug='moonstone-ring' AND v.size='12'").get();
    const stock = () => db.prepare('SELECT stock FROM variants WHERE id=?').get(variant.id).stock;
    const orders = () => db.prepare('SELECT mode,payment,fulfilment FROM orders').all().map(row=>({...row}));

    await start('');
    const bag = await send('/api/bag/add', { variant: variant.id, quantity: 1, back: '/cart' });
    assert.equal(bag.status, 303);
    cookie = bag.headers.get('set-cookie').split(';')[0];
    assert.match(await (await send('/products/moonstone-ring')).text(),/Sample item/);
    const disabled = await send('/checkout');
    assert.equal(disabled.status, 200);
    const browse = await disabled.text();
    assert.match(browse, /Online checkout is unavailable/);
    assert.match(browse, /Contact the showroom/);
    assert.doesNotMatch(browse, /action="\/api\/checkout\/place"/);
    assert.equal((await send('/api/checkout/place', {
      ...delivery, mode: 'cod', request: randomBytes(32).toString('hex')
    })).status, 403);
    assert.equal(stock(), variant.stock);
    assert.deepEqual(orders(), []);

    await stop(app);
    await start('invalid-mode');
    assert.match(await (await send('/checkout')).text(), /Online checkout is unavailable/);
    assert.equal((await send('/api/checkout/place', {
      ...delivery, mode:'cod', request:randomBytes(32).toString('hex')
    })).status,403);
    assert.equal(stock(),variant.stock);
    assert.deepEqual(orders(),[]);
    await stop(app);
    await start('cod');
    const sampleAttempt=await send('/api/checkout/place',{...delivery,mode:'cod',request:randomBytes(32).toString('hex')});
    assert.match(decodeURIComponent(sampleAttempt.headers.get('location')),/Sample items/);
    assert.equal(stock(),variant.stock);
    assert.deepEqual(orders(),[]);
    assert.equal((await send('/products/moonstone-ring')).status,404);
    assert.match(decodeURIComponent((await send('/api/bag/add',{variant:variant.id,quantity:'1'})).headers.get('location')),/Sample items/);
    db.prepare("UPDATE products SET is_sample=0 WHERE slug='moonstone-ring'").run();
    const checkout = await send('/checkout');
    assert.equal(checkout.status, 200);
    const html = await checkout.text();
    assert.match(html, /Place cash on delivery order/);
    assert.match(html,/Delivery timing/);
    assert.match(html,/Contact the showroom to confirm shipping charges and dispatch timelines/);
    assert.match(html, /name="mode" value="cod"/);
    const request = html.match(/name="request" value="([a-f0-9]{64})"/)?.[1];
    assert.ok(request);
    db.prepare("UPDATE settings SET value='75.25' WHERE key='shippingFee'").run();
    db.prepare("UPDATE settings SET value='100000' WHERE key='freeShippingThreshold'").run();
    const withFee=await (await send('/checkout')).text();
    assert.ok(withFee.includes('75.25'));
    const quotedSubtotal=withFee.match(/name="quotedSubtotal" value="(\d+)"/)?.[1];
    assert.ok(quotedSubtotal);
    assert.match(withFee,/name="quotedShipping" value="7525"/);
    if (process.env.VARSHA_BROWSER) {
      const {chromium}=createRequire(import.meta.url)(process.env.VARSHA_PLAYWRIGHT||'playwright-core');
      const browser=await chromium.launch({executablePath:process.env.VARSHA_BROWSER,headless:true});
      const original=db.prepare("SELECT value FROM settings WHERE key='storePickup'").get();
      try {
        db.prepare("INSERT INTO settings(key,value) VALUES ('storePickup','on') ON CONFLICT(key) DO UPDATE SET value='on'").run();
        const page=await browser.newPage({isMobile:true,hasTouch:true});
        const [name,value]=cookie.split(';')[0].split('=');
        await page.context().addCookies([{name,value,url:origin}]);
        for(const width of [320,375,430]){
          await page.setViewportSize({width,height:680});
          await page.goto(origin+'/checkout');
          await page.waitForLoadState('networkidle');
          const form=page.locator('form[action="/api/checkout/place"]');
          const method=form.getByLabel('Fulfilment');
          const street=form.getByLabel('Street address');
          await street.fill('Test lane',{timeout:3000});
          assert.equal(await form.locator('[name=marketing]').isChecked(),false);
          const email=form.locator('[name=email]');
          assert.equal(await email.evaluate(input=>input.required),false);
          await form.locator('[name=marketing]').check();
          assert.equal(await email.evaluate(input=>input.required&&!input.validity.valid),true);
          await form.locator('[name=marketing]').uncheck();
          assert.equal(await email.evaluate(input=>input.required),false);
          assert.ok((await form.innerText()).includes('75.25'));
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
          await method.selectOption('pickup');
          assert.ok(await street.isHidden());
          const sent=await form.evaluate(node=>Array.from(new FormData(node).keys()));
          for(const key of ['address','city','state','pin','marketing']) assert.ok(!sent.includes(key),key);
          const subtotal=await page.locator('.checkout-grid section p').filter({hasText:'Subtotal'}).locator('strong').innerText();
          assert.equal(await form.locator('.price').innerText(),'Total '+subtotal);
          await form.getByRole('button',{name:'Place pickup order'}).tap({trial:true,timeout:3000});
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
          await method.selectOption('shipping');
          assert.equal(await street.inputValue(),'Test lane');
          assert.ok(await street.evaluate(input=>input.required&&!input.disabled));
          assert.ok((await form.innerText()).includes('75.25'));
        }
        console.log('Edge checkout totals, address privacy and opt-in passed at 320, 375, 430.');
      } finally {
        await browser.close();
        if(original) db.prepare("UPDATE settings SET value=? WHERE key='storePickup'").run(original.value);
        else db.prepare("DELETE FROM settings WHERE key='storePickup'").run();
      }
    }
    db.prepare("UPDATE settings SET value='1' WHERE key='freeShippingThreshold'").run();
    const withoutFee=await (await send('/checkout')).text();
    assert.ok(!withoutFee.includes('75.25'));
    for(const quote of [{quotedSubtotal,quotedShipping:'7525'},{quotedSubtotal:'1',quotedShipping:'0'}]){
      const changed=await send('/api/checkout/place',{...delivery,request,mode:'cod',...quote});
      assert.match(decodeURIComponent(changed.headers.get('location')),/Prices or shipping changed/);
      assert.equal(stock(),variant.stock);
      assert.deepEqual(orders(),[]);
    }
    db.prepare("UPDATE settings SET value='0' WHERE key IN ('shippingFee','freeShippingThreshold')").run();
    const stale = await send('/api/checkout/place', { ...delivery, request, mode: 'demo' });
    assert.equal(stale.status, 303);
    assert.match(decodeURIComponent(stale.headers.get('location')), /Checkout has changed/);
    assert.equal(stock(), variant.stock);
    assert.deepEqual(orders(), []);

    assert.match(html,/name="billingAddress"/);
    const fields = { ...delivery, request, mode: 'cod',billingAddress:'Private billing fixture, Ahmedabad 380049' };
    for(const change of [{email:'',marketing:'on'},{marketing:'off'},{phone:'0'.repeat(301)},{name:'A'.repeat(301)}]){
      const rejected=await send('/api/checkout/place',{...fields,...change});
      assert.ok(new URL(rejected.headers.get('location')).searchParams.has('error'));
    }
    for(const extra of [{payment:'paid'},{screenshot:'fixture'},{card:'fixture'},{upiPin:'fixture'},{cvv:'fixture'}]){
      const rejected=await send('/api/checkout/place',{...fields,...extra});
      assert.match(decodeURIComponent(rejected.headers.get('location')),/Unexpected checkout information/);
    }
    assert.deepEqual(orders(),[]);
    assert.equal(stock(),variant.stock);
    const invalidBilling=await send('/api/checkout/place',{...fields,billingAddress:'Missing PIN'});
    assert.match(decodeURIComponent(invalidBilling.headers.get('location')),/billing address/);
    assert.deepEqual(orders(),[]);
    const outsideArea = await send('/api/checkout/place',{ ...fields, pin:'400001' });
    assert.equal(outsideArea.status,303);
    assert.match(decodeURIComponent(outsideArea.headers.get('location')), /outside our delivery area/);
    assert.equal(stock(),variant.stock);
    assert.deepEqual(orders(),[]);

    const order = await send('/api/checkout/place', fields);
    assert.equal(order.status, 303);
    const receiptPath = new URL(order.headers.get('location'), origin).pathname;
    assert.match(receiptPath, /^\/order-confirmation\/[a-f0-9]{64}$/);
    const retry = await send('/api/checkout/place', fields);
    assert.equal(retry.headers.get('location'), order.headers.get('location'));
    for(const change of [{phone:'9999999999'},{email:'other@example.invalid'},{name:'Other'},
      {deliveryMethod:'pickup'},{billingAddress:'Different road 380049'},{quotedSubtotal:'1'}]){
      const conflict=await send('/api/checkout/place',{...fields,...change});
      const location=new URL(conflict.headers.get('location'));
      assert.equal(location.pathname,'/checkout');
      assert.match(location.searchParams.get('error'),/details have changed/);
      assert.ok(!location.href.includes(receiptPath.split('/').at(-1)));
      assert.equal(conflict.headers.get('set-cookie'),null);
    }
    const bagBefore=cookie;
    cookie='varsha_bag='+encodeURIComponent(JSON.stringify({[variant.id]:99}));
    const differentBag=await send('/api/checkout/place',fields);
    assert.equal(new URL(differentBag.headers.get('location')).pathname,'/checkout');
    cookie=bagBefore;
    const confirmation = await send(receiptPath);
    assert.equal(confirmation.status, 200);
    const receipt = await confirmation.text();
    assert.match(receipt, /Cash on delivery/);
    assert.doesNotMatch(receipt, /Demo order recorded|customer@example\.invalid/);
    assert.deepEqual(orders(), [{ mode: 'live', payment: 'pending', fulfilment: 'pending' }]);
    assert.equal(stock(), variant.stock - 1);

    assert.match(receipt,/Request access, correction or deletion of order data/);
    const marketing=()=>JSON.parse(db.prepare('SELECT customer FROM orders LIMIT 1').get().customer).marketingAt;
    assert.equal(marketing(),undefined);
    const privacyFields={receipt:receiptPath.split('/').at(-1),kind:'access'};
    for (const change of [{receipt:randomBytes(32).toString('hex')},{kind:'unexpected'},{orderId:'2'}])
      assert.equal((await send('/api/privacy/request',{...privacyFields,...change})).status,404);
    const duplicateSecret=new URLSearchParams(privacyFields);
    duplicateSecret.append('receipt',randomBytes(32).toString('hex'));
    assert.equal((await send('/api/privacy/request',duplicateSecret)).status,404);
    assert.equal(db.prepare('SELECT count(*) n FROM privacy_requests').get().n,0);
    assert.equal((await send('/api/privacy/request',{...privacyFields,receipt:'invalid'})).status,404);
    for (let retry=0;retry<2;retry++) assert.equal((await send('/api/privacy/request',privacyFields)).status,303);
    assert.equal(db.prepare('SELECT count(*) AS count FROM privacy_requests').get().count,1);
    for (let i=0;i<2;i++)
      assert.equal((await send('/api/privacy/request',{...privacyFields,kind:'erasure'})).status,303);
    const erasures=db.prepare("SELECT id FROM privacy_requests WHERE kind='erasure'").all();
    assert.equal(erasures.length,1);
    const erase={id:erasures[0].id,back:'/admin/privacy',confirm:'1'};
    assert.equal((await send('/api/admin/resolve-privacy',erase)).status,401);
    const orderId = db.prepare('SELECT id FROM orders').get().id;
    const adminPath = '/admin/orders/' + orderId;
    const note={id:orderId,note:'Private fixture <tag>',request:randomBytes(32).toString('hex'),back:adminPath};
    assert.equal((await send('/api/admin/order-note',note)).status,401);
    assert.equal((await send('/api/admin/report-expenses',{})).status,401);
    const paymentFields = { id: orderId, back: adminPath };
    assert.equal((await send('/api/admin/cod-payment',paymentFields)).status,401);
    const login = await send('/api/admin/login',{email:'owner@example.invalid',password:env.OWNER_PASSWORD});
    assert.equal(login.status,303);
    cookie=login.headers.getSetCookie().find(value=>value.startsWith('varsha_owner=')).split(';')[0];
    for(const id of ['0'+orderId,orderId+'e0',orderId+'.0']){
      const refused=await send('/api/admin/order-note',{...note,id});
      assert.match(new URL(refused.headers.get('location'),origin).searchParams.get('error'),/valid record/);
    }
    assert.equal(db.prepare('SELECT count(*) n FROM order_notes').get().n,0);
    for(let i=0;i<2;i++) assert.equal((await send('/api/admin/order-note',note)).status,303);
    for(const change of [{note:'Changed note'},{note:'x'.repeat(1001)}]){
      const res=await send('/api/admin/order-note',{...note,...change});
      assert.match(new URL(res.headers.get('location'),origin).searchParams.get('error'),/note changed|too long/);
    }
    assert.equal(db.prepare('SELECT count(*) n FROM order_notes').get().n,1);
    assert.match(await (await send(adminPath)).text(),/Private fixture &lt;tag&gt;/);
    assert.doesNotMatch(await (await send(receiptPath)).text(),/Private fixture|123\.45/);
    assert.match(await (await send(adminPath)).text(),/Private billing fixture/);
    assert.doesNotMatch(await (await send(receiptPath)).text(),/Private billing fixture/);
    const privacyPage=await (await send('/admin/privacy')).text();
    assert.match(privacyPage,/Order privacy requests/);
    const privacyId=db.prepare("SELECT id FROM privacy_requests WHERE kind='access'").get().id;
    for(const change of [{confirm:'0'},{id:999999},{id:'0'+erase.id},{id:erase.id+'e0'},
      {id:erase.id+'.0'},{id:' '+erase.id},{orderId:orderId}]){
      const denied=await send('/api/admin/resolve-privacy',{...erase,...change});
      assert.ok(new URL(denied.headers.get('location')).searchParams.has('error'));
    }
    assert.equal(db.prepare("SELECT status FROM privacy_requests WHERE id=?").get(erase.id).status,'pending');
    for (let i=0;i<2;i++) assert.equal((await send('/api/admin/resolve-privacy',erase)).status,303);
    assert.equal(db.prepare("SELECT status FROM privacy_requests WHERE id=?").get(erase.id).status,'resolved');
    assert.equal(db.prepare("SELECT count(*) n FROM owner_activity WHERE entity='privacy request' AND object_id=?").get(erase.id).n,1);
    assert.equal((await send('/api/admin/resolve-privacy',{id:privacyId,back:'/admin/privacy',confirm:'1'})).status,303);
    assert.equal(db.prepare('SELECT status FROM privacy_requests WHERE id=?').get(privacyId).status,'resolved');
    const premature = await send('/api/admin/cod-payment',paymentFields);
    assert.ok(new URL(premature.headers.get('location'),origin).searchParams.has('error'));
    assert.equal(orders()[0].payment,'pending');
    const reserved=async()=> (await (await send('/admin/inventory')).text()).replaceAll('<!-- -->','');
    assert.match(await reserved(),/Reserved stock \(1 units\)/);
    for(const fulfilment of ['confirmed','processing','packed']) {
      const response=await send('/api/admin/order',{...paymentFields,fulfilment});
      assert.equal(new URL(response.headers.get('location'),origin).search,'');
      assert.equal(orders()[0].fulfilment,fulfilment);
    }
    const backward=await send('/api/admin/order',{...paymentFields,fulfilment:'processing'});
    assert.match(backward.headers.get('location'),/error=/);
    assert.equal(orders()[0].fulfilment,'packed');
    const booking={...paymentFields,fulfilment:'shipped',courier:'BVC Logistics',tracking:'VS-TRACK-001',
      declared:'999999',insured:'999999',freight:'10',silverCovered:'yes',insuranceReference:'TEST ONLY'};
    for(const invalid of [{silverCovered:''},{insured:'1'},{courier:'Test Courier'},{tracking:''},{fulfilment:'delivered'}]){
      await send('/api/admin/order',{...booking,...invalid});
      assert.equal(orders()[0].fulfilment,'packed');
    }
    const shipped = await send('/api/admin/order',booking);
    await send('/api/admin/order',booking);
    assert.equal(db.prepare('SELECT count(*) n FROM shipment_records WHERE order_id=?').get(orderId).n,1);
    assert.equal(db.prepare('SELECT expense FROM shipment_records WHERE order_id=?').get(orderId).expense,1000);
    assert.equal(new URL(shipped.headers.get('location'),origin).pathname,adminPath);
    for (const [key,value] of [['whatsapp','919999999999'],['orderMessage','Check order progress']])
      db.prepare('INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,value);
    assert.match(await reserved(),/Reserved stock \(0 units\)/);
    const timeline=await (await send(adminPath)).text();
    assert.ok(timeline.indexOf('Update fulfilment: confirmed')>0);
    assert.ok(timeline.indexOf('Update fulfilment: packed')>timeline.indexOf('Update fulfilment: confirmed'));
    const tracking = await (await send(receiptPath)).text();
    assert.match(tracking,/Shipped/);
    const orderLink=tracking.match(/href="(https:\/\/wa\.me\/919999999999\?text=[^"]+)"/)[1];
    const message=new URL(orderLink).searchParams.get('text');
    assert.match(message,/^Check order progress VS-[A-F0-9]{12}\.$/);
    assert.ok(!message.includes(receiptPath.split('/').at(-1)));
    assert.match(tracking,/BVC Logistics/);
    assert.match(tracking,/VS-TRACK-001/);
    assert.doesNotMatch(tracking,/customer@example\.invalid|Example Road/);

    await send('/api/admin/order',{...paymentFields,fulfilment:'delivered'});
    assert.equal(db.prepare('SELECT tracking FROM orders WHERE id=?').get(orderId).tracking,'VS-TRACK-001');
    const collected = await send('/api/admin/cod-payment',paymentFields);
    assert.equal(collected.status,303);
    assert.equal(new URL(collected.headers.get('location'),origin).search,'');
    const paid = () => ({...db.prepare('SELECT payment,payment_method,paid_at FROM orders WHERE id=?').get(orderId)});
    const first = paid();
    assert.equal(first.payment,'paid');
    assert.equal(first.payment_method,'cod');
    assert.ok(Date.parse(first.paid_at));
    await send('/api/admin/cod-payment',paymentFields);
    assert.deepEqual(paid(),first);
    assert.match(await (await send(receiptPath)).text(),/Payment received/);
    assert.equal(db.prepare("SELECT count(*) n FROM owner_activity WHERE action='Record COD collection'").get().n,1);
    assert.ok(db.prepare("SELECT count(*) n FROM owner_activity WHERE action LIKE 'Update fulfilment:%'").get().n>=2);
    const unit=db.prepare('SELECT price,unit_cost FROM order_items WHERE order_id=?').get(orderId);
    assert.equal(unit.unit_cost,12345);
    db.prepare("UPDATE products SET purchase_cost=90000 WHERE slug='moonstone-ring'").run();
    const day=new Date(Date.parse(first.paid_at)+19800000).toISOString().slice(0,10);
    const period='?from='+day+'&to='+day;
    const expense={amount:'23.45',from:day,to:day,back:'/admin/reports',confirm:'1'};
    const expensePath='/api/admin/report-expenses';
    const readEarnings=async()=>{
      const response=await send('/api/admin/reports.xlsx'+period);
      const xml=strFromU8(unzipSync(new Uint8Array(await response.arrayBuffer()))['xl/worksheets/sheet1.xml']);
      const cells=xml.split('</row>');
      const value=key=>cells.find(row=>row.includes(key)).match(/<v>([^<]*)<\/v>|<t xml:space="preserve">([^<]*)<\/t><\/is><\/c>$/)?.slice(1).find(v=>v!==undefined);
      return [value('Gross merchandise profit'),value('Expenses for exact period'),value('Net profit incl. shipping')];
    };
    const gross=unit.price-12345;
    assert.deepEqual(await readEarnings(),[String(gross/100),'Not confirmed','Incomplete']);
    assert.ok((await send(expensePath,expense)).headers.get('location').endsWith(period));
    const shipping=db.prepare('SELECT shipping FROM orders WHERE id=?').get(orderId).shipping;
    assert.deepEqual(await readEarnings(),[String(gross/100),'23.45',String((gross+shipping-2345)/100)]);
    assert.match((await send(expensePath,{...expense,amount:'1'})).headers.get('location'),/error=/);
    db.prepare('UPDATE order_items SET unit_cost=NULL WHERE order_id=?').run(orderId);
    assert.deepEqual(await readEarnings(),['Incomplete','23.45','Incomplete']);
    db.prepare('UPDATE order_items SET unit_cost=? WHERE order_id=?').run(unit.unit_cost,orderId);
    const methodReport=await send('/api/admin/reports.xlsx'+period);
    const methodSheet=strFromU8(unzipSync(new Uint8Array(await methodReport.arrayBuffer()))['xl/worksheets/sheet7.xml']);
    assert.ok(methodSheet.includes('>cod<')&&methodSheet.includes('<v>'+((unit.price+shipping)/100)+'</v>'));
    const reports=await (await send('/admin/reports')).text();
    assert.match(reports,/Total received/);
    const orderMetrics=async()=>{
      const response=await send('/api/admin/reports.xlsx'+period);
      const xml=strFromU8(unzipSync(new Uint8Array(await response.arrayBuffer()))['xl/worksheets/sheet1.xml']);
      return Object.fromEntries([...xml.matchAll(/<t xml:space="preserve">([^<]+)<\/t><\/is><\/c><c r="B\d+"><v>([\d.-]+)<\/v>/g)].map(m=>[m[1],Number(m[2])]));
    };
    const counts=await orderMetrics();
    assert.equal(counts.Orders,1);
    assert.equal(counts.Delivered,1);
    assert.equal(counts['Open fulfilments'],0);
    assert.equal(counts['Pending COD amount'],0);
    const periods=[...reports.matchAll(/href="(\/admin\/reports\?from=\d{4}-\d\d-\d\d&amp;to=\d{4}-\d\d-\d\d)">(Today|This week|This month|This year)<\/a>/g)];
    assert.equal(periods.length,4);
    for (const [,href,label] of periods) {
      const url=new URL(href.replace('&amp;','&'),origin);
      const start=url.searchParams.get('from');
      const end=url.searchParams.get('to');
      assert.ok(start<=end);
      if (label==='Today') assert.equal(start,end);
      if (label==='This week') assert.equal(new Date(start+'T00:00:00Z').getUTCDay(),1);
      if (label==='This month') assert.equal(start,end.slice(0,7)+'-01');
      if (label==='This year') assert.equal(start,end.slice(0,4)+'-01-01');
      assert.match(await (await send(url.pathname+url.search)).text(),/Collections by payment method/);
    }
    assert.match(reports,/COD/);
    assert.match(reports,/Payments collected/);
    assert.deepEqual({...db.prepare('SELECT delta,quantity,reason FROM stock_movements WHERE variant=?').get(variant.id)},
      {delta:-1,quantity:variant.stock-1,reason:'Checkout reservation'});
    assert.equal(stock(),variant.stock-1);
    const line=db.prepare('SELECT line_key,price FROM order_items WHERE order_id=?').get(orderId);
    const returnFields={...paymentFields,line:line.line_key,quantity:'1',kind:'return',reason:'Isolated return test',
      request:randomBytes(32).toString('hex'),restock:'1',confirm:'1'};
    const disabledReturn=await send('/api/admin/order-adjustment',returnFields);
    assert.ok(new URL(disabledReturn.headers.get('location'),origin).searchParams.has('error'));
    db.prepare("INSERT INTO settings(key,value) VALUES ('returnWindowDays','7') ON CONFLICT(key) DO UPDATE SET value=excluded.value").run();
    const returned=await send('/api/admin/order-adjustment',returnFields);
    assert.equal(new URL(returned.headers.get('location'),origin).search,'');
    assert.equal(stock(),variant.stock);
    await send('/api/admin/order-adjustment',returnFields);
    assert.equal(stock(),variant.stock);
    const excessive=await send('/api/admin/order-adjustment',{...returnFields,request:randomBytes(32).toString('hex')});
    assert.ok(new URL(excessive.headers.get('location'),origin).searchParams.has('error'));
    const adjustment=db.prepare('SELECT id,amount,refunded_at FROM order_adjustments WHERE order_id=?').get(orderId);
    assert.equal(adjustment.amount,line.price);
    assert.equal(adjustment.refunded_at,null);
    const refund={...paymentFields,adjustment:adjustment.id,reference:'TEST ONLY',confirm:'1'};
    for(const change of [{id:orderId+1},{adjustment:adjustment.id+'e0'},{confirm:'0'},{reference:'x'.repeat(301)}]){
      const refused=await send('/api/admin/record-refund',{...refund,...change});
      assert.match(new URL(refused.headers.get('location'),origin).searchParams.get('error'),/no COD refund|valid record|selected options|300 characters/);
      assert.equal(db.prepare('SELECT refunded_at FROM order_adjustments WHERE id=?').get(adjustment.id).refunded_at,null);
    }
    assert.equal(new URL((await send('/api/admin/record-refund',refund)).headers.get('location'),origin).search,'');
    assert.equal(new URL((await send('/api/admin/record-refund',{...refund,reference:'IGNORED REPLAY'})).headers.get('location'),origin).search,'');
    assert.equal(db.prepare('SELECT refund_reference FROM order_adjustments WHERE id=?').get(adjustment.id).refund_reference,'TEST ONLY');
    assert.match(await (await send(receiptPath)).text(),/Refund recorded/);
    const pickupFields={...fields,deliveryMethod:'pickup',request:randomBytes(32).toString('hex'),pin:'',city:'',state:'',address:''};
    const closedPickup=await send('/api/checkout/place',pickupFields);
    assert.match(decodeURIComponent(closedPickup.headers.get('location')),/pickup is currently unavailable/);
    db.prepare("INSERT INTO settings(key,value) VALUES ('storePickup','on') ON CONFLICT(key) DO UPDATE SET value=excluded.value").run();
    assert.deepEqual(await readEarnings(),['0','23.45',String((shipping-2345)/100)]);
    const download=await send('/api/admin/reports.xlsx');
    assert.equal(download.status,200);
    const sheets=unzipSync(new Uint8Array(await download.arrayBuffer()));
    const sheet=n=>strFromU8(sheets['xl/worksheets/sheet'+n+'.xml']);
    assert.doesNotMatch(sheet(3),/r="A2"/);
    assert.match(sheet(4),/VS-\d+/);
    assert.match(sheet(4),/D2"><v>1<.*E2"><v>1<.*F2"><v>0<.*G2"><v>0</);
    assert.match(sheet(5),/B2"><v>1<.*C2"><v>0<.*D2"><v>0</);
    assert.match(sheet(6),/Checkout reservation/);
    assert.match(sheet(6),/Item received/);
    const refundAt=db.prepare('SELECT refunded_at FROM order_adjustments WHERE id=?').get(adjustment.id).refunded_at;
    async function checkRefund(instant,expected) {
      db.prepare('UPDATE order_adjustments SET refunded_at=? WHERE id=?').run(instant,adjustment.id);
      const response=await send('/api/admin/reports.xlsx?from=2026-01-02&to=2026-01-02');
      const xml=strFromU8(unzipSync(new Uint8Array(await response.arrayBuffer()))['xl/worksheets/sheet1.xml']);
      const amount=xml.match(/Cash refunds recorded<[^]*?<v>([\d.]+)<\/v>/);
      assert.equal(Number(amount[1]),expected);
    }
    await checkRefund('2026-01-01T18:29:59.999Z',0);
    await checkRefund('2026-01-01T18:30:00.000Z',line.price/100);
    await checkRefund('2026-01-02T18:30:00.000Z',0);
    db.prepare('UPDATE order_adjustments SET refunded_at=? WHERE id=?').run(refundAt,adjustment.id);
    const pickupBag=await send('/api/bag/add',{variant:variant.id,quantity:1,back:'/cart'});
    cookie+='; '+pickupBag.headers.get('set-cookie').split(';')[0];
    const readRevision=async()=> (await (await send('/admin/settings')).text()).match(/name="settingsRevision" value="([0-9]+)"/)[1];
    const initialRevision=await readRevision();
    const saveSettings=data=>send('/api/admin/settings',{back:'/admin/settings',...data});
    assert.doesNotMatch(await (await send('/checkout')).text(),/data-delivery-estimate/);
    for(const days of ['0','05','4-1','1-366','2.5','3-4-5']){
      const bad=await saveSettings({shippingDays:'3-5',localDays:days,storePickup:''});
      assert.match(bad.headers.get('location'),/error=/);
    }
    assert.equal(await readRevision(),initialRevision);
    const estimates=await saveSettings({settingsRevision:initialRevision,shippingDays:'3-5',localDays:'1',localPins:'380049'});
    assert.equal(estimates.headers.get('location').includes('error='),false);
    const staleSettings=await saveSettings({settingsRevision:initialRevision,fullSettings:'1',shippingDays:'8'});
    assert.match(staleSettings.headers.get('location'),/error=/);
    assert.equal(db.prepare("SELECT value FROM settings WHERE key='storePickup'").get().value,'on');
    assert.equal(db.prepare("SELECT value FROM settings WHERE key='shippingDays'").get().value,'3-5');
    assert.match(await (await send('/checkout')).text(),/data-delivery-estimate/);
    let pickupReceipt;
    if(process.env.VARSHA_BROWSER){
      const {chromium}=createRequire(import.meta.url)(process.env.VARSHA_PLAYWRIGHT||'playwright-core');
      const browser=await chromium.launch({executablePath:process.env.VARSHA_BROWSER,headless:true});
      try {
        const page=await browser.newPage({viewport:{width:320,height:680},isMobile:true,hasTouch:true});
        const [name,value]=pickupBag.headers.get('set-cookie').split(';')[0].split('=');
        await page.context().addCookies([{name,value,url:origin}]);
        await page.goto(origin+'/checkout',{waitUntil:'networkidle'});
        const form=page.locator('form[action="/api/checkout/place"]');
        const timing=form.locator('[data-delivery-estimate]');
        assert.equal(await timing.innerText(),'Estimated delivery in 3-5 days after dispatch.');
        await form.getByLabel('Fulfilment').selectOption('local');
        assert.equal(await timing.innerText(),'Estimated delivery in 1 day after dispatch.');
        await form.getByLabel('Street address').fill('Do not store this pickup address');
        await form.getByLabel('Fulfilment').selectOption('pickup');
        assert.equal(await timing.count(),0);
        for(const key of ['name','email','phone']) await form.locator('[name='+key+']').fill(delivery[key]);
        await form.getByRole('button',{name:'Place pickup order'}).tap({timeout:5000});
        await page.waitForURL(/\/order-confirmation\//,{timeout:5000});
        pickupReceipt=new URL(page.url()).pathname;
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        console.log('Mobile fixture pickup order submitted and confirmation opened.');
      } finally {await browser.close();}
    } else {
      const pickup=await send('/api/checkout/place',pickupFields);
      pickupReceipt=new URL(pickup.headers.get('location'),origin).pathname;
    }
    assert.match(pickupReceipt,/^\/order-confirmation\//);
    const pickupConfirmation=await (await send(pickupReceipt)).text();
    assert.match(pickupConfirmation,/Showroom pickup/);
    assert.match(pickupConfirmation,/Cash at showroom · Due at pickup/);
    assert.doesNotMatch(pickupConfirmation,/Due on delivery/);
    const pickupRow=db.prepare("SELECT shipping,customer FROM orders WHERE delivery_method='pickup'").get();
    assert.equal(pickupRow.shipping,0);
    assert.equal(JSON.parse(pickupRow.customer).address,'');
    assert.ok(!pickupRow.customer.includes('Do not store'));
    assert.equal(JSON.parse(pickupRow.customer).marketingAt,undefined);
    const pickupId=db.prepare("SELECT id FROM orders WHERE delivery_method='pickup'").get().id;
    assert.notEqual(pickupId,orderId);
    for(const [action,fields,reason] of [['order-note',note,/note changed/],['record-refund',refund,/no COD refund/]]){
      const res=await send('/api/admin/'+action,{...fields,id:pickupId});
      assert.match(new URL(res.headers.get('location'),origin).searchParams.get('error'),reason);
    }
    assert.equal(db.prepare('SELECT count(*) n FROM order_notes WHERE order_id=?').get(pickupId).n,0);
    assert.equal(db.prepare('SELECT refunded_at FROM order_adjustments WHERE id=?').get(adjustment.id).refunded_at,refundAt);
    const history=await (await send('/admin/orders/'+pickupId)).text();
    assert.ok(history.includes('Orders with matching email and phone'));
    for(const row of db.prepare('SELECT number FROM orders').all()) assert.ok(history.includes(row.number));
    assert.ok(history.includes(delivery.email)&&history.includes(delivery.phone));
    assert.ok((await (await send(adminPath)).text()).includes(delivery.address));
    const pickupLine=db.prepare('SELECT line_key FROM order_items WHERE order_id=?').get(pickupId).line_key;
    const orderFields={id:pickupId,back:'/admin/orders/'+pickupId};
    const invalidShipment=await send('/api/admin/order',{...orderFields,fulfilment:'shipped'});
    assert.match(invalidShipment.headers.get('location'),/error=/);
    await send('/api/admin/order',{...orderFields,fulfilment:'delivered'});
    await send('/api/admin/cod-payment',orderFields);
    const replacement=db.prepare("SELECT v2.id,v2.stock FROM variants v JOIN variants v2 ON v2.product=v.product WHERE v.id=? AND v2.size='14'").get(variant.id);
    const exchange={...orderFields,line:pickupLine,quantity:'1',kind:'exchange',reason:'Isolated exchange test',
      request:randomBytes(32).toString('hex'),restock:'1',confirm:'1',replacement:replacement.id};
    const exchanged=await send('/api/admin/order-adjustment',exchange);
    assert.equal(new URL(exchanged.headers.get('location'),origin).search,'');
    assert.equal(stock(),variant.stock);
    assert.equal(db.prepare('SELECT stock FROM variants WHERE id=?').get(replacement.id).stock,replacement.stock-1);
    await send('/api/admin/order-adjustment',exchange);
    assert.equal(db.prepare('SELECT stock FROM variants WHERE id=?').get(replacement.id).stock,replacement.stock-1);
    assert.match(await (await send(pickupReceipt)).text(),/Exchanged/);

    const partialBag=await send('/api/bag/set',{variant:variant.id,quantity:2,back:'/cart'});
    cookie=cookie.split(';')[0]+'; '+partialBag.headers.get('set-cookie').split(';')[0];
    const setup=await send('/api/admin/settings',{back:'/admin/settings',localPins:'380049',offerPercent:'10',offerCode:'TEST10'});
    assert.equal(new URL(setup.headers.get('location'),origin).search,'');
    assert.match((await send('/api/coupon/apply',{code:'wrong'})).headers.get('location'),/error=/);
    assert.equal(db.prepare("SELECT value FROM settings WHERE key='storePickup'").get().value,'on');
    assert.equal(db.prepare("SELECT value FROM settings WHERE key='shippingPins'").get().value,'380, 382350');
    const coupon=await send('/api/coupon/apply',{code:'test10'});
    cookie+='; '+coupon.headers.get('set-cookie').split(';')[0];
    const discounted=await (await send('/checkout')).text();
    assert.match(discounted,/10(?:<!-- -->)?% off eligible/);
    assert.match(discounted,/Local delivery/);
    const local={...fields,marketing:'on',deliveryMethod:'local',offer:'10',request:randomBytes(32).toString('hex')};
    assert.match((await send('/api/checkout/place',{...local,pin:'380050'})).headers.get('location'),/error=/);
    assert.match((await send('/api/checkout/place',{...local,offer:'20'})).headers.get('location'),/error=/);
    const partialReceipt=await send('/api/checkout/place',local);
    const partialPath=new URL(partialReceipt.headers.get('location'),origin).pathname;
    assert.match(partialPath,/^\/order-confirmation\//);
    const partialId=db.prepare('SELECT max(id) AS id FROM orders').get().id;
    const discountedOrder=db.prepare('SELECT subtotal,customer FROM orders WHERE id=?').get(partialId);
    const expectedUnit=unit.price-Math.floor((unit.price*10+50)/100);
    assert.equal(discountedOrder.subtotal,expectedUnit*2);
    assert.equal(JSON.parse(discountedOrder.customer).localDelivery,'yes');
    assert.equal(db.prepare('SELECT price FROM order_items WHERE order_id=?').get(partialId).price,expectedUnit);
    assert.ok(JSON.parse(discountedOrder.customer).marketingAt);
    assert.equal((await send('/api/privacy/request',{...privacyFields,kind:'optout'})).status,303);
    assert.ok(JSON.parse(db.prepare('SELECT customer FROM orders WHERE id=?').get(partialId).customer).marketingAt);
    assert.equal((await send('/api/privacy/request',{receipt:partialPath.split('/').at(-1),kind:'optout'})).status,303);
    assert.equal(JSON.parse(db.prepare('SELECT customer FROM orders WHERE id=?').get(partialId).customer).marketingAt,undefined);
    assert.equal(new URL((await send('/api/checkout/place',local)).headers.get('location')).pathname,partialPath);
    assert.equal(JSON.parse(db.prepare('SELECT customer FROM orders WHERE id=?').get(partialId).customer).marketingAt,undefined);
    const openCounts=await orderMetrics();
    assert.equal(openCounts['Open fulfilments'],1);
    assert.equal(openCounts['Pending COD amount'],expectedUnit*2/100);
    const partialLine=db.prepare('SELECT line_key FROM order_items WHERE order_id=?').get(partialId).line_key;
    const partial={id:partialId,back:'/admin/orders/'+partialId,line:partialLine,quantity:'1',kind:'cancel',
      reason:'Isolated cancellation test',request:randomBytes(32).toString('hex'),confirm:'1'};
    assert.equal(new URL((await send('/api/admin/order-adjustment',partial)).headers.get('location'),origin).search,'');
    assert.equal(stock(),variant.stock-1);
    assert.match(await (await send(partialPath)).text(),/Adjusted total/);
    await send('/api/admin/order',{id:partialId,back:partial.back,fulfilment:'cancelled'});
    assert.equal(stock(),variant.stock);
    await send('/api/admin/order',{id:partialId,back:partial.back,fulfilment:'cancelled'});
    assert.equal(stock(),variant.stock);

    assert.match(await reserved(),/Reserved stock \(0 units\)/);
    assert.equal((await orderMetrics()).Cancelled,1);
    const automatic=await send('/api/admin/settings',{back:'/admin/settings',offerCode:'',offerPercent:'15'});
    assert.equal(new URL(automatic.headers.get('location'),origin).search,'');
    const offerBag=await send('/api/bag/set',{variant:variant.id,quantity:1,back:'/cart'});
    cookie=cookie.split(';')[0]+'; '+offerBag.headers.get('set-cookie').split(';')[0];
    assert.match(await (await send('/cart')).text(),/15(?:<!-- -->)?% off eligible/);
    const signIn=async()=>{
      const response=await send('/api/admin/login',{email:'owner@example.invalid',password:env.OWNER_PASSWORD});
      cookie=response.headers.getSetCookie().find(v=>v.startsWith('varsha_owner=')).split(';')[0];
      assert.equal((await send('/api/admin/reports.xlsx')).status,200);
    };
    const correction={receipt:partialPath.split('/').at(-1),kind:'correction'};
    assert.equal((await send('/api/privacy/request',correction)).status,303);
    const ticket=db.prepare("SELECT id,order_id FROM privacy_requests WHERE kind='correction' AND order_id=?").get(partialId);
    assert.equal(ticket.order_id,partialId);
    const resolveTicket=()=>send('/api/admin/resolve-privacy',{...erase,id:ticket.id});
    db.prepare('UPDATE sessions SET last_seen=?').run(Date.now()-31*60000);
    assert.equal((await resolveTicket()).status,401);
    assert.equal((await send('/api/admin/reports.xlsx')).status,401);
    assert.equal((await send('/api/admin/settings',{})).status,401);
    await signIn();
    db.prepare('UPDATE sessions SET expires=?').run(Date.now()-1000);
    assert.equal((await resolveTicket()).status,401);
    assert.equal((await send('/api/admin/reports.xlsx')).status,401);
    await signIn();
    const denied=await fetch(origin+'/api/admin/settings',{method:'POST',headers:{cookie,origin:'https://other.example.org'},body:new URLSearchParams({banner:'rejected'})});
    assert.equal(denied.status,403);
    assert.equal((await send('/api/admin/logout',{})).status,303);
    assert.equal((await resolveTicket()).status,401);
    assert.equal(db.prepare('SELECT status FROM privacy_requests WHERE id=?').get(ticket.id).status,'pending');
    assert.equal((await send('/api/admin/reports.xlsx')).status,401);
    for (const action of ['Set owner credentials','Sign in','Sign out'])
      assert.ok(db.prepare('SELECT 1 FROM owner_activity WHERE action=?').get(action));
    for (let n=0;n<8;n++)
      await send('/api/admin/login',{email:'owner@example.invalid',password:'incorrect'});
    const locked=await send('/api/admin/login',{email:'owner@example.invalid',password:env.OWNER_PASSWORD});
    assert.match(decodeURIComponent(locked.headers.get('location')),/Too many attempts/);
    db.prepare('UPDATE login_attempts SET until=?').run(Date.now()-1);
    await signIn();
    const replacementPassword=randomBytes(24).toString('hex');
    const recoveryEnv={...env,OWNER_NEW_PASSWORD:replacementPassword};
    const recover=email=>execFileSync(process.execPath,['scripts/shop.mjs','recover-owner',email],{env:recoveryEnv,stdio:'pipe'});
    assert.throws(()=>recover('other@example.invalid'));
    assert.equal((await send('/api/admin/reports.xlsx')).status,200);
    recover('owner@example.invalid');
    assert.equal(db.prepare("SELECT count(*) n FROM owner_activity WHERE action='Local password recovery'").get().n,1);
    assert.equal((await send('/api/admin/reports.xlsx')).status,401);
    const previousLogin=await send('/api/admin/login',{email:'owner@example.invalid',password:env.OWNER_PASSWORD});
    assert.match(previousLogin.headers.get('location'),/error=/);
    const account=db.prepare('SELECT password,totp_secret FROM owners WHERE id=1').get();
    assert.notEqual(account.password,replacementPassword);
    assert.equal(account.totp_secret,null);
    env.OWNER_PASSWORD=replacementPassword;
    await signIn();
    await stop(app);
    // Only the metadata origin changes. Every request still targets the loopback server.
    env.SHOP_ORIGIN='https://shop.example.org';
    db.prepare("UPDATE products SET is_sample=0,collection='wedding' WHERE slug='moonstone-ring'").run();
    db.prepare("UPDATE products SET is_sample=0,featured=1 WHERE slug='fine-bead-payal'").run();
    cookie='';
    await start('disabled');
    const secureLogin=await fetch(origin+'/api/admin/login',{
      method:'POST',redirect:'manual',headers:{origin:env.SHOP_ORIGIN},
      body:new URLSearchParams({email:'owner@example.invalid',password:env.OWNER_PASSWORD})
    });
    const sessionCookie=secureLogin.headers.getSetCookie().find(value=>value.startsWith('varsha_owner='));
    assert.ok(sessionCookie);
    for(const flag of ['secure','httponly','samesite=lax','path=/','max-age=28800']){
      assert.ok(sessionCookie.toLowerCase().split(/;\s*/).includes(flag),flag);
    }
    const productHtml=await (await send('/products/moonstone-ring')).text();
    assert.ok(productHtml.includes('rel="canonical" href="https://shop.example.org/products/moonstone-ring"'));
    assert.ok(productHtml.includes('property="og:url" content="https://shop.example.org/products/moonstone-ring"'));
    assert.ok(productHtml.includes('"@type":"Product"'));
    assert.ok(productHtml.includes('Share on WhatsApp'));
    assert.ok(productHtml.includes(encodeURIComponent('https://shop.example.org/products/moonstone-ring')));
    assert.match(productHtml,/Recommended for you/);
    const schemas=html=>[...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map(m=>JSON.parse(m[1]));
    const breadcrumbs=schemas(productHtml).find(o=>o['@type']==='BreadcrumbList');
    assert.deepEqual(breadcrumbs.itemListElement.map(i=>i.position),[1,2,3]);
    assert.equal(breadcrumbs.itemListElement[2].item,'https://shop.example.org/products/moonstone-ring');
    const org=schemas(await (await send('/')).text()).find(o=>o['@type']==='Organization');
    assert.equal(org.location['@type'],'JewelryStore');
    assert.ok(org.location.address);
    assert.ok(!('aggregateRating' in org.location));
    const schemaProduct=schemas(productHtml).find(item=>item['@type']==='Product');
    assert.ok(schemaProduct.sku);
    const sample=db.prepare("SELECT id,description FROM products WHERE slug='moonstone-ring'").get();
    const image=db.prepare('SELECT id,source FROM photos WHERE product=? LIMIT 1').get(sample.id);
    const description='Silver <Plain> & "quoted" </script> sample';
    try {
      db.prepare('UPDATE products SET description=? WHERE id=?').run(description,sample.id);
      db.prepare('UPDATE photos SET source=? WHERE id=?').run('//untrusted.invalid/media.jpg',image.id);
      const escaped=await (await send('/products/moonstone-ring')).text();
      const productSchema=schemas(escaped).find(item=>item['@type']==='Product');
      assert.equal(productSchema.description,description);
      assert.ok(productSchema.image.includes('https://shop.example.org/api/photo/'+image.id));
      assert.doesNotMatch(escaped,/untrusted\.invalid|<Plain>|<\/script> sample/);
      assert.match(escaped,/Silver &lt;Plain&gt;/);
    } finally {
      db.prepare('UPDATE products SET description=? WHERE id=?').run(sample.description,sample.id);
      db.prepare('UPDATE photos SET source=? WHERE id=?').run(image.source,image.id);
    }
    assert.doesNotMatch(JSON.stringify([org,...schemas(productHtml)]),/"(?:aggregateRating|review|ratingValue|hasCertification|certification|award)"\s*:/i);
    const titles=new Set();
    const links=new Set();
    for (const path of ['/','/about','/contact','/faq','/collections','/collections/rings','/new-arrivals','/bestsellers','/products/moonstone-ring','/edits/wedding']) {
      const res=await send(path);
      assert.equal(res.status,200,path);
      const doc=await res.text();
      for(const [,href] of doc.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)){
        const target=new URL(href.replaceAll('&amp;','&'),origin);
        if(target.origin===origin) links.add(target.pathname+target.search);
      }
      const title=doc.match(/<title>([^<]+)<\/title>/)?.[1];
      assert.ok(title&&!titles.has(title),path);
      titles.add(title);
      assert.match(doc,/<meta name="description" content="[^"]+"/);
      assert.ok(doc.includes('rel="canonical" href="https://shop.example.org'+path+'"'),path);
      assert.match(doc,/property="og:image" content="https:\/\/shop.example.org\//);
      assert.equal((doc.match(/<h1[ >]/g)||[]).length,1,path);
      assert.ok(!/<img(?![^>]* alt=)/.test(doc),path);
    }
    const sitemap=await (await send('/sitemap.xml')).text();
    assert.doesNotMatch(sitemap,/\/collections\/fixture-empty-owner-category/);
    db.prepare("INSERT INTO categories(slug,name) VALUES ('fixture-empty-owner-category','Empty fixture')").run();
    const emptyCategory=await (await send('/collections/fixture-empty-owner-category')).text();
    assert.match(emptyCategory,/noindex/);
    assert.doesNotMatch(emptyCategory,/rel="canonical"/);
    assert.doesNotMatch(await (await send('/sitemap.xml')).text(),/\/collections\/fixture-empty-owner-category/);
    const entries=new Set();
    for(const [,loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)){
      const url=new URL(loc);
      assert.equal(url.origin,'https://shop.example.org');
      links.add(url.pathname+url.search);
      assert.ok(!entries.has(url.pathname));
      entries.add(url.pathname);
    }
    assert.ok(links.size>=40);
    for(const path of links){
      const response=await send(path);
      assert.equal(response.status,200,path);
      const text=await response.text();
      if(entries.has(path)){
        assert.ok(text.includes('rel="canonical" href="https://shop.example.org'+path+'"'),path);
        assert.match(text,/<meta name="description" content="[^"]+"/,path);
        assert.doesNotMatch(text,/<meta name="robots" content="[^"]*noindex/,path);
      }
    }
    assert.ok(sitemap.includes('https://shop.example.org/products/moonstone-ring'));
    assert.ok(sitemap.includes('https://shop.example.org/edits/wedding'));
    assert.doesNotMatch(sitemap,/\/admin|\/orders|\/checkout|\/cart/);
    for (const path of ['/admin','/admin/login','/cart','/checkout',receiptPath]) {
      const html=await (await send(path)).text();
      assert.ok(html.includes('noindex'),path);
      assert.ok(!html.includes('rel="canonical"'),path);
    }
    assert.ok((await (await send('/robots.txt')).text()).includes('https://shop.example.org/sitemap.xml'));
  } finally {
    await stop(app);
    db?.close();
    rmSync(folder, { recursive: true, force: true });
  }
});

test('parallel stock receipts, order retries and private responses with checkout disabled', {timeout:45000}, async t=>{
  const dir=mkdtempSync(join(tmpdir(),'varsha-stock-'));
  const token=()=>randomBytes(32).toString('hex');
  const env={...process.env,SHOP_DB:join(dir,'isolated.sqlite'),SHOP_DEMO_DB:join(dir,'unused.sqlite'),
    SHOP_CHECKOUT_MODE:'disabled',OWNER_PASSWORD:token()};
  const servers=[];
  let db,logs='';
  t.after(async()=>{
    await Promise.all(servers.map(stop));
    db?.close();
    rmSync(dir,{recursive:true,force:true});
  });
  for(const args of [['seed'],['owner','owner@example.invalid']])
    execFileSync(process.execPath,['scripts/shop.mjs',...args],{env});
  db=new DatabaseSync(env.SHOP_DB,{timeout:5000});
  db.exec("UPDATE products SET is_sample=0 WHERE slug='moonstone-ring'; INSERT INTO suppliers(name) VALUES ('Stock fixture')");
  const variant=db.prepare("SELECT v.id,v.stock FROM variants v JOIN products p ON v.product=p.id WHERE p.slug='moonstone-ring' LIMIT 1").get();
  const supplier=db.prepare('SELECT id FROM suppliers WHERE name=?').get('Stock fixture').id;
  const endpoints=[];
  let cookie='';
  for(let i=0;i<2;i++){
    const port=i===0&&env.VARSHA_CHECK_LOCAL_LINKS==='1'?'3000':await availablePort();
    const origin='http://127.0.0.1:'+port;
    const {scripts}=JSON.parse(readFileSync('package.json','utf8'));
    assert.equal(scripts.dev,'next dev --hostname 127.0.0.1');
    assert.equal(scripts.start,'node scripts/start.mjs');
    assert.match(readFileSync('scripts/start.mjs','utf8'), /'--hostname', '127\.0\.0\.1'/);
    const server=spawn(process.execPath,['scripts/start.mjs','-p',port],{
      env:{...env,SHOP_ORIGIN:origin},stdio:['ignore','pipe','pipe']});
    servers.push(server);
    let boot='';
    for(const stream of [server.stdout,server.stderr]) stream.on('data',chunk=>{
      logs+=chunk;
      if(!boot.includes('Ready in')) boot+=chunk;
    });
    const send=(path,fields,session=cookie)=>fetch(origin+path,{headers:{origin,cookie:session},
      method:fields?'POST':'GET',body:fields?new URLSearchParams(fields):undefined,redirect:'manual',signal:AbortSignal.timeout(9000)});
    for(let attempt=0;;attempt++){
      try {if(boot.includes('Ready in') && (await send('/admin/login')).ok && server.exitCode===null) break;} catch { /* booting */ }
      assert.ok(attempt<60 && server.exitCode===null,'server startup');
      await delay(100);
    }
    endpoints.push(send);
  }
  const [a,b]=endpoints;
  for(const page of ['','/products','/products/new','/pricing','/categories','/suppliers','/inventory','/orders','/reports','/settings','/security','/privacy']){
    const denied=await a('/admin'+page);
    assert.equal(denied.status,307,page);
    assert.equal(new URL(denied.headers.get('location'),denied.url).pathname,'/admin/login');
  }
  const store=await a('/');
  assert.equal(store.status,200);
  t.diagnostic(new URL(store.url).origin+' customer home 200, 12 protected admin pages redirect to login');
  assert.equal((await a('/api/checkout/place',{})).status,403);
  const login=await a('/api/admin/login',{email:'owner@example.invalid',password:env.OWNER_PASSWORD});
  assert.equal(login.status,303);
  cookie=login.headers.getSetCookie().find(v=>v.startsWith('varsha_owner=')).split(';')[0];
  const path='/api/admin/receive-stock';
  const receipt={supplier,variant:variant.id,quantity:2,unitCost:'10.00',reference:token(),confirm:1,request:token(),back:'/admin/inventory'};
  assert.equal((await b(path,receipt,'')).status,401);
  const errorOf=res=>{
    assert.equal(res.status,303);
    assert.match(res.headers.get('cache-control'),/no-store/);
    return new URL(res.headers.get('location')).searchParams.get('error');
  };
  for(const change of [{confirm:'0'},{quantity:'1e1'},{reference:'x'.repeat(301)},{supplier:'1.0'}])
    assert.ok(errorOf(await a(path,{...receipt,...change})));
  const ambiguous=new URLSearchParams(receipt);
  ambiguous.append('quantity','4');
  assert.match(errorOf(await a(path,ambiguous)),/once/);
  assert.equal(db.prepare('SELECT count(*) n FROM stock_purchases').get().n,0);
  const lockedAt=performance.now();
  db.exec('BEGIN IMMEDIATE');
  let pending;
  const reader=new DatabaseSync(env.SHOP_DB,{readOnly:true});
  const copy=join(dir,'concurrent.sqlite');
  let snapshot;
  try {
    pending=Promise.all(Array.from({length:12},(_,i)=>endpoints[i%2](path,i<6?receipt:{...receipt,request:token()})));
    snapshot=backup(reader,copy,{rate:4});
    await delay(150);
    assert.equal(db.prepare('SELECT count(*) n FROM stock_purchases').get().n,0);
    assert.equal(reader.prepare('SELECT stock FROM variants WHERE id=?').get(variant.id).stock,variant.stock);
  } finally {db.exec('COMMIT');}
  for(const res of await pending) assert.equal(errorOf(res),null);
  try {await snapshot;} finally {reader.close();}
  const restored=new DatabaseSync(copy,{readOnly:true});
  try {
    const n=restored.prepare('SELECT count(*) n FROM stock_purchases').get().n;
    assert.equal(restored.prepare('SELECT stock FROM variants WHERE id=?').get(variant.id).stock,variant.stock+2*n);
    assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
    assert.deepEqual(restored.prepare('PRAGMA foreign_key_check').all(),[]);
  } finally {restored.close();}
  t.diagnostic('12 writes across two servers including 150ms lock: '+Math.round(performance.now()-lockedAt)+'ms');
  for(const change of [{quantity:3},{unitCost:'20'},{reference:'new'},{variant:99999},{supplier:99999}])
    assert.match(errorOf(await a(path,{...receipt,...change})),/different details/);
  assert.equal(db.prepare('SELECT count(*) n FROM stock_purchases').get().n,7);
  const balances=db.prepare("SELECT quantity FROM stock_movements WHERE variant=? AND reason='Supplier purchase' ORDER BY id").all(variant.id);
  assert.deepEqual(balances.map(v=>v.quantity),Array.from({length:7},(_,i)=>variant.stock+2*(i+1)));
  const stock=()=>db.prepare('SELECT stock FROM variants WHERE id=?').get(variant.id).stock;
  assert.equal(stock(),variant.stock+14);
  const secret=token();
  const id=db.prepare("INSERT INTO orders(number,secret,request,mode,placed,customer,subtotal,shipping) VALUES ('fixture',?,?,'demo',?,'{}',200,0)").run(secret,token(),new Date().toISOString()).lastInsertRowid;
  db.prepare("INSERT INTO order_items(order_id,variant,name,size,quantity,price,line_key) VALUES (?,?,'fixture','M',2,100,1)").run(id,variant.id);
  const cancel={id,line:1,kind:'cancel',quantity:1,reason:'fixture',confirm:1,request:token(),back:'/admin/orders/'+id};
  const adjust='/api/admin/order-adjustment';
  for(const res of await Promise.all([a(adjust,cancel),b(adjust,cancel)])) assert.equal(errorOf(res),null);
  for(const change of [{line:2},{quantity:2},{reason:'other'},{kind:'return'},{id:id+1}])
    assert.match(errorOf(await b(adjust,{...cancel,...change})),/Reload/);
  assert.equal(stock(),variant.stock+15);
  assert.equal(db.prepare('SELECT count(*) n FROM order_adjustments').get().n,1);
  const insertRequest=db.prepare("INSERT INTO privacy_requests(order_id,kind,status,created,resolved) VALUES (?,'access','resolved',?,?)");
  for(let i=0;i<101;i++){
    const date=new Date(1700000000000+i*1000).toISOString();
    insertRequest.run(id,date,date);
  }
  const active=db.prepare("INSERT INTO privacy_requests(order_id,kind,status,created) VALUES (?,'correction','pending',?)").run(id,new Date().toISOString()).lastInsertRowid;
  for(const [number,count] of [[1,50],[2,50],[3,2],[999,2]]){
    const page=await (await a('/admin/privacy?page='+number)).text();
    assert.equal((page.match(/<article>/g)||[]).length,count);
    assert.equal(page.includes('Mark resolved'),number===1);
    assert.equal(page.includes('Next page'),number<3);
  }
  const resolveRequest=await a('/api/admin/resolve-privacy',{id:active,confirm:'on',back:'/admin/privacy?page=1'});
  assert.equal(new URL(resolveRequest.headers.get('location')).search,'?page=1');
  assert.equal(db.prepare("SELECT count(*) n FROM privacy_requests WHERE status='pending'").get().n,0);
  const bag='varsha_bag='+encodeURIComponent(JSON.stringify({[variant.id]:1}));
  const hiddenName='Private catalogue '+token();
  db.prepare("UPDATE products SET name=?,status='draft' WHERE slug='moonstone-ring'").run(hiddenName);
  for(const route of ['/','/cart','/search?q=Private','/wishlist']){
    const html=await (await a(route,undefined,bag)).text();
    assert.ok(!html.includes(hiddenName),route);
    assert.match(html,/Unavailable item/);
  }
  assert.equal((await a('/products/moonstone-ring',undefined,bag)).status,404);
  const draft=db.prepare("SELECT id FROM products WHERE slug='moonstone-ring'").get().id;
  const second=db.prepare('SELECT id FROM products WHERE id<>? ORDER BY id').get(draft).id;
  const photo=db.prepare('SELECT id FROM photos WHERE product=?').get(draft).id;
  const image=readFileSync('public/catalogue/1.jpg');
  db.prepare('UPDATE photos SET image=?,source=NULL WHERE id=?').run(image,photo);
  db.prepare('INSERT INTO product_certificates(product,image,shared) VALUES (?,?,1)').run(draft,image);
  db.prepare('INSERT INTO product_videos(product,clip) VALUES (?,?)').run(draft,Buffer.from('fixture clip'));
  for(const route of ['/api/photo/'+photo,'/api/photo/'+photo+'/thumb','/api/certificate/'+draft,'/api/video/'+draft]){
    assert.equal((await a(route,undefined,'')).status,404,route);
    const allowed=await a(route);
    assert.equal(allowed.status,200,route);
    assert.match(allowed.headers.get('cache-control'),/no-store/);
    await allowed.arrayBuffer();
  }
  const media=()=>db.prepare('SELECT id,product,alt,cover,position,hex(image) AS bytes FROM photos WHERE product IN (?,?) ORDER BY id').all(draft,second);
  const unchanged=media();
  for(const action of ['photo','remove-photo']){
    assert.match(errorOf(await a('/api/admin/'+action,{id:second,photo,position:0,cover:'on'})),/Photo not found/);
    assert.deepEqual(media(),unchanged);
  }
  for(const action of ['photo','remove-photo','replace-photo','product-video','product-certificate']){
    const ids=new URLSearchParams({id:draft,photo,remove:'1'});
    ids.append('id',second);
    assert.match(errorOf(await a('/api/admin/'+action,ids)),/one valid product/);
  }
  assert.deepEqual(media(),unchanged);
  assert.equal((await a('/api/video/'+draft)).status,200);
  assert.equal((await a('/api/certificate/'+draft)).status,200);
  assert.equal(errorOf(await a('/api/admin/photo',{id:draft,photo,position:1,alt:'Owner edit'})),null);
  assert.equal(db.prepare('SELECT alt FROM photos WHERE id=?').get(photo).alt,'Owner edit');
  const save=values=>a('/api/admin/settings',{back:'/admin/settings',...values});
  const profile='https://www.instagram.com/fixture_01/';
  const message='Fixture business hours & directions';
  assert.equal(errorOf(await save({instagram:profile+'?share=private-fixture#fragment',hours:message,
    announcement:'<b>Fixture announcement</b>',privacy:'Fixture privacy',returns:'Fixture returns',shipping:'Fixture shipping'})),null);
  for(const [route,expected] of [['/contact','Fixture business hours &amp; directions'],['/','&lt;b&gt;Fixture announcement&lt;/b&gt;'],
    ['/policies/privacy','Fixture privacy'],['/policies/shipping','Fixture shipping'],['/policies/returns','Fixture returns']]){
    const html=await (await a(route,undefined,'')).text();
    assert.ok(html.includes(expected),route);
    assert.ok(html.includes('href="'+profile+'"'),route);
    assert.ok(!html.includes('private-fixture')&&!html.includes('<b>Fixture announcement</b>'));
  }
  for(const instagram of ['https://instagram.com/p/item','https://instagram.com/','https://instagram.com/one..two','https://example.invalid/fixture'])
    assert.match(errorOf(await save({instagram})),/Instagram/);
  assert.match(errorOf(await save({privacy:'a'.repeat(8001),hours:'changed'})),/length/);
  assert.equal(db.prepare("SELECT value FROM settings WHERE key='hours'").get().value,message);
  assert.equal(errorOf(await save({instagram:''})),null);
  assert.ok(!(await (await a('/',undefined,'')).text()).includes(profile));
  for(const route of ['/','/admin/login','/admin/products/new','/contact','/policies/privacy']){
    const res=await a(route,undefined,route==='/admin/products/new'?cookie:'');
    assert.equal(res.status,200,route);
    const text=await res.text();
    if(route==='/admin/products/new') assert.match(text,/accept="image\/\*" capture="environment"/);
    assert.ok(!text.includes(env.OWNER_PASSWORD));
  }
  for(const res of [login,await a('/admin/inventory'),await b('/cart'),await b('/checkout'),await a('/api/receipt/'+token())])
    assert.match(res.headers.get('cache-control')||'',/no-store/,res.url);
  assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  // Fail after the purchase insert and stock update. None of them may survive.
  db.exec("CREATE TRIGGER fail_history BEFORE INSERT ON stock_movements BEGIN SELECT RAISE(ABORT,'private-fixture-detail'); END");
  const failed=await a(path,{...receipt,request:token()});
  assert.equal(failed.status,500);
  assert.deepEqual(await failed.json(),{error:'The request could not be saved.'});
  db.exec('DROP TRIGGER fail_history');
  assert.equal(stock(),variant.stock+15);
  assert.equal(db.prepare('SELECT count(*) n FROM stock_purchases').get().n,7);
  assert.equal((await a(path+'/extra',receipt)).status,404);
  const route=readFileSync('app/api/[...action]/route.ts','utf8');
  const actions=new Set([...route.split("if (group==='language'")[0].matchAll(/action==='([a-z-]+)'/g)].map(m=>m[1]));
  actions.delete('login');
  assert.ok(actions.size>20);
  for(const action of actions)
    assert.equal((await b('/api/admin/'+action,{},'')).status,401,action);
  for(const file of ['catalogue.csv','catalogue.xlsx','catalogue-template.xlsx','reports.xlsx','reports.pdf'])
    assert.equal((await a('/api/admin/'+file,undefined,'')).status,401,file);
  t.diagnostic(actions.size+' unauthenticated actions and five exports denied');
  db.exec('BEGIN IMMEDIATE');
  let waiting;
  try {
    db.exec('DELETE FROM sessions');
    waiting=b(path,{...receipt,request:token()});
    await delay(200);
  } finally {db.exec('COMMIT');}
  assert.equal((await waiting).status,401);
  assert.equal(stock(),variant.stock+15);
  const credentials={email:'owner@example.invalid',password:env.OWNER_PASSWORD};
  for(let round=0;round<4;round++){
    const responses=await Promise.all(endpoints.map(send=>send('/api/admin/login',{...credentials,password:token()},'')));
    for(const response of responses) assert.match(errorOf(response),/incorrect/);
  }
  assert.equal(db.prepare("SELECT count FROM login_attempts WHERE scope='owner'").get().count,8);
  assert.match(errorOf(await a('/api/admin/login',credentials,'')),/Too many attempts/);
  assert.equal(db.prepare('SELECT count(*) n FROM sessions').get().n,0);
  db.exec('UPDATE login_attempts SET until=0');
  assert.equal(errorOf(await b('/api/admin/login',credentials,'')),null);
  assert.match(logs,/"event":"shop_failure","category":"save"/);
  for(const value of [secret,env.OWNER_PASSWORD,receipt.reference,cookie.split('=')[1],'private-fixture-detail'])
    assert.ok(!logs.includes(value));
});

test('delivery snapshots and private browsing controls on isolated demo orders',{timeout:45000},async t=>{
  const folder=mkdtempSync(join(tmpdir(),'varsha-privacy-'));
  const port=await availablePort(),origin='http://127.0.0.1:'+port;
  const env={...process.env,SHOP_ORIGIN:origin,SHOP_DB:join(folder,'unused.sqlite'),
    SHOP_DEMO_DB:join(folder,'demo.sqlite'),SHOP_CHECKOUT_MODE:'demo'};
  let server,browser,db;
  t.after(async()=>{
    await browser?.close();
    await stop(server);
    db?.close();
    rmSync(folder,{recursive:true,force:true});
  });
  execFileSync(process.execPath,['scripts/shop.mjs','seed'],{env});
  db=new DatabaseSync(env.SHOP_DEMO_DB);
  const setting=db.prepare('INSERT OR REPLACE INTO settings(key,value) VALUES (?,?)');
  for(const [key,value] of Object.entries({shippingDays:'3-5',localDays:'1',localPins:'380049',storePickup:'on'}))
    setting.run(key,value);
  const variant=db.prepare('SELECT id FROM variants ORDER BY stock DESC LIMIT 1').get().id;
  server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',port],{env,stdio:'ignore'});
  const send=(path,fields,cookie='')=>fetch(origin+path,{method:fields?'POST':'GET',headers:{origin,cookie},
    body:fields?new URLSearchParams(fields):undefined,redirect:'manual',signal:AbortSignal.timeout(6000)});
  for(let i=0;;i++){
    try {if((await send('/')).ok) break;} catch { /* booting */ }
    assert.ok(i<60 && server.exitCode===null);
    await delay(100);
  }
  const urls=[];
  const productId=db.prepare('SELECT product FROM variants WHERE id=?').get(variant).product;
  for(const [path,values,key] of [
    ['bag/add',{variant,quantity:1},'quantity'],['bag/set',{variant,quantity:0},'variant'],
    ['wishlist/toggle',{id:productId},'id'],['language/change',{language:'gu'},'language'],
    ['coupon/apply',{code:''},'code'],['privacy/clear',{},'unknown']
  ]){
    const repeated=new URLSearchParams(values);
    repeated.append(key,'2');
    const res=await send('/api/'+path,repeated);
    assert.equal(res.status,400,path);
    assert.equal(res.headers.get('set-cookie'),null,path);
  }
  for(const route of ['/api/bag','/api/bag/unknown','/api/wishlist','/api/wishlist/unknown']){
    const res=await send(route,{id:productId,variant,quantity:1});
    assert.equal(res.status,404);
    assert.equal(res.headers.get('set-cookie'),null);
  }
  for(const fields of [{variant},{variant,quantity:'1.0'},{variant,quantity:'0'},{variant,quantity:100}]){
    const res=await send('/api/bag/add',fields);
    assert.match(new URL(res.headers.get('location')).searchParams.get('error'),/quantity/);
    assert.equal(res.headers.get('set-cookie'),null);
  }
  const wish=await send('/api/wishlist/toggle',{id:productId});
  const saved=wish.headers.get('set-cookie').split(';')[0];
  assert.equal(saved,'varsha_saved='+productId);
  const remove=await send('/api/wishlist/toggle',{id:productId},saved);
  assert.match(remove.headers.get('set-cookie'),/^varsha_saved=;/);
  assert.equal((await send('/api/wishlist/toggle',{id:999999})).headers.get('set-cookie'),null);
  const emptied=await send('/api/bag/set',{variant,quantity:0},'varsha_bag='+encodeURIComponent(JSON.stringify({[variant]:1})));
  assert.equal(decodeURIComponent(emptied.headers.get('set-cookie').split(';')[0]),'varsha_bag={}');
  const original=db.prepare('SELECT price FROM products WHERE id=?').get(productId).price;
  const price=value=>db.prepare('UPDATE products SET price=? WHERE id=?').run(value,productId);
  const selection='varsha_bag='+encodeURIComponent(JSON.stringify({[variant]:2}));
  setting.run('offerPercent','10');
  price(10005);
  assert.match(await (await send('/cart',undefined,selection)).text(),/data-offer-savings="2002"/);
  price(1);
  assert.doesNotMatch(await (await send('/cart',undefined,selection)).text(),/data-offer-savings|include the discount/);
  price(original);
  setting.run('offerPercent','');
  for(const field of ['paid','payment','success','transactionId','screenshot']){
    const res=await send('/api/checkout/place',{mode:'demo',[field]:'yes',request:randomBytes(32).toString('hex')},selection);
    assert.match(new URL(res.headers.get('location')).searchParams.get('error'),/Unexpected checkout/);
  }
  assert.equal(db.prepare('SELECT count(*) n FROM orders').get().n,0);
  for(const deliveryMethod of ['shipping','local','pickup']){
    const add=await send('/api/bag/add',{variant,quantity:1,back:'/cart'});
    const bag=add.headers.get('set-cookie').split(';')[0];
    const res=await send('/api/checkout/place',{mode:'demo',deliveryMethod,request:randomBytes(32).toString('hex'),
      name:'Demo Fixture',email:deliveryMethod==='pickup'?'':'fixture@example.invalid',phone:'9876543210',address:'Fixture lane',city:'Ahmedabad',state:'Gujarat',pin:'380049'},bag);
    const location=new URL(res.headers.get('location'));
    assert.match(location.pathname,/^\/order-confirmation\//,location.search);
    urls.push(location.pathname);
  }
    const forged=await send('/api/checkout/sandbox',{receipt:urls[0].split('/').at(-1),step:'verify',
      razorpay_payment_id:'pay_unknown',razorpay_order_id:'order_unknown',razorpay_signature:'0'.repeat(64)});
    assert.equal(forged.status,409);
    assert.equal(db.prepare('SELECT count(*) n FROM sandbox_links').get().n,0);
    setting.run('shippingDays','9');
  setting.run('localDays','7');
  for(const [index,path] of urls.entries()){
    const response=await send(path);
    assert.equal(response.status,200);
    assert.match(response.headers.get('cache-control'),/no-store/);
    const html=await response.text();
    assert.doesNotMatch(html,/fixture@example.invalid|9876543210|Fixture lane/);
    if(index===0) assert.match(html,/3-5 days after dispatch/);
    if(index===1) assert.match(html,/1 day after dispatch/);
    if(index===2) assert.doesNotMatch(html,/after dispatch/);
    const receipt=path.split('/').at(-1);
    assert.equal((await send('/api/privacy/request',{receipt,kind:'access'})).status,404);
    const pdf=await send('/api/receipt/'+receipt);
    assert.equal(pdf.status,200);
    assert.match(pdf.headers.get('cache-control'),/no-store/);
    if(env.VARSHA_CHECK_PDF==='1'){
      const text=execFileSync('python',['-c','import sys,pymupdf; doc=pymupdf.open(stream=sys.stdin.buffer.read(),filetype="pdf"); print(" ".join(page.get_text() for page in doc))'],
        {input:Buffer.from(await pdf.arrayBuffer()),encoding:'utf8',env:{...env,PYTHONIOENCODING:'utf-8'}});
      assert.ok(text.includes(['3-5 days after dispatch','Local delivery','Showroom pickup'][index]));
      if(index===1) assert.match(text,/1 day after dispatch/);
      if(index===2) assert.doesNotMatch(text,/after dispatch/);
      assert.doesNotMatch(text,/fixture@example.invalid|9876543210|Fixture lane/);
    }
  }
  const cleared=await send('/api/privacy/clear',{});
  assert.deepEqual(cleared.headers.getSetCookie().map(value=>{
    assert.match(value,/Max-Age=0/);
    assert.match(value,/HttpOnly/i);
    return value.split('=')[0];
  }).sort(),['varsha_bag','varsha_language','varsha_offer','varsha_saved']);
  if(env.VARSHA_BROWSER&&env.VARSHA_PLAYWRIGHT){
    const {chromium}=createRequire(import.meta.url)(env.VARSHA_PLAYWRIGHT);
    browser=await chromium.launch({executablePath:env.VARSHA_BROWSER,headless:true});
    const page=await browser.newPage({viewport:{width:320,height:680},hasTouch:true});
    page.setDefaultTimeout(5000);
    const product=origin+'/products/moonstone-ring';
    const privacy=origin+'/policies/privacy';
    const key='varsha-recently-viewed';
    await page.goto(product);
    await page.waitForFunction(k=>!!localStorage.getItem(k),key);
    await page.goto(privacy);
    const check=page.getByRole('checkbox',{name:'Remember recently viewed products'});
    await check.uncheck();
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
    await page.goto(product);
    await page.waitForLoadState('networkidle');
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
    await page.goto(privacy);
    await check.waitFor();
    assert.equal(await check.isChecked(),false);
    await check.check();
    await page.goto(product);
    await page.waitForFunction(k=>!!localStorage.getItem(k),key);
    await page.context().addCookies(['bag','saved','offer','language'].map(name=>({name:'varsha_'+name,value:name==='language'?'gu':'1',url:origin})));
    for(const url of [origin+'/',origin+'/collections',product,privacy]){
      await page.goto(url);
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('href')),'#main-content',url);
      await page.keyboard.press('Enter');
      await page.waitForFunction(()=>document.activeElement?.id==='main-content');
      assert.equal(await page.locator('main').count(),1);
      assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
    }
    await page.locator('.mobile-shop-menu summary').tap();
    await page.getByRole('dialog',{name:'ખરીદી'}).waitFor();
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.activeElement?.tagName==='SUMMARY');
    await page.getByRole('link',{name:/બેગમાં વસ્તુઓ/}).tap();
    await page.getByRole('dialog',{name:'બેગ'}).getByRole('button',{name:'બંધ કરો'}).tap();
    await page.goto(privacy);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.locator('form[action="/api/privacy/clear"] button').tap();
    await page.waitForURL(privacy+'?cleared=1');
    assert.equal((await page.context().cookies()).filter(c=>c.name.startsWith('varsha_')).length,0);
    t.diagnostic('Edge 320px history preference, persistence, re-enable and Gujarati cookie clearing passed');
  }
  assert.equal(db.prepare("SELECT count(*) n FROM orders WHERE mode='demo'").get().n,3);
  assert.equal(db.prepare("SELECT count(*) n FROM orders WHERE payment='paid'").get().n,0);
});
