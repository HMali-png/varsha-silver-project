import { once } from 'node:events';
import { createServer } from 'node:net';
import { codeForStep, generateTotpSecret } from '../lib/totp.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

test('owner uploads and publishes a ring, shoppers manage a bag, and checkout preserves stock and order history', { timeout: 120000 }, async () => {
  const socket=createServer().listen(0,'127.0.0.1');
  await once(socket,'listening');
  const port=String(socket.address().port);
  await new Promise(resolve=>socket.close(resolve));
  const origin='http://localhost:'+port;
  const folder = mkdtempSync(join(tmpdir(), 'varsha-shop-'));
  const env = { ...process.env, SHOP_DB: join(folder,'business.sqlite'), SHOP_DEMO_DB: join(folder,'shop.sqlite'), SHOP_ORIGIN: origin, SHOP_CHECKOUT_MODE:'demo', SHOP_TOTP_KEY:randomBytes(32).toString('hex'), OWNER_PASSWORD: randomBytes(20).toString('hex') };
  const cli=(...args)=>execFileSync(process.execPath,['scripts/shop.mjs',...args],{env});
  cli('seed');
  cli('owner','owner@example.invalid');
  let server;
  const owner=new Map();
  const shopper=new Map();
  const send=async(jar,path,fields)=>{
    const headers={cookie:[...jar].map(([key,value])=>key+'='+value).join('; '),origin};
    const response=await fetch(origin+path,{headers,method:fields?'POST':'GET',body:fields instanceof FormData?fields:fields?new URLSearchParams(fields):undefined,redirect:'manual',signal:AbortSignal.timeout(5000)});
    for (const cookie of response.headers.getSetCookie()) {
      const [key,value]=cookie.split(';')[0].split('=');
      jar.set(key,value);
    }
    return response;
  };
  const body=async(jar,path)=>{
    const response=await send(jar,path);
    assert.equal(response.status,200,path);
    return response.text();
  };
  const location=(response)=>new URL(response.headers.get('location'),origin).pathname;
  const upload=(fields,bytes,name,type)=>{
    const form=new FormData();
    for (const [key,value] of Object.entries(fields)) form.append(key,value);
    form.append('image',new Blob([bytes],{type}),name);
    return form;
  };
  const start=async()=>{
    server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',port],{env,stdio:'ignore'});
    for (let attempt=0;;attempt++) {
      try { await body(shopper,'/'); break; }
      catch(error) { if (attempt===80) throw error; await delay(250); }
    }
  };
  const stop=async()=>{
    if (!server || server.exitCode!==null || server.signalCode!==null) return;
    const closed=new Promise(resolve=>server.once('close',resolve));
    server.kill();
    await closed;
  };
  try {
    await start();
    const loginPage=await send(owner,'/admin/login');
    assert.equal(loginPage.status,200);
    assert.equal(loginPage.headers.get('referrer-policy'),'same-origin');
    assert.match(await loginPage.text(),/action="\/api\/admin\/login"/);
    const credentials={email:'owner@example.invalid',password:env.OWNER_PASSWORD};
    const ipv4='http://127.0.0.1:'+port;
    const aliasLogin=await fetch(ipv4+'/api/admin/login',{
      method:'POST',headers:{origin:ipv4},body:new URLSearchParams(credentials),redirect:'manual'
    });
    assert.equal(aliasLogin.status,303);
    assert.equal(new URL(aliasLogin.headers.get('location'),ipv4).href,ipv4+'/admin');
    for (const sender of [ipv4,'http://localhost:'+String(Number(port)+1),'https://localhost:'+port,'null',undefined]) {
      const rejected=await fetch(origin+'/api/admin/login',{
        method:'POST',headers:sender?{origin:sender}:{},body:new URLSearchParams(credentials),redirect:'manual'
      });
      assert.equal(rejected.status,403);
      assert.equal(rejected.headers.get('set-cookie'),null);
    }
    assert.equal(location(await send(owner,'/api/admin/login',credentials)),'/admin');
    const editor=await body(owner,'/admin/products/new');
    assert.match(editor,/enctype="multipart\/form-data"/i);
    assert.match(editor,/capture="environment"/);
    assert.match(editor,/type="file"[^>]+multiple/i);
    assert.match(editor,/Save &amp; add next product/);
    assert.match(editor,/name="imageAlt"/);
    const product={name:'Acceptance Moon Ring',category:'rings',description:'A fixture for preview and checkout.',price:'1500',status:'draft',variants:'12 | 2\n14 | 2',back:'/admin/products/new'};
    const ignored=await send(owner,'/api/admin/product',upload({...product,name:'Failed image fixture'},'invalid bytes','bad.png','image/png'));
    assert.equal(location(ignored),product.back);
    assert.match(new URL(ignored.headers.get('location'),origin).searchParams.get('error'),/image could not be read/);
    assert.doesNotMatch(await body(owner,'/admin/products'),/Failed image fixture/);

    const batch=upload({...product,name:'Batch photo fixture',next:'1',creationRequest:randomBytes(32).toString('hex')},readFileSync('public/catalogue/8.jpg'),'front.jpg','image/jpeg');
    batch.append('image',new Blob([readFileSync('public/catalogue/9.jpg')],{type:'image/jpeg'}),'side.jpg');
    assert.equal((await send(owner,'/api/admin/product',batch)).headers.get('location'),origin+'/admin/products/new?saved=1');
    assert.equal((await send(owner,'/api/admin/product',batch)).headers.get('location'),origin+'/admin/products/new?saved=1');
    const batchProducts=await body(owner,'/admin/products');
    assert.equal((batchProducts.match(/>Batch photo fixture</g)||[]).length,1);
    const batchId=batchProducts.match(/href="\/admin\/products\/(\d+)">Batch photo fixture/)[1];
    const batchPreview=await body(owner,'/admin/preview/'+batchId);
    assert.equal([...batchPreview.matchAll(/src="\/api\/photo\/\d+"/g)].length,2);
    assert.match(await body(shopper,'/robots.txt'),/Disallow: \//);
    const ratePage=await body(owner,'/admin/pricing?rate=100');
    const revisionFor=html=>html.match(/name="revision" value="([a-f0-9]{64})"/)[1];
    assert.equal(location(await send(owner,'/api/admin/silver-rate',{rate:'100',confirm:'1',revision:revisionFor(ratePage)})),'/admin/pricing');
    const silverEdit=location(await send(owner,'/api/admin/product',{...product,name:'Silver pricing fixture',pricingMode:'silver',grossWeight:'11',netWeight:'10',purity:'92.5',makingMode:'percent',making:'10',extra:'5',discount:'2',tax:'3'}));
    const silverId=silverEdit.split('/').at(-1);
    assert.match(await body(owner,'/admin/preview/'+silverId),/1,051.12/);
    const nextRate=await body(owner,'/admin/pricing?rate=200');
    assert.match(nextRate,/2,099.14/);
    assert.equal(location(await send(owner,'/api/admin/silver-rate',{rate:'200',confirm:'1',revision:revisionFor(nextRate)})),'/admin/pricing');
    assert.match(await body(owner,'/admin/preview/'+silverId),/2,099.14/);
    const silverEditor=await body(owner,silverEdit);
    await send(owner,'/api/admin/product',{...product,id:silverId,name:'Silver pricing fixture',pricingMode:'silver',grossWeight:'11',
      netWeight:'10',purity:'92.5',makingMode:'percent',making:'10',extra:'5',discount:'2',tax:'3',
      status:'published',purchaseCost:'0',revision:revisionFor(silverEditor)});
    const showPrice={back:'/admin/settings',showPriceBreakdown:'on',whatsapp:'919999999999'};
    assert.equal(location(await send(owner,'/api/admin/settings',showPrice)),showPrice.back);
    const transparent=await body(shopper,'/products/silver-pricing-fixture');
    assert.match(transparent,/Price breakdown/);
    assert.match(transparent,/Making charges/);
    assert.match(transparent,/https:\/\/wa.me\/919999999999\?text=/);
    assert.doesNotMatch(transparent,/wa.me[^"]*localhost/);
    assert.match(await body(shopper,'/contact'),/WhatsApp the showroom/);
    await send(owner,'/api/admin/settings',{back:'/admin/settings'});
    const csvRequest=randomBytes(32).toString('hex');
    const csv=(contents, request=csvRequest)=>{
      const form=new FormData();
      for (const [name,value] of Object.entries({request,back:'/admin/products',confirm:'1'})) form.set(name,value);
      form.set('catalogue',new Blob([contents],{type:'text/csv'}),'catalogue.csv');
      return form;
    };
    const csvHeader='name,category,price,size,stock,description\r\n';
    const batchCsv=csvHeader+'"CSV ""Silver"" fixture",rings,139.50,Standard,3,"A description, with a comma"\r\n';
    const invalidCsv=await send(owner,'/api/admin/import-products',csv(batchCsv+'Invalid fixture,rings,1,Standard,-1,invalid\r\n',randomBytes(32).toString('hex')));
    assert.match(decodeURIComponent(invalidCsv.headers.get('location')),/CSV record 3/);
    assert.doesNotMatch(await body(owner,'/admin/products?q=CSV'),/139.50/);
    for (let retry=0;retry<2;retry++)
      assert.equal(location(await send(owner,'/api/admin/import-products',csv(batchCsv))),'/admin/products');
    const catalogueExport=await send(owner,'/api/admin/catalogue.csv');
    assert.match(catalogueExport.headers.get('content-type'),/text\/csv/);
    const exported=await catalogueExport.text();
    assert.equal((exported.match(/CSV ""Silver"" fixture/g)||[]).length,1);
    assert.match(exported,/"A description, with a comma","VS-\d+","draft"/);
    assert.equal((await send(shopper,'/api/admin/catalogue.csv')).status,401);
    const supplierPath='/admin/suppliers';
    assert.equal(location(await send(owner,'/api/admin/supplier',{name:'Fixture Metal Supply',contact:'Private contact fixture',back:supplierPath})),supplierPath);
    const suppliers=await body(owner,supplierPath);
    const supplierId=suppliers.match(/name="id" value="(\d+)"/)[1];
    product.purchaseCost='827.53';
    product.storageLocation='Private rack fixture';
    product.supplier=supplierId;
    const coverAlt='Acceptance ring on velvet';
    const edit=location(await send(owner,'/api/admin/product',upload({...product,imageAlt:coverAlt},readFileSync('public/catalogue/8.jpg'),'ring.jpg','image/jpeg')));
    const id=edit.split('/').at(-1);
    assert.match(id,/^\d+$/);
    assert.match(await body(owner,edit),/Acceptance ring on velvet/);
    const preview=await body(owner,'/admin/preview/'+id);
    assert.match(preview,/Acceptance ring on velvet/);
    const photoPath=preview.match(/src="(\/api\/photo\/\d+)"/)[1];
    const privateImage=await send(owner,photoPath);
    assert.equal(privateImage.status,200);
    assert.equal(privateImage.headers.get('content-type'),'image/webp');
    const coverBytes=Buffer.from(await privateImage.arrayBuffer());
    assert.ok(coverBytes.length>0);
    assert.equal((await send(shopper,photoPath)).status,404);

    const secondPhoto=upload({id,back:edit,alt:'Acceptance second angle',position:'1'},readFileSync('public/catalogue/9.jpg'),'side.jpg','image/jpeg');
    assert.equal(location(await send(owner,'/api/admin/photo',secondPhoto)),edit);
    assert.equal(location(await send(owner,'/api/admin/photo',secondPhoto)),edit);
    const gallery=await body(owner,'/admin/preview/'+id);
    const galleryUrls=[...gallery.matchAll(/<img[^>]+src="(\/api\/photo\/\d+)"/g)].map(match=>match[1]);
    assert.equal(galleryUrls.length,2);
    assert.equal(galleryUrls[0],photoPath);
    const secondId=galleryUrls[1].split('/').at(-1);
    await send(owner,'/api/admin/photo',{id,photo:secondId,back:edit,alt:'Acceptance side view',position:'0',cover:'on'});
    const updated=await body(owner,'/admin/preview/'+id);
    assert.equal(updated.match(/<img[^>]+src="(\/api\/photo\/\d+)"/)[1],galleryUrls[1]);
    assert.match(updated,/Acceptance side view/);
    await stop();
    await start();
    const restoredImage=await send(owner,photoPath);
    assert.equal(restoredImage.status,200);
    assert.deepEqual(Buffer.from(await restoredImage.arrayBuffer()),coverBytes);
    assert.match(await body(owner,'/admin/preview/'+id),/Acceptance side view/);
    const replace=upload({id,photo:secondId,back:edit},readFileSync('public/catalogue/10.jpg'),'replacement.jpg','image/jpeg');
    const beforeReplacement=Buffer.from(await (await send(owner,galleryUrls[1])).arrayBuffer());
    assert.equal(location(await send(owner,'/api/admin/replace-photo',replace)),edit);
    assert.notDeepEqual(Buffer.from(await (await send(owner,galleryUrls[1])).arrayBuffer()),beforeReplacement);
    assert.equal((await send(shopper,'/api/admin/replace-photo',replace)).status,401);
    const replaced=await body(owner,'/admin/preview/'+id);
    assert.match(replaced,/Acceptance side view/);
    assert.equal(replaced.match(/<img[^>]+src="(\/api\/photo\/\d+)"/)[1],galleryUrls[1]);
    product.id=id;
    product.status='published';
    product.collection='wedding';
    product.back=edit;
    const revision=async()=> (await body(owner,edit)).match(/name="revision" value="([a-f0-9]{64})"/)[1];
    product.revision=await revision();
    await send(owner,'/api/admin/product',product);
    assert.equal((await send(shopper,photoPath)).status,200);
    const collection=await body(shopper,'/collections/rings');
    assert.match(collection,/Acceptance Moon Ring/);
    assert.match(collection,/Acceptance side view/);
    assert.match(await body(shopper,'/search?q=acceptance&min=1400&max=1600&size=12&stock=1'),/Acceptance Moon Ring/);
    assert.doesNotMatch(await body(shopper,'/search?q=acceptance&min=1600&size=12'),/Acceptance Moon Ring/);
    assert.doesNotMatch(await body(shopper,'/search?q=acceptance&size=999'),/Acceptance Moon Ring/);
    for (const special of ['wedding','festival','gifts']) {
      product.collection=special;
      product.revision=await revision();
      await send(owner,'/api/admin/product',product);
      assert.match(await body(shopper,'/edits/'+special),/Acceptance Moon Ring/);
    }
    product.revision=await revision();
    const url='/products/acceptance-moon-ring';
    const html=await body(shopper,url);
    assert.doesNotMatch(html,/Fixture Metal Supply|Private rack fixture|827.53/);
    assert.match(await body(owner,edit),/Private rack fixture/);
    const valuation=await body(owner,'/admin/reports');
    assert.match(valuation,/Inventory value at recorded purchase cost/);
    assert.match(valuation,/3,310\.12/);

    assert.match(html,/class="shop-dialog gallery-dialog"/);
    assert.match(html,/View larger: Acceptance side view/);
    const size12=html.match(/<option value="(\d+)">12<\/option>/)[1];
    const size14=html.match(/<option value="(\d+)">14<\/option>/)[1];
    await send(shopper,'/api/bag/add',{variant:size12,quantity:1,back:url});
    await send(shopper,'/api/bag/add',{variant:size14,quantity:1,back:url});
    const twoSizes=await body(shopper,'/cart');
    assert.equal((twoSizes.match(/<article class="bagline">/g)||[]).length,2);
    assert.match(twoSizes,/aria-label="Shopping bag, 2 items"/);
    assert.equal((twoSizes.match(/<li class="bag-drawer-line">/g)||[]).length,2);
    assert.match(twoSizes,/\u20b93,000/);
    await send(shopper,'/api/bag/set',{variant:size14,quantity:2,back:'/cart'});
    assert.match(await body(shopper,'/cart'),/\u20b94,500/);
    await send(shopper,'/api/bag/set',{variant:size14,quantity:0,back:'/cart'});
    assert.equal(((await body(shopper,'/cart')).match(/<article class="bagline">/g)||[]).length,1);

    assert.match(await body(shopper,'/search?q=payal'),/Fine Bead Payal/);
    const payal=await body(shopper,'/products/fine-bead-payal');
    const savedId=payal.match(/action="\/api\/wishlist\/toggle"[^>]*><input type="hidden" name="id" value="(\d+)"/)[1];
    await send(shopper,'/api/wishlist/toggle',{id:savedId,back:'/wishlist'});
    assert.match(await body(shopper,'/wishlist'),/Fine Bead Payal/);
    await send(shopper,'/api/wishlist/toggle',{id:savedId,back:'/wishlist'});
    assert.doesNotMatch(await body(shopper,'/wishlist'),/Fine Bead Payal/);

    product.variants='12 | 0\n14 | 2';
    await send(owner,'/api/admin/product',product);
    const blocked=await send(shopper,'/api/checkout/place',{mode:'demo',request:randomBytes(32).toString('hex'),name:'Demo Buyer',email:'buyer@example.invalid',phone:'9876543210',address:'Example road',city:'Ahmedabad',state:'Gujarat',pin:'380049'});
    assert.match(blocked.headers.get('location'),/Stock%20changed/);
    assert.match((await send(shopper,'/api/bag/add',{variant:size12,quantity:1,back:url})).headers.get('location'),/no%20longer%20available/);
    await send(shopper,'/api/bag/set',{variant:size12,quantity:0,back:'/cart'});
    await send(shopper,'/api/bag/add',{variant:size14,quantity:1,back:url});
    const quickRevision=await revision();
    assert.equal(location(await send(owner,'/api/admin/quick-stock',{id,variant:size14,stock:'1',reason:'Physical count fixture',revision:quickRevision,back:edit})),edit);
    assert.match(await body(owner,edit),/Physical count fixture/);
    const duplicateForm={id,confirm:'1',request:randomBytes(32).toString('hex'),back:edit};
    const copied=location(await send(owner,'/api/admin/duplicate-product',duplicateForm));
    assert.notEqual(copied,edit);
    assert.equal(location(await send(owner,'/api/admin/duplicate-product',duplicateForm)),copied);
    const copyPreview=await body(owner,'/admin/preview/'+copied.split('/').at(-1));
    assert.match(copyPreview,/Acceptance Moon Ring \(copy\)/);
    assert.match(copyPreview,/12 \(0 available\)/);
    assert.match(copyPreview,/14 \(0 available\)/);
    assert.equal([...copyPreview.matchAll(/src="\/api\/photo\/\d+"/g)].length,2);
    assert.match(copyPreview,/draft/);
    const staleQuick=await send(owner,'/api/admin/quick-stock',{id,variant:size14,stock:'2',reason:'Stale fixture',revision:quickRevision,back:edit});
    assert.match(decodeURIComponent(staleQuick.headers.get('location')),/Stock changed/);
    const checkout=await body(shopper,'/checkout');
    const form={mode:'demo',request:checkout.match(/name="request" value="([a-f0-9]{64})"/)[1],name:'Demo Buyer',email:'buyer@example.invalid',phone:'9876543210',address:'Example road',city:'Ahmedabad',state:'Gujarat',pin:'380049'};
    const otherShopper=new Map(shopper);
    const attempts=await Promise.all([
      send(shopper,'/api/checkout/place',form),
      send(otherShopper,'/api/checkout/place',{...form,request:randomBytes(32).toString('hex')})
    ]);
    const fulfilled=attempts.map((response,index)=>({path:location(response),index})).filter(result=>result.path.startsWith('/order-confirmation/'));
    assert.equal(fulfilled.length,1, 'Only one order can reserve the final item');
    const receipt=fulfilled[0].path;
    const winningForm=fulfilled[0].index===0 ? form : null;
    assert.match(receipt,/^\/order-confirmation\/[a-f0-9]{64}$/);
    if (winningForm) assert.equal(location(await send(shopper,'/api/checkout/place',winningForm)),receipt);
    const receiptPage=await send(shopper,receipt);
    assert.equal(receiptPage.status,200);
    assert.equal(receiptPage.headers.get('referrer-policy'),'no-referrer');
    const confirmation=await receiptPage.text();
    assert.match(confirmation,/\u20b91,500/);
    assert.match(confirmation,/Print receipt/);
    assert.doesNotMatch(confirmation,/buyer@example.invalid/);
    const number=confirmation.match(/VS-[0-9A-F]{12}/)[0];
    const orders=await body(owner,'/admin/orders?number='+number+'&mode=demo');
    const orderPath=orders.match(/href="(\/admin\/orders\/\d+)"/)[1];
    assert.equal((orders.match(new RegExp('>'+number+'</a>','g'))||[]).length,1);
    await send(owner,'/api/admin/order',{id:orderPath.split('/').at(-1),back:orderPath,fulfilment:'shipped',courier:'Demo Courier',tracking:'TEST123'});
    assert.equal(location(await send(owner,'/api/admin/quick-price',{id,price:'2400',previous:'150000',back:edit})),edit);
    const order=await body(owner,orderPath);
    assert.match(order,/\u20b91,500/);
    assert.match(order,/TEST123/);
    assert.match(order,/<option selected="">shipped/);
    assert.match(await body(shopper,url),/\u20b92,400/);
    const contact=await body(shopper,'/contact');
    assert.match(contact,/href="https:\/\/maps\.app\.goo\.gl\/ZM6L9GLeXd7Hrokj6"/);
    assert.doesNotMatch(contact,/class="shop-icon bi bi-instagram"/);
    const config=await body(owner,'/admin/settings');
    assert.match(config,/name="instagram"/);
    const update={back:'/admin/settings',instagram:'https://www.instagram.com/varsha_fixture/'};
    assert.equal(location(await send(owner,'/api/admin/settings',update)),update.back);
    assert.match(await body(shopper,'/'),/href="https:\/\/www\.instagram\.com\/varsha_fixture\/"/);
    const invalidProfile=await send(owner,'/api/admin/settings',{...update,instagram:'https://instagram.com.example.invalid/varsha'});
    assert.match(new URL(invalidProfile.headers.get('location'),origin).searchParams.get('error'),/Instagram profile link/);
    assert.match(await body(shopper,'/'),/href="https:\/\/www\.instagram\.com\/varsha_fixture\/"/);
    await send(owner,'/api/admin/settings',{...update,instagram:''});
    assert.doesNotMatch(await body(shopper,'/'),/class="shop-icon bi bi-instagram"/);
    const stolen=new Map(owner);
    await send(owner,'/api/admin/logout',{});
    assert.equal(location(await send(stolen,orderPath)),'/admin/login');
    assert.equal((await send(stolen,'/api/admin/product',product)).status,401);
    assert.equal((await send(shopper,'/api/admin/orders')).status,401);
    const secret=generateTotpSecret();
    const step=Math.floor(Date.now()/30_000);
    const enrollment=execFileSync(process.execPath,['scripts/shop.mjs','totp-enable'],{env:{
      ...env,OWNER_TOTP_SECRET:secret,OWNER_TOTP_CODE:codeForStep(secret,step)
    },encoding:'utf8'});
    const recovery=enrollment.split(/\r?\n/).find(line=>/^[a-f0-9]{24}$/.test(line));
    assert.ok(recovery);
    assert.equal(location(await send(owner,'/api/admin/login',credentials)),'/admin/login');
    const secondFactor=codeForStep(secret,step+1);
    assert.equal(location(await send(owner,'/api/admin/login',{...credentials,secondFactor})),'/admin');
    assert.match(await body(owner,'/admin/security'),/Two-factor authentication: (?:<!-- -->)?Enabled/);
    await send(owner,'/api/admin/logout',{});
    assert.equal(location(await send(owner,'/api/admin/login',{...credentials,secondFactor})),'/admin/login');
    assert.equal(location(await send(owner,'/api/admin/login',{...credentials,secondFactor:recovery})),'/admin');
    await send(owner,'/api/admin/logout',{});
    assert.equal(location(await send(owner,'/api/admin/login',{...credentials,secondFactor:recovery})),'/admin/login');
  } finally {
    await stop();
    rmSync(folder,{recursive:true,force:true});
  }
});
