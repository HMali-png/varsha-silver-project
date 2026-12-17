import { createHash } from 'node:crypto';
import { publicSpecFields, type ProductSpecs } from '../../../lib/product-specs';
import { byteRange, isProductMp4 } from '../../../lib/product-video';
import { galleryRevision,removeClip,saveClip,videoSlots } from '../../../lib/video-gallery';
import { makeWorkbook, readWorkbook } from '../../../lib/workbook';
import { reportFailure } from '../../../lib/report-failure.mjs';
import { salesReport,validDay } from '../../../lib/reports';
import { receiptPdf, salesReportPdf } from '../../../lib/receipt-pdf';
import {sandboxEnabled,sandboxPayment} from '../../../lib/sandbox-payment';
import { catalogueColumns, encodeCsv, readCatalogueCsv } from '../../../lib/catalogue-csv';
import { curatedCollections,defaults } from '../../../lib/catalogue.mjs';
import { decryptSecret, matchedStep, recoveryHash } from '../../../lib/totp.mjs';
import { scaledDecimal, silverPrice } from '../../../lib/silver-price.mjs';
import { currentSilverRate, ratePreview } from '../../../lib/silver-rate';
import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { all,get,run,slugify,transaction as databaseTransaction,verify,passwordHash } from '../../../lib/db.mjs';
import { applyStock,contactDigits,digest,instagramLink,owner,recordStock,recordOwnerActivity,orderAdjustments,sessionName,settings,settingsRevision,stockRevision,token } from '../../../lib/shop';
import { parseBag,checkoutMode,deliveryCharge,deliveryPrefixes,promotion,offerPrice } from '../../../lib/checkout';

export const dynamic = 'force-dynamic';
type Context = { params: Promise<{action:string[]}> };
class InputError extends Error {}
const fail = (message:string): never => { throw new InputError(message); };
const noStore = { 'Cache-Control':'private, no-store' };
const redirect = (origin:string,path:string) => NextResponse.redirect(new URL(path,origin),{status:303,headers:noStore});
const error = (message:string,status:number) => NextResponse.json({error:message},{status,headers:noStore});
const safePath = (path:string, fallback:string) => path.startsWith('/') && !path.startsWith('//') &&
  !/[\\\u0000-\u0020]/.test(path) ? path : fallback;
const bounded = (value:number, max:number) => Number.isSafeInteger(value) && value>=0 && value<=max;
function clean(form:FormData,name:string,max=300) {
  const entry=form.get(name)??'';
  if(typeof entry!=='string'||entry.includes('\0')) return fail('Check the submitted text.');
  const value=entry.trim();
  if(value.length>max) fail('A submitted value is too long. Shorten it and try again.');
  return value;
}
const recordId=(value:string)=>/^[1-9]\d*$/.test(value)&&Number.isSafeInteger(Number(value));
const secure = () => URL.parse(process.env.SHOP_ORIGIN || '')?.protocol==='https:';
function formOrigin(req:NextRequest): string | null {
  const canonical = URL.parse(process.env.SHOP_ORIGIN || req.nextUrl.origin);
  if (!canonical) return null;
  if (canonical.protocol !== 'http:' || !['localhost','127.0.0.1','[::1]'].includes(canonical.hostname))
    return canonical.origin;

  // Next.js can build its internal URL from the bind address instead of the browser's Host.
  const host = req.headers.get('host');
  if (!host || !/^(localhost|127\.0\.0\.1|\[::1\])(?::[0-9]{1,5})?$/i.test(host)) return null;
  return URL.parse('http://'+host)?.origin ?? null;
}
function setCookie(response:NextResponse,name:string,value:string,maxAge:number) {
  response.cookies.set(name,value,{httpOnly:true,sameSite:'lax',secure:secure(),path:'/',maxAge});
}
class MalformedForm extends Error {}
class SessionExpired extends Error {}
class OversizedForm extends Error {}
const maxFormBytes=7_000_000;

async function boundedForm(req:NextRequest):Promise<FormData> {
  const type=req.headers.get('content-type') || '';
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)(?:;|$)/i.test(type)) throw new MalformedForm();
  const reader=req.body?.getReader();
  if (!reader) throw new MalformedForm();
  const chunks:Uint8Array[]=[];
  let bytes=0;
  try {
    for (;;) {
      const {done,value}=await reader.read();
      if (done) break;
      bytes+=value.byteLength;
      if (bytes>maxFormBytes) {
        void reader.cancel().catch(()=>{});
        throw new OversizedForm();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const raw=new Uint8Array(bytes);
  let offset=0;
  for (const chunk of chunks) {
    raw.set(chunk,offset);
    offset+=chunk.byteLength;
  }
  try {
    return await new Response(raw,{headers:{'Content-Type':type}}).formData();
  } catch {
    throw new MalformedForm();
  }
}
function validateAdminFields(action:string,form:FormData) {
  const fileKey=['product','photo','replace-photo','product-certificate','settings'].includes(action)
    ? 'image' : action==='product-video' ? 'clip' : action==='import-products' ? 'catalogue' : null;
  const seen=new Set<string>();
  for(const [key,value] of form){
    if(key===fileKey){
      if(!(value instanceof File)) fail('Choose a file for the upload field.');
      continue;
    }
    if(typeof value!=='string') return fail('Unexpected file field.');
    if(seen.has(key)&&!(action==='bulk-collection'&&key==='item')) fail('Submit each field only once.');
    seen.add(key);
    if(value.includes('\0')) fail('Check the submitted text.');
    if(['id','adjustment'].includes(key)&&action!=='product'&&!recordId(value))
      fail('Select a valid record.');
    if(key==='supplier'&&value&&!recordId(value)) fail('Choose an existing supplier.');
    if(['minimumStock','position','returnWindowDays'].includes(key)&&value&&!/^\d+$/.test(value))
      fail('Use whole numbers for stock, position and days.');
    if(key==='variants'&&value.length>6000) fail('Check the variant lines.');
    if(action==='record-refund'&&key==='reference'&&value.length>300)
      fail('Use a refund reference of at most 300 characters.');
    if(['confirm','cover','shared','featured','bestseller'].includes(key)&&!['1','on'].includes(value))
      fail('Check the selected options.');
    if(['remove','replace'].includes(key)&&value!=='1') fail('Invalid media action.');
  }
  if(fileKey==='image'){
    const files=form.getAll('image') as File[];
    const batch=action==='product'||action==='photo';
    if(files.length>1&&(!batch||files.some(file=>!file.name&&!file.size)))
      fail('Check the number of selected photos.');
    if(files.some(file=>file.name||file.size)&&
      (form.has('remove')||(action==='photo'&&form.has('photo'))||(action==='product'&&form.get('id'))))
      fail('Upload photos separately from this change.');
  }
  if(action==='product-video'){
    for(const key of ['slot','swap']){
      if(form.has(key)&&!/^[1-6]$/.test(String(form.get(key)))) fail('Choose a video position from 1 to 6.');
    }
    if((form.has('swap')||form.has('remove'))&&(form.has('clip')||form.has('replace')))
      fail('Submit one video action at a time.');
  }
}

async function image(file:FormDataEntryValue|null) {
  if (!(file instanceof File) || (!file.name && !file.size)) return null;
  if (!file.size) fail('The selected image is empty.');
  if (file.size>6_000_000 || !['image/jpeg','image/png','image/webp'].includes(file.type)) fail('Upload a JPEG, PNG or WebP under 6 MB.');
  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const signature = bytes.subarray(0,3).equals(Buffer.from('ffd8ff','hex')) ? 'image/jpeg'
      : bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) ? 'image/png'
      : bytes.toString('latin1',0,4)==='RIFF' && bytes.toString('latin1',8,12)==='WEBP' ? 'image/webp' : null;
    if (!signature) fail('The image could not be read.');
    if (signature !== file.type) fail('Upload a JPEG, PNG or WebP photo.');
    const source = sharp(bytes, { limitInputPixels: 50_000_000 });
    const { format, pages } = await source.metadata();
    if (pages && pages > 1) fail('Upload a single still photo.');
    if (!format || !['jpeg','png','webp'].includes(format) || file.type!=='image/'+format) fail('Upload a JPEG, PNG or WebP photo.');
    return await source.rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:84}).toBuffer();
  } catch (cause) {
    if (cause instanceof InputError) throw cause;
    return fail('The image could not be read.');
  }
}
const thumbnailOf = (binary: Buffer) => sharp(binary)
  .resize({width:480,height:480,fit:'inside',withoutEnlargement:true}).webp({quality:76}).toBuffer();

async function productImages(form: FormData) {
  const files = form.getAll('image').filter((file): file is File => file instanceof File && Boolean(file.name || file.size));
  if (files.length > 8 || files.reduce((size, file) => size + file.size, 0) > 6_000_000)
    fail('Choose up to 8 photos with a combined size of 6 MB.');
  const images: {binary:Buffer; thumbnail:Buffer}[] = [];
  const seen = new Set<string>();
  for (const file of files) {
    const binary = await image(file);
    if (!binary) continue;
    const key = binary.toString('base64');
    if (seen.has(key)) continue;
    seen.add(key);
    images.push({binary, thumbnail:await thumbnailOf(binary)});
  }
  return images;
}

