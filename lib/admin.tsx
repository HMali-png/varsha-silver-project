import { notFound, redirect } from 'next/navigation';
import { all,get } from './db.mjs';
import { categories, localDay, money, owner, photos, photoUrl, settings, stockRevision, variants } from './shop';
import { Brand } from './brand';
import { Icon } from './icon';
import { ProductPhotoPicker } from './product-photo-picker';

type Query = Record<string,string|undefined>;
const statuses = ['pending','processing','packed','shipped','delivered','cancelled'];
const paymentMethods: Record<string,string> = {demo:'Demo',cod:'Cash on delivery',online:'Online payment'};
const hidden = (back:string,id?:number) => <><input type="hidden" name="back" value={back}/>{id && <input type="hidden" name="id" value={id}/>}</>;
const formatDate = (value:string) => new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}).format(new Date(value));
function AdminAppLinks() {
  return <><link rel="manifest" href="/varsha-admin.webmanifest"/><link rel="apple-touch-icon" href="/varsha-admin-192.png"/></>;
}
function Dashboard() {
  const today=localDay();
  const orders=all('SELECT mode,placed,payment,paid_at,fulfilment,subtotal,shipping FROM orders');
  const low=all("SELECT variants.size,variants.stock,products.name,products.id FROM variants JOIN products ON products.id=variants.product WHERE products.status='published' AND variants.active=1 AND variants.stock<=3 ORDER BY variants.stock,products.name");
  return <><h1>Dashboard</h1><p>{today} · Asia/Kolkata</p>
    {['live','demo'].map(mode=>{
      const group=orders.filter(row=>row.mode===mode);
      const daily=group.filter(row=>localDay(new Date(row.placed))===today);
      const paidToday=group.filter(row=>row.payment==='paid' && row.paid_at && localDay(new Date(row.paid_at))===today);
      return <section key={mode}><h2>{mode==='live'?'Live sales':'Demo orders'}</h2><div className="metrics">
        <div><strong>{daily.length}</strong>Orders today</div>
        <div><strong>{money(paidToday.reduce((total,row)=>total+row.subtotal+row.shipping,0))}</strong>Paid sales today</div>
        <div><strong>{group.filter(row=>['pending','processing','packed','shipped'].includes(row.fulfilment)).length}</strong>Pending fulfilments</div>
      </div></section>;
    })}
    <section><h2>Low-stock variants <small>{low.length}</small></h2>{low.length ? <ul>{low.map(row=><li key={row.id+':'+row.size}><a href={'/admin/products/'+row.id}>{row.name}</a> · {row.size} · {row.stock} left</li>)}</ul>:<p>No variants have three or fewer units.</p>}</section>
  </>;
}
function ProductEditor({keyValue}:{keyValue:string}) {
  const product=keyValue==='new'?null:get('SELECT * FROM products WHERE id=?',Number(keyValue));
  if (keyValue!=='new' && !product) notFound();
  const path='/admin/products/'+keyValue;
  const productPhotos=product?photos(product.id):[];
  return <><a href="/admin/products">← Products</a><h1>{product?.name || 'Add product'}</h1>
    {product && <p><a href={'/admin/preview/'+product.id}>Preview product ↗</a></p>}
    <form className="panel fields" action="/api/admin/product" method="post" encType={product ? undefined : 'multipart/form-data'}>
      {hidden(path,product?.id)}
      {product&&<input type="hidden" name="revision" value={stockRevision(product.id)}/>}
      <label>Product name<input name="name" required maxLength={300} defaultValue={product?.name}/></label>
      <label>Category<select name="category" defaultValue={product?.category} required>{categories().map(row=><option key={row.slug} value={row.slug}>{row.name}</option>)}</select></label>
      <label>Price in INR<input type="number" name="price" min=".01" max="1000000" step=".01" required defaultValue={product?product.price/100:undefined}/></label>
      <label>Status<select name="status" defaultValue={product?.status || 'draft'}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
      <label className="wide">Description<textarea name="description" rows={4} defaultValue={product?.description}/></label>
      <label className="wide">Variants and stock <small>One per line in the format size | quantity. Use Standard for products without sizes.</small><textarea required name="variants" rows={4} defaultValue={product?variants(product.id).map(row=>row.size+' | '+row.stock).join('\n'):'Standard | 0'}/></label>
      {!product && <>
        <ProductPhotoPicker/>
        <label>Photo alt text <small>Describe the photo. Leave blank to use the product name.</small>
          <input name="imageAlt" maxLength={300}/>
        </label>
      </>}
      <label className="check"><input name="featured" type="checkbox" defaultChecked={!!product?.featured}/>Homepage featured</label>
      <label className="check"><input name="bestseller" type="checkbox" defaultChecked={!!product?.bestseller}/>Bestseller</label>
      <div className="inline wide"><button>{product?'Save product':'Create product'}</button>{!product&&<button className="outline" name="next" value="1">Save &amp; add next product</button>}</div>
    </form>
    {product && <section><h2>Product photos</h2><p>Lower positions appear first after the cover image.</p>
      <div className="photo-admin">{productPhotos.map(photo=><form className="panel stack" key={photo.id} action="/api/admin/photo" method="post">
        {hidden(path,product.id)}<input type="hidden" name="photo" value={photo.id}/>
        <img src={photoUrl(photo)} alt={photo.alt} width="180" height="130"/>
        <label>Alt text<input name="alt" required defaultValue={photo.alt}/></label>
        <label>Position<input name="position" type="number" min="0" max="10000" defaultValue={photo.position} required/></label>
        <label className="check"><input name="cover" type="checkbox" defaultChecked={!!photo.cover}/>Cover image</label>
        <button>Save photo details</button>
        <button className="outline" formAction="/api/admin/remove-photo">Remove photo</button>
      </form>)}</div>
      <form className="panel fields" action="/api/admin/photo" method="post" encType="multipart/form-data">
        {hidden(path,product.id)}
        <ProductPhotoPicker/>
        <label>Alt text<input name="alt" placeholder="Defaults to the product name"/></label>
        <label>Position<input name="position" type="number" min="0" max="10000" defaultValue={productPhotos.length} required/></label>
        <label className="check"><input name="cover" type="checkbox"/>Set as cover</label>
        <div><button>Upload</button></div>
      </form>
    </section>}
  </>;
}
function Orders({id,q}:{id?:string,q:Query}) {
  if (id) {
    const order=get('SELECT * FROM orders WHERE id=?',Number(id));
    if (!order) notFound();
    const customer=JSON.parse(order.customer);
    const items=all('SELECT * FROM order_items WHERE order_id=?',order.id);
    const cod=order.mode==='live' && order.payment_method==='cod';
    const paidCod=cod && order.payment==='paid';
    const paymentStatus=order.payment_method==='demo'?'No payment collected':order.payment;
    return <><a href="/admin/orders">← Orders</a><h1>{order.number}</h1>
      <p><span className="tag">{order.mode==='demo'?'Demo order':'Live order'}</span> · {formatDate(order.placed)}</p>
      <div className="fields"><section className="panel"><h2>Delivery details</h2><p>{customer.name}<br/>{customer.address}<br/>{customer.city}, {customer.state} {customer.pin}<br/>{customer.email}<br/>{customer.phone}</p></section>
      <section className="panel"><h2>Purchased items</h2>{items.map((row,index)=><p key={index}>{row.name} · {row.size} · {row.quantity} × {money(row.price)}</p>)}
      <p>Subtotal {money(order.subtotal)}<br/>Shipping {money(order.shipping)}<br/><strong>Total {money(order.subtotal+order.shipping)}</strong></p></section></div>
      <section>
        <h2>Payment</h2>
        <p>{paymentMethods[order.payment_method]} · {paymentStatus}</p>
        {order.paid_at && <p>Recorded {formatDate(order.paid_at)}</p>}
        {cod && order.payment==='pending' && (order.fulfilment==='delivered'?
          <form action="/api/admin/cod-payment" method="post">
            {hidden('/admin/orders/'+id,order.id)}
            <p>Record {money(order.subtotal+order.shipping)} after confirming the cash collection.</p>
            <button>Record cash collected</button>
          </form>:<p>Mark the order delivered before recording the cash collection.</p>)}
      </section>
      <h2>Fulfilment</h2>
      <form className="panel fields" action="/api/admin/order" method="post">
        {hidden('/admin/orders/'+id,order.id)}
        <label>Fulfilment status<select name="fulfilment" defaultValue={order.fulfilment}>{statuses.map(status=><option key={status} disabled={status==='pending' || (paidCod && status!=='delivered')}>{status}</option>)}</select></label>
        <label>Courier<input name="courier" defaultValue={order.courier}/></label>
        <label>Tracking number<input name="tracking" defaultValue={order.tracking}/></label>
        <div><button>Update order</button></div>
      </form></>;
  }
  const matches=all('SELECT id,number,placed,mode,payment,payment_method,fulfilment,subtotal,shipping FROM orders ORDER BY id DESC')
    .filter(row=>(!q.number || row.number.includes(q.number.toUpperCase())) && (!q.from || localDay(new Date(row.placed))>=q.from) &&
      (!q.to || localDay(new Date(row.placed))<=q.to) && (!q.payment || q.payment===row.payment) &&
      (!q.status || q.status===row.fulfilment) && (!q.mode || q.mode===row.mode));
  return <><h1>Orders</h1><form className="panel fields" method="get">
    <label>Order number<input name="number" defaultValue={q.number}/></label>
    <label>From date<input type="date" name="from" defaultValue={q.from}/></label>
    <label>To date<input type="date" name="to" defaultValue={q.to}/></label>
    <label>Payment<select name="payment" defaultValue={q.payment||''}><option value="">Any</option>{['pending','paid','failed','refunded'].map(v=><option key={v}>{v}</option>)}</select></label>
    <label>Fulfilment<select name="status" defaultValue={q.status||''}><option value="">Any</option>{statuses.map(v=><option key={v}>{v}</option>)}</select></label>
    <label>Order mode<select name="mode" defaultValue={q.mode||''}><option value="">All orders</option><option value="live">Live only</option><option value="demo">Demo only</option></select></label>
    <div><button>Filter orders</button> <a href="/admin/orders">Clear</a></div>
  </form><div className="list">{matches.length?matches.map(row=><article key={row.id}><a href={'/admin/orders/'+row.id}>{row.number}</a><span>{paymentMethods[row.payment_method]}{row.payment_method!=='demo'&&' · '+row.payment} · {row.fulfilment} · {money(row.subtotal+row.shipping)}</span><small>{formatDate(row.placed)}</small></article>):<p>No orders match these filters.</p>}</div></>;
}
function Settings() {
  const values=settings();
  return <><h1>Store settings</h1><form className="panel fields" action="/api/admin/settings" method="post" encType="multipart/form-data">
    {hidden('/admin/settings')}
    {Object.entries({banner:'Banner heading',bannerBody:'Banner copy',address:'Showroom address',phone:'Showroom phone',whatsapp:'WhatsApp number with country code',hours:'Showroom hours',shippingFee:'Shipping fee (INR)'}).map(([key,label])=><label key={key}>{label}<input name={key} defaultValue={values[key]} type={key==='shippingFee'?'number':'text'} step={key==='shippingFee'?'.01':undefined} min={key==='shippingFee'?'0':undefined}/></label>)}
    <label>Banner photo<input type="file" name="image" accept="image/jpeg,image/png,image/webp"/></label>
    <label>Instagram profile link<input name="instagram" type="url" maxLength={500} placeholder="https://www.instagram.com/yourhandle/" defaultValue={values.instagram}/></label>
    <label className="wide">Cash-on-delivery PIN codes
      <small>Separate PIN codes or area prefixes with commas, for example 380049, 382. Leave blank to accept any valid Indian PIN code.</small>
      <textarea rows={2} name="shippingPins" maxLength={8000} defaultValue={values.shippingPins}/>
    </label>
    {['shipping','returns','privacy'].map(key=><label className="wide" key={key}>{key[0].toUpperCase()+key.slice(1)} policy<textarea rows={4} name={key} defaultValue={values[key]}/></label>)}
    <div><button>Save settings</button></div>
  </form></>;
}
export function Admin({path,q,session}:{path:string[],q:Query,session?:string}) {
  const [,page,id]=path;
  const signedIn=owner(session);
  if (page==='login') {
    if (signedIn) redirect('/admin');
    return <main className="login"><AdminAppLinks/><Brand/><h1>Owner sign-in</h1>
      {q.error && <p className="error" role="alert">{q.error}</p>}
      <form className="panel stack" action="/api/admin/login" method="post"><label>Email<input name="email" type="email" required autoComplete="username"/></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password"/></label><button>Sign in</button></form></main>;
  }
  if (!signedIn) redirect('/admin/login');
  let content;
  if (!page) content=<Dashboard/>;
  else if (page==='products') content=id?<ProductEditor keyValue={id}/>:<><div className="split"><h1>Products</h1><a className="button" href="/admin/products/new">Add product</a></div>
    <div className="list">{all('SELECT * FROM products ORDER BY id DESC').map(row=><article key={row.id}><a href={'/admin/products/'+row.id}>{row.name}</a><span>{money(row.price)} · {row.status}</span></article>)}</div></>;
  else if (page==='categories') content=<><h1>Categories</h1><form className="panel inline" method="post" action="/api/admin/category">{hidden('/admin/categories')}<label>New category<input required name="name"/></label><button>Add category</button></form>
    <div className="list">{categories().map(row=><form className="panel inline" method="post" action="/api/admin/category" key={row.slug}>{hidden('/admin/categories')}<input type="hidden" name="slug" value={row.slug}/><label>Category name<input required name="name" defaultValue={row.name}/></label><button>Save</button></form>)}</div></>;
  else if (page==='orders') content=<Orders id={id} q={q}/>;
  else if (page==='settings') content=<Settings/>;
  else if (page==='preview') {
    const row=get('SELECT * FROM products WHERE id=?',Number(id));
    if (!row) notFound();
    content=<><a href={'/admin/products/'+row.id}>← Edit product</a><h1>{row.name}</h1><p>{money(row.price)} · {row.status}</p><p>{row.description}</p><p>{variants(row.id).map(v=>v.size+' ('+v.stock+' available)').join(' · ')}</p><div className="photo-admin">{photos(row.id).map(photo=><img key={photo.id} src={photoUrl(photo)} alt={photo.alt} width="250" height="220"/>)}</div></>;
  } else notFound();
  return <div className="adminshell"><AdminAppLinks/><aside><Brand href="/admin"/><nav aria-label="Admin navigation">{[['','Dashboard'],['products','Products'],['categories','Categories'],['orders','Orders'],['settings','Settings']].map(([slug,title])=><a key={title} aria-current={(page||'')===slug?'page':undefined} href={'/admin'+(slug?'/'+slug:'')}>{title}</a>)}</nav>
    <a href="/">View storefront ↗</a><form action="/api/admin/logout" method="post"><button className="with-icon"><Icon name="box-arrow-right"/>Sign out</button></form></aside>
    <main className="adminmain">{q.error && <p className="error" role="alert">{q.error}</p>}{page==='products'&&id==='new'&&q.saved==='1'&&<p role="status">Product saved. You can add the next product.</p>}{content}</main></div>;
}
