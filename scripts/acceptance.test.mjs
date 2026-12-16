import {isDeepStrictEqual} from 'node:util';
import { strToU8, zipSync } from 'fflate';
import { makeWorkbook, readWorkbook } from '../lib/workbook.ts';
import sharp from 'sharp';
import { once } from 'node:events';
import { DatabaseSync } from 'node:sqlite';
import { createServer } from 'node:net';
import { codeForStep, generateTotpSecret } from '../lib/totp.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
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
    const emptyVisitor=new Map();
    for(const [path,copy] of [['/cart','Your bag is empty'],['/wishlist','Your wishlist is empty'],['/search?q=no-match-71934','No products found']]){
      const empty=await body(emptyVisitor,path);
      assert.ok(empty.includes(copy),path);
      assert.match(empty,/href="\/collections"/);
    }
    assert.match(editor,/enctype="multipart\/form-data"/i);
    assert.match(editor,/capture="environment"/);
    assert.match(editor,/type="file"[^>]+multiple/i);
    assert.match(editor,/Save &amp; add next product/);
    assert.match(editor,/name="imageAlt"/);
    const product={name:'Acceptance Moon Ring',category:'rings',description:'A fixture for preview and checkout.',price:'1500',status:'draft',variants:'12 | 2\n14 | 2',back:'/admin/products/new'};
    const large=await sharp({create:{width:7100,height:7100,channels:3,background:'white'}}).png().toBuffer();
    assert.ok(large.length<6000000);
    for (const [bytes,pattern] of [[large,/could not be read/],[Buffer.alloc(6000001),/combined size/]]) {
      const result=await send(owner,'/api/admin/product',upload({...product,name:'Failed image fixture'},bytes,'large.png','image/png'));
      assert.match(new URL(result.headers.get('location'),origin).searchParams.get('error'),pattern);
    }
    const health=await send(shopper,'/api/health');
    assert.equal(health.status,200);
    assert.deepEqual(await health.json(),{status:'ok'});
    for (const [path,heading] of [['/faq','Frequently asked questions'],['/about','About Varsha Silver'],['/contact','Contact Varsha Silver'],['/collections','Collections'],['/bestsellers','Bestsellers'],['/new-arrivals','New arrivals']]) {
      const page=await body(shopper,path);
      assert.ok(page.includes(heading),path);
      assert.ok(page.includes('aria-label="Shop navigation"')&&page.includes('aria-label="Customer care"'),path);
    }
    const protectedHeaders=await send(owner,'/admin/products');
    assert.match(protectedHeaders.headers.get('cache-control'),/no-store/);
    assert.match(protectedHeaders.headers.get('x-robots-tag'),/noindex/);
    assert.equal(protectedHeaders.headers.get('x-frame-options'),'DENY');
    assert.equal(protectedHeaders.headers.get('x-content-type-options'),'nosniff');
    assert.match(protectedHeaders.headers.get('content-security-policy'),/frame-ancestors 'none'/);
    const localized=new Map();
    await send(localized,'/api/language/change',{language:'gu',back:'/'});
    const gu=await body(localized,'/');
    assert.match(gu,/કલેક્શન જુઓ/);
    assert.match(gu,/ઓર્ડર હાલમાં બંધ છે|ટેસ્ટ ઓર્ડર/);
    await send(localized,'/api/language/change',{language:'en',back:'/'});
    assert.match(await body(localized,'/'),/Shop collections/);
    const policyNames=['terms','exchange','refund','cancellation','payment'];
    for(const key of policyNames) assert.equal((await send(shopper,'/policies/'+key)).status,404);
    const policies=Object.fromEntries(policyNames.map(key=>[key,'Fixture <test> '+key]));
    await send(owner,'/api/admin/settings',{back:'/admin/settings',...policies});
    for (const key of policyNames) {
      const policy=await body(shopper,'/policies/'+key);
      assert.ok(policy.includes('Fixture &lt;test&gt; '+key));
    }
    await send(owner,'/api/admin/settings',{back:'/admin/settings',...Object.fromEntries(policyNames.map(key=>[key,'']))});
    assert.equal((await send(shopper,'/policies/terms')).status,404);
    const categoryForm={name:'ચાંદીની વીંટી',back:'/admin/categories'};
    assert.equal((await send(shopper,'/api/admin/category',categoryForm)).status,401);
    assert.equal(new URL((await send(owner,'/api/admin/category',categoryForm)).headers.get('location'),origin).search,'');
    const categoryAdmin=await body(owner,'/admin/categories');
    const slug=categoryAdmin.match(/value="(category-[a-f0-9]{12})"/)[1];
    assert.match((await send(owner,'/api/admin/category',categoryForm)).headers.get('location'),/error=/);
    await send(owner,'/api/admin/category',{...categoryForm,name:'Updated silver rings',slug});
    assert.match(await body(shopper,'/collections/'+slug),/Updated silver rings/);
    const homepage=await body(shopper,'/');
    assert.match(homepage,/loading="lazy"/);
    assert.match(homepage,/Featured jewellery/);
    assert.match(homepage,/name="description" content="Explore silver jewellery/);
    assert.match(homepage,/\/_next\/image\?url=%2Fhero.png/);
    const ignored=await send(owner,'/api/admin/product',upload({...product,name:'Failed image fixture'},'invalid bytes','bad.png','image/png'));
    assert.equal(location(ignored),product.back);
    assert.match(new URL(ignored.headers.get('location'),origin).searchParams.get('error'),/image could not be read/);
    assert.doesNotMatch(await body(owner,'/admin/products'),/Failed image fixture/);

    const tooLarge=await send(owner,'/api/admin/product',upload(product,Buffer.alloc(6_100_000),'oversize.jpg','image/jpeg'));
    assert.match(decodeURIComponent(tooLarge.headers.get('location')),/6 MB/);
    const badForm=await fetch(origin+'/api/admin/product',{method:'POST',headers:{origin,cookie:[...owner].map(([key,value])=>key+'='+value).join('; '),'content-type':'text/plain'},body:'invalid',redirect:'manual'});
    assert.equal(badForm.status,400);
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
    const reorderedPath='/admin/products/'+batchId;
    const reorderBase=[...batchPreview.matchAll(/src="(\/api\/photo\/\d+)"/g)].map(row=>row[1]);
    await send(owner,'/api/admin/photo',upload({id:batchId,back:reorderedPath,alt:'Added reorder fixture',position:'4'},readFileSync('public/catalogue/11.jpg'),'third.jpg','image/jpeg'));
    const thirdUrl=[...(await body(owner,'/admin/preview/'+batchId)).matchAll(/src="(\/api\/photo\/\d+)"/g)].at(-1)[1];
    const third=thirdUrl.split('/').at(-1);
    await send(owner,'/api/admin/photo',{id:batchId,photo:third,back:reorderedPath,alt:'Added reorder fixture',position:'0'});
    const sorted=[...(await body(owner,'/admin/preview/'+batchId)).matchAll(/src="(\/api\/photo\/\d+)"/g)].map(row=>row[1]);
    assert.deepEqual(sorted,[reorderBase[0],thirdUrl,reorderBase[1]]);
    await send(owner,'/api/admin/remove-photo',{id:batchId,photo:third,back:reorderedPath});
    assert.equal((await send(owner,thirdUrl)).status,404);
    const manifest=JSON.parse(await body(shopper,'/varsha-admin.webmanifest'));
    const customerApp=JSON.parse(await body(shopper,'/varsha-silver.webmanifest'));
    assert.equal(customerApp.id,'/');
    assert.equal(customerApp.display,'standalone');
    assert.notEqual(customerApp.id,manifest.id);
    assert.deepEqual(customerApp.icons,manifest.icons);
    for(const size of [192,512]){
      for(const purpose of ['any','maskable']){
        const icon=manifest.icons.find(i=>i.sizes===size+'x'+size&&(i.purpose||'any')===purpose);
        const data=Buffer.from(await (await send(shopper,icon.src)).arrayBuffer());
        const meta=await sharp(data).metadata();
        assert.equal(meta.width,size);
        assert.equal(meta.height,size);
        const inset=purpose==='any'?0:Math.ceil(size*.225);
        const expected=await sharp('public/varsha-logo.webp').resize(size-2*inset,size-2*inset).flatten({background:'#fff5fa'}).raw().toBuffer();
        const actual=await sharp(data).extract({left:inset,top:inset,width:size-2*inset,height:size-2*inset}).flatten({background:'#fff5fa'}).raw().toBuffer();
        assert.ok(expected.equals(actual),'Original brand pixels '+size+' '+purpose);
      }
    }
    assert.equal(manifest.display,'standalone');
    assert.equal(manifest.start_url,'/admin');
    assert.deepEqual(manifest.shortcuts.map(s=>s.url),['/admin/products/new','/admin/orders']);
    const dashboard=await body(owner,'/admin');
    assert.match(dashboard,/Low-stock variants/);
    const dbView=()=>new DatabaseSync(env.SHOP_DEMO_DB,{readOnly:true});
    const rotated=await sharp('public/catalogue/7.jpg').resize(640,320).withMetadata({orientation:6}).jpeg().toBuffer();
    const orientationPath=location(await send(owner,'/api/admin/product',upload({...product,name:'Orientation fixture'},rotated,'portrait.jpg','image/jpeg')));
    const orientationDB=dbView();
    try {
      const image=orientationDB.prepare('SELECT image FROM photos WHERE product=?').get(Number(orientationPath.split('/').at(-1))).image;
      const meta=await sharp(image).metadata();
      assert.deepEqual([meta.width,meta.height],[320,640]);
      assert.equal(meta.exif,undefined);
    } finally {orientationDB.close();}
    const formatPhotos=upload({...product,name:'Format test fixture'},
      await sharp('public/catalogue/1.jpg').resize(2200,1100).png().toBuffer(),'front.png','image/png');
    formatPhotos.append('image',new Blob([await sharp('public/catalogue/2.jpg').webp().toBuffer()],{type:'image/webp'}),'side.webp');
    for (const [index,view] of ['close-up','design','hallmark','wearing'].entries())
      formatPhotos.append('image',new Blob([readFileSync('public/catalogue/'+(index+3)+'.jpg')],{type:'image/jpeg'}),view+'.jpg');
    const formatPath=location(await send(owner,'/api/admin/product',formatPhotos));
    assert.match(formatPath,/^\/admin\/products\/\d+$/);
    const formatId=Number(formatPath.split('/').at(-1));
    const dbPhotos=dbView();
    try {
      const stored=dbPhotos.prepare('SELECT image,thumbnail FROM photos WHERE product=? ORDER BY id').all(formatId);
      assert.equal(stored.length,6);
      for (const photo of stored) {
        const main=await sharp(photo.image).metadata();
        const thumb=await sharp(photo.thumbnail).metadata();
        assert.equal(main.format,'webp');
        assert.ok(main.width<=1800&&main.height<=1800&&thumb.width<=480&&thumb.height<=480);
      }
      const original=dbPhotos.prepare('SELECT purity,hallmark,net_weight FROM products WHERE id=?').get(formatId);
      assert.equal(original.purity,null);
      assert.equal(original.net_weight,null);
      assert.ok(!original.hallmark);
    } finally { dbPhotos.close(); }
    const mismatched=await send(owner,'/api/admin/product',upload(product,readFileSync('public/catalogue/1.jpg'),'false.png','image/png'));
    assert.match(mismatched.headers.get('location'),/error=/);
    const animated=await sharp(Buffer.alloc(24).fill(255,12),{
      raw:{width:2,height:4,channels:3,pageHeight:2}
    }).webp({delay:[100,100]}).toBuffer();
    const animationResult=await send(owner,'/api/admin/product',upload(product,animated,'two-frames.webp','image/webp'));
    assert.match(new URL(animationResult.headers.get('location'),origin).searchParams.get('error'),/single still photo/);
    for (const [type,bytes] of [
      ['image/png',Buffer.from('89504e470d0a1a0a','hex')],
      ['image/jpeg',Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>')],
      ['image/webp',Buffer.from('RIFF0000WEBP')]
    ]) {
      const response=await send(owner,'/api/admin/product',upload(product,bytes,'fixture.'+type.slice(6),type));
      assert.match(new URL(response.headers.get('location'),origin).searchParams.get('error'),/image could not be read/);
    }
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
    const dbPrice=dbView();
    try {
      const priced=dbPrice.prepare('SELECT price,net_weight,gross_weight,purity,pricing FROM products WHERE id=?').get(silverId);
      assert.deepEqual([priced.price,priced.net_weight,priced.gross_weight,priced.purity],[209914,10000,11000,9250]);
      const rules=JSON.parse(priced.pricing);
      assert.deepEqual([rules.tax,rules.making,rules.discount],[300,1000,200]);
      assert.deepEqual(dbPrice.prepare('SELECT rate FROM silver_rates ORDER BY id DESC LIMIT 2').all().map(i=>i.rate),[20000,10000]);
      assert.equal(dbPrice.prepare('SELECT new_price FROM price_history WHERE product=? ORDER BY id DESC LIMIT 1').get(silverId).new_price,209914);
    } finally { dbPrice.close(); }
    const showPrice={announcement:'New arrivals <today>',homeOrder:'best',productMessage:'Check availability',customMessage:'Custom sizing',back:'/admin/settings',showPriceBreakdown:'on',whatsapp:'919999999999'};
    assert.equal(location(await send(owner,'/api/admin/settings',showPrice)),showPrice.back);
    const curated=await body(shopper,'/');
    assert.match(curated,/New arrivals &lt;today&gt;/);
    assert.ok(curated.includes('<h2>Bestsellers</h2>')&&curated.indexOf('<h2>Bestsellers</h2>')<curated.indexOf('<h2>New arrivals</h2>'));
    const transparent=await body(shopper,'/products/silver-pricing-fixture');
    assert.match(transparent,/Check%20availability/);
    assert.match(transparent,/Custom%20sizing/);
    assert.doesNotMatch(transparent,/Share on WhatsApp/);
    const badTemplate=await send(owner,'/api/admin/settings',{...showPrice,productMessage:'http://localhost:3000'});
    assert.match(badTemplate.headers.get('location'),/error=/);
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
    assert.match(decodeURIComponent(invalidCsv.headers.get('location')),/import record 3/);
    assert.doesNotMatch(await body(owner,'/admin/products?q=CSV'),/139.50/);
    const importPath='/api/admin/import-products';
    const importFailure=async(form,pattern)=>{
      const result=await send(owner,importPath,form);
      assert.equal(result.status,303);
      assert.match(new URL(result.headers.get('location'),origin).searchParams.get('error'),pattern);
    };
    const ambiguousFile=csv(batchCsv);
    ambiguousFile.append('catalogue',new Blob([batchCsv]),'another.csv');
    await importFailure(ambiguousFile,/one .xlsx or .csv/);
    const wrongExtension=csv(batchCsv);
    wrongExtension.set('catalogue',new Blob([batchCsv]),'wrong.txt');
    await importFailure(wrongExtension,/one .xlsx or .csv/);
    await importFailure(csv(Buffer.from([0xff,0xfe,0x01])),/UTF-8 CSV/);
    await importFailure(csv(batchCsv.replace('name,category','"name,category"')),/import template/);
    await importFailure(csv(batchCsv.replace('fixture','fixture\0')),/UTF-8 CSV/);
    await importFailure(csv(csvHeader+'Draft,rings,1,S,0,ok\n'.repeat(201).trimEnd()),/UTF-8 CSV/);
    assert.equal((await send(shopper,importPath,csv(batchCsv))).status,401);
    for (const response of await Promise.all([send(owner,importPath,csv(batchCsv)),send(owner,importPath,csv(batchCsv))]))
      assert.equal(new URL(response.headers.get('location'),origin).search,'?imported=1');
    await importFailure(csv(batchCsv+'Unwanted draft,rings,1,S,1,extra\r\n'),/different rows/);
    await importFailure(csv(batchCsv.replace('139.50','200.00')),/different rows/);
    const catalogueExport=await send(owner,'/api/admin/catalogue.csv');
    assert.match(catalogueExport.headers.get('content-type'),/text\/csv/);
    const exported=await catalogueExport.text();
    assert.equal((exported.match(/CSV ""Silver"" fixture/g)||[]).length,1);
    assert.doesNotMatch(exported,/Unwanted draft/);
    assert.match(exported,/"A description, with a comma","VS-\d+","draft"/);
    assert.equal((await send(shopper,'/api/admin/catalogue.csv')).status,401);
    const supplierPath='/admin/suppliers';
    assert.equal(location(await send(owner,'/api/admin/supplier',{name:'Fixture Metal Supply',contact:'Private contact fixture',back:supplierPath})),supplierPath);
    const suppliers=await body(owner,supplierPath);
    const supplierId=suppliers.match(/name="id" value="(\d+)"/)[1];
    Object.assign(product,{subcategory:'Dress rings',design:'Petal',color:'Silver',finish:'Polished',certificate:'FIXTURE-CERT',barcode:'INTERNAL-BARCODE-123',lengthMm:'18.50',widthMm:'6.25',stoneWeight:'.25'});
    product.purchaseCost='827.53';
    product.storageLocation='Private rack fixture';
    product.supplier=supplierId;
    const workbookHeaders=['name','category','price','size','stock','description'];
    const stockWorkbook=makeWorkbook([{name:'Import',rows:[workbookHeaders,
      ['Native workbook fixture','rings',1250,'Standard',2,'Native Excel draft']]}]);
    assert.equal(readWorkbook(stockWorkbook)[1][0],'Native workbook fixture');
    const formulaFixture=zipSync({'xl/worksheets/sheet1.xml':strToU8('<worksheet><sheetData><row><c r="C1"><f>1+2</f><v>3</v></c></row></sheetData></worksheet>')});
    assert.throws(()=>readWorkbook(formulaFixture),/Replace formulas/);
    const badBook=csv(batchCsv);
    badBook.set('catalogue',new Blob([formulaFixture]),'formula.xlsx');
    await importFailure(badBook,/without formulas/);
    const importWorkbook=new FormData();
    for (const [key,value] of Object.entries({request:randomBytes(32).toString('hex'),back:'/admin/products',confirm:'1'}))
      importWorkbook.set(key,value);
    importWorkbook.set('catalogue',new Blob([stockWorkbook]),'catalogue.xlsx');
    assert.equal(location(await send(owner,'/api/admin/import-products',importWorkbook)),'/admin/products');
    assert.match(await body(owner,'/admin/products?q=Native'),/Native workbook fixture/);
    const template=await send(owner,'/api/admin/catalogue-template.xlsx');
    assert.deepEqual(readWorkbook(new Uint8Array(await template.arrayBuffer())),[workbookHeaders]);
    const nativeExport=await send(owner,'/api/admin/catalogue.xlsx');
    assert.match(nativeExport.headers.get('content-type'),/spreadsheetml/);
    assert.equal(Buffer.from(await nativeExport.arrayBuffer()).subarray(0,2).toString(),'PK');
    assert.equal((await send(shopper,'/api/admin/catalogue.xlsx')).status,401);
    const coverAlt='Acceptance ring on velvet';
    const edit=location(await send(owner,'/api/admin/product',upload({...product,imageAlt:coverAlt},readFileSync('public/catalogue/8.jpg'),'ring.jpg','image/jpeg')));
    const id=edit.split('/').at(-1);
    assert.match(id,/^\d+$/);
    for(const path of [edit+'/extra','/admin/preview/'+id+'e0','/admin/settings/1','/admin/orders/01']){
      assert.equal((await send(owner,path)).status,404,path);
    }
    for(const fields of [{name:'x'.repeat(301)},{description:'x'.repeat(6001)},{minimumStock:'1e2'},
      {supplier:'1.0'},{barcode:'x'.repeat(61)},{storageLocation:'x'.repeat(101)}]){
      const result=await send(owner,'/api/admin/product',{...product,...fields,back:edit});
      assert.match(new URL(result.headers.get('location'),origin).searchParams.get('error'),/too long|whole numbers|existing supplier/);
    }
    for(const fields of [{id:'1.0'},{name:'a'.repeat(151)},{name:'bad\0text'}]){
      const result=await send(owner,'/api/admin/supplier',{name:'Rejected supplier',...fields});
      assert.match(new URL(result.headers.get('location'),origin).searchParams.get('error'),/valid record|too long|submitted text/);
    }
    assert.doesNotMatch(await body(owner,'/admin/suppliers'),/Rejected supplier/);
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
    assert.equal((await send(shopper,photoPath+'/thumb')).status,404);
    const thumb=await send(owner,photoPath+'/thumb');
    assert.equal(thumb.headers.get('content-type'),'image/webp');
    const thumbBytes=Buffer.from(await thumb.arrayBuffer());
    const meta=await sharp(thumbBytes).metadata();
    assert.ok(meta.width<=480&&meta.height<=480);
    assert.ok(thumbBytes.length<coverBytes.length);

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
    const galleryRevision=async()=> (await body(owner,edit)).match(/name="galleryRevision" value="(\d+)"/)[1];
    if (process.env.VARSHA_MP4_FIXTURE) {
      const videoForm=(bytes,name='test-video.mp4')=>{
        const form=new FormData();
        form.set('id',id);
        form.set('back',edit);
        form.set('clip',new Blob([bytes],{type:'video/mp4'}),name);
        return form;
      };
      const invalidVideo=await send(owner,'/api/admin/product-video',videoForm('This is not MP4.'));
      assert.match(decodeURIComponent(invalidVideo.headers.get('location')),/valid MP4/);
      const video=readFileSync(process.env.VARSHA_MP4_FIXTURE);
      const audioOnly=Buffer.from(video);
      assert.ok(audioOnly.indexOf('vide')>0);
      audioOnly.write('soun',audioOnly.indexOf('vide'));
      const rejectedAudio=await send(owner,'/api/admin/product-video',videoForm(audioOnly));
      assert.match(decodeURIComponent(rejectedAudio.headers.get('location')),/valid MP4/);
      const wrongType=videoForm(video);
      wrongType.set('clip',new Blob([video],{type:'text/plain'}),'incorrect.mp4');
      const ambiguous=videoForm(video);
      ambiguous.append('clip',new Blob(['fixture'],{type:'video/mp4'}),'second.mp4');
      for(const invalid of [wrongType,ambiguous,videoForm(Buffer.alloc(6_000_001))]){
        const response=await send(owner,'/api/admin/product-video',invalid);
        assert.match(decodeURIComponent(response.headers.get('location')),/short MP4/);
        assert.equal((await send(owner,'/api/video/'+id)).status,404);
      }
      assert.equal(location(await send(owner,'/api/admin/product-video',videoForm(video))),edit);
      assert.match(await body(owner,'/admin/security'),/Upload product video/);
      assert.equal((await send(shopper,'/api/video/'+id)).status,404);
      const range=await fetch(origin+'/api/video/'+id,{headers:{range:'bytes=1-12',cookie:[...owner].map(([key,value])=>key+'='+value).join('; ')}});
      assert.equal(range.status,206);
      assert.equal(range.headers.get('content-range'),'bytes 1-12/'+video.length);
      assert.deepEqual(Buffer.from(await range.arrayBuffer()),video.subarray(1,13));
      const galleryPath='/api/admin/product-video';
      const secondClip=Buffer.concat([video,Buffer.from([0,0,0,8,102,114,101,101])]);
      const extra=videoForm(secondClip);
      extra.set('slot','2');
      extra.set('galleryRevision',await galleryRevision());
      assert.equal((await send(shopper,galleryPath,extra)).status,401);
      assert.equal(location(await send(owner,galleryPath,extra)),edit);
      const videoUrl='/api/video/'+id;
      for(const [key,value] of [['remove','1'],['remove','0'],['swap','2'],['slot','1e0'],['replace','false']]){
        const mixed=videoForm(video);
        mixed.set('galleryRevision',await galleryRevision());
        mixed.set(key,value);
        const rejected=await send(owner,galleryPath,mixed);
        assert.match(new URL(rejected.headers.get('location'),origin).searchParams.get('error'),/video action|media action|video position/);
        assert.deepEqual(Buffer.from(await (await send(owner,videoUrl)).arrayBuffer()),video);
      }
      assert.equal((await send(shopper,videoUrl+'/2')).status,404);
      assert.equal((await send(owner,videoUrl+'/7')).status,404);
      assert.equal((await send(owner,videoUrl+'/2/extra')).status,404);
      assert.deepEqual(Buffer.from(await (await send(owner,videoUrl+'/2')).arrayBuffer()),secondClip);
      const staleVideo=await send(owner,galleryPath,extra);
      assert.match(decodeURIComponent(staleVideo.headers.get('location')),/gallery changed/);
      extra.set('galleryRevision',await galleryRevision());
      const conflict=await send(owner,galleryPath,extra);
      assert.match(decodeURIComponent(conflict.headers.get('location')),/already has a video/);
      const swap={id,slot:'2',swap:'1',back:edit,galleryRevision:await galleryRevision()};
      assert.equal(location(await send(owner,galleryPath,swap)),edit);
      assert.deepEqual(Buffer.from(await (await send(owner,videoUrl)).arrayBuffer()),secondClip);
      assert.deepEqual(Buffer.from(await (await send(owner,videoUrl+'/2')).arrayBuffer()),video);
      assert.match(decodeURIComponent((await send(owner,galleryPath,swap)).headers.get('location')),/gallery changed/);
      const invalid=await send(owner,galleryPath,{...swap,swap:'6',galleryRevision:await galleryRevision()});
      assert.match(decodeURIComponent(invalid.headers.get('location')),/gallery changed/);
      assert.deepEqual(Buffer.from(await (await send(owner,videoUrl)).arrayBuffer()),secondClip);
    }
    const certFile=upload({id,back:edit},readFileSync('public/catalogue/12.jpg'),'certificate-test.jpg','image/jpeg');
    assert.equal(location(await send(owner,'/api/admin/product-certificate',certFile)),edit);
    assert.equal((await send(owner,'/api/certificate/'+id)).status,200);
    assert.equal((await send(shopper,'/api/certificate/'+id)).status,404);
    const restoredImage=await send(owner,photoPath);
    assert.equal(restoredImage.status,200);
    assert.deepEqual(Buffer.from(await restoredImage.arrayBuffer()),coverBytes);
    assert.match(await body(owner,'/admin/preview/'+id),/Acceptance side view/);
    const replace=upload({id,photo:secondId,back:edit},readFileSync('public/catalogue/10.jpg'),'replacement.jpg','image/jpeg');
    const beforeReplacement=Buffer.from(await (await send(owner,galleryUrls[1])).arrayBuffer());
    const certificateBefore=Buffer.from(await (await send(owner,'/api/certificate/'+id)).arrayBuffer());
    for(const [key,value] of [['remove','0'],['remove','1'],['shared','false'],['image','text'],['back','/admin']]){
      const mixed=upload({id,back:edit},readFileSync('public/catalogue/9.jpg'),'side.jpg','image/jpeg');
      mixed.append(key,value);
      const response=await send(owner,'/api/admin/product-certificate',mixed);
      assert.match(new URL(response.headers.get('location'),origin).searchParams.get('error'),/media action|separately|selected options|file for|only once/);
      assert.deepEqual(Buffer.from(await (await send(owner,'/api/certificate/'+id)).arrayBuffer()),certificateBefore);
    }
    for(const action of ['settings','replace-photo','product-certificate','product','photo']){
      const mixed=upload({id,photo:secondId,back:edit,hours:'Rejected banner hours'},coverBytes,'photo.webp','image/webp');
      mixed.append('extra',new Blob(['invalid']),'unexpected.txt');
      const response=await send(owner,'/api/admin/'+action,mixed);
      assert.match(new URL(response.headers.get('location'),origin).searchParams.get('error'),/Unexpected file field/);
    }
    for(const fields of [{id:'invalid'},{id:'0'+id},{pricingMode:'unknown'},{featured:'false'}]){
      const response=await send(owner,'/api/admin/product',{...product,back:edit,...fields});
      assert.match(new URL(response.headers.get('location'),origin).searchParams.get('error'),/valid product|pricing method|selected options/);
    }
    for(const action of ['replace-photo','settings','product-certificate']){
      for(const [bytes,reason] of [[Buffer.alloc(6_000_001),/6 MB/],[Buffer.from('ffd8ff00','hex'),/could not be read/]]){
        const damaged=upload({id,photo:secondId,back:edit,hours:'Rejected banner hours'},bytes,'photo.jpg','image/jpeg');
        const response=await send(owner,'/api/admin/'+action,damaged);
        assert.match(new URL(response.headers.get('location'),origin).searchParams.get('error'),reason);
      }
      const mismatch=upload({id,photo:secondId,back:edit,hours:'Rejected banner hours'},coverBytes,'wrong.jpg','image/jpeg');
      const result=await send(owner,'/api/admin/'+action,mismatch);
      assert.match(new URL(result.headers.get('location'),origin).searchParams.get('error'),/JPEG, PNG or WebP/);
    }
    assert.doesNotMatch(await body(shopper,'/contact'),/Rejected banner hours/);
    assert.deepEqual(Buffer.from(await (await send(owner,galleryUrls[1])).arrayBuffer()),beforeReplacement);
    assert.deepEqual(Buffer.from(await (await send(owner,'/api/certificate/'+id)).arrayBuffer()),certificateBefore);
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
    const publishedImage=await send(shopper,photoPath);
    assert.equal(publishedImage.status,200);
    const tag=publishedImage.headers.get('etag');
    assert.match(tag,/^"[a-f0-9]{64}"$/);
    assert.match(publishedImage.headers.get('cache-control'),/must-revalidate/);
    const validated=await fetch(origin+photoPath,{headers:{'If-None-Match':'W/'+tag}});
    assert.equal(validated.status,304);
    assert.equal((await validated.arrayBuffer()).byteLength,0);
    const smaller=await fetch(origin+photoPath+'/thumb',{headers:{'If-None-Match':tag}});
    assert.equal(smaller.status,200);
    assert.notEqual(smaller.headers.get('etag'),tag);
    assert.equal((await send(shopper,'/api/certificate/'+id)).status,404);
    await send(owner,'/api/admin/product-certificate',{id,back:edit,shared:'1'});
    assert.equal((await send(shopper,'/api/certificate/'+id)).status,200);

    if (process.env.VARSHA_MP4_FIXTURE) {
      assert.equal((await send(shopper,'/api/video/'+id)).headers.get('content-type'),'video/mp4');
      assert.equal((await send(shopper,'/api/video/'+id+'/2')).status,200);
      assert.equal((await fetch(origin+'/api/video/'+id,{headers:{range:'bytes=9999999-'}})).status,416);
      await send(owner,'/api/admin/product-video',{id,remove:'1',back:edit,galleryRevision:await galleryRevision()});
      assert.equal((await send(shopper,'/api/video/'+id)).status,404);
      assert.equal((await send(shopper,'/api/video/'+id+'/2')).status,200);
      await send(owner,'/api/admin/product-video',{id,slot:'2',remove:'1',back:edit,galleryRevision:await galleryRevision()});
      assert.equal((await send(shopper,'/api/video/'+id+'/2')).status,404);
    }
    const lifecycle=['draft','published','archived','published'];
    for (const status of lifecycle) {
      const change={...product,status,revision:await revision(),minimumStock:'5',featured:'on',hallmark:'TEST-MARK-ONLY'};
      const response=await send(owner,'/api/admin/product',change);
      assert.equal(new URL(response.headers.get('location'),origin).search,'');
      assert.equal((await send(shopper,photoPath)).status,status==='published'?200:404);
      if(status!=='published'){
        const hidden=await fetch(origin+photoPath,{headers:{'If-None-Match':tag}});
        assert.equal(hidden.status,404);
        assert.match(hidden.headers.get('cache-control'),/no-store/);
      }
      const db=dbView();
      try {
        const row=db.prepare('SELECT name,category,description,status,price,minimum_stock,featured,hallmark FROM products WHERE id=?').get(id);
        assert.deepEqual([...Object.values(row)],[product.name,'rings',product.description,status,150000,5,1,'TEST-MARK-ONLY']);
        assert.deepEqual(db.prepare('SELECT size,stock FROM variants WHERE product=? AND active=1 ORDER BY size').all(id).map(v=>[v.size,v.stock]),[['12',2],['14',2]]);
      } finally {db.close();}
    }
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
      assert.ok((await body(shopper,'/collections')).includes('href="/edits/'+special+'"><img'));
    }
    product.revision=await revision();
    const url='/products/acceptance-moon-ring';
    const html=await body(shopper,url);
    assert.doesNotMatch(html,/Fixture Metal Supply|Private rack fixture|827.53|INTERNAL-BARCODE-123/);
    assert.match(html,/Related jewellery/);
    for (const sort of ['low','high']) {
      const results=await body(shopper,'/search?sort='+sort);
      const links=[...results.matchAll(/class="product-name" href="\/products\/([^"]+)"/g)].map(m=>m[1]);
      assert.ok(links.length>3);
      const db=dbView();
      try {
        const prices=links.map(slug=>db.prepare('SELECT price FROM products WHERE slug=?').get(slug).price);
        assert.deepEqual(prices,[...prices].sort((a,b)=>sort==='low'?a-b:b-a));
      } finally { db.close(); }
    }
    const confidential=/Fixture Metal Supply|Private rack fixture|827\.53|82753|INTERNAL-BARCODE-123/;
    for (const page of [preview,collection,html,await body(shopper,'/search?q=acceptance')])
      assert.doesNotMatch(page,confidential);
    const ownerProduct=await body(owner,edit);
    assert.match(ownerProduct,/Private rack fixture/);
    assert.match(ownerProduct,/INTERNAL-BARCODE-123/);
    const valuation=await body(owner,'/admin/reports');
    assert.match(valuation,/Inventory value at recorded purchase cost/);
    assert.match(valuation,/3,310\.12/);

    assert.match(html,/class="shop-dialog gallery-dialog"/);
    assert.match(html,/View larger: Acceptance side view/);
    for (const field of [/FIXTURE-CERT/,/Dress rings/,/Petal/,/6\.25/]) assert.match(html,field);
    assert.match(html.replaceAll('<!-- -->',''),/18\.5 mm/);
    assert.match(html.replaceAll('<!-- -->',''),/0\.25 g/);
    assert.match(await body(shopper,'/search?q=acceptance&color=silver&finish=polished'),/Acceptance Moon Ring/);
    assert.doesNotMatch(await body(shopper,'/search?q=acceptance&finish=matte'),/Acceptance Moon Ring/);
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
    const wish=await body(shopper,'/wishlist');
    assert.match(wish,/Fine Bead Payal/);
    const shareLink=wish.match(/href="(https:\/\/wa\.me\/\?text=[^"]+)"/)[1];
    const shared=new URL(shareLink).searchParams.get('text');
    assert.match(shared,/Fine Bead Payal/);
    assert.doesNotMatch(shared,/localhost|127\.0\.0\.1|@|varsha_owner|order-confirmation/);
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
    assert.doesNotMatch(confirmation,confidential);
    assert.match(confirmation,/\u20b91,500/);
    assert.match(confirmation,/Print receipt/);
    assert.doesNotMatch(confirmation,/buyer@example.invalid/);
    const number=confirmation.match(/VS-[0-9A-F]{12}/)[0];
    for(const invalid of [number,randomBytes(32).toString('hex')]){
      const deniedReceipt=await send(shopper,'/order-confirmation/'+invalid);
      assert.equal(deniedReceipt.status,404);
      assert.doesNotMatch(await deniedReceipt.text(),/Print receipt|buyer@example.invalid/);
      assert.equal((await send(shopper,'/api/receipt/'+invalid)).status,404);
    }
    const orders=await body(owner,'/admin/orders?number='+number+'&mode=demo');
    const orderPath=orders.match(/href="(\/admin\/orders\/\d+)"/)[1];
    assert.equal((orders.match(new RegExp('>'+number+'</a>','g'))||[]).length,1);
    assert.equal((await send(shopper,'/api/admin/pending-count')).status,401);
    assert.ok((await (await send(owner,'/api/admin/pending-count')).json()).n>0);
    assert.match(await body(owner,orderPath+'?slip=1'),/Print packing slip/);
    const dispatch={id:orderPath.split('/').at(-1),back:orderPath};
    const invoice='/api/admin/invoice.pdf/'+dispatch.id;
    assert.equal((await send(shopper,invoice)).status,401);
    const document=await send(owner,invoice);
    assert.equal(document.status,200);
    assert.equal(Buffer.from(await document.arrayBuffer()).subarray(0,5).toString(),'%PDF-');
    await send(owner,'/api/admin/order',{...dispatch,fulfilment:'packed'});
    await send(owner,'/api/admin/order',{...dispatch,fulfilment:'shipped',courier:'Sequel Logistics',tracking:'TEST123',
      silverCovered:'yes',insuranceReference:'TEST ONLY',declared:'999999',insured:'999999',freight:'50'});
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
    for(const page of ['settings','security','privacy','orders','reports','products','inventory']){
      const deniedPage=await send(shopper,'/admin/'+page);
      assert.equal(deniedPage.status,307,page);
      assert.equal(location(deniedPage),'/admin/login');
    }
    for(const action of ['settings','resolve-privacy','order','record-refund','product','quick-price',
      'quick-stock','receive-stock','report-expenses','silver-rate','supplier','category']){
      assert.equal((await send(shopper,'/api/admin/'+action,{})).status,401,action);
    }
    assert.match(config,/name="instagram"/);
    const contactSettings={back:'/admin/settings',address:'Fixture showroom & office',hours:'Fixture hours 10–16',phone:'09876543210'};
    assert.equal(location(await send(owner,'/api/admin/settings',contactSettings)),contactSettings.back);
    for(const path of ['/','/contact']){
      const showroom=await body(shopper,path);
      assert.match(showroom,/Fixture showroom &amp; office/);
      assert.match(showroom,/Fixture hours 10–16/);
      assert.match(showroom,/href="tel:\+919876543210"/);
    }
    assert.match(await body(shopper,'/faq'),/Fixture hours 10–16/);
    const update={back:'/admin/settings',instagram:'https://www.instagram.com/varsha_fixture/'};
    assert.equal(location(await send(owner,'/api/admin/settings',update)),update.back);
    assert.match(await body(shopper,'/'),/href="https:\/\/www\.instagram\.com\/varsha_fixture\/"/);
    const invalidProfile=await send(owner,'/api/admin/settings',{...update,instagram:'https://instagram.com.example.invalid/varsha'});
    assert.match(new URL(invalidProfile.headers.get('location'),origin).searchParams.get('error'),/Instagram profile link/);
    assert.match(await body(shopper,'/'),/href="https:\/\/www\.instagram\.com\/varsha_fixture\/"/);
    await send(owner,'/api/admin/settings',{...update,instagram:''});
    assert.match(await body(shopper,'/contact'),/Fixture hours 10–16/);
    assert.doesNotMatch(await body(shopper,'/'),/class="shop-icon bi bi-instagram"/);
    for(const invalid of [{phone:'123'},{whatsapp:'bad919999999999'}]){
      const failed=await send(owner,'/api/admin/settings',{...contactSettings,hours:'Invalid update',...invalid});
      assert.match(new URL(failed.headers.get('location'),origin).searchParams.get('error'),/showroom phone/);
      assert.doesNotMatch(await body(shopper,'/contact'),/Invalid update/);
    }
    const clear={back:update.back,phone:'',whatsapp:'',hours:''};
    assert.equal(location(await send(owner,'/api/admin/settings',clear)),clear.back);
    for(const path of ['/','/contact','/faq','/products/fine-bead-payal']){
      const page=await body(shopper,path);
      assert.doesNotMatch(page,/href="tel:|wa\.me\/919999999999|What are the showroom hours|Fixture hours|bi-instagram/);
      assert.match(page,/Fixture showroom &amp; office/);
    }
    assert.equal(location(await send(owner,'/api/admin/settings',{...contactSettings,whatsapp:'+91 99999 99999'})),update.back);
    assert.match(await body(shopper,'/contact'),/wa\.me\/919999999999\?text=/);
    const home=await body(shopper,'/');
    const chunk=home.match(/src="(\/_next\/static\/[^"]+\.js)"/)[1];
    assert.match((await send(shopper,chunk)).headers.get('cache-control'),/immutable/);
    for(const path of ['/hero.png','/shop-icons.svg','/varsha-logo.webp','/catalogue/12.jpg','/varsha-admin.webmanifest','/varsha-admin-192.png','/varsha-admin-512.png']){
      const resource=await send(shopper,path);
      assert.equal(resource.status,200,path);
      assert.match(resource.headers.get('cache-control'),/max-age=0/,path);
      const tag=resource.headers.get('etag');
      assert.ok(tag,path);
      await resource.arrayBuffer();
      // Prevent Node fetch from implicitly adding Cache-Control: no-cache on conditional GET.
      assert.equal((await fetch(origin+path,{cache:'no-store',headers:{'Cache-Control':'max-age=0','If-None-Match':tag}})).status,304,path);
    }
    const receiptFields={variant:size14,supplier:supplierId,quantity:'3',unitCost:'325.25',reference:'SUPPLY-TEST-001',
      confirm:'1',back:'/admin/inventory',request:randomBytes(32).toString('hex')};
    for (let retry=0;retry<2;retry++) assert.equal(location(await send(owner,'/api/admin/receive-stock',receiptFields)),'/admin/inventory');
    const received=await body(owner,'/admin/inventory');
    assert.equal((received.split('<article').slice(1).join('<article').split('</article>')[0].match(/SUPPLY-TEST-001/g)||[]).length,1);
    assert.match(await body(owner,edit),/Supplier purchase/);
    const damage={id,variant:size14,quantity:'1',reason:'Broken clasp fixture',confirm:'1',request:randomBytes(32).toString('hex'),revision:await revision(),back:edit};
    const damagePath='/api/admin/damaged-stock';
    assert.equal((await send(shopper,damagePath,damage)).status,401);
    const excess=await send(owner,damagePath,{...damage,quantity:'4'});
    assert.match(decodeURIComponent(excess.headers.get('location')),/exceed available/);
    for (const response of await Promise.all([send(owner,damagePath,damage),send(owner,damagePath,damage)]))
      assert.match(response.headers.get('location'),/stock=1/);
    const postDamage=await body(owner,edit);
    assert.match(postDamage,/Damaged: Broken clasp fixture/);
    const historyPath='/admin/inventory?history='+size14;
    const historyHtml=await body(owner,historyPath);
    assert.match(historyHtml,/Physical count fixture/);
    assert.match(historyHtml,/Supplier purchase/);
    assert.match(historyHtml,/Damaged: Broken clasp fixture/);
    const auditHtml=(await body(owner,'/admin/inventory?audit=1')).replaceAll('<!-- -->','');
    const audited=auditHtml.split('<article').find(article=>article.includes('href="'+historyPath+'"'))?.split('</article>')[0];
    assert.match(audited,/Balance matches · Recorded 2/);
    assert.doesNotMatch(audited,/History gaps|Unverified opening/);
    for(const path of [historyPath,'/admin/inventory?audit=1']){
      const guest=await send(shopper,path);
      assert.equal(guest.status,307);
      assert.match(guest.headers.get('location'),/admin\/login/);
    }
    assert.match(postDamage.replaceAll('<!-- -->',''),/14 \(2 available\)/);
    assert.match(decodeURIComponent((await send(owner,damagePath,{...damage,quantity:'2'})).headers.get('location')),/already used/);
    const changed=await body(owner,'/admin/pricing?rate=201');
    assert.equal(location(await send(owner,'/api/admin/silver-rate',{rate:'201',confirm:'1',revision:revisionFor(changed)})),'/admin/pricing');
    assert.match(await body(shopper,receipt),/\u20b91,500/);
    assert.match(await body(owner,edit),/Record damaged stock/);
    const activities=await body(owner,'/admin/security');
    assert.match(activities,/Receive supplier stock/);
    for (const action of ['Update silver rate','Create supplier','Remove product photo','Update shop settings'])
      assert.ok(activities.includes(action),action);
    assert.match(activities,/Replace product photo/);
    assert.doesNotMatch(activities,/SUPPLY-TEST-001|Private contact fixture/);
    const reportDownload=await send(owner,'/api/admin/reports.xlsx');
    assert.match(reportDownload.headers.get('content-type'),/spreadsheetml/);
    assert.equal(Buffer.from(await reportDownload.arrayBuffer()).subarray(0,2).toString(),'PK');
    assert.equal((await send(shopper,'/api/admin/reports.xlsx')).status,401);
    const reportPdf=await send(owner,'/api/admin/reports.pdf');
    assert.equal(reportPdf.headers.get('content-type'),'application/pdf');
    assert.equal(Buffer.from(await reportPdf.arrayBuffer()).subarray(0,5).toString(),'%PDF-');
    assert.equal((await send(shopper,'/api/admin/reports.pdf')).status,401);
    const pdfPath=receipt.replace('/order-confirmation/','/api/receipt/');
    const pdf=await send(shopper,pdfPath);
    assert.equal(pdf.status,200);
    assert.equal(pdf.headers.get('content-type'),'application/pdf');
    assert.equal(pdf.headers.get('referrer-policy'),'no-referrer');
    assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0,5).toString(),'%PDF-');
    assert.equal((await send(shopper,'/api/receipt/'+randomBytes(32).toString('hex'))).status,404);
    const catalogue=await body(owner,'/admin/products');
    assert.match(catalogue,/Missing: photo/);
    assert.match(catalogue,/Photo, description and variant added/);
    const keys=[...catalogue.matchAll(/value="(\d+:none)"/g)].map(m=>m[1]).slice(0,2);
    assert.equal(keys.length,2);
    const bulk=(items,target='festival')=>{
      const data=new FormData();
      data.set('collection',target);
      data.set('confirm','1');
      data.set('back','/admin/products');
      for (const item of items) data.append('item',item);
      return data;
    };
    const bulkPath='/api/admin/bulk-collection';
    assert.equal((await send(shopper,bulkPath,bulk(keys))).status,401);
    const stale=await send(owner,bulkPath,bulk([keys[0],keys[1].replace('none','gifts')]));
    assert.match(decodeURIComponent(stale.headers.get('location')),/Collection changed/);
    const saved=await send(owner,bulkPath,bulk(keys));
    assert.match(saved.headers.get('location'),/updated=1/);
    const changedList=await body(owner,'/admin/products');
    for (const item of keys) assert.ok(changedList.includes('value="'+item.replace('none','festival')+'"'));
    assert.match((await send(owner,bulkPath,bulk(keys.map(i=>i.replace('none','festival')),'none'))).headers.get('location'),/updated=1/);
    const mediaRows=database=>database.prepare('SELECT id,product,position,cover,alt,image,thumbnail,source FROM photos ORDER BY id').all();
    const sourceView=dbView();
    let expectedMedia;
    try { expectedMedia=mediaRows(sourceView); } finally {sourceView.close();}
    assert.ok(expectedMedia.some(row=>row.image?.length && row.thumbnail?.length));
    const backupDir=join(folder,'verified-backups');
    mkdirSync(backupDir);
    for(let i=0;i<3;i++) execFileSync(process.execPath,['scripts/shop.mjs','backup-auto',backupDir],
      {env:{...env,SHOP_BACKUP_RETENTION:'2'}});
    const retained=readdirSync(backupDir);
    assert.equal(retained.length,2);
    for (const file of retained) {
      const restored=new DatabaseSync(join(backupDir,file),{readOnly:true});
      try {
        assert.ok(isDeepStrictEqual(mediaRows(restored),expectedMedia),'All media and photo metadata must survive restore');
        assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
        assert.equal(restored.prepare('PRAGMA foreign_key_check').all().length,0);
        assert.equal(restored.prepare('SELECT count(*) n FROM photos WHERE product=?').get(formatId).n,6);
        assert.equal(restored.prepare("SELECT count(*) n FROM orders WHERE mode='live'").get().n,0);
      } finally {restored.close();}
    }
    assert.throws(()=>execFileSync(process.execPath,['scripts/shop.mjs','migrate'],
      {env:{...env,SHOP_DEMO_DB:env.SHOP_DB},stdio:'pipe'}));
    const literalName="Owner's 100%_Silver & <Plain>";
    const literalPath=location(await send(owner,'/api/admin/product',{category:'rings',price:'1500',variants:'Standard | 1',name:literalName,
      creationRequest:randomBytes(32).toString('hex'),status:'draft'}));
    assert.match(literalPath,/^\/admin\/products\/\d+$/);
    const literalId=literalPath.split('/').at(-1);
    const checkLiteral=dbView();
    let literalSlug;
    try {
      const saved=checkLiteral.prepare('SELECT name,slug FROM products WHERE id=?').get(literalId);
      assert.equal(saved.name,literalName);
      literalSlug=saved.slug;
    } finally {checkLiteral.close();}
    const matches=await body(owner,'/admin/products?q='+encodeURIComponent(literalName));
    assert.match(matches.replaceAll('<!-- -->',''),/of 1 products/);
    assert.ok(matches.includes('href="'+literalPath+'"'));
    assert.match(matches,/100%_Silver &amp; &lt;Plain&gt;/);
    assert.doesNotMatch(matches,/<Plain>/);
    assert.match(await body(owner,'/admin/products?q='+encodeURIComponent("Owner's 100%XSilver")),/No matching products/);
    assert.ok(!(await body(shopper,'/search?q='+encodeURIComponent(literalName))).includes('href="/products/'+literalSlug+'"'));
    assert.equal((await send(shopper,'/products/'+literalSlug)).status,404);
    assert.equal((await send(shopper,'/admin/preview/'+literalId)).status,307);
    const archive={back:'/admin/products',confirm:'1'};
    assert.equal((await send(shopper,'/api/admin/archive-samples',archive)).status,401);
    const beforeArchive=dbView();
    const sampleCount=beforeArchive.prepare('SELECT count(*) n FROM products WHERE is_sample=1').get().n;
    beforeArchive.close();
    assert.ok(sampleCount>0);
    assert.match((await send(owner,'/api/admin/archive-samples',{back:archive.back})).headers.get('location'),/error=/);
    await send(owner,'/api/admin/archive-samples',archive);
    const archived=dbView();
    assert.equal(archived.prepare("SELECT count(*) n FROM products WHERE is_sample=1 AND status='archived'").get().n,sampleCount);
    assert.equal(archived.prepare('SELECT status FROM products WHERE id=?').get(id).status,'published');
    archived.close();
    await checkLargeCatalogue(env.SHOP_DEMO_DB,path=>body(owner,path));
    assert.match(await body(owner,'/admin/account'),/Account Settings/);
    {
      const change={email:'updated@example.invalid',password:credentials.password,newPassword:'updated-test-pass-345',repeatPassword:'updated-test-pass-345'};
      const update='/api/admin/account';
      assert.equal((await send(new Map(),update,change)).status,401);
      assert.equal(location(await send(owner,update,{...change,password:'wrong'})),'/admin/account');
      assert.equal(location(await send(owner,update,{...change,repeatPassword:'wrong'})),'/admin/account');
      const previous=new Map(owner);
      assert.equal(location(await send(owner,update,change)),'/admin/login');
      assert.equal(location(await send(previous,'/admin/account')),'/admin/login');
      assert.equal(location(await send(owner,'/api/admin/login',credentials)),'/admin/login');
      const changed={email:change.email,password:change.newPassword};
      assert.equal(location(await send(owner,'/api/admin/login',changed)),'/admin');
      assert.equal(location(await send(owner,update,{...changed,email:credentials.email,newPassword:credentials.password,repeatPassword:credentials.password})),'/admin/login');
      assert.equal(location(await send(owner,'/api/admin/login',credentials)),'/admin');
    }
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
    const securityHistory=await body(owner,'/admin/security');
    assert.match(securityHistory,/Configure optional 2FA/);
    assert.ok(![secret,recovery,env.OWNER_PASSWORD].some(value=>securityHistory.includes(value)));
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