function publishedImage(req:NextRequest,bytes:Uint8Array){
  const etag='"'+createHash('sha256').update(bytes).digest('hex')+'"';
  const headers={'Cache-Control':'private, no-cache, must-revalidate',ETag:etag,'Content-Type':'image/webp','X-Content-Type-Options':'nosniff'};
  const tags=req.headers.get('if-none-match')?.split(',').map(tag=>tag.trim().replace(/^W\//,''));
  if(tags?.includes(etag)||tags?.includes('*')) return new NextResponse(null,{status:304,headers});
  return new NextResponse(new Uint8Array(bytes),{headers});
}

export async function GET(req:NextRequest,{params}:Context) {
  const [group,id,representation,...extra] = (await params).action;
  if(group==='admin'&&id==='pending-count'&&!representation){
    if(!owner(req.cookies.get(sessionName)?.value)) return error('Sign in required.',401);
    return NextResponse.json(get("SELECT count(*) n FROM orders WHERE fulfilment='pending'"),{headers:noStore});
  }
  if (group==='health' && !id) {
    get('SELECT 1');
    return NextResponse.json({status:'ok'},{headers:noStore});
  }
  if(group==='admin'&&id==='invoice.pdf'&&representation&&!extra.length){
    if(!owner(req.cookies.get(sessionName)?.value))return error('Sign in required.',401);
    if(!recordId(representation))return error('Not found.',404);
    const order=get('SELECT * FROM orders WHERE id=?',Number(representation));
    if(!order)return error('Not found.',404);
    const buyer=JSON.parse(order.customer);
    const billing=[buyer.name,buyer.billingAddress||[buyer.address,buyer.city,buyer.state,buyer.pin].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
    const lines=all('SELECT name,size,quantity,price FROM order_items WHERE order_id=? ORDER BY line_key',order.id);
    const pdf=await receiptPdf(order,lines,orderAdjustments(order.id),billing||'Customer');
    return new NextResponse(new Uint8Array(pdf),{headers:{...noStore,'Content-Type':'application/pdf',
      'Content-Disposition':'attachment; filename="proforma-'+order.id+'.pdf"'}});
  }
  if (group==='receipt' && id && /^[a-f0-9]{64}$/.test(id) && !representation) {
    const order=get(`SELECT id,number,placed,mode,payment,payment_method,fulfilment,delivery_method,subtotal,shipping,
      CASE WHEN json_valid(customer) THEN json_extract(customer,'$.localDelivery') END AS localDelivery,
      CASE WHEN json_valid(customer) THEN json_extract(customer,'$.deliveryDays') END AS deliveryDays
      FROM orders WHERE secret=?`,id);
    if (!order) return error('Not found.',404);
    const lines=all('SELECT name,size,quantity,price FROM order_items WHERE order_id=? ORDER BY line_key',order.id);
    const pdf=await receiptPdf(order,lines,orderAdjustments(order.id));
    const filename=order.number.replace(/[^a-zA-Z0-9-]/g,'') || 'varsha-receipt';
    return new NextResponse(new Uint8Array(pdf),{headers:{...noStore,'Content-Type':'application/pdf',
      'Content-Disposition':'attachment; filename="'+filename+'.pdf"'}});
  }
  if (group==='admin' && ['catalogue.csv','catalogue.xlsx','catalogue-template.xlsx','reports.xlsx','reports.pdf'].includes(id||'') && !representation) {
    if (!owner(req.cookies.get(sessionName)?.value)) return error('Sign in required.',401);
    const attachment=(bytes:Uint8Array<ArrayBuffer>, filename:string)=>new NextResponse(bytes,{headers:{...noStore,
      'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':'attachment; filename="'+filename+'"'}});
    if (id==='catalogue-template.xlsx') return attachment(new Uint8Array(makeWorkbook([{name:'Import',rows:[[...catalogueColumns]]}])),'varsha-catalogue-template.xlsx');
    if (id==='reports.xlsx'||id==='reports.pdf') {
      const report=salesReport(req.nextUrl.searchParams.get('from')||undefined,req.nextUrl.searchParams.get('to')||undefined);
      const {start,end,sales,paid,best,stock,refunds,purchases}=report;
      if (start>end) return error('Choose an end date on or after the start date.',400);
      if (id==='reports.pdf') return new NextResponse(new Uint8Array(await salesReportPdf(report)),{headers:{...noStore,
        'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="varsha-owner-report.pdf"'}});
      const workbook=makeWorkbook([
        {name:'Orders and payments',rows:[
          ['From',start],['Through',end],['Currency','INR'],['Orders',sales.orders],['Open fulfilments',sales.pending],
          ['Delivered',sales.delivered],['Cancelled',sales.cancelled],['Pending COD amount',sales.outstanding/100],
          ['Merchandise receipts',paid.merchandise/100],['Delivery fees received',paid.shipping/100],['Cash refunds recorded',refunds.amount/100],
          ['Gross merchandise profit',report.gross===null?'Incomplete':report.gross/100],
          ['Expenses for exact period',report.expense?report.expense.amount/100:'Not confirmed'],
          ['Net profit incl. shipping',report.net===null?'Incomplete':report.net/100]
        ]},
        {name:'Inventory',rows:[
          ['Units available',stock.units],['Variants low in stock',stock.low],['Out-of-stock variants',stock.empty],
          ['Published products',stock.products],['Low-stock products',stock.lowProducts],['Out-of-stock products',stock.emptyProducts],
          ['Inventory value (INR)',stock.unknown?'Incomplete':stock.valuation/100],['Units missing cost',stock.unknown],
          ['Purchase receipts',purchases.receipts],['Units received',purchases.units],['Purchase cost (INR)',purchases.cost/100]
        ]},
        {name:'Best-selling items',rows:[['Item','Net units'],...best.map(item=>[item.name,item.units])]},
        {name:'SKU sales',rows:[['SKU','Item','Current category','Sold','Returned','Net units','Net merchandise (INR)'],
          ...report.items.map(i=>[i.sku,i.name,i.category,i.sold,i.returned,i.units,i.net/100])]},
        {name:'Category sales',rows:[['Current category','Returned','Net units','Net merchandise (INR)'],
          ...Array.from(report.categories,([category,i])=>[category,i.returned,i.units,i.net/100])]},
        {name:'Stock movements',rows:[['Timestamp UTC','SKU','Size','Change','Balance','Reason'],
          ...all(`SELECT m.recorded,p.sku,v.size,m.delta,m.quantity,m.reason FROM stock_movements m
            LEFT JOIN variants v ON v.id=m.variant LEFT JOIN products p ON p.id=v.product
            WHERE m.recorded>=? AND m.recorded<? ORDER BY m.recorded,m.id`,report.startTime,report.endTime)
            .map(m=>[m.recorded,m.sku??'Unknown',m.size??'',m.delta,m.quantity,m.reason])]},
        {name:'Payment methods',rows:[['Method','Paid orders','Collected (INR)'],
          ...report.methods.map(row=>[row.payment_method,row.orders,row.collected/100])]}
      ]);
      return attachment(new Uint8Array(workbook),'varsha-reports.xlsx');
    }
    const rows=all(`SELECT p.name,p.category,p.price,v.size,v.stock,p.description,p.sku,p.status
      FROM products p LEFT JOIN variants v ON v.product=p.id AND v.active=1 ORDER BY p.id,v.id`);
    const cells=[[...catalogueColumns,'sku','status'],...rows.map(row=>[
      row.name,row.category,row.price/100,row.size??'',row.stock??'',row.description,row.sku,row.status
    ])];
    if (id==='catalogue.xlsx') return attachment(new Uint8Array(makeWorkbook([{name:'Catalogue',rows:cells}])),'varsha-catalogue.xlsx');
    return new NextResponse(encodeCsv(cells),{headers:{...noStore,'Content-Type':'text/csv; charset=utf-8',
      'Content-Disposition':'attachment; filename="varsha-catalogue.csv"'}});
  }
  if (group==='admin') return owner(req.cookies.get(sessionName)?.value) ? error('Use the owner dashboard.',405) : error('Sign in required.',401);
  if (group==='certificate' && id && recordId(id) && !representation) {
    const certificate=get('SELECT c.image,c.shared,p.status FROM product_certificates c JOIN products p ON p.id=c.product WHERE c.product=?',Number(id));
    if (!certificate || (!(certificate.shared&&certificate.status==='published')&&!owner(req.cookies.get(sessionName)?.value)))
      return error('Not found.',404);
    return new NextResponse(new Uint8Array(certificate.image),{headers:{...noStore,'Content-Type':'image/webp','X-Robots-Tag':'noindex, nofollow'}});
  }
  if (group==='video' && id && recordId(id) && !extra.length) {
    const slot=representation===undefined?1:Number(representation);
    if(!videoSlots.includes(slot)||String(slot)!==(representation??'1')) return error('Not found.',404);
    const video=get(`SELECT v.clip FROM video_gallery v JOIN products p ON p.id=v.product
      WHERE v.product=? AND v.slot=? AND (p.status='published' OR ?=1)`,
      Number(id),slot,Number(owner(req.cookies.get(sessionName)?.value)));
    if (!video) return error('Not found.',404);
    const size=video.clip.length;
    const headers={...noStore,'Content-Type':'video/mp4','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
    const requested=req.headers.get('range');
    if (!requested) return new NextResponse(new Uint8Array(video.clip),{headers:{...headers,'Content-Length':String(size)}});
    const range=byteRange(requested,size);
    if (!range) return new NextResponse(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+size}});
    const {start,end}=range;
    return new NextResponse(new Uint8Array(video.clip.subarray(start,end+1)),{status:206,headers:{
      ...headers,'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':String(end-start+1)
    }});
  }
  if (group==='banner' && !id) {
    const photo = get("SELECT value FROM settings WHERE key='bannerPhoto'")?.value;
    if (!photo) return error('Not found.',404);
    return publishedImage(req,Buffer.from(photo,'base64'));
  }
  if (group!=='photo' || !recordId(id||'') || (representation && representation!=='thumb') || extra.length) return error('Not found.',404);
  const photo = get(`SELECT CASE WHEN ? THEN coalesce(photos.thumbnail,photos.image) ELSE photos.image END AS image,
    products.status FROM photos JOIN products ON products.id=photos.product WHERE photos.id=?`,
    Number(representation==='thumb'),Number(id));
  if (!photo?.image || (photo.status!=='published' && !owner(req.cookies.get(sessionName)?.value))) return error('Not found.',404);
  if (photo.status==='published') return publishedImage(req,photo.image);
  return new NextResponse(new Uint8Array(photo.image),{headers:{...noStore,'Content-Type':'image/webp','X-Content-Type-Options':'nosniff'}});
}
export async function POST(req:NextRequest,{params}:Context) {
  const [group,action,...extra] = (await params).action;
  if (process.env.VERCEL === '1' && (group==='admin' || group==='checkout' || (group==='privacy' && action==='request')))
    return error('Unavailable in the sample catalogue.',403);
  if (extra.length) return error('Unknown action.',404);
  const session = req.cookies.get(sessionName)?.value;
  const requiresOwner=group==='admin' && action!=='login';
  if (requiresOwner && !owner(session)) return error('Sign in required.',401);
  // Upload processing and SQLite lock waits can outlive the original session.
  const transaction=<T>(write:()=>T):T=>databaseTransaction(()=>{
    if (requiresOwner && !owner(session)) throw new SessionExpired();
    return write();
  });
  const origin = formOrigin(req);
  if (!origin || req.headers.get('origin')!==origin) return error('Request origin rejected.',403);
  if (Number(req.headers.get('content-length'))>maxFormBytes) return error('Upload too large.',413);
  let back = '/';
  try {
    const form = await boundedForm(req);
    back = safePath(clean(form,'back',4096),'/');
    if (group==='admin') {
      if (['photo','remove-photo','replace-photo','product-certificate','product-video'].includes(action)) {
        for(const key of ['id','photo']){
          const values=form.getAll(key);
          if(key==='photo' && !values.length && action!=='remove-photo' && action!=='replace-photo') continue;
          if(values.length!==1 || typeof values[0]!=='string' || !recordId(values[0])) fail('Select one valid product and photo.');
        }
      }
      if (['receive-stock','damaged-stock','quick-stock','order-adjustment'].includes(action)) {
        const seen=new Set<string>();
        for(const [key,value] of form.entries()){
          const max=key==='reason'&&action==='damaged-stock'?250:300;
          if(seen.has(key) || typeof value!=='string' || value.length>max)
            return fail('Submit each stock field once and check its length.');
          seen.add(key);
          if(['confirm','restock'].includes(key) && !['1','on'].includes(value))
            fail('Review the confirmation and stock options.');
          if(['id','line','variant','supplier','quantity','replacement'].includes(key) &&
              !(key==='replacement' && value==='') && (!/^[1-9]\d*$/.test(value)||!Number.isSafeInteger(Number(value))))
            fail('Review the selected item and quantity.');
        }
      }
      validateAdminFields(action,form);
      if (action==='login'||action==='account') {
        const changing=action==='account';
        back=changing?'/admin/account':'/admin/login';
        const email=clean(form,'email',254).toLowerCase();
        const password=String(form.get('password')??'');
        const account=get('SELECT * FROM owners WHERE id=1');
        const nextPassword=changing?String(form.get('newPassword')??''):'';
        if(changing){
          if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('Enter a valid email address.');
          if(nextPassword!==form.get('repeatPassword')) fail('New passwords do not match.');
          if(nextPassword && (nextPassword.trim().length<14 || nextPassword.length>128))
            fail('Use 14 to 128 characters for your new password.');
          if(nextPassword===password || (!nextPassword && email===account?.email))
            fail('Choose a different email or password.');
        }
        const now=Date.now();
        const scope='owner';
        const attempts=get('SELECT * FROM login_attempts WHERE scope=?',scope);
        if (attempts?.until>now && attempts.count>=8) {
          fail('Too many attempts. Try again in 15 minutes.');
        }
        const rejectSignIn = () => transaction(()=>{
          run(`INSERT INTO login_attempts(scope,count,until) VALUES (?,1,?)
            ON CONFLICT(scope) DO UPDATE SET
              count=CASE WHEN until>? THEN count+1 ELSE 1 END,
              until=CASE WHEN until>? THEN until ELSE excluded.until END`,scope,now+900000,now,now);
          run("INSERT INTO login_history(recorded,result) VALUES (?,'failed')",new Date(now).toISOString());
        });
        if (password.length>128 || !account || !verify(password,account.password) || (!changing && account.email!==email)) {
          rejectSignIn();
          fail('Sign-in details are incorrect.');
        }
        const replacement=nextPassword?passwordHash(nextPassword):account.password;
        const value=token();
        const authenticated=transaction(() => {
          if (get('SELECT 1 FROM login_attempts WHERE scope=? AND until>? AND count>=8',scope,Date.now()))
            fail('Too many attempts. Try again in 15 minutes.');
          const current=get('SELECT email,password,totp_secret,totp_last_step FROM owners WHERE id=1');
          if (!current || current.email!==account.email || current.password!==account.password) return false;
          if (current.totp_secret) {
            const provided=clean(form,'secondFactor',64);
            if (/^[a-f0-9]{24}$/i.test(provided)) {
              if (!run('DELETE FROM recovery_codes WHERE hash=?', recoveryHash(provided)).changes) return false;
            } else {
              let step:number|null=null;
              try {
                step=matchedStep(decryptSecret(current.totp_secret),provided,now);
              } catch {
                return false;
              }
              if (step===null || (current.totp_last_step!==null && step<=current.totp_last_step)) return false;
              run('UPDATE owners SET totp_last_step=? WHERE id=1',step);
            }
          }
          run('DELETE FROM login_attempts WHERE scope=?',scope);
          if(changing){
            run('UPDATE owners SET email=?,password=? WHERE id=1',email,replacement);
            const saved=get('SELECT email,password FROM owners WHERE id=1');
            if(!saved||saved.email!==email||!verify(nextPassword||password,saved.password))throw Error('Account verification failed');
            run('DELETE FROM sessions');
            if(!current.totp_secret)run('DELETE FROM recovery_codes');
            if(!get('SELECT 1 FROM owners WHERE id=1 AND email=? AND password=?',email,replacement)) fail('ખાતું સાચવી શકાયું નથી.');
            recordOwnerActivity(process.env.SHOP_LOCAL_MODE==='practice'?'Practice account updated':'Account updated','owner',1);
            return true;
          }
          run('DELETE FROM sessions WHERE expires<=? OR token=?',now,session?digest(session):'');
          run('INSERT INTO sessions(token,expires,last_seen) VALUES (?,?,?)',digest(value),now+28800000,now);
          recordOwnerActivity('Sign in','owner',1);
          run("INSERT INTO login_history(recorded,result) VALUES (?,'success')",new Date(now).toISOString());
          return true;
        });
        if (!authenticated) {
          rejectSignIn();
          fail('Sign-in details are incorrect.');
        }
        if(changing){
          const response=redirect(origin,'/admin/login?updated=1');
          setCookie(response,sessionName,'',0);
          return response;
        }
        const response=redirect(origin,'/admin');
        setCookie(response,sessionName,value,28800);
        return response;
      }
      if (action==='logout') {
        transaction(()=>{
          if (run('DELETE FROM sessions WHERE token=?',digest(session!)).changes)
            recordOwnerActivity('Sign out','owner',1);
        });
        const response=redirect(origin,'/admin/login');
        setCookie(response,sessionName,'',0);
        return response;
      }
      if (action==='product') {
        const id=Number(form.get('id'));
        if(form.has('id')&&!recordId(String(form.get('id'))))
          fail('Select a valid product.');
        if(form.has('pricingMode')&&!['fixed','silver'].includes(String(form.get('pricingMode'))))
          fail('Choose a valid pricing method.');
        const name=clean(form,'name');
        const fixedPrice=scaledDecimal(clean(form,'price'),2,100_000_000);
        const category=clean(form,'category');
        const status=clean(form,'status');
        const rows=String(form.get('variants')??'').trim().split(/\r?\n/).map(line=>line.split('|').map(value=>value.trim()));
        if (!name ||  !get('SELECT 1 FROM categories WHERE slug=?',category) ||
            !['draft','published','archived'].includes(status) || rows.length>40 ||
            rows.some(([size,stock,...rest])=>!size || size.length>60 || !/^\d+$/.test(stock||'') || !bounded(Number(stock),1000000) || rest.length) ||
            new Set(rows.map(([size])=>size.toLowerCase())).size!==rows.length) fail('Check the name, category, price, and variant lines.');
        const parseOptional = (key:string, decimals:number, max:number) => {
          const input=clean(form,key);
          return input ? scaledDecimal(input,decimals,max) ?? fail('Check the product specifications and pricing fields.') : null;
        };
        const gross=parseOptional('grossWeight',3,1_000_000);
        const net=parseOptional('netWeight',3,1_000_000);
        const purity=parseOptional('purity',2,10000);
        if (gross!==null && net!==null && net>gross) fail('Net silver weight cannot exceed gross weight.');
        const hallmark=clean(form,'hallmark');
        const length=parseOptional('lengthMm',2,100_000);
        const width=parseOptional('widthMm',2,100_000);
        const stone=parseOptional('stoneWeight',3,1_000_000);
        if (stone!==null&&gross!==null&&(net??0)+stone>gross) fail('Net silver and stone weight cannot exceed gross weight.');
        const specs:ProductSpecs={...Object.fromEntries(Object.keys(publicSpecFields).map(key=>[key,clean(form,key,key==='specifications'?600:150)]))};
        const barcode=clean(form,'barcode',60);
        if (barcode) specs.barcode=barcode;
        if (length!==null) specs.lengthMm=length/100;
        if (width!==null) specs.widthMm=width/100;
        if (stone!==null) specs.stoneMg=stone;
        const purchaseCost=parseOptional('purchaseCost',2,100_000_000);
        const storage=clean(form,'storageLocation',100);
        const supplierText=clean(form,'supplier');
        const supplier=supplierText ? Number(supplierText) : null;
        if (supplier!==null && (!Number.isSafeInteger(supplier) || !get('SELECT 1 FROM suppliers WHERE id=?',supplier))) fail('Choose an existing supplier.');
        const collection=clean(form,'collection') || null;
        if (collection && !Object.hasOwn(curatedCollections,collection)) fail('Choose a valid collection.');
        const minimum=Number(form.get('minimumStock') ?? 3);
        if (!bounded(minimum,1_000_000)) fail('Enter a valid minimum stock quantity.');
        const stockReason=clean(form,'stockReason') || (id?'Product stock edited':'Initial stock');
        const rateBased=clean(form,'pricingMode')==='silver';
        const makingMode=clean(form,'makingMode') || 'fixed';
        if (!['fixed','percent','per-gram'].includes(makingMode)) fail('Choose a valid making charge method.');
        const pricing=rateBased ? {
          weight:net || fail('Enter the net silver weight.'),
          purity:purity || fail('Enter the silver purity.'),
          makingMode,
          making:parseOptional('making',2,makingMode==='percent'?10000:100_000_000) ?? 0,
          extra:parseOptional('extra',2,100_000_000) ?? 0,
          discount:parseOptional('discount',2,100_000_000) ?? 0,
          tax:parseOptional('tax',2,10000) ?? 0,
        } : null;
        const request = clean(form,'creationRequest');
        if (!id && request && !/^[a-f0-9]{64}$/.test(request)) fail('Reload the form and try again.');
        const requestHash = !id && request ? digest(request) : null;
        const images = id ? [] : await productImages(form);
        const coverAlt = clean(form,'imageAlt') || name;
        const product=transaction(() => {
          const rate=pricing ? currentSilverRate() : 0;
          const price = pricing ? rate && silverPrice(rate,pricing) : fixedPrice;
          if (!price) fail('Set the daily silver rate and check the calculated price, or enter a valid fixed price.');
          let productId=id;
          const oldStock=new Map<number,number>();
          let previousPrice:number|undefined;
          if (id) {
            const existing=get('SELECT price FROM products WHERE id=?',id);
            if (!existing) fail('Product not found.');
            previousPrice=existing.price;
            if (clean(form,'revision')!==stockRevision(id)) fail('Stock changed while this form was open. Review the current quantities and save again.');
            run('UPDATE products SET name=?,category=?,price=?,description=?,status=?,featured=?,bestseller=? WHERE id=?',
              name,category,price,clean(form,'description',6000),status,+form.has('featured'),+form.has('bestseller'),id);
            for (const variant of all('SELECT id,stock FROM variants WHERE product=?',id)) oldStock.set(variant.id,variant.stock);
            run('UPDATE variants SET stock=0,active=0 WHERE product=?',id);
          } else {
            const previous = requestHash && get('SELECT id FROM products WHERE creation_request=?',requestHash);
            if (previous) return previous.id;
            const base=slugify(name)||'jewellery';
            const slug=get('SELECT 1 FROM products WHERE slug=?',base)?base+'-'+token().slice(0,10):base;
            productId=Number(run('INSERT INTO products(slug,name,category,price,description,status,featured,bestseller,creation_request) VALUES (?,?,?,?,?,?,?,?,?)',
              slug,name,category,price,clean(form,'description',6000),status,+form.has('featured'),+form.has('bestseller'),requestHash).lastInsertRowid);
          }
          run('UPDATE products SET pricing=?,gross_weight=?,net_weight=?,purity=?,hallmark=?,minimum_stock=?,collection=?,purchase_cost=?,storage_location=?,supplier_id=?,specifications=? WHERE id=?',
            pricing ? JSON.stringify(pricing) : null,gross,net,purity,hallmark,minimum,collection,purchaseCost,storage,supplier,JSON.stringify(specs),productId);
          if (previousPrice!==undefined && previousPrice!==price)
            run('INSERT INTO price_history(product,old_price,new_price,reason,updated) VALUES (?,?,?,?,?)',
              productId,previousPrice,price,'Product edit',new Date().toISOString());
          for (const [size,stock] of rows) run('INSERT INTO variants(product,size,stock) VALUES (?,?,?) ON CONFLICT(product,size) DO UPDATE SET stock=excluded.stock,active=1',productId,size,Number(stock));
          for (const variant of all('SELECT id,stock FROM variants WHERE product=?',productId))
            recordStock(variant.id,oldStock.get(variant.id) ?? 0,variant.stock,stockReason);
          images.forEach(({binary,thumbnail}, index) => run('INSERT INTO photos(product,alt,position,cover,image,thumbnail) VALUES (?,?,?,?,?,?)',productId,coverAlt,index,+(index===0),binary,thumbnail));
          recordOwnerActivity(id?'Edit product':'Create product','product',productId);
          return productId;
        });
        return redirect(origin,!id && form.get('next')==='1' ? '/admin/products/new?saved=1' : '/admin/products/'+product);
      }
      if (action==='silver-rate') {
        const rate=scaledDecimal(clean(form,'rate'),2,1_000_000) ?? fail('Enter a valid rate.');
        if (!rate || !form.has('confirm')) fail('Review and confirm the new rate.');
        transaction(() => {
          const preview=ratePreview(rate);
          if (preview.revision!==clean(form,'revision')) fail('Prices changed. Preview the rate again.');
          const now=new Date().toISOString();
          run('INSERT INTO silver_rates(rate,updated) VALUES (?,?)',rate,now);
          recordOwnerActivity('Update silver rate','pricing',1);
          for (const row of preview.rows) {
            if (!row.next) fail('One or more products has an invalid calculated price.');
            if (row.next===row.price) continue;
            run('UPDATE products SET price=? WHERE id=?',row.next,row.id);
            run('INSERT INTO price_history(product,old_price,new_price,reason,updated) VALUES (?,?,?,?,?)',
              row.id,row.price,row.next,'Silver rate',now);
          }
        });
        return redirect(origin,'/admin/pricing?saved=1');
      }
      if (action==='resolve-privacy') {
        const rawId=form.get('id');
        const id=Number(rawId);
        if (typeof rawId!=='string' || !/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id) ||
            form.getAll('id').length!==1 || form.getAll('back').length>1 ||
            Array.from(form.keys()).some(key=>!['id','confirm','back'].includes(key)) ||
            form.getAll('confirm').length!==1 || !['1','on'].includes(String(form.get('confirm'))))
          fail('Confirm that you have responded to this privacy request.');
        transaction(()=>{
          if (!get('SELECT 1 FROM privacy_requests WHERE id=?',id)) fail('Privacy request not found.');
          const result=run("UPDATE privacy_requests SET status='resolved',resolved=? WHERE id=? AND status='pending'",new Date().toISOString(),id);
          if (result.changes) recordOwnerActivity('Resolve privacy request','privacy request',id);
        });
        return redirect(origin,/^\/admin\/privacy\?page=\d+$/.test(back)?back:'/admin/privacy');
      }
      if (action==='receive-stock') {
        const variant=Number(form.get('variant'));
        const supplier=Number(form.get('supplier'));
        const quantityText=clean(form,'quantity');
        const quantity=Number(quantityText);
        const unitCost=scaledDecimal(clean(form,'unitCost'),2,100_000_000);
        const reference=clean(form,'reference');
        const request=clean(form,'request');
        if (!/^\d+$/.test(quantityText) || !quantity || !bounded(quantity,1_000_000) ||
            unitCost===null || !reference || !/^[a-f0-9]{64}$/.test(request) || !form.has('confirm'))
          fail('Enter a quantity, purchase cost and reference, then confirm receipt.');
        transaction(() => {
          const key=digest(request);
          const previous=get('SELECT supplier,variant,quantity,unit_cost,reference FROM stock_purchases WHERE request=?',key);
          if (previous) {
            if (previous.supplier!==supplier || previous.variant!==variant || previous.quantity!==quantity ||
                previous.unit_cost!==unitCost || previous.reference!==reference)
              fail('This receipt was already recorded with different details. Review the stock history.');
            return;
          }
          const row=get("SELECT v.stock FROM variants v JOIN products p ON p.id=v.product WHERE v.id=? AND v.active=1 AND p.is_sample=0 AND p.status<>'archived'",variant);
          if (!row || !bounded(row.stock+quantity,1_000_000) || !get('SELECT 1 FROM suppliers WHERE id=?',supplier))
            fail('Choose an available product variant and supplier, within the stock limit.');
          const {lastInsertRowid}=run('INSERT INTO stock_purchases(supplier,variant,request,quantity,unit_cost,reference,recorded) VALUES (?,?,?,?,?,?,?)',
            supplier,variant,key,quantity,unitCost,reference,new Date().toISOString());
          run('UPDATE variants SET stock=stock+? WHERE id=?',quantity,variant);
          recordStock(variant,row.stock,row.stock+quantity,'Supplier purchase',String(lastInsertRowid));
          recordOwnerActivity('Receive supplier stock','purchase',Number(lastInsertRowid));
        });
        return redirect(origin,'/admin/inventory?received=1');
      }
      if (action==='supplier') {
        const id=Number(form.get('id'));
        const name=clean(form,'name',150);
        if (!name || get('SELECT 1 FROM suppliers WHERE name=? AND id<>?',name,id)) fail('Enter a unique supplier name.');
        if (id && !get('SELECT 1 FROM suppliers WHERE id=?',id)) fail('Supplier not found.');
        const contact=clean(form,'contact',300);
        transaction(() => {
          if (id) run('UPDATE suppliers SET name=?,contact=? WHERE id=?',name,contact,id);
          const supplier=id || Number(run('INSERT INTO suppliers(name,contact) VALUES (?,?)',name,contact).lastInsertRowid);
          recordOwnerActivity(id?'Edit supplier':'Create supplier','supplier',supplier);
        });

        return redirect(origin,'/admin/suppliers');
      }
      if (action==='import-products') {
        const upload=form.get('catalogue');
        const request=clean(form,'request');
        if (!(upload instanceof File) || form.getAll('catalogue').length!==1 || !upload.size || upload.size>500_000 ||
          !/\.(xlsx|csv)$/i.test(upload.name) || !/^[a-f0-9]{64}$/.test(request) ||
          form.get('confirm')!=='1') fail('Choose and confirm one .xlsx or .csv file under 500 KB.');
        const input=upload as File;
        let rows:string[][];
        try {
          const bytes=new Uint8Array(await input.arrayBuffer());
          rows=/\.xlsx$/i.test(input.name) ? readWorkbook(bytes) : readCatalogueCsv(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
        } catch {
          return fail('Cannot read the file. Use the Excel template without formulas or a UTF-8 CSV with six columns.');
        }
        const headers=rows.shift();
        if (headers?.length!==catalogueColumns.length || headers.some((cell,i)=>cell.trim().toLowerCase()!==catalogueColumns[i]) ||
            !rows.length||rows.length>200) fail('Use the import template and include up to 200 products.');
        const categorySet=new Set(all('SELECT slug FROM categories').map(row=>row.slug));
        const products=rows.map((row,index)=>{
          const [name,category,price,size,stock,description]=row.map(cell=>cell.trim());
          const money=scaledDecimal(price||'',2,100_000_000);
          if (row.length!==6 || !name || name.length>300 || !categorySet.has(category) || !money ||
              !size || size.length>60 || !/^\d+$/.test(stock||'') || !bounded(Number(stock),1_000_000) || description.length>6000)
            fail('Check the columns, category slug, price and stock for import record '+String(index+2)+'.');
          return {name,category,money,size,stock:Number(stock),description};
        });
        const batch='import:'+digest(request)+':';
        const fingerprint=digest(JSON.stringify(products));
        transaction(() => {
          // Store the normalized batch identity in the existing unique creation key.
          const previous=get('SELECT creation_request FROM products WHERE creation_request GLOB ? LIMIT 1',batch+'*');
          if(previous){
            if(!previous.creation_request.startsWith(batch+fingerprint+':'))
              fail('This import form was already used for different rows. Reload Products before importing a new file.');
            return;
          }
          if(get('SELECT id FROM products WHERE creation_request=?',digest(request+':0')))
            fail('This older import was already processed. Check the drafts before starting another import.');
          for (const [index,product] of products.entries()) {
            const key=batch+fingerprint+':'+index;
            const slug=(slugify(product.name).slice(0,100)||'jewellery')+'-'+token().slice(0,12);
            const {lastInsertRowid}=run(`INSERT INTO products(slug,name,category,price,description,status,featured,bestseller,creation_request)
              VALUES (?,?,?,?,?,'draft',0,0,?)`,slug,product.name,product.category,product.money,product.description,key);
            const variant=run('INSERT INTO variants(product,size,stock) VALUES (?,?,?)',lastInsertRowid,product.size,product.stock);
            recordStock(Number(variant.lastInsertRowid),0,product.stock,'Catalogue import');
            recordOwnerActivity('Import catalogue draft','product',Number(lastInsertRowid));
          }
        });
        return redirect(origin,'/admin/products?imported=1');
      }
      if (action==='duplicate-product') {
        const id=Number(form.get('id'));
        const request=clean(form,'request');
        if (!/^[a-f0-9]{64}$/.test(request) || !form.has('confirm')) fail('Confirm that you want to make a new draft.');
        const copied=transaction(() => {
          const existing=get('SELECT id FROM products WHERE creation_request=?',digest(request));
          if (existing) return existing.id;
          const original=get('SELECT slug FROM products WHERE id=?',id);
          if (!original) fail('Product not found.');
          const {lastInsertRowid}=run(`INSERT INTO products(slug,name,category,price,description,status,featured,bestseller,creation_request,is_sample,
            pricing,hallmark,gross_weight,net_weight,purity,minimum_stock,collection,purchase_cost,storage_location,supplier_id,specifications)
            SELECT ?,substr(name,1,293)||' (copy)',category,price,description,'draft',0,0,?,is_sample,
              pricing,hallmark,gross_weight,net_weight,purity,minimum_stock,collection,purchase_cost,storage_location,supplier_id,specifications FROM products WHERE id=?`,original.slug+'-'+token().slice(0,12),digest(request),id);
          const copy=Number(lastInsertRowid);
          run('INSERT INTO variants(product,size,stock) SELECT ?,size,0 FROM variants WHERE product=? AND active=1',copy,id);
          run('INSERT INTO photos(product,alt,position,cover,image,source,thumbnail) SELECT ?,alt,position,cover,image,source,thumbnail FROM photos WHERE product=? ORDER BY id',copy,id);
          recordOwnerActivity('Duplicate as draft','product',copy);
          return copy;
        });
        return redirect(origin,'/admin/products/'+copied);
      }
      if (action==='damaged-stock') {
        const id=Number(form.get('id'));
        const variant=Number(form.get('variant'));
        const quantity=Number(form.get('quantity'));
        const reason=clean(form,'reason',250);
        const key=clean(form,'request');
        if (!/^[a-f0-9]{64}$/.test(key) || !reason || !form.has('confirm') ||
          !Number.isSafeInteger(quantity) || quantity<1 || quantity>1000000) fail('Check damaged units, reason and confirmation.');
        transaction(()=>{
          const ref='damage:'+key;
          const previous=get('SELECT variant,delta,reason FROM stock_movements WHERE reference=?',ref);
          const note='Damaged: '+reason;
          if (previous) {
            if (previous.variant!==variant || previous.delta!==-quantity || previous.reason!==note) fail('Request already used. Refresh and try again.');
            return;
          }
          const row=get('SELECT stock FROM variants WHERE id=? AND product=? AND active=1',variant,id);
          if (!row || stockRevision(id)!==clean(form,'revision')) fail('Stock changed. Review the current quantities and try again.');
          if (quantity>row.stock) fail('Damaged units exceed available stock.');
          run('UPDATE variants SET stock=stock-? WHERE id=?',quantity,variant);
          recordStock(variant,row.stock,row.stock-quantity,note,ref);
          recordOwnerActivity('Record damaged stock','variant',variant);
        });
        return redirect(origin,'/admin/products/'+id+'?stock=1');
      }
      if (action==='quick-stock') {
        const id=Number(form.get('id'));
        const variant=Number(form.get('variant'));
        const reason=clean(form,'reason');
        const requested=clean(form,'stock');
        if (!/^\d+$/.test(requested) || !bounded(Number(requested),1_000_000) || !reason) fail('Enter a stock quantity and reason.');
        transaction(() => {
          const row=get('SELECT stock FROM variants WHERE id=? AND product=? AND active=1',variant,id);
          if (!row || clean(form,'revision')!==stockRevision(id)) fail('Stock changed. Review the current quantities and try again.');
          const stock=Number(requested);
          run('UPDATE variants SET stock=? WHERE id=?',stock,variant);
          recordStock(variant,row.stock,stock,reason);
          if (row.stock!==stock) recordOwnerActivity('Adjust variant stock','variant',variant);
        });
        return redirect(origin,'/admin/products/'+id+'?stock=1');
      }
      if (action==='quick-price') {
        const id=Number(form.get('id'));
        const price=scaledDecimal(clean(form,'price'),2,100_000_000) || fail('Enter a valid fixed price.');
        transaction(() => {
          const row=get('SELECT price,pricing FROM products WHERE id=?',id);
          if (!row || row.pricing || String(row.price)!==clean(form,'previous')) fail('The fixed price changed. Reload before updating it.');
          if (price===row.price) return;
          run('UPDATE products SET price=? WHERE id=?',price,id);
          run('INSERT INTO price_history(product,old_price,new_price,reason,updated) VALUES (?,?,?,?,?)',id,row.price,price,'Quick price edit',new Date().toISOString());
          recordOwnerActivity('Update fixed price','product',id);
        });
        return redirect(origin,'/admin/products/'+id+'?price=1');
      }
      if (action==='order-note') {
        const id=Number(form.get('id'));
        const body=clean(form,'note',1000);
        const key=clean(form,'request');
        if (!body || !/^[a-f0-9]{64}$/.test(key) || !get('SELECT 1 FROM orders WHERE id=?',id)) fail('Check order and note.');
        transaction(()=>{
          const existing=get('SELECT order_id,body FROM order_notes WHERE request=?',key);
          if(existing){
            if(existing.order_id!==id||existing.body!==body) fail('The note changed. Reload the order and try again.');
            return;
          }
          run('INSERT INTO order_notes(order_id,body,recorded,request) VALUES (?,?,?,?)',id,body,new Date().toISOString(),key);
          recordOwnerActivity('Add private note','order',id);
        });
        return redirect(origin,'/admin/orders/'+id);
      }
      if (action==='report-expenses') {
        const from=clean(form,'from'),to=clean(form,'to');
        const amount=scaledDecimal(clean(form,'amount'),2,100_000_000_000);
        if (!validDay(from)||!validDay(to)||from>to||amount===null||!form.has('confirm'))
          fail('Choose a valid date range and confirm the total expenses.');
        transaction(()=>{
          const current=get('SELECT recorded FROM report_expenses WHERE start_day=? AND end_day=?',from,to);
          if ((current?.recorded??'')!==clean(form,'previous')) fail('Expenses changed. Refresh the report.');
          run(`INSERT INTO report_expenses(start_day,end_day,amount,recorded) VALUES (?,?,?,?)
            ON CONFLICT(start_day,end_day) DO UPDATE SET amount=excluded.amount,recorded=excluded.recorded`,
            from,to,amount,new Date().toISOString());
          recordOwnerActivity('Set expenses '+from+' to '+to,'reports',1);
        });
        return redirect(origin,'/admin/reports?from='+from+'&to='+to);
      }
      if (action==='bulk-collection') {
        const selected=form.getAll('item');
        const target=clean(form,'collection');
        if (!form.has('confirm') || !selected.length || selected.length>100 ||
            (target!=='none' && !Object.hasOwn(curatedCollections,target))) fail('Choose 1–100 products and confirm the collection.');
        transaction(()=>{
          const ids=new Set<number>();
          for (const value of selected) {
            const [,key,previous]=/^([1-9]\d*):(none|wedding|festival|gifts)$/.exec(String(value)) ?? fail('Invalid product selection.');
            const id=Number(key);
            if (!Number.isSafeInteger(id) || ids.has(id)) fail('Check selected products.');
            ids.add(id);
            const row=get('SELECT collection FROM products WHERE id=?',id);
            if (!row || (row.collection??'none')!==previous) fail('Collection changed. Refresh the list and try again.');
            if (target===previous) continue;
            run('UPDATE products SET collection=? WHERE id=?',target==='none'?null:target,id);
            recordOwnerActivity('Change collection to '+target,'product',id);
          }
        });
        const list=new URL('/admin/products',origin);
        const prior=new URL(back,origin);
        if(prior.pathname===list.pathname){
          for(const key of ['q','page']){
            const value=prior.searchParams.get(key);
            if(value) list.searchParams.set(key,value.slice(0,100));
          }
        }
        list.searchParams.set('updated','1');
        return redirect(origin,list.pathname+list.search);
      }
      if (action==='archive-samples') {
        if (!form.has('confirm')) fail('Confirm sample catalogue archiving.');
          transaction(() => {
            if (run("UPDATE products SET status='archived' WHERE is_sample=1 AND status='published'").changes) recordOwnerActivity('Archive sample catalogue','catalogue',1);
          });
        return redirect(origin,'/admin/products?archived=1');
      }
      if (action==='category') {
        const name=clean(form,'name',80);
        const slug=slugify(name)||(/\p{L}/u.test(name)?'category-'+digest(name).slice(0,12):'');
        const old=clean(form,'slug');
        if (!slug || get('SELECT 1 FROM categories WHERE name=? AND slug<>?',name,old) || (!old && get('SELECT 1 FROM categories WHERE slug=?',slug))) fail('Enter a unique category name.');
        transaction(()=>{
          const current=old?get('SELECT rowid AS id FROM categories WHERE slug=?',old):null;
          if (old&&!current) fail('Category no longer exists.');
          if (old) run('UPDATE categories SET name=? WHERE slug=?',name,old);
          const id=current?.id??Number(run('INSERT INTO categories VALUES (?,?)',slug,name).lastInsertRowid);
          recordOwnerActivity(old?'Rename category':'Create category','category',id);
        });
      } else if (action==='product-certificate') {
        const id=Number(form.get('id'));
        if (!get('SELECT 1 FROM products WHERE id=?',id)) fail('Product not found.');
        const files=form.getAll('image').filter(file=>file instanceof File && Boolean(file.name || file.size));
        if (files.length>1) fail('Choose one certificate photo.');
        const certificate=form.has('remove') ? null : await image(files[0]??null);
        transaction(()=>{
          if (form.has('remove')) run('DELETE FROM product_certificates WHERE product=?',id);
          else if (certificate) run(`INSERT INTO product_certificates(product,image,shared) VALUES (?,?,?)
            ON CONFLICT(product) DO UPDATE SET image=excluded.image,shared=excluded.shared`,id,certificate,+form.has('shared'));
          else if (!run('UPDATE product_certificates SET shared=? WHERE product=?',+form.has('shared'),id).changes)
            fail('Choose a certificate photo.');
          recordOwnerActivity('Update product certificate','product',id);
        });
      } else if (action==='product-video') {
        const id=Number(form.get('id'));
        const slot=Number(form.get('slot')??1);
        if(!videoSlots.includes(slot)||form.getAll('slot').length>1) fail('Choose a video position from 1 to 6.');
        const checkGallery=()=>{
          if((form.get('galleryRevision')??'0')!==galleryRevision(id))
            fail('The gallery changed. Refresh and try again.');
        };
        if (!get('SELECT 1 FROM products WHERE id=?',id)) fail('Product not found.');
        if(form.has('swap')){
          const other=Number(form.get('swap'));
          if(!videoSlots.includes(other)||other===slot||form.has('remove')) fail('Choose two different videos.');
          transaction(()=>{
            checkGallery();
            const first=get('SELECT clip FROM video_gallery WHERE product=? AND slot=?',id,slot);
            const second=get('SELECT clip FROM video_gallery WHERE product=? AND slot=?',id,other);
            if(!first||!second) fail('The gallery changed. Refresh and try again.');
            saveClip(id,slot,second.clip);
            saveClip(id,other,first.clip);
            recordOwnerActivity('Reorder product videos','product',id);
          });
        } else if (form.has('remove')) {
          transaction(() => {
            checkGallery();
            if (removeClip(id,slot).changes) recordOwnerActivity('Remove product video','product',id);
          });
        } else {
          const clip=form.get('clip');
          if (!(clip instanceof File) || !clip.size || clip.size>6_000_000 || clip.type!=='video/mp4' || form.getAll('clip').length!==1)
            fail('Choose a short MP4 video under 6 MB.');
          const bytes=new Uint8Array(await (clip as File).arrayBuffer());
          if (!isProductMp4(bytes)) fail('Choose a valid MP4 video. H.264 gives the widest mobile compatibility.');
          transaction(() => {
            checkGallery();
            if(form.get('replace')!=='1'&&get('SELECT 1 FROM video_gallery WHERE product=? AND slot=?',id,slot))
              fail('This position already has a video. Confirm replacement or choose another position.');
            saveClip(id,slot,bytes);
            recordOwnerActivity('Upload product video','product',id);
          });
        }
      } else if (action==='photo') {
        const product=Number(form.get('id'));
        const photo=Number(form.get('photo'));
        const row=get('SELECT name FROM products WHERE id=?',product);
        const alt=clean(form,'alt') || row?.name;
        const position=Number(form.get('position'));
        if (!row || !bounded(position,10000)) fail('Supply a valid product and position.');
        const images=photo ? [] : await productImages(form);
        transaction(() => {
          const existing=get('SELECT id FROM photos WHERE id=? AND product=?',photo,product);
          if (photo && !existing) fail('Photo not found.');
          const fresh=images.filter(({binary})=>!get('SELECT 1 FROM photos WHERE product=? AND image=?',product,binary));
          if (!photo && !images.length) fail('Select a photo to upload.');
          if (!existing && !fresh.length) return;
          const cover=form.has('cover') || !get('SELECT 1 FROM photos WHERE product=? AND cover=1',product);
          if (cover) run('UPDATE photos SET cover=0 WHERE product=?',product);
          if (existing) run('UPDATE photos SET alt=?,position=?,cover=CASE WHEN ? THEN 1 ELSE cover END WHERE id=?',alt,position,+cover,photo);
          else fresh.forEach(({binary,thumbnail},index)=>run('INSERT INTO photos(product,alt,position,cover,image,thumbnail) VALUES (?,?,?,?,?,?)',product,alt,position+index,+(cover&&index===0),binary,thumbnail));
          recordOwnerActivity(existing?'Edit photo details':'Add product photos','product',product);
        });
      } else if (action==='replace-photo') {
        const product=Number(form.get('id'));
        const photo=Number(form.get('photo'));
        const files=form.getAll('image').filter(file=>file instanceof File && Boolean(file.name || file.size));
        if (files.length!==1) fail('Choose one replacement photo.');
        const replacement=await image(files[0]) ?? fail('Choose a replacement photo.');
        const thumbnail=await thumbnailOf(replacement);
        transaction(() => {
          if (!get('SELECT id FROM photos WHERE id=? AND product=?',photo,product)) fail('Photo not found.');
          if (get('SELECT id FROM photos WHERE product=? AND id<>? AND image=?',product,photo,replacement))
            fail('This image already exists in the gallery.');
          run('UPDATE photos SET image=?,thumbnail=?,source=NULL WHERE id=? AND product=?',replacement,thumbnail,photo,product);
          recordOwnerActivity('Replace product photo','product',product);
        });
      } else if (action==='remove-photo') {
        const product=Number(form.get('id'));
        const photo=Number(form.get('photo'));
        transaction(() => {
          if (!run('DELETE FROM photos WHERE id=? AND product=?',photo,product).changes) fail('Photo not found.');
          recordOwnerActivity('Remove product photo','product',product);
          if (!get('SELECT 1 FROM photos WHERE product=? AND cover=1',product))
            run('UPDATE photos SET cover=1 WHERE id=(SELECT id FROM photos WHERE product=? ORDER BY position,id LIMIT 1)',product);
        });
      } else if (action==='order') {
        const fulfilment=clean(form,'fulfilment');
        if (!['confirmed','processing','packed','shipped','delivered','cancelled'].includes(fulfilment)) fail('Choose a fulfilment status.');
        transaction(() => {
          const id=Number(form.get('id'));
          const order=get('SELECT * FROM orders WHERE id=?',id);
          if (!order) fail('Order not found.');
          if (order.payment_method==='cod' && order.payment==='paid' && fulfilment!=='delivered')
            fail('This order is marked delivered and its cash collection is recorded.');
          if (order.fulfilment==='cancelled' && fulfilment!=='cancelled') fail('Cancelled orders cannot be reopened.');
          if (order.delivery_method==='pickup' && fulfilment==='shipped')
            fail('Showroom pickup cannot be shipped.');
          const carrierDelivery=order.delivery_method==='shipping'&&!JSON.parse(order.customer).localDelivery;
          if(order.mode==='demo'&&sandboxEnabled()&&fulfilment!=='cancelled'&&!get('SELECT 1 FROM sandbox_links WHERE order_id=? AND verified_at IS NOT NULL',id))
            fail('Verify the test payment before fulfilment.');
          const dispatched=['shipped','delivered'].includes(order.fulfilment);
          if(carrierDelivery && fulfilment==='delivered' && !dispatched)
            fail('Record insured dispatch before delivery.');
          let courier=dispatched?order.courier:'';
          let tracking=dispatched?order.tracking:'';
          if(carrierDelivery && fulfilment==='shipped' && !dispatched){
            if(order.fulfilment!=='packed') fail('Pack the order before dispatch.');
            courier=clean(form,'courier');
            tracking=clean(form,'tracking').toUpperCase();
            const evidence=clean(form,'insuranceReference');
            if(!['BVC Logistics','Sequel Logistics'].includes(courier) ||
              !/^[A-Z0-9][A-Z0-9-]{3,59}$/.test(tracking) || evidence.length<4 ||
              form.get('silverCovered')!=='yes') fail('Verify silver jewellery coverage and enter the booking and insurance references.');
            const amount=(key:string)=>{
              const value=clean(form,key);
              if(!/^\d{1,9}(?:\.\d{1,2})?$/.test(value)) fail('Enter shipment amounts in INR.');
              return Math.round(Number(value)*100);
            };
            const declared=amount('declared'),insured=amount('insured'),expense=amount('freight');
            const cancelled=get("SELECT coalesce(sum(amount),0) AS n FROM order_adjustments WHERE order_id=? AND kind='cancel'",id).n;
            if(declared<1 || declared<order.subtotal-cancelled || insured<declared)
              fail('Coverage must include the full declared merchandise value.');
            if(get('SELECT 1 FROM shipment_records WHERE carrier=? AND waybill=?',courier,tracking))
              fail('This booking has already been recorded.');
            run('INSERT INTO shipment_records(order_id,carrier,waybill,declared,insured,evidence,expense,recorded) VALUES (?,?,?,?,?,?,?,?)',
              id,courier,tracking,declared,insured,evidence,expense,new Date().toISOString());
          }
          if (fulfilment==='confirmed' && !['pending','confirmed'].includes(order.fulfilment))
            fail('An order in progress cannot return to confirmed.');
          if (order.fulfilment==='packed' && fulfilment==='processing')
            fail('A packed order cannot move back to processing.');
          const terminal=order.fulfilment==='delivered';
          if (terminal && fulfilment!=='delivered') fail('Use order adjustments for a delivered order.');
          if (order.fulfilment==='shipped' && !['shipped','delivered'].includes(fulfilment))
            fail('A shipped order cannot be moved to an earlier status.');
          if (fulfilment==='cancelled' && order.fulfilment!=='cancelled') {
            const lines=all(`SELECT i.variant,i.quantity-coalesce(sum(a.quantity),0) AS remaining
              FROM order_items i LEFT JOIN order_adjustments a ON i.order_id=a.order_id AND i.line_key=a.line_key AND a.kind='cancel'
              WHERE i.order_id=? GROUP BY i.line_key`,id);
            for (const line of lines)
              if (line.remaining && !applyStock(line.variant,line.remaining,'Order cancelled',id)) fail('Stock could not be restored.');
          }
          run("UPDATE orders SET fulfilment=?,courier=?,tracking=?,delivered_at=CASE WHEN ?='delivered' THEN coalesce(delivered_at,?) ELSE delivered_at END WHERE id=?",
            fulfilment,courier,tracking,fulfilment,new Date().toISOString(),id);
          recordOwnerActivity('Update fulfilment: '+fulfilment,'order',id);
        });
      } else if (action==='order-adjustment') {
        const id=Number(form.get('id'));
        const lineKey=Number(form.get('line'));
        const quantity=Number(form.get('quantity'));
        const reason=clean(form,'reason');
        const kind=clean(form,'kind');
        const request=clean(form,'request');
        if (!reason || !bounded(quantity,99) || !quantity || !['cancel','return','exchange'].includes(kind) ||
            !/^[a-f0-9]{64}$/.test(request) || !form.has('confirm')) fail('Check and approve the order adjustment.');
        const requestHash=digest(request);
        transaction(() => {
          const duplicate=get('SELECT order_id,line_key,kind,quantity,reason,received_stock,replacement FROM order_adjustments WHERE request=?',requestHash);
          const restock=kind==='cancel' || form.has('restock');
          if (duplicate) {
            if (duplicate.order_id!==id || duplicate.line_key!==lineKey || duplicate.kind!==kind ||
                duplicate.quantity!==quantity || duplicate.reason!==reason || duplicate.received_stock!==+restock ||
                duplicate.replacement!==(kind==='exchange'?Number(form.get('replacement')):null))
              fail('Reload and review the order.');
            return;
          }
          const order=get('SELECT * FROM orders WHERE id=?',id);
          const line=get('SELECT * FROM order_items WHERE order_id=? AND line_key=?',id,lineKey);
          if (!order || !line || order.fulfilment==='cancelled') fail('This order line cannot be adjusted.');
          const adjusted=get('SELECT coalesce(sum(quantity),0) AS quantity FROM order_adjustments WHERE order_id=? AND line_key=?',id,lineKey).quantity;
          if (quantity>line.quantity-adjusted) fail('The quantity exceeds the eligible quantity for this line.');
          let replacement:number|null=null;
          if (kind==='cancel') {
            if (order.payment==='paid' || !['pending','confirmed','processing','packed'].includes(order.fulfilment)) fail('Cancel only unpaid items before shipment.');
            const total=get('SELECT coalesce(sum(quantity),0) AS quantity FROM order_items WHERE order_id=?',id).quantity;
            const cancelled=get("SELECT coalesce(sum(quantity),0) AS quantity FROM order_adjustments WHERE order_id=? AND kind='cancel'",id).quantity;
            if (cancelled+quantity>=total) fail('Use the full cancellation action to cancel all items.');
          } else {
            const window=Number(settings().returnWindowDays);
            const delivered=Date.parse(order.delivered_at);
            if (order.fulfilment!=='delivered' || !Number.isFinite(delivered) || !window || Date.now()>delivered+window*86_400_000)
              fail('The order is outside the configured delivery return window.');
            if (order.mode==='live' && (order.payment!=='paid' || order.payment_method!=='cod'))
              fail('Only a recorded cash-on-delivery payment can be adjusted in this workflow.');
            if (kind==='exchange') {
              const selected=Number(form.get('replacement'));
              const match=get(`SELECT b.id FROM variants a JOIN variants b ON b.product=a.product
                WHERE a.id=? AND b.id=? AND b.active=1`,line.variant,selected);
              if (!match || !applyStock(match.id,-quantity,'Exchange replacement',id)) fail('Select an available replacement variant of the same product.');
              replacement=match.id;
            }
          }
          if (restock && !applyStock(line.variant,quantity,kind==='cancel'?'Partial cancellation':'Item received',id))
            fail('The original inventory entry is unavailable.');
          const amount=kind==='exchange' || order.mode==='demo' ? 0 : line.price*quantity;
          run(`INSERT INTO order_adjustments(order_id,line_key,request,kind,quantity,amount,reason,received_stock,replacement,created)
            VALUES (?,?,?,?,?,?,?,?,?,?)`,id,lineKey,requestHash,kind,quantity,amount,reason,+restock,replacement,new Date().toISOString());
          recordOwnerActivity(kind==='cancel'?'Partially cancel order':kind==='exchange'?'Exchange order item':'Return order item','order',id);
        });
      } else if (action==='record-refund') {
        const id=Number(form.get('id'));
        const adjustment=Number(form.get('adjustment'));
        const reference=clean(form,'reference');
        if (!reference || !form.has('confirm')) fail('Confirm the cash refund and supply its reference.');
        transaction(() => {
          const row=get(`SELECT a.amount,a.refunded_at FROM order_adjustments a JOIN orders o ON o.id=a.order_id
            WHERE a.order_id=? AND a.id=? AND a.kind='return' AND o.mode='live' AND o.payment_method='cod' AND o.payment='paid'`,id,adjustment);
          if (!row || row.amount<=0) fail('There is no COD refund to record.');
          if (!row.refunded_at) {
            run('UPDATE order_adjustments SET refunded_at=?,refund_reference=? WHERE id=?',
              new Date().toISOString(),reference,adjustment);
            recordOwnerActivity('Record cash refund','order',id);
          }
        });
      } else if (action==='cod-payment') {
        const id=Number(form.get('id'));
        transaction(() => {
          const order=get('SELECT mode,payment_method,fulfilment,payment FROM orders WHERE id=?',id);
          if (!order || order.mode!=='live' || order.payment_method!=='cod' || order.fulfilment!=='delivered')
            fail('Cash collection can only be recorded for a delivered cash-on-delivery order.');
          if (order.payment==='paid') return;
          if (order.payment!=='pending') fail('This order is not awaiting collection.');
          run("UPDATE orders SET payment='paid',paid_at=? WHERE id=?",new Date().toISOString(),id);
          recordOwnerActivity('Record COD collection','order',id);
        });
      } else if (action==='settings') {
        const editableKeys=Object.keys(defaults).filter(key=>key!=='bannerPhoto');
        for(const key of [...editableKeys,'image','settingsRevision','fullSettings']){
          const entries=form.getAll(key);
          if(entries.length>1) fail('Submit each store setting only once.');
          if(!entries.length || key==='image') continue;
          const max=key==='instagram'?500:key==='localPins'?1000:8000;
          if(typeof entries[0]!=='string'||entries[0].length>max)
            fail('Check the length and format of the store settings.');
        }
        const fee=scaledDecimal(clean(form,'shippingFee') || '0',2,10_000_000);
        const free=scaledDecimal(clean(form,'freeShippingThreshold') || '0',2,100_000_000);
        const returnWindow=Number(clean(form,'returnWindowDays') || '0');
        if (fee===null || free===null || !bounded(returnWindow,365)) fail('Check the shipping fee, free shipping threshold and return window.');
        const prefixes=deliveryPrefixes(clean(form,'shippingPins',8000)) ?? fail('Enter delivery PIN codes or prefixes separated by commas.');
        for(const field of ['phone','whatsapp']){
          const number=clean(form,field,8000);
          if(number&&!contactDigits(number,field==='phone'))
            fail('Check the showroom phone and WhatsApp number including country code.');
        }
        const instagram=clean(form,'instagram',500);
        const profile=instagram ? instagramLink(instagram) ?? fail('Enter a full HTTPS Instagram profile link.') : '';
        for (const name of ['productMessage','customMessage','orderMessage']) {
          const text=String(form.get(name)??'');
          if (text.length>240 || /https?:|www\.|localhost|127\.0\.0\.1/i.test(text))
            fail('Use a short plain-text WhatsApp introduction without links.');
        }
        if (String(form.get('announcement')??'').length>180 || !['','featured','new','best'].includes(clean(form,'homeOrder')))
          fail('Check announcement and homepage order.');
        const localPins=deliveryPrefixes(clean(form,'localPins',1000)) ?? fail('Check local delivery PIN codes.');
        if (localPins.some(pin=>pin.length!==6)) fail('Local delivery requires full six-digit PIN codes.');
        if (form.has('offerCode')!==form.has('offerPercent')) fail('Submit both promotion fields together.');
        const percent=clean(form,'offerPercent');
        const code=clean(form,'offerCode').toUpperCase();
        if ((percent&&!/^[1-9]\d?$/.test(percent)) || (code&&(!percent||!/^[A-Z0-9_-]{1,32}$/.test(code))))
          fail('Check the discount and coupon code.');
        for(const key of ['shippingDays','localDays']){
          const days=String(form.get(key)??'').trim();
          if(!days) continue;
          const [min,max=min]=days.split('-').map(Number);
          if(!/^[1-9][0-9]{0,2}(-[1-9][0-9]{0,2})?$/.test(days)||max<min||max>365)
            fail('Check the delivery estimate. Use 1 to 365 days in ascending order.');
        }
        const values={...Object.fromEntries(editableKeys.map(key=>[key,clean(form,key,8000)])),offerCode:code,offerPercent:percent,localPins:localPins.join(', '),shippingPins:prefixes.join(', '),instagram:profile};
        const banner=await image(form.get('image'));
        transaction(() => {
          if ((form.has('fullSettings')||form.has('settingsRevision'))&&form.get('settingsRevision')!==settingsRevision())
            fail('Store settings changed. Reload and review before saving.');
          const saveSetting=(key:string,value:string)=>{
            run('INSERT INTO settings VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,value);
            if(!get('SELECT 1 FROM settings WHERE key=? AND value=?',key,value)) fail('ગોઠવણી સાચવી શકાઈ નથી.');
          };
          if (banner) saveSetting('bannerPhoto',banner.toString('base64'));
          for (const [key,value] of Object.entries(values))
            if (form.has(key) || (form.has('fullSettings') && ['storePickup','showPriceBreakdown'].includes(key)))
              saveSetting(key,value);
          recordOwnerActivity('Update shop settings','settings',1);
        });
      } else return error('Unknown action.',404);
      return redirect(origin,back);
    }
    const cookieForms=new Map([
      ['language/change',['language','back']],['coupon/apply',['code','back']],
      ['bag/add',['variant','quantity','back','buy']],['bag/set',['variant','quantity','back']],
      ['wishlist/toggle',['id','back']],['privacy/clear',[]]
    ]);
    const fields=cookieForms.get(group+'/'+action);
    if(fields){
      const allowed=new Set(fields);
      for(const [key,value] of form){
        if(!allowed.delete(key)||typeof value!=='string'||value.length>(key==='code'?32:key==='back'?4096:300))
          return error('Invalid shopping form.',400);
      }
      if(form.has('buy')&&form.get('buy')!=='1') return error('Invalid purchase option.',400);
    }
    if (group==='language' && action==='change') {
      const lang=clean(form,'language');
      if (lang!=='en' && lang!=='gu') return error('Unknown language.',400);
      const response=redirect(origin,back);
      setCookie(response,'varsha_language',lang,2592000);
      return response;
    }
    if (group==='coupon' && action==='apply') {
      back='/cart';
      const code=clean(form,'code').toUpperCase();
      const s=settings();
      if (!form.has('code') || checkoutMode()==='disabled' || (code&&(!s.offerCode || !promotion(s,code)))) fail('Coupon unavailable.');
      const response=redirect(origin,back);
      setCookie(response,'varsha_offer',code,code?3600:0);
      return response;
    }
    if (group==='bag' && (action==='add'||action==='set')) {
      const bag=parseBag(req.cookies.get('varsha_bag')?.value);
      const id=String(form.get('variant')??'');
      if(form.getAll('variant').length!==1 || form.getAll('quantity').length!==1 ||
          !/^[1-9]\d{0,12}$/.test(id) || !/^(0|[1-9]\d?)$/.test(String(form.get('quantity'))) ||
          (action==='add' && form.get('quantity')==='0')) fail('That quantity is no longer available.');
      const quantity=Number(form.get('quantity'));
      const current=get("SELECT variants.stock,products.is_sample FROM variants JOIN products ON products.id=variants.product WHERE variants.id=? AND variants.active=1 AND products.status='published'",Number(id));
      const next=action==='set'?quantity:(bag[id]||0)+quantity;
      if (next>0 && current?.is_sample && checkoutMode()==='cod') fail('Sample items cannot be ordered.');
      if (!bounded(quantity,99) || !bounded(next,99) || (next>0 && (!current || current.stock<next))) fail('That quantity is no longer available.');
      if (next===0) delete bag[id];
      else bag[id]=next;
      if (Object.keys(bag).length>40) fail('Your bag can hold up to 40 different items.');
      const response=redirect(origin,form.get('buy')?'/checkout':back);
      setCookie(response,'varsha_bag',JSON.stringify(bag),2592000);
      return response;
    }
    if (group==='wishlist' && action==='toggle') {
      const items=new Set((req.cookies.get('varsha_saved')?.value||'').split(',').filter(v=>/^[1-9]\d{0,12}$/.test(v)).slice(0,100));
      const id=String(form.get('id')??'');
      if (form.getAll('id').length!==1 || !/^[1-9]\d{0,12}$/.test(id)) fail('Invalid product.');
      if (items.has(id)) items.delete(id);
      else {
        if(!get("SELECT 1 FROM products WHERE id=? AND status='published'",Number(id))) fail('Invalid product.');
        if(items.size>=100) fail('Your wishlist can hold up to 100 products.');
        items.add(id);
      }
      const response=redirect(origin,back);
      setCookie(response,'varsha_saved',[...items].join(','),2592000);
      return response;
    }
    if (group==='privacy' && action==='clear') {
      const response=redirect(origin,'/policies/privacy?cleared=1');
      for (const name of ['varsha_bag','varsha_offer','varsha_saved','varsha_language'])
        setCookie(response,name,'',0);
      return response;
    }
    if (group==='privacy' && action==='request') {
      const secret=String(form.get('receipt')??'');
      const kind=String(form.get('kind')??'');
      if (Array.from(form.keys()).length!==2 || !/^[a-f0-9]{64}$/.test(secret) ||
          !['access','correction','erasure','optout'].includes(kind)) return error('Order not found.',404);
      const found=transaction(()=>{
        const order=get("SELECT id FROM orders WHERE secret=? AND mode='live'",secret);
        if (!order) return false;
        if (kind==='optout') {
          run("UPDATE orders SET customer=json_remove(customer,'$.marketingAt') WHERE id=?",order.id);
          return true;
        }
        run("INSERT OR IGNORE INTO privacy_requests(order_id,kind,status,created) VALUES (?,?,'pending',?)",
          order.id,kind,new Date().toISOString());
        return true;
      });
      if (!found) return error('Order not found.',404);
      if (req.headers.get('accept')==='application/json') return NextResponse.json({ok:true},{headers:noStore});
      return redirect(origin,'/order-confirmation/'+secret+'?privacy=1');
    }
    if (group==='checkout') {
      if(action==='sandbox'){
        try{
          const result=await sandboxPayment(form);
          return result?NextResponse.json(result,{headers:noStore}):error('Test payment unavailable or unverified.',409);
        }catch{return error('Check the test payment dashboard before retrying.',502)}
      }
      if (action!=='place') return error('Unknown action.',404);
      const mode=checkoutMode();
      if (mode==='disabled') return error('Online checkout is unavailable. Contact the showroom to order.',403);
      const orderMode=mode==='cod'?'live':'demo';
      back='/checkout';
      const checkoutFields=new Set(['mode','request','offer','back','quotedSubtotal','quotedShipping','deliveryMethod',
        'name','phone','email','address','city','state','pin','billingAddress','marketing']);
      for(const [key,value] of form.entries()){
        if(!checkoutFields.delete(key)||typeof value!=='string'||value.length>(key==='billingAddress'?500:300))
          fail('Unexpected checkout information. Review your order and try again.');
      }
      if (clean(form,'mode')!==mode) fail('Checkout has changed. Review your bag and try again.');
      const request=clean(form,'request');
      if (!/^[a-f0-9]{64}$/.test(request)) fail('Reload checkout and try again.');
      const deliveryMethod=clean(form,'deliveryMethod') || 'shipping';
      if (!['shipping','local','pickup'].includes(deliveryMethod)) fail('Check delivery method.');
      const local=deliveryMethod==='local';
      const pickup=deliveryMethod==='pickup';
      const contact=['name','email','phone'];
      const address=['address','city','state','pin'];
      const customer=Object.fromEntries([...contact,...address].map(key=>[key,pickup&&address.includes(key)?'':clean(form,key)]));
      const billing=String(form.get('billingAddress')??'').trim();
      if (billing && (billing.length>500 || !/\b[1-9]\d{5}\b/.test(billing) || !/\p{L}/u.test(billing)))
        fail('Enter a billing address with a six-digit PIN code.');
      if (billing) customer.billingAddress=billing;
      if (form.has('marketing') && (mode!=='cod'||form.get('marketing')!=='on'||!customer.email))
        fail('Email offers require an email address and explicit consent.');
      if (form.has('marketing')) customer.marketingAt=new Date().toISOString();
      if (!customer.name || (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) ||
          !/^(?:\+91|0)?[6-9]\d{9}$/.test(customer.phone.replace(/[ -]/g,''))) fail('Check the email and Indian mobile number.');
      if (!pickup && (address.some(key=>!customer[key]) || !/^[1-9]\d{5}$/.test(customer.pin) ||
          !['address','city','state'].every(key=>/\p{L}/u.test(customer[key]))))
        fail('Enter the delivery address and six-digit PIN code.');
      const receipt=transaction(() => {
        const entries=Object.entries(parseBag(req.cookies.get('varsha_bag')?.value));
        const existing=get('SELECT id,secret,mode,customer,delivery_method,subtotal,shipping FROM orders WHERE request=?',digest(request));
        if (existing) {
          if (existing.mode!==orderMode) fail('Checkout has changed. Review your bag and try again.');
          const saved=JSON.parse(existing.customer);
          const method=saved.localDelivery==='yes'?'local':existing.delivery_method;
          const items=all('SELECT variant,quantity FROM order_items WHERE order_id=? ORDER BY variant',existing.id);
          // An identical retry can arrive after the browser has cleared the bag.
          if (method!==deliveryMethod || [...contact,...address,'billingAddress'].some(key=>(saved[key]??'')!==(customer[key]??'')) ||
              (entries.length && (items.length!==entries.length || entries.some(([id,n],i)=>items[i].variant!==Number(id)||items[i].quantity!==n))) ||
              (form.has('quotedSubtotal') && String(existing.subtotal)!==form.get('quotedSubtotal')) ||
              (!pickup && form.has('quotedShipping') && String(existing.shipping)!==form.get('quotedShipping')))
            fail('Order details have changed. Review your bag before trying again.');
          return existing.secret;
        }
        const shopSettings=settings();
        const estimate=local?shopSettings.localDays:shopSettings.shippingDays;
        if (!pickup && estimate) customer.deliveryDays=estimate;
        if (local) {
          if (!deliveryPrefixes(shopSettings.localPins)?.includes(customer.pin)) fail('Local delivery is unavailable at this PIN code.');
          customer.localDelivery='yes';
        }
        const offer=promotion(shopSettings,req.cookies.get('varsha_offer')?.value);
        if ((clean(form,'offer')||'0')!==String(offer)) fail('Promotion changed. Review your bag before ordering.');
        if (pickup && shopSettings.storePickup!=='on') fail('Showroom pickup is currently unavailable.');
        if (!pickup && !local) {
          const prefixes=deliveryPrefixes(shopSettings.shippingPins);
          if (!prefixes || (prefixes.length && !prefixes.some(prefix=>customer.pin.startsWith(prefix))))
            fail('This PIN code is outside our delivery area. Contact the showroom for help.');
        }
        if (!entries.length) fail('Your bag is empty.');
        let subtotal=0;
        const lines=entries.map(([id,quantity])=>{
          const row=get("SELECT v.stock,v.size,p.name,p.price,p.purchase_cost,p.pricing,p.is_sample FROM variants v JOIN products p ON p.id=v.product WHERE v.id=? AND v.active=1 AND p.status='published'",Number(id));
          if (row?.is_sample && orderMode==='live') fail('Sample items cannot be ordered.');
          if (!row || row.stock<quantity) return fail('Stock changed. Update your bag before checking out.');
          row.price=offerPrice(row.price,Boolean(row.pricing),offer);
          subtotal+=row.price*quantity;
          return {...row,id:Number(id),quantity};
        });
        const secret=token();
        const shipping=pickup ? 0 : deliveryCharge(subtotal,shopSettings);
        if ((form.has('quotedSubtotal') || form.has('quotedShipping')) &&
            (form.get('quotedSubtotal')!==String(subtotal) || (!pickup && form.get('quotedShipping')!==String(shipping))))
          fail('Prices or shipping changed. Review the updated total before placing your order.');
        const order=run('INSERT INTO orders(number,secret,request,mode,payment_method,placed,customer,subtotal,shipping,delivery_method) VALUES (?,?,?,?,?,?,?,?,?,?)',
          'VS-'+token().slice(0,12).toUpperCase(),secret,digest(request),orderMode,mode,new Date().toISOString(),JSON.stringify(customer),subtotal,shipping,local?'shipping':deliveryMethod).lastInsertRowid;
        for (const [index,line] of lines.entries()) {
          run('UPDATE variants SET stock=stock-? WHERE id=?',line.quantity,line.id);
          recordStock(line.id,line.stock,line.stock-line.quantity,'Checkout reservation',String(order));
          run('INSERT INTO order_items(order_id,variant,name,size,quantity,price,line_key,unit_cost,tax_basis_points) VALUES (?,?,?,?,?,?,?,?,?)',
            order,line.id,line.name,line.size,line.quantity,line.price,index+1,line.purchase_cost,line.pricing?JSON.parse(line.pricing).tax:0);
        }
        return secret;
      });
      const response=redirect(origin,'/order-confirmation/'+receipt);
      setCookie(response,'varsha_bag','',0);
      setCookie(response,'varsha_offer','',0);
      return response;
    }
    return error('Unknown action.',404);
  } catch (cause) {
    if (cause instanceof SessionExpired) return error('Sign in required.',401);
    if (cause instanceof OversizedForm) return error('Upload too large.',413);
    if (cause instanceof MalformedForm) return error('The submitted form could not be read.',400);
    if (!(cause instanceof InputError)) { reportFailure('save'); return error('The request could not be saved.',500); }
    return redirect(origin,back+(back.includes('?')?'&':'?')+'error='+encodeURIComponent(cause.message));
  }
}


