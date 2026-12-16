import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
import sharp from 'sharp';
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { once } from 'node:events';
import { DatabaseSync } from 'node:sqlite';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.VARSHA_PLAYWRIGHT || 'playwright-core');
const fixture = process.env.VARSHA_HEIC_FIXTURE;
const host = process.env.VARSHA_TEST_HOST || '127.0.0.1';
import {createServer} from 'node:net';
const listener=createServer().listen(0,host);
await once(listener,'listening');
const port=String(listener.address().port);
await new Promise(done=>listener.close(done));
const origin = 'http://' + host + ':'+port;
const folder = mkdtempSync(resolve('data/browser-test-'));
const env = {
  ...process.env,
  SHOP_ORIGIN:origin,
  SHOP_DB:join(folder,'shop.sqlite'),
  SHOP_CHECKOUT_MODE:'disabled',
  OWNER_PASSWORD:randomBytes(24).toString('hex'),
};
let server;
let browser;
try {
  execFileSync(process.execPath,['scripts/shop.mjs','seed'],{env});
  execFileSync(process.execPath,['scripts/shop.mjs','owner','owner@example.invalid'],{env});
  const receiptSecret=randomBytes(32).toString('hex');
  const db=new DatabaseSync(env.SHOP_DB);
  const stockCases=db.prepare(`SELECT p.id,p.name,v.id AS variant,v.size FROM products p
    JOIN variants v ON v.product=p.id WHERE p.status='published' AND v.active=1
    AND p.id IN (SELECT product FROM variants GROUP BY product HAVING count(*)=3)
    ORDER BY p.id,v.id LIMIT 3`).all();
  assert.equal(stockCases.length,3);
  try {
    const rings=db.prepare(`SELECT product FROM variants JOIN products ON products.id=product
      WHERE products.status='published' AND active=1 GROUP BY product HAVING count(*)=3
      ORDER BY product LIMIT 3`).all();
    assert.equal(rings.length,3);
    assert.equal(stockCases[0].id,rings[0].product);
    for(const [index,{product}] of rings.entries()){
      db.prepare('UPDATE products SET is_sample=0, minimum_stock=1, purchase_cost=2250027 WHERE id=?').run(product);
      db.prepare('UPDATE variants SET stock=? WHERE product=?').run(index===2?1:0,product);
    }
    const archived=db.prepare("INSERT INTO variants(product,size,stock,active) VALUES (?,'Archived',99,0)").run(rings[1].product);
    const activity=db.prepare("INSERT INTO owner_activity(actor,action,entity,object_id,recorded) VALUES (1,?,'owner',1,?)");
    for(let i=1;i<=51;i++) activity.run('Activity fixture '+i,new Date().toISOString());
    const movement=db.prepare('INSERT INTO stock_movements(variant,delta,quantity,reason,recorded) VALUES (?,1,?,?,?)');
    for(let i=1;i<=51;i++){
      movement.run(archived.lastInsertRowid,i+(i===1?2:3),'Audit fixture '+i,new Date().toISOString());
    }
    for (const [stock,row] of stockCases.entries()) {
      db.prepare('UPDATE products SET minimum_stock=1 WHERE id=?').run(row.id);
      db.prepare('UPDATE variants SET stock=? WHERE id=?').run(stock,row.variant);
    }
    db.exec(`INSERT INTO suppliers(name) VALUES ('Browser supplier');
      INSERT INTO stock_purchases(supplier,variant,request,quantity,unit_cost,reference,recorded)
      SELECT last_insert_rowid(),id,'browser-receipt',1,100,'Mobile receipt',datetime('now') FROM variants LIMIT 1`);
    db.prepare("INSERT INTO orders(number,secret,request,mode,placed,customer,subtotal,shipping) VALUES (?,?,?,'live',?,'{}',129950,0)")
      .run('VS-BROWSER-PRINT',receiptSecret,randomBytes(32).toString('hex'),new Date().toISOString());
  } finally {
    db.close();
  }
  server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H',host,'-p',port],{env,stdio:'ignore'});
  for (let attempt=0; attempt<50; attempt++) {
    if (server.exitCode!==null) throw new Error('Isolated shop stopped during startup.');
    try { if ((await fetch(origin)).ok) break; } catch {}
    if (attempt===49) throw new Error('Isolated shop did not start.');
    await delay(200);
  }

  browser=await chromium.launch({executablePath:process.env.VARSHA_BROWSER,headless:true});
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await context.newPage();
  const pageErrors=[];
  page.on('pageerror', error=>pageErrors.push(error.message));
  await page.goto(origin+'/admin');
  assert.deepEqual(await page.locator('link[rel="manifest"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),['/varsha-admin.webmanifest']);
  assert.equal(await page.locator('link[rel="apple-touch-icon"]').first().getAttribute('href'),'/apple-touch-icon.png');
  await page.getByLabel('Email').fill('owner@example.invalid');
  await page.getByLabel('Password').fill(env.OWNER_PASSWORD);
  await page.getByRole('button',{name:'Sign in'}).click();
  await page.waitForURL(origin+'/admin');
  for(const path of ['/','/collections','/collections/rings','/products/moonstone-ring','/admin/products/new']){
    const probe=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    try {
      if(path.startsWith('/admin')) await probe.context().addCookies(await page.context().cookies(origin));
      await probe.addInitScript(()=>{
        window.shiftTotal=0;
        new PerformanceObserver(list=>{
          for(const entry of list.getEntries()) if(!entry.hadRecentInput) window.shiftTotal+=entry.value;
        }).observe({type:'layout-shift',buffered:true});
      });
      const measure=()=>probe.evaluate(()=>{
        const resources=performance.getEntriesByType('resource');
        return {bytes:resources.reduce((n,r)=>n+r.transferSize,0),shift:window.shiftTotal,
          cached:resources.filter(r=>r.name.includes('/_next/static/')&&r.transferSize===0&&r.decodedBodySize>0).length};
      });
      const result=await probe.goto(origin+path,{waitUntil:'networkidle'});
      if(path.startsWith('/admin')) assert.match(result.headers()['cache-control'],/no-store/);
      const cold=await measure();
      assert.equal(result.status(),200);
      assert.equal(new URL(probe.url()).pathname,path);
      const profile=await probe.evaluate(()=>{
        const sizes={js:0,css:0,font:0,sprite:0};
        for(const item of performance.getEntriesByType('resource')){
          const name=new URL(item.name).pathname;
          const type=name.endsWith('.js')?'js':name.endsWith('.css')?'css':/\.woff2?$/.test(name)?'font':name.endsWith('.svg')?'sprite':null;
          if(type) sizes[type]+=item.decodedBodySize;
        }
        return sizes;
      });
      console.log('Cold decoded bytes',path,profile);
      assert.ok(profile.js>0&&profile.css>0&&profile.js<1000000);
      assert.equal(profile.font,0);
      assert.ok(profile.sprite>0&&profile.sprite<16000);
      const rendered=await probe.locator('svg.shop-icon:visible use').evaluateAll(icons=>
        icons.length>0&&icons.every(icon=>icon.getBBox().width>0&&icon.getBBox().height>0));
      assert.ok(rendered,'Visible icons must render on '+path);
      await probe.goto(origin+path,{waitUntil:'networkidle'});
      const warm=await measure();
      console.log(path,{cold,warm});
      assert.ok(warm.cached>0&&warm.bytes<cold.bytes,path);
      assert.ok(cold.shift<=0.1&&warm.shift<=0.1,path);
    } finally { await probe.close(); }
  }
  // Rehearse a transient render failure in the disposable fixture only.
  const recoveryPage=await context.newPage();
  const faultDb=new DatabaseSync(env.SHOP_DB,{timeout:5000});
  try {
    const priorDate=faultDb.prepare('SELECT placed FROM orders WHERE id=1').get().placed;
    const setDate=faultDb.prepare('UPDATE orders SET placed=? WHERE id=1');
    try {
      setDate.run('invalid-fixture-date');
      await recoveryPage.goto(origin+'/admin/orders/1');
      await recoveryPage.getByRole('heading',{name:'We could not load this page'}).waitFor({timeout:6000});
      assert.doesNotMatch(await recoveryPage.locator('body').innerText(),/invalid-fixture-date|RangeError|VS-BROWSER-PRINT|sqlite/i);
    } finally { setDate.run(priorDate); }
    await recoveryPage.getByRole('button',{name:'Try again'}).click();
    await recoveryPage.getByRole('heading',{name:'VS-BROWSER-PRINT'}).waitFor({timeout:6000});
  } finally {
    faultDb.close();
    await recoveryPage.close();
  }
  const alerts=page.getByRole('heading',{name:/Low-stock variants/}).locator('..').locator('li');
  await page.getByRole('heading',{name:'Catalogue and enquiries'}).waitFor();
  assert.ok(await page.getByText(/Published non-sample products:/).isVisible());
  for (const [stock,row] of stockCases.entries()) {
    const item=alerts.filter({hasText:row.name+' · '+row.size+' ·'});
    assert.equal(await item.count(),stock>1?0:1);
    if(stock<=1){
      assert.ok((await item.innerText()).endsWith(stock?'1 left':'Out of stock'));
      assert.equal(await item.locator('a').getAttribute('href'),'/admin/products/'+row.id);
    }
  }
  const menu=page.getByRole('button',{name:'Admin menu'});
  await menu.waitFor({timeout:5000});
  await menu.click();
  const nav=page.getByRole('navigation',{name:'Admin navigation'});
  assert.ok(await nav.isVisible());
  assert.ok(await nav.locator('a').evaluateAll(links=>links.every(link=>link.getBoundingClientRect().height>=44)));
  await page.getByRole('button',{name:'Close menu'}).click();
  assert.ok(!await nav.isVisible());
  await menu.click();
  await nav.locator('a').first().focus();
  await page.keyboard.press('Escape');
  await menu.waitFor({timeout:5000});
  assert.ok(await menu.evaluate(el=>document.activeElement===el));
  assert.ok(!await nav.isVisible());
  for(const path of ['/admin/settings','/contact']){
    const message='Check <Plain> & "quoted"';
    await page.goto(origin+path+'?error='+encodeURIComponent(message));
    const alert=page.locator('[role="alert"]:focus');
    await alert.waitFor({timeout:5000});
    assert.equal(await alert.innerText(),message);
    assert.equal(await alert.locator('*').count(),0);
  }
  await page.goto(origin+'/admin');
  await page.context().setOffline(true);
  await page.getByText('You are offline. Reconnect before saving changes.').waitFor({timeout:5000});
  await page.context().setOffline(false);
  await page.getByText('You are offline. Reconnect before saving changes.').waitFor({state:'hidden'});
  await page.goto(origin+'/admin/security');
  const events=page.locator('#activity li');
  assert.equal(await events.count(),50);
  assert.match(await events.first().innerText(),/Sign in/);
  assert.match(await events.last().innerText(),/Activity fixture 3 /);
  await page.getByRole('link',{name:'Older activity'}).tap();
  await page.waitForURL(/security\?before=\d+#activity/,{timeout:5000});
  assert.equal(await events.count(),3);
  assert.match(await events.first().innerText(),/Activity fixture 2 /);
  assert.match(await events.last().innerText(),/Set owner credentials/);
  await page.goto(origin+'/admin/categories');
  await page.getByLabel('New category').fill('Mobile fixture category');
  await page.getByRole('button',{name:'Add category'}).click();
  await page.locator('input[value="Mobile fixture category"]').waitFor({timeout:5000});
  await page.goto(origin+'/admin/settings');
  await page.getByLabel('Banner heading').fill('Mobile banner fixture');
  await page.getByLabel('Banner photo').setInputFiles('public/catalogue/1.jpg');
  await page.getByRole('button',{name:'Save settings'}).click();
  await page.waitForLoadState('networkidle');
  await page.goto(origin+'/');
  await page.getByRole('heading',{name:'Mobile banner fixture'}).waitFor({timeout:5000});
  assert.ok(await page.locator('.hero img').evaluate(img=>img.decode().then(()=>img.src.endsWith('/api/banner')&&img.naturalWidth>0)));
  await page.goto(origin+'/admin/inventory');
  await page.getByRole('link',{name:'Review stock history and balances'}).tap();
  const archivedRow=page.locator('.list article').filter({hasText:'Archived'});
  const stockWarning=await archivedRow.innerText();
  assert.match(stockWarning,/Balance mismatch · Recorded 54/);
  assert.match(stockWarning,/History gaps: 1/);
  assert.match(stockWarning,/Unverified opening stock: 2/);
  assert.ok(await page.getByText('Missing movement history').count()>0);
  await archivedRow.locator('a').tap();
  await page.waitForURL(/inventory\?history=\d+$/,{timeout:5000});
  const entries=page.locator('ol > li');
  await entries.first().waitFor({timeout:5000});
  assert.equal(await entries.count(),50);
  assert.match(await entries.first().innerText(),/Audit fixture 51 /);
  assert.match(await entries.last().innerText(),/Audit fixture 2 /);
  await page.getByRole('link',{name:'Older entries'}).tap();
  await page.waitForURL(/before=/);
  assert.equal(await entries.count(),1);
  assert.match(await entries.innerText(),/Audit fixture 1 /);
  await page.goto(origin+'/admin/reports');
  // Mixed 0/1/2, sold out 0/0/0, and low 1/1/1. Exclude inactive and sample stock.
  const stockSection=page.getByRole('heading',{name:'Stock on hand'}).locator('..');
  const metrics=await stockSection.locator('.metrics > div').evaluateAll(cards=>
    Object.fromEntries(cards.map(card=>[card.lastChild.textContent.trim(),card.querySelector('strong').textContent])));
  assert.deepEqual(metrics,{
    'Units in stock':'6','Inventory value at recorded purchase cost':'₹1,35,001.62',
    'Published products':'3','Low-stock products':'2','Out-of-stock products':'1',
    'Low-stock variants':'4','Out-of-stock variants':'4'
  });
  const workbook=await page.request.get(origin+'/api/admin/reports.xlsx');
  assert.equal(workbook.status(),200);
  const inventoryXml=strFromU8(unzipSync(await workbook.body())['xl/worksheets/sheet2.xml']);
  const inventoryRows=inventoryXml.match(/<row\b[^>]*>.*?<\/row>/gs);
  const totals={'Published products':3,'Low-stock products':2,'Out-of-stock products':1,'Units available':6};
  for(const [label,value] of Object.entries({...totals,'Inventory value (INR)':135001.62})){
    assert.ok(inventoryRows.some(row=>row.includes('>'+label+'<')&&row.includes('<v>'+value+'</v>')),label);
  }
  if(process.env.VARSHA_CHECK_PDF==='1'){
    const pdf=await page.request.get(origin+'/api/admin/reports.pdf');
    assert.equal(pdf.status(),200);
    const content=execFileSync('python',['-c',
      'import sys,pymupdf; doc=pymupdf.open(stream=sys.stdin.buffer.read(),filetype="pdf"); print(" ".join(page.get_text() for page in doc))'
    ],{input:await pdf.body(),encoding:'utf8',env:{...process.env,PYTHONIOENCODING:'utf-8'}});
    for(const [label,value] of Object.entries({...totals,'Inventory valuation':'INR 1,35,001.62'})){
      assert.ok(content.includes(label+': '+value),label);
    }
  }
  await page.getByRole('link',{name:'This week'}).click();
  await page.waitForURL(/reports\?from=/,{timeout:5000});
  await page.goto(origin+'/admin/orders/1');
  await page.locator('select[name=fulfilment]').selectOption('processing');
  await page.getByRole('button',{name:'Update order'}).click();
  await page.waitForLoadState('networkidle');
  assert.equal(await page.locator('select[name=fulfilment]').inputValue(),'processing');
  await page.goto(origin+'/admin/products/new');
  await page.waitForLoadState('networkidle');
  await page.getByLabel('Product name',{exact:true}).fill('Browser camera flow fixture');
  await page.getByLabel('Fixed price in INR').fill('6789.12');
  const draft=await page.evaluate(()=>sessionStorage.getItem('varsha.new-product.description'));
  assert.ok(draft.includes('Browser camera flow fixture')&&!draft.includes('6789.12'));
  await page.reload();
  await page.getByText(/Restored descriptive text/).waitFor({timeout:5000});
  assert.equal(await page.getByLabel('Product name',{exact:true}).inputValue(),'Browser camera flow fixture');
  await page.getByLabel('Fixed price in INR').fill('1299.50');
  await page.getByLabel('Variants and stock').fill('Standard | 4');
  const chartPath=join(folder,'colour-chart.png');
  const patches=[[55,62,74],[180,184,190],[209,162,94],[235,230,225]];
  const pixels=Buffer.alloc(1600*1000*3);
  const strip=Buffer.alloc(1600*3);
  patches.forEach((rgb,index)=>strip.fill(Buffer.from(rgb),index*1200,(index+1)*1200));
  pixels.fill(strip);
  const green=Buffer.from([5,205,12]);
  for(let y=0;y<1000;y++){
    const row=pixels.subarray(4800*y,4800*(y+1));
    if(y<100||y>=900) row.fill(green);
    else {row.fill(green,0,300);row.fill(green,4500);}
  }
  for(let y=40;y<100;y++) pixels.fill(245,(1600*y+500)*3,(1600*y+501)*3);
  green.copy(pixels,(1600*400+400)*3);
  await sharp(pixels,{raw:{width:1600,height:1000,channels:3}}).png().toFile(chartPath);
  const camera=page.getByLabel('Take photo');
  assert.equal(await camera.getAttribute('capture'),'environment');
  await camera.setInputFiles('public/catalogue/8.jpg');
  const firstPhoto=page.getByRole('group',{name:'Photo 1 of 1'});
  await firstPhoto.waitFor({timeout:5000});
  await camera.setInputFiles([]);
  assert.ok(await firstPhoto.isVisible());
  await firstPhoto.getByRole('button',{name:'Remove',exact:true}).click();
  await page.locator('input[capture]:focus').waitFor({state:'attached',timeout:5000});
  await page.getByLabel('Choose from gallery').setInputFiles([fixture||'public/catalogue/8.jpg',chartPath]);
  await page.getByRole('button',{name:'Rotate',exact:true}).nth(1).waitFor();
  const cutout=page.getByRole('button',{name:'Remove green screen',exact:true});
  await cutout.first().click();
  await page.getByText(/Photo unchanged/).waitFor({timeout:5000});
  await cutout.nth(1).click();
  await page.getByRole('button',{name:'Restore background'}).click();
  await cutout.nth(1).click();
  await page.getByRole('link',{name:'Inspect full size'}).waitFor();
  await page.getByRole('button',{name:'Rotate',exact:true}).first().click();
  await page.locator('[data-photo="0"] [data-edit="rotate"]:focus').waitFor({timeout:5000});
  await page.getByRole('button',{name:'Rotate',exact:true}).first().locator('xpath=..').locator('button:enabled').first().waitFor();
  await page.getByRole('button',{name:'Square crop',exact:true}).first().click();
  await page.getByRole('button',{name:'Undo crop',exact:true}).waitFor();
  await page.route('**/api/admin/product',async route=>{
    await delay(350);
    await route.abort();
  },{times:1});
  await page.getByRole('button',{name:'Create product'}).click();
  await page.locator('progress').waitFor({timeout:3000});
  await page.getByText('Connection lost. Check your connection and submit the form again.').waitFor();
  assert.equal(await page.getByLabel('Product name',{exact:true}).inputValue(),'Browser camera flow fixture');
  await page.getByRole('button',{name:'Create product'}).click();
  await page.waitForURL(/\/admin\/products\/\d+$/);
  const edit=page.url();
  await page.getByRole('link',{name:'Preview product'}).click();
  assert.equal(await page.locator('.photo-admin img').count(),2);
  for (const image of await page.locator('.photo-admin img').all())
    assert.ok(await image.evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));
  await page.goto(edit);
  await page.waitForLoadState('networkidle');
  const guardActive=()=>page.evaluate(()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true})));
  const nameField=page.getByLabel('Product name',{exact:true});
  const originalName=await nameField.inputValue();
  assert.equal(await guardActive(),false);
  await nameField.fill('Unsaved edit');
  await page.getByText('Unsaved product changes.',{exact:false}).waitFor();
  assert.equal(await guardActive(),true);
  const dialogPromise=page.waitForEvent('dialog',{timeout:5000});
  const leave=page.locator('a[href="/admin/products"]').last().click({noWaitAfter:true});
  const warning=await dialogPromise;
  assert.equal(warning.type(),'beforeunload');
  await warning.dismiss();
  await leave;
  assert.equal(await nameField.inputValue(),'Unsaved edit');
  await nameField.fill(originalName);
  assert.equal(await guardActive(),false);
  const priceField=page.getByLabel('Fixed price in INR');
  const priorPrice=await priceField.inputValue();
  await priceField.fill('1444');
  assert.equal(await guardActive(),true);
  await priceField.fill(priorPrice);
  assert.equal(await guardActive(),false);
  if (process.env.VARSHA_MP4_FIXTURE) {
    for(const slot of [1,2]){
      assert.equal(await page.getByLabel('Video position').inputValue(),String(slot));
      await page.getByLabel('Upload or replace MP4').setInputFiles(process.env.VARSHA_MP4_FIXTURE);
      await Promise.all([page.waitForNavigation(),page.getByRole('button',{name:'Save video'}).click()]);
      assert.equal(await page.locator('video.product-video').count(),slot);
    }
    await Promise.all([page.waitForNavigation(),page.getByRole('button',{name:'Move video 2 earlier'}).click()]);
  }
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('varsha.new-product.description')),null);
  await page.locator('select[name=status]').selectOption('published');
  await Promise.all([page.waitForResponse(response=>response.url().endsWith('/api/admin/product')&&response.status()===303),page.getByRole('button',{name:'Save product'}).click()]);
  await page.goto(origin+'/admin/products');
  const productRows=page.locator('.list article');
  const rowCount=await productRows.count();
  assert.ok(rowCount>=40);
  const sku=(await productRows.filter({hasText:'Browser camera flow fixture'}).locator('label.check').innerText()).trim();
  assert.ok(sku);
  for(const query of ['CAMERA flow fixture',sku,'no-such-product-012345']){
    await page.getByLabel('Find product').fill(query);
    const started=Date.now();
    await Promise.all([page.waitForNavigation(),page.locator('form[action="/admin/products"] button').click()]);
    const ms=Date.now()-started;
    console.log('Local product search',rowCount,'rows',ms,'ms');
    if(query.startsWith('no-such')) {
      assert.equal(await productRows.count(),0);
      assert.equal(await page.locator('form[action="/api/admin/bulk-collection"]').count(),0);
      await page.getByRole('link',{name:'Clear search'}).click();
      await page.waitForURL(origin+'/admin/products');
      assert.equal(await productRows.count(),rowCount);
    }
    else {
      assert.equal(await productRows.count(),1);
      assert.match(await productRows.innerText(),/Browser camera flow fixture/);
    }
  }
  async function checkReadable(locator) {
    await locator.scrollIntoViewIfNeeded({timeout:5000});
    assert.ok(await locator.evaluate(el=>{
      const rect=el.getBoundingClientRect();
      return el.innerText.trim() && rect.left>=-1 && rect.right<=innerWidth+1 &&
        rect.top>=-1 && rect.bottom<=innerHeight+1 && el.scrollWidth<=el.clientWidth+1 &&
        el.scrollHeight<=el.clientHeight+1 && el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
    }),String(locator)+' clipped or obscured on '+page.url());
  }
  const checkedLinks=new Set();
  let viewportChecks=0;
  const editor=new URL(edit).pathname;
  for (const width of [320,375,390,430,768,1024,1440,1920]) {
    await page.setViewportSize({width,height:900});
    for (const path of ['/admin/products/new','/admin/products','/products/browser-camera-flow-fixture','/admin','/admin/settings','/admin/reports','/admin/orders','/admin/categories','/admin/inventory','/admin/security','/','/collections',
      '/admin/account','/admin/privacy','/admin/suppliers','/admin/pricing','/admin/orders/1',editor,editor.replace('/products/','/preview/'),
      '/contact','/about','/faq','/policies/shipping','/policies/returns','/policies/privacy','/cart','/checkout','/wishlist',
      '/collections/rings','/search?q=ring','/bestsellers','/new-arrivals']) {
      const response=await page.goto(origin+path);
      assert.ok(response.ok(),path+' '+response.status());
      viewportChecks++;
      if(width===320){
        assert.deepEqual(await page.locator('link[rel="manifest"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),
          [path.startsWith('/admin')?'/varsha-admin.webmanifest':'/varsha-silver.webmanifest'],path);
        assert.equal(await page.locator('main').count(),1,path);
        assert.equal(await page.locator('img:not([alt])').count(),0,path+' missing alt');
        const unnamed=await page.locator('button,a[href],input:not([type=hidden]),select,textarea').evaluateAll(nodes=>nodes
          .filter(n=>n.getClientRects().length && !n.textContent.trim() && !n.getAttribute('aria-label') &&
            !n.getAttribute('aria-labelledby') && !n.labels?.length && !n.querySelector('img[alt]') && !n.title)
          .map(n=>n.tagName+' '+(n.name||n.className)));
        assert.deepEqual(unnamed,[],path+' unnamed controls '+unnamed.join(','));
        const links=await page.locator('a[href]').evaluateAll(nodes=>nodes.map(a=>a.href));
        for(const url of links){
          const target=new URL(url);
          if(target.origin!==origin||target.pathname.startsWith('/api/')||checkedLinks.has(url))continue;
          checkedLinks.add(url);
          const result=await page.request.get(url);
          assert.ok(result.ok(),target.pathname+' '+result.status());
          await result.dispose();
        }
        if(path==='/admin/account'){
          await page.getByRole('button',{name:'Show passwords'}).click();
          assert.equal(await page.locator('[name=password]').getAttribute('type'),'text');
          await page.getByRole('button',{name:'Hide passwords'}).click();
        }
      }
      if (path.startsWith('/products/')) await page.getByRole('heading',{name:'Browser camera flow fixture'}).waitFor();
      const dimensions=await page.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);
      assert.ok(dimensions[1]<=dimensions[0]+1, 'Horizontal overflow at '+width+' on '+path+' ('+dimensions.join('/')+')');
      if (width>375) continue;
      if (path==='/admin/reports') {
        await checkReadable(page.locator('.metrics > div').last());
        await page.getByText('Download PDF report').tap({trial:true,timeout:5000});
      } else if (path==='/admin/inventory') {
        await checkReadable(page.locator('.list article').filter({hasText:'Mobile receipt'}).locator('time'));
        await page.getByRole('button',{name:'Receive stock'}).tap({trial:true,timeout:5000});
      } else if (path==='/admin/orders') {
        await checkReadable(page.locator('.list article small').last());
        await page.getByRole('link',{name:'VS-BROWSER-PRINT'}).tap({timeout:5000});
        await page.waitForURL(origin+'/admin/orders/1',{timeout:5000});
      }
    }
  }
  for (const [width,height] of [[768,1024],[1366,768],[1920,1080]]) {
    const device=await browser.newPage({viewport:{width,height},isMobile:width===768,hasTouch:width===768});
    try {
      await device.context().addCookies(await page.context().cookies(origin));
      await device.goto(origin+'/admin/products');
      const search=device.getByLabel('Find product');
      if(width===768) await search.tap();
      else await search.click();
      await device.keyboard.type(sku);
      await Promise.all([device.waitForNavigation(),device.keyboard.press('Enter')]);
      const result=device.locator('.list article');
      assert.equal(await result.count(),1);
      assert.match(await result.innerText(),/Browser camera flow fixture/);
      const edit=result.locator('a[href^="/admin/products/"]').first();
      if(width===768) await edit.tap({timeout:5000});
      else await edit.click({timeout:5000});
      await device.waitForURL(/\/admin\/products\/\d+$/,{timeout:5000});
      assert.equal(await device.locator('input[name="name"]').inputValue(),'Browser camera flow fixture');
      assert.ok(await device.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    } finally {
      await device.close();
    }
  }
  if (process.env.VARSHA_MP4_FIXTURE) {
    await page.goto(origin+'/products/browser-camera-flow-fixture');
    const players=page.locator('video.product-video');
    assert.equal(await players.count(),2);
    for(const player of await players.all()){
      assert.ok(await player.evaluate(async video=>{
        video.muted=true;
        await video.play();
        const playable=video.videoWidth>0&&video.duration>0&&!video.paused;
        video.pause();
        return playable;
      }));
    }
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin+'/products/browser-camera-flow-fixture');
  await page.waitForLoadState('networkidle');
  const zoom=page.locator('a[aria-label^="View larger"]').first();
  await zoom.click();
  const gallery=page.locator('dialog.gallery-dialog[open]');
  await gallery.waitFor({timeout:5000});
  await page.keyboard.press('ArrowRight');
  await gallery.getByText('2 / 2',{exact:true}).waitFor({timeout:5000});
  const detail=gallery.locator('.gallery-viewport img');
  await detail.evaluate(img=>img.decode());
  const detailUrl=await detail.getAttribute('src');
  assert.match(detailUrl,/^\/api\/photo\/\d+$/);
  const full=await page.request.get(origin+detailUrl);
  const chart=sharp(await full.body());
  const rgba=await chart.clone().ensureAlpha().raw().toBuffer();
  const alpha=(x,y)=>rgba[(1600*y+x)*4+3];
  assert.equal(alpha(0,0),0);
  assert.equal(alpha(499,60),0);
  assert.equal(alpha(500,60),255);
  assert.equal(alpha(501,60),0);
  assert.equal(alpha(400,400),255);
  console.log('Exterior transparency, single-pixel highlight and enclosed green detail passed after upload');
  const decoded=await chart.removeAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(decoded.info.width,1600);
  assert.equal(decoded.info.height,1000);
  const deviations=patches.map((rgb,i)=>Math.max(...rgb.map((v,c)=>Math.abs(decoded.data[(500*1600+200+i*400)*3+c]-v))));
  console.log('Maximum RGB deviations at four chart centres',deviations);
  assert.ok(deviations.every(value=>value<=8));
  const thumbnail=await page.request.get(origin+detailUrl+'/thumb');
  assert.equal((await sharp(await thumbnail.body()).metadata()).width,480);
  for(const width of [320,390,768]){
    await page.setViewportSize({width,height:700});
    await gallery.getByRole('button',{name:'View actual size'}).tap();
    await gallery.getByRole('button',{name:'Fit to screen'}).waitFor();
    assert.ok(await detail.evaluate(img=>{
      const box=img.parentElement;
      return img.clientWidth===img.naturalWidth&&box.scrollLeft>0&&box.scrollTop>0&&box===document.activeElement;
    }));
    await gallery.getByRole('button',{name:'Fit to screen'}).tap();
    await gallery.getByRole('button',{name:'View actual size'}).waitFor();
    assert.ok(await detail.evaluate(img=>img.clientWidth<=img.parentElement.clientWidth&&img.clientHeight<=img.parentElement.clientHeight));
  }
  await page.setViewportSize({width:390,height:844});
  await gallery.getByRole('button',{name:'View actual size'}).click();
  await gallery.getByRole('button',{name:'Previous'}).click();
  await gallery.getByText('1 / 2',{exact:true}).waitFor();
  assert.ok(await gallery.getByRole('button',{name:'View actual size'}).isVisible());
  await page.keyboard.press('Escape');
  await page.locator('dialog.gallery-dialog').waitFor({state:'hidden'});
  assert.equal(await zoom.evaluate(node=>node===document.activeElement),true);
  const bottom=page.getByRole('navigation',{name:'Mobile shortcuts'});
  await bottom.getByRole('link',{name:'Shop'}).click();
  await page.waitForURL(origin+'/collections');
  await page.waitForLoadState('networkidle');
  await page.locator('.mobile-shop-menu summary').click();
  await page.locator('dialog.navigation-drawer[open]').waitFor({timeout:5000});
  await page.keyboard.press('Escape');
  await page.goto(origin+'/');
  await page.getByRole('button',{name:'ગુજરાતી'}).click();
  await page.getByRole('button',{name:'English'}).waitFor({timeout:5000});
  for (const width of [320,375]) {
    await page.setViewportSize({width,height:480});
    await page.goto(origin+'/');
    await checkReadable(page.locator('.announcement span[lang="gu"]'));
    for(const link of await bottom.locator('a').all()) await checkReadable(link);
    await page.getByLabel('ઘરેણાં શોધો').fill('ચાંદીની વીંટી');
    await page.keyboard.press('Enter');
    await page.waitForURL(/\/search\?/,{timeout:5000});
    assert.equal(new URL(page.url()).searchParams.get('q'),'ચાંદીની વીંટી');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('navigation',{name:'ઝડપી લિંક્સ'}).getByRole('link',{name:'ખરીદી'}).click();
  await page.getByRole('heading',{name:'કલેક્શન',exact:true}).waitFor({timeout:5000});
  await page.getByRole('button',{name:'English'}).click();
  await page.getByRole('heading',{name:'Collections',exact:true}).waitFor({timeout:5000});
  await page.goto(origin+'/products/moonstone-ring');
  const history=page.getByRole('heading',{name:'Recently viewed'});
  await history.waitFor();
  assert.equal(await page.getByRole('link',{name:'Browser camera flow fixture',exact:true}).count(),1);
  await page.getByRole('button',{name:'Clear recently viewed'}).click();
  await history.waitFor({state:'hidden'});
  await page.goto(origin+'/order-confirmation/'+receiptSecret);
  await page.getByText('Request access, correction or deletion of order data').click();
  const sendRequest=page.getByRole('button',{name:'Send request'});
  let releaseRequest;
  const pause=new Promise(resolve=>{releaseRequest=resolve;});
  await page.route('**/api/privacy/request',async route=>{
    await pause;
    await route.fulfill({status:503,body:'Unavailable'});
  },{times:1});
  try {
    await sendRequest.click();
    await page.getByText('Sending your request…').waitFor({timeout:4000});
    assert.ok(await sendRequest.isDisabled());
  } finally {releaseRequest();}
  await page.getByText(/Could not submit your request/).waitFor({timeout:5000});
  assert.ok(await sendRequest.isEnabled());
  const [ticket]=await Promise.all([
    page.waitForResponse(r=>r.url()===origin+'/api/privacy/request',{timeout:7000}),
    page.getByRole('button',{name:'Send request'}).click()
  ]);
  assert.equal(ticket.status(),200,'Receipt privacy request must work with browser-generated Origin');
  const requestHeaders=await ticket.request().allHeaders();
  assert.equal(requestHeaders.origin,origin);
  assert.ok(!String(requestHeaders.referer).includes(receiptSecret));
  await page.getByText('Your request has been recorded.').waitFor({timeout:5000});
  assert.ok(await sendRequest.isDisabled());
  await page.locator('details[open] summary').filter({hasText:'Request access'}).click();
  await page.evaluate(()=>{window.print=()=>{document.body.dataset.printRequested='yes';};});
  await page.getByRole('button',{name:'Print receipt'}).click();
  assert.equal(await page.locator('body').getAttribute('data-print-requested'),'yes');
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('.shophead').isVisible(),false);
  assert.equal(await page.getByRole('heading',{name:'Order summary'}).isVisible(),true);
  await page.emulateMedia({media:'screen'});
  await page.goto(origin+'/admin');
  await page.locator('.adminmain').waitFor();
  const testDb=new DatabaseSync(env.SHOP_DB);
  try { testDb.prepare('UPDATE sessions SET expires=?').run(Date.now()+3000); }
  finally { testDb.close(); }
  await page.reload();
  await page.locator('.adminmain').waitFor({timeout:2500});
  await page.waitForURL(origin+'/admin/login',{timeout:8000});
  for(const width of [320,375,390,430,768,1024,1440,1920]){
    await page.setViewportSize({width,height:720});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.ok(await page.getByRole('button',{name:'Sign in'}).isVisible());
    viewportChecks++;
  }
  assert.deepEqual(pageErrors,[]);
  console.log('Edge browser: owner sign-in, '+(fixture?'HEIC + PNG':'JPEG + PNG')+' batch, rotate, crop, retry, preview, publish, print receipt, recently viewed, '+(process.env.VARSHA_MP4_FIXTURE?'MP4 playback, ':'')+'and '+viewportChecks+' viewport checks passed. Links: '+checkedLinks.size);
} finally {
  if (browser) await browser.close();
  if (server && server.exitCode===null) {
    const closed=once(server,'close');
    server.kill();
    await closed;
  }
  rmSync(folder,{recursive:true,force:true,maxRetries:8,retryDelay:150});
}
