import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { all,get,run,slugify,transaction,verify } from '../../../lib/db.mjs';
import { digest,instagramLink,owner,sessionName,settings,stockRevision,token } from '../../../lib/shop';
import { checkoutMode,deliveryPrefixes } from '../../../lib/checkout';

export const dynamic = 'force-dynamic';
type Context = { params: Promise<{action:string[]}> };
class InputError extends Error {}
const fail = (message:string): never => { throw new InputError(message); };
const redirect = (origin:string,path:string) => NextResponse.redirect(new URL(path,origin),303);
const noStore = { 'Cache-Control':'private, no-store' };
const error = (message:string,status:number) => NextResponse.json({error:message},{status,headers:noStore});
const safePath = (path:string, fallback:string) => path.startsWith('/') && !path.startsWith('//') &&
  !/[\\\u0000-\u0020]/.test(path) ? path : fallback;
const bounded = (value:number, max:number) => Number.isSafeInteger(value) && value>=0 && value<=max;
const clean = (form:FormData,name:string,max=300) => String(form.get(name) ?? '').trim().slice(0,max);
const secure = () => (process.env.SHOP_ORIGIN || '').startsWith('https://');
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
function readBag(req:NextRequest): Record<string,number> { // Only the browser's selections are stored here.
  try {
    const entries = Object.entries(JSON.parse(req.cookies.get('varsha_bag')?.value || '{}'));
    return Object.fromEntries(entries.filter(([id,n]) => /^[1-9]\d{0,12}$/.test(id) && bounded(Number(n),99) && Number(n)>0).map(([id,n])=>[id,Number(n)]).slice(0,40));
  } catch { return {}; }
}
async function image(file:FormDataEntryValue|null) {
  if (!(file instanceof File) || (!file.name && !file.size)) return null;
  if (!file.size) fail('The selected image is empty.');
  if (file.size>6_000_000 || !['image/jpeg','image/png','image/webp'].includes(file.type)) fail('Upload a JPEG, PNG or WebP under 6 MB.');
  try {
    const source = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const { format } = await source.metadata();
    if (!format || !['jpeg','png','webp'].includes(format)) fail('Upload a JPEG, PNG or WebP photo.');
    return await source.rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:84}).toBuffer();
  } catch (cause) {
    if (cause instanceof InputError) throw cause;
    return fail('The image could not be read.');
  }
}
async function productImages(form: FormData) {
  const files = form.getAll('image').filter((file): file is File => file instanceof File && Boolean(file.name || file.size));
  if (files.length > 8 || files.reduce((size, file) => size + file.size, 0) > 6_000_000)
    fail('Choose up to 8 photos with a combined size of 6 MB.');
  const images: Buffer[] = [];
  const seen = new Set<string>();
  for (const file of files) {
    const binary = await image(file);
    if (!binary) continue;
    const key = binary.toString('base64');
    if (seen.has(key)) continue;
    seen.add(key);
    images.push(binary);
  }
  return images;
}