async function checkLargeCatalogue(filename,read) {
  const fixture=new DatabaseSync(filename);
  let sku;
  try {
    fixture.exec(`BEGIN;
      WITH RECURSIVE seq(n) AS (VALUES(1) UNION ALL SELECT n+1 FROM seq WHERE n<3000)
      INSERT INTO products(slug,name,category,price,description,status,featured,bestseller)
      SELECT 'scale-'||n,printf('Scale & Silver %04d',n),'rings',10000,'Fixture','draft',0,0 FROM seq;
      INSERT INTO variants(product,size,stock) SELECT id,'Standard',1 FROM products WHERE slug LIKE 'scale-%';
      COMMIT;`);
    sku=fixture.prepare("SELECT sku FROM products WHERE slug='scale-1'").get().sku;
  } finally {fixture.close();}
  const prefix='/admin/products?q='+encodeURIComponent('Scale & Silver');
  const measured=async path=>{
    const start=performance.now();
    const html=await read(path);
    console.log('Catalogue probe',path,Math.round(performance.now()-start),'ms',Buffer.byteLength(html),'bytes');
    return html;
  };
  const first=await measured(prefix);
  const exact=await measured('/admin/products?q='+encodeURIComponent(sku));
  assert.ok(exact.includes('Scale &amp; Silver 0001'));
  const names=html=>[...html.matchAll(/>Scale &amp; Silver (\d{4})<\/a>/g)].map(match=>match[1]);
  assert.equal(names(first).length,100);
  assert.equal(names(first)[0],'3000');
  assert.ok(Buffer.byteLength(first)<500000);
  const next=first.match(/href="([^"]+)">Next page<\/a>/)?.[1].replaceAll('&amp;','&');
  assert.ok(next?.startsWith('/admin/products?'));
  const second=await read(next);
  assert.equal(names(second)[0],'2900');
  assert.equal(new Set([...names(first),...names(second)]).size,200);
  assert.match(second,/Previous page/);
  const last=await measured(prefix+'&page=30');
  assert.equal(names(last).at(-1),'0001');
  assert.doesNotMatch(last,/>Next page<\/a>/);
  assert.deepEqual(names(await read(prefix+'&page=99999')),names(last));
  assert.deepEqual(names(await read(prefix+'&page=-1')),names(first));
  const queries=[[prefix,first],[next,second],[prefix+'&page=30',last],['/admin/products?q='+encodeURIComponent(sku),exact]];
  const started=performance.now();
  await Promise.all([...queries,...queries,...queries].map(async ([path,expected])=>{
    assert.deepEqual(names(await read(path)),names(expected),path);
  }));
  console.log('12 concurrent catalogue reads',Math.round(performance.now()-started),'ms');
  const shop=new DatabaseSync(filename);
  try {
    shop.exec("UPDATE products SET status='published' WHERE slug LIKE 'scale-%'");
    const query='/search?q=Scale+%26+Silver&size=Standard&stock=1&sort=low';
    const results=await measured(query);
    assert.equal(names(results).length,48);
    assert.ok(Buffer.byteLength(results)<550000);
    const secondLink=results.match(/href="([^"]+)">Next page<\/a>/)?.[1].replaceAll('&amp;','&');
    const target=new URL(secondLink,'http://localhost');
    assert.equal(target.pathname,'/search');
    assert.deepEqual([...target.searchParams].sort(),[...new URL(query+'&page=2',target).searchParams].sort());
    const pageTwo=await read(secondLink);
    assert.equal(new Set([...names(results),...names(pageTwo)]).size,96);
    const end=await measured(query+'&page=999999');
    assert.equal(names(end).length,24);
    assert.equal(names(end).at(-1),'0001');
    assert.doesNotMatch(end,/>Next page<\/a>/);
    assert.deepEqual(names(await read('/search?q='+encodeURIComponent(sku))),['0001']);
    assert.deepEqual(names(await read(query.replace('Standard','Other'))),[]);
  } finally {shop.close();}
}

test('catalogue workbook keeps Gujarati text and rejects conflicting cells and invalid references',()=>{
  const book=(xml,strings='')=>zipSync({
    'xl/worksheets/sheet1.xml':strToU8('<worksheet><sheetData>'+xml+'</sheetData></worksheet>'),
    'xl/sharedStrings.xml':strToU8('<sst><si><t>'+strings+'</t></si></sst>')
  });
  assert.deepEqual(readWorkbook(book('<row r="2"><c r="A2" t="s"><v>0</v></c><c r="F2" t="inlineStr"><is><t>Silver</t><t> ring</t></is></c></row>','વીંટી')),
    [['વીંટી','','','','','Silver ring']]);
  for(const xml of ['<c r="A1"><v>1</v></c><c r="A1"><v>2</v></c>',
    '<c r="A2"><v>1</v></c>','<c r="A1" t="s"><v></v></c>',
    '<c r="A1" t="s"><v>3</v></c>','<c r="A1"><v>1</v><v>2</v></c>'])
    assert.throws(()=>readWorkbook(book('<row r="1">'+xml+'</row>')));
});