export async function GET(req:NextRequest,{params}:Context) {
  const [group,id] = (await params).action;
  if (group==='admin') return owner(req.cookies.get(sessionName)?.value) ? error('Use the owner dashboard.',405) : error('Sign in required.',401);
  if (group==='banner' && !id) {
    const photo = get("SELECT value FROM settings WHERE key='bannerPhoto'")?.value;
    if (!photo) return error('Not found.',404);
    return new NextResponse(new Uint8Array(Buffer.from(photo,'base64')),{headers:{...noStore,'Content-Type':'image/webp'}});
  }
  if (group!=='photo' || !/^\d+$/.test(id || '')) return error('Not found.',404);
  const photo = get('SELECT photos.image,products.status FROM photos JOIN products ON products.id=photos.product WHERE photos.id=?',Number(id));
  if (!photo?.image || (photo.status!=='published' && !owner(req.cookies.get(sessionName)?.value))) return error('Not found.',404);
  return new NextResponse(new Uint8Array(photo.image),{headers:{...noStore,'Content-Type':'image/webp','X-Content-Type-Options':'nosniff'}});
}
export async function POST(req:NextRequest,{params}:Context) {
  const [group,action] = (await params).action;
  const session = req.cookies.get(sessionName)?.value;
  if (group==='admin' && action!=='login' && !owner(session)) return error('Sign in required.',401);
  const origin = formOrigin(req);
  if (!origin || req.headers.get('origin')!==origin) return error('Request origin rejected.',403);
  if (Number(req.headers.get('content-length'))>7_000_000) return error('Upload too large.',413);
  let back = '/';
  try {
    const form = await req.formData();
    back = safePath(clean(form,'back'),'/');
    if (group==='admin') {
      if (action==='login') {
        back='/admin/login';
        const email=clean(form,'email').toLowerCase();
        const password=String(form.get('password')??'');
        const account=get('SELECT * FROM owners WHERE id=1');
        const now=Date.now();
        const scope='owner';
        const attempts=get('SELECT * FROM login_attempts WHERE scope=?',scope);
        if (attempts?.until>now && attempts.count>=8) fail('Too many attempts. Try again in 15 minutes.');
        if (password.length>128 || !account || !verify(password,account.password) || account.email!==email) {
          run('INSERT INTO login_attempts VALUES (?,?,?) ON CONFLICT(scope) DO UPDATE SET count=excluded.count,until=excluded.until',scope,attempts?.until>now?attempts.count+1:1,attempts?.until>now?attempts.until:now+900000);
          fail('Email or password is incorrect.');
        }
        const value=token();
        transaction(() => {
          run('DELETE FROM login_attempts WHERE scope=?',scope);
          run('DELETE FROM sessions WHERE expires<=? OR token=?',now,session?digest(session):'');
          run('INSERT INTO sessions VALUES (?,?)',digest(value),now+28800000);
        });
        const response=redirect(origin,'/admin');
        setCookie(response,sessionName,value,28800);
        return response;
      }
      if (action==='logout') {
        run('DELETE FROM sessions WHERE token=?',digest(session!));
        const response=redirect(origin,'/admin/login');
        setCookie(response,sessionName,'',0);
        return response;
      }
      if (action==='product') {
        const id=Number(form.get('id'));
        const name=clean(form,'name');
        const price=Math.round(Number(form.get('price'))*100);
        const category=clean(form,'category');
        const status=clean(form,'status');
        const rows=String(form.get('variants')??'').trim().split(/\r?\n/).map(line=>line.split('|').map(value=>value.trim()));
        if (!name || !bounded(price,100000000) || !price || !get('SELECT 1 FROM categories WHERE slug=?',category) ||
            !['draft','published','archived'].includes(status) || rows.length>40 ||
            rows.some(([size,stock,...rest])=>!size || size.length>60 || !/^\d+$/.test(stock||'') || !bounded(Number(stock),1000000) || rest.length) ||
            new Set(rows.map(([size])=>size.toLowerCase())).size!==rows.length) fail('Check the name, category, price, and variant lines.');
        const images = id ? [] : await productImages(form);
        const coverAlt = clean(form,'imageAlt') || name;
        const product=transaction(() => {
          let productId=id;
          if (id) {
            if (!get('SELECT 1 FROM products WHERE id=?',id)) fail('Product not found.');
            if (clean(form,'revision')!==stockRevision(id)) fail('Stock changed while this form was open. Review the current quantities and save again.');
            run('UPDATE products SET name=?,category=?,price=?,description=?,status=?,featured=?,bestseller=? WHERE id=?',
              name,category,price,clean(form,'description',6000),status,+form.has('featured'),+form.has('bestseller'),id);
            run('UPDATE variants SET stock=0,active=0 WHERE product=?',id);
          } else {
            const base=slugify(name)||'jewellery';
            const slug=get('SELECT 1 FROM products WHERE slug=?',base)?base+'-'+token().slice(0,10):base;
            productId=Number(run('INSERT INTO products(slug,name,category,price,description,status,featured,bestseller) VALUES (?,?,?,?,?,?,?,?)',
              slug,name,category,price,clean(form,'description',6000),status,+form.has('featured'),+form.has('bestseller')).lastInsertRowid);
          }
          for (const [size,stock] of rows) run('INSERT INTO variants(product,size,stock) VALUES (?,?,?) ON CONFLICT(product,size) DO UPDATE SET stock=excluded.stock,active=1',productId,size,Number(stock));
          images.forEach((binary, index) => run('INSERT INTO photos(product,alt,position,cover,image) VALUES (?,?,?,?,?)',productId,coverAlt,index,+(index===0),binary));
          return productId;
        });
        return redirect(origin,!id && form.get('next')==='1' ? '/admin/products/new?saved=1' : '/admin/products/'+product);
      }
      if (action==='category') {
        const name=clean(form,'name',80);
        const slug=slugify(name);
        const old=clean(form,'slug');
        if (!slug || get('SELECT 1 FROM categories WHERE name=? AND slug<>?',name,old) || (!old && get('SELECT 1 FROM categories WHERE slug=?',slug))) fail('Enter a unique category name.');
        if (old) run('UPDATE categories SET name=? WHERE slug=?',name,old);
        else run('INSERT INTO categories VALUES (?,?)',slug,name);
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
          const fresh=images.filter(binary=>!get('SELECT 1 FROM photos WHERE product=? AND image=?',product,binary));
          if (!photo && !images.length) fail('Select a photo to upload.');
          if (!existing && !fresh.length) return;
          const cover=form.has('cover') || !get('SELECT 1 FROM photos WHERE product=? AND cover=1',product);
          if (cover) run('UPDATE photos SET cover=0 WHERE product=?',product);
          if (existing) run('UPDATE photos SET alt=?,position=?,cover=CASE WHEN ? THEN 1 ELSE cover END WHERE id=?',alt,position,+cover,photo);
          else fresh.forEach((binary,index)=>run('INSERT INTO photos(product,alt,position,cover,image) VALUES (?,?,?,?,?)',product,alt,position+index,+(cover&&index===0),binary));
        });
      } else if (action==='remove-photo') {
        const product=Number(form.get('id'));
        const photo=Number(form.get('photo'));
        transaction(() => {
          run('DELETE FROM photos WHERE id=? AND product=?',photo,product);
          if (!get('SELECT 1 FROM photos WHERE product=? AND cover=1',product))
            run('UPDATE photos SET cover=1 WHERE id=(SELECT id FROM photos WHERE product=? ORDER BY position,id LIMIT 1)',product);
        });
      } else if (action==='order') {
        const fulfilment=clean(form,'fulfilment');
        if (!['processing','packed','shipped','delivered','cancelled'].includes(fulfilment)) fail('Choose a fulfilment status.');
        transaction(() => {
          const id=Number(form.get('id'));
          const order=get('SELECT * FROM orders WHERE id=?',id);
          if (!order) fail('Order not found.');
          if (order.payment_method==='cod' && order.payment==='paid' && fulfilment!=='delivered')
            fail('This order is marked delivered and its cash collection is recorded.');
          if (order.fulfilment==='cancelled' && fulfilment!=='cancelled') fail('Cancelled orders cannot be reopened.');
          if (fulfilment==='cancelled' && order.fulfilment!=='cancelled' && !['shipped','delivered'].includes(order.fulfilment)) {
            for (const row of all('SELECT variant,quantity FROM order_items WHERE order_id=?',id))
              run('UPDATE variants SET stock=stock+? WHERE id=? AND active=1',row.quantity,row.variant);
          }
          run('UPDATE orders SET fulfilment=?,courier=?,tracking=? WHERE id=?',fulfilment,clean(form,'courier'),clean(form,'tracking'),id);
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
        });
      } else if (action==='settings') {
        const fee=Number(form.get('shippingFee'));
        if (!bounded(Math.round(fee*100),10000000)) fail('Enter a valid shipping fee.');
        const prefixes=deliveryPrefixes(clean(form,'shippingPins',8000)) ?? fail('Enter delivery PIN codes or prefixes separated by commas.');
        const instagram=clean(form,'instagram',500);
        const profile=instagram ? instagramLink(instagram) ?? fail('Enter a full HTTPS Instagram profile link.') : '';
        const editableKeys=Object.keys(settings()).filter(key=>!['seeded','seeded_photos','bannerPhoto'].includes(key));
        const values={...Object.fromEntries(editableKeys.map(key=>[key,clean(form,key,8000)])),shippingPins:prefixes.join(', '),instagram:profile};
        const banner=await image(form.get('image'));
        transaction(() => {
          if (banner) run("INSERT INTO settings VALUES ('bannerPhoto',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",banner.toString('base64'));
          for (const [key,value] of Object.entries(values))
            run('INSERT INTO settings VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,value);
        });
      } else return error('Unknown action.',404);
      return redirect(origin,back);
    }
    if (group==='bag') {
      const bag=readBag(req);
      const id=String(Number(form.get('variant')));
      const quantity=Number(form.get('quantity'));
      const current=get("SELECT variants.stock FROM variants JOIN products ON products.id=variants.product WHERE variants.id=? AND variants.active=1 AND products.status='published'",Number(id));
      const next=action==='set'?quantity:(bag[id]||0)+quantity;
      if (!bounded(quantity,99) || !bounded(next,99) || (next>0 && (!current || current.stock<next))) fail('That quantity is no longer available.');
      if (next===0) delete bag[id];
      else bag[id]=next;
      if (Object.keys(bag).length>40) fail('Your bag can hold up to 40 different items.');
      const response=redirect(origin,form.get('buy')?'/checkout':back);
      setCookie(response,'varsha_bag',JSON.stringify(bag),2592000);
      return response;
    }
    if (group==='wishlist') {
      const items=new Set((req.cookies.get('varsha_saved')?.value||'').split(',').filter(v=>/^\d+$/.test(v)));
      const id=clean(form,'id');
      if (!/^\d+$/.test(id)) fail('Invalid product.');
      if (items.has(id)) items.delete(id);
      else if (items.size<100) items.add(id);
      const response=redirect(origin,back);
      setCookie(response,'varsha_saved',[...items].join(','),2592000);
      return response;
    }
    if (group==='checkout') {
      if (action!=='place') return error('Unknown action.',404);
      const mode=checkoutMode();
      if (mode==='disabled') return error('Online checkout is unavailable. Contact the showroom to order.',403);
      const orderMode=mode==='cod'?'live':'demo';
      back='/checkout';
      if (clean(form,'mode')!==mode) fail('Checkout has changed. Review your bag and try again.');
      const request=clean(form,'request');
      if (!/^[a-f0-9]{64}$/.test(request)) fail('Reload checkout and try again.');
      const customer=Object.fromEntries(['name','email','phone','address','city','state','pin'].map(key=>[key,clean(form,key)]));
      if (Object.values(customer).some(value=>!value) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) ||
        !/^(?:\+91|0)?[6-9]\d{9}$/.test(customer.phone.replace(/[ -]/g,'')) || !/^[1-9]\d{5}$/.test(customer.pin)) fail('Check the email, Indian mobile number and six-digit PIN code.');
      const receipt=transaction(() => {
        const existing=get('SELECT secret,mode FROM orders WHERE request=?',digest(request));
        if (existing) {
          if (existing.mode!==orderMode) fail('Checkout has changed. Review your bag and try again.');
          return existing.secret;
        }
        const shopSettings=settings();
        if (mode==='cod') {
          const prefixes=deliveryPrefixes(shopSettings.shippingPins);
          if (!prefixes || (prefixes.length && !prefixes.some(prefix=>customer.pin.startsWith(prefix))))
            fail('This PIN code is outside our delivery area. Contact the showroom for help.');
        }
        const entries=Object.entries(readBag(req));
        if (!entries.length) fail('Your bag is empty.');
        let subtotal=0;
        const lines=entries.map(([id,quantity])=>{
          const row=get("SELECT v.stock,v.size,p.name,p.price FROM variants v JOIN products p ON p.id=v.product WHERE v.id=? AND v.active=1 AND p.status='published'",Number(id));
          if (!row || row.stock<quantity) return fail('Stock changed. Update your bag before checking out.');
          subtotal+=row.price*quantity;
          return {...row,id:Number(id),quantity};
        });
        const secret=token();
        const shipping=Math.round(Number(shopSettings.shippingFee)*100)||0;
        const order=run('INSERT INTO orders(number,secret,request,mode,payment_method,placed,customer,subtotal,shipping) VALUES (?,?,?,?,?,?,?,?,?)',
          'VS-'+token().slice(0,12).toUpperCase(),secret,digest(request),orderMode,mode,new Date().toISOString(),JSON.stringify(customer),subtotal,shipping).lastInsertRowid;
        for (const line of lines) {
          run('UPDATE variants SET stock=stock-? WHERE id=?',line.quantity,line.id);
          run('INSERT INTO order_items VALUES (?,?,?,?,?,?)',order,line.id,line.name,line.size,line.quantity,line.price);
        }
        return secret;
      });
      const response=redirect(origin,'/order-confirmation/'+receipt);
      setCookie(response,'varsha_bag','',0);
      return response;
    }
    return error('Unknown action.',404);
  } catch (cause) {
    if (!(cause instanceof InputError)) { console.error(cause); return error('The request could not be saved.',500); }
    return redirect(origin,back+(back.includes('?')?'&':'?')+'error='+encodeURIComponent(cause.message));
  }
}


