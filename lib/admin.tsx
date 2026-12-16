import { publicSpecFields, readSpecs } from './product-specs';
import { PrintOrder } from './print-order';
import {publicOrigin} from './public-origin';
import { curatedCollections, optionalPolicies } from './catalogue.mjs';
import { formatDate, reportPeriods, salesReport } from './reports';
import { FormError } from './storefront-ui';
import { currentSilverRate, ratePreview } from './silver-rate';
import { scaledDecimal } from './silver-price.mjs';
import { notFound, redirect } from 'next/navigation';
import { all,get } from './db.mjs';
import { contactDigits, categories, localDay, money, orderAdjustments, owner, sessionRemaining, photos, photoUrl, settings, settingsRevision, stockRevision, token, variants } from './shop';
import { Brand } from './brand';
import { Icon } from './icon';
import { ProductEditGuard, ProductPhotoPicker } from './deferred-forms';
import { AdminConnection,AdminMenu } from './admin-connection';
import { galleryRevision,gallerySlots,videoPath,videoSlots } from './video-gallery';

type Query = Record<string,string|undefined>;
const statuses = ['pending','confirmed','processing','packed','shipped','delivered','cancelled'];
const paymentMethods: Record<string,string> = {demo:'Demo',cod:'Cash on delivery',online:'Online payment'};
const hidden = (back:string,id?:number) => <><input type="hidden" name="back" value={back}/>{id && <input type="hidden" name="id" value={id}/>}</>;
function AdminAppLinks() {
  return <><link rel="manifest" href="/varsha-admin.webmanifest"/><meta name="apple-mobile-web-app-title" content="Varsha Admin"/></>;
}
function Dashboard({q}:{q:Query}) {
  const today=localDay();
  const start=new Date(today+'T00:00:00+05:30').toISOString();
  const end=new Date(Date.parse(start)+86400000).toISOString();
  const totals=all(`SELECT mode,
    count(*) FILTER (WHERE placed>=? AND placed<?) AS daily,
    count(*) FILTER (WHERE fulfilment IN ('pending','confirmed','processing','packed','shipped')) AS pending,
    coalesce(sum(subtotal+shipping-coalesce((SELECT sum(a.amount) FROM order_adjustments a
      WHERE a.order_id=o.id AND a.kind='cancel'),0)) FILTER
      (WHERE payment='paid' AND fulfilment<>'cancelled' AND paid_at>=? AND paid_at<?),0) AS paid
    FROM orders o GROUP BY mode`,start,end,start,end);
  const page=/^[1-9]\d{0,6}$/.test(q.page??'')?Number(q.page):1;
  const catalogue=get("SELECT count(*) AS total,coalesce(sum(is_sample),0) AS samples FROM products WHERE status='published'");
  const low=all("SELECT variants.size,variants.stock,products.name,products.id FROM variants JOIN products ON products.id=variants.product WHERE products.status='published' AND variants.active=1 AND variants.stock<=products.minimum_stock ORDER BY variants.stock,products.name,products.id,variants.size LIMIT 51 OFFSET ?",(page-1)*50);
  const whatsapp=contactDigits(settings().whatsapp);
  return <><h1>Dashboard</h1><p>{today} · Asia/Kolkata</p>
    <section className="panel"><h2>Catalogue and enquiries</h2>
      <p>Published non-sample products: {catalogue.total-catalogue.samples}. Published samples: {catalogue.samples}.</p>
      {catalogue.samples>0&&<p>Before sharing publicly, review and archive samples in <a href="/admin/products">Products</a>.</p>}
      {!whatsapp?<p>WhatsApp enquiries are unavailable. <a href="/admin/settings">Set the WhatsApp number with country code</a>.</p>:<p>WhatsApp number configured. Check the recipient from a product page before sharing.</p>}
    </section>
    {['live','demo'].map(mode=>{
      const totalsForMode=totals.find(row=>row.mode===mode);
      return <section key={mode}><h2>{mode==='live'?'Live sales':'Demo orders'}</h2><div className="metrics">
        <div><strong>{totalsForMode?.daily??0}</strong>Orders today</div>
        <div><strong>{money(totalsForMode?.paid??0)}</strong>Paid sales today</div>
        <div><strong>{totalsForMode?.pending??0}</strong>Pending fulfilments</div>
      </div></section>;
    })}
    <section><h2>Low-stock variants</h2>{low.length ? <ul>{low.slice(0,50).map(row=><li key={row.id+':'+row.size}><a href={'/admin/products/'+row.id}>{row.name}</a> · {row.size} · {row.stock===0?'Out of stock':row.stock+' left'}</li>)}</ul>:<p>{page>1?'No more variants.':'No variants are at or below their minimum stock.'}</p>}
      <nav aria-label="Low-stock pages">{page>1&&<a href={'/admin?page='+(page-1)}>Previous 50</a>} {low.length>50&&<a href={'/admin?page='+(page+1)}>Next 50</a>}</nav></section>
  </>;
}
function ProductEditor({keyValue}:{keyValue:string}) {
  const product=keyValue==='new'?null:get('SELECT * FROM products WHERE id=?',Number(keyValue));
  if (keyValue!=='new' && !product) notFound();
  const path='/admin/products/'+keyValue;
  const productPhotos=product?photos(product.id):[];
  const specs=readSpecs(product?.specifications);
  const pricing=product?.pricing ? JSON.parse(product.pricing) : null;
  const movements=product ? all('SELECT v.size,m.delta,m.quantity,m.reason,m.recorded FROM stock_movements m JOIN variants v ON v.id=m.variant WHERE v.product=? ORDER BY m.id DESC LIMIT 25',product.id) : [];
  const priceHistory=product ? all('SELECT old_price,new_price,reason,updated FROM price_history WHERE product=? ORDER BY id DESC LIMIT 20',product.id) : [];
  return <><a href="/admin/products">← Products</a><h1>{product?.name || 'Add product'}</h1>
    {product && <p>{product.sku}{product.is_sample ? ' · Sample catalogue' : ''} · <a href={'/admin/preview/'+product.id}>Preview product ↗</a></p>}
    <form className="panel fields" action="/api/admin/product" method="post" encType={product ? undefined : 'multipart/form-data'}>
      {hidden(path,product?.id)}
      {product&&<ProductEditGuard/>}
      {!product&&<input type="hidden" name="creationRequest" value={token()}/>}
      {product&&<input type="hidden" name="revision" value={stockRevision(product.id)}/>}
      <label>Product name<input name="name" required maxLength={300} defaultValue={product?.name}/></label>
      <label>Category<select name="category" defaultValue={product?.category} required>{categories().map(row=><option key={row.slug} value={row.slug}>{row.name}</option>)}</select></label>
      <label>Special collection<select name="collection" defaultValue={product?.collection || ''}><option value="">None</option>{Object.entries(curatedCollections).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      <details className="wide"><summary>Product identifiers and specifications</summary><div className="fields">
        {Object.entries(publicSpecFields).map(([key,label])=><label key={key}>{label}<input name={key} maxLength={key==='specifications'?600:150}
          defaultValue={specs[key as keyof typeof publicSpecFields]}/></label>)}
        <label>Internal barcode<input name="barcode" maxLength={60} defaultValue={specs.barcode}/></label>
        <label>Length (mm)<input name="lengthMm" type="number" min="0" max="1000" step=".01" defaultValue={specs.lengthMm}/></label>
        <label>Width (mm)<input name="widthMm" type="number" min="0" max="1000" step=".01" defaultValue={specs.widthMm}/></label>
        <label>Stone weight (g)<input name="stoneWeight" type="number" min="0" max="1000" step=".001" defaultValue={specs.stoneMg===undefined?undefined:specs.stoneMg/1000}/></label>
      </div></details>
      <details className="wide"><summary>Inventory cost and supplier</summary><div className="fields">
        <label>Purchase cost per unit (INR)<input type="number" name="purchaseCost" min="0" max="1000000" step=".01" defaultValue={product?.purchase_cost==null?undefined:product.purchase_cost/100}/></label>
        <label>Storage location<input name="storageLocation" maxLength={100} defaultValue={product?.storage_location}/></label>
        <label>Supplier<select name="supplier" defaultValue={product?.supplier_id??''}><option value="">None</option>{all('SELECT id,name FROM suppliers ORDER BY name').map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
      </div></details>
      <label>Pricing method<select name="pricingMode" defaultValue={pricing?'silver':'fixed'}><option value="fixed">Fixed price or override</option><option value="silver">Daily silver rate</option></select></label>
      <label>Fixed price in INR<input type="number" name="price" min=".01" max="1000000" step=".01" defaultValue={product?product.price/100:undefined}/></label>
      <details className="wide"><summary>Weight, purity and silver-rate pricing</summary>
        <div className="fields">
          <label>Gross weight (g)<input type="number" name="grossWeight" min="0" max="1000" step=".001" defaultValue={product?.gross_weight===null||!product ? undefined : product.gross_weight/1000}/></label>
          <label>Net silver weight (g)<input type="number" name="netWeight" min="0" max="1000" step=".001" defaultValue={product?.net_weight===null||!product ? undefined : product.net_weight/1000}/></label>
          <label>Silver purity (%)<input type="number" name="purity" min="0" max="100" step=".01" defaultValue={product?.purity===null||!product ? undefined : product.purity/100}/></label>
          <label>Hallmark details<input name="hallmark" maxLength={300} defaultValue={product?.hallmark}/></label>
          <label>Making charge method<select name="makingMode" defaultValue={pricing?.makingMode||'fixed'}><option value="fixed">Fixed INR</option><option value="percent">Percent of silver value</option><option value="per-gram">INR per gram</option></select></label>
          <label>Making charge<input name="making" type="number" min="0" step=".01" defaultValue={pricing ? pricing.making/100 : undefined}/></label>
          <label>Additional charges (INR)<input name="extra" type="number" min="0" step=".01" defaultValue={pricing ? pricing.extra/100 : undefined}/></label>
          <label>Discount (INR)<input name="discount" type="number" min="0" step=".01" defaultValue={pricing ? pricing.discount/100 : undefined}/></label>
          <label>Owner-confirmed tax rate (%)<input name="tax" type="number" min="0" max="100" step=".01" defaultValue={pricing ? pricing.tax/100 : undefined}/></label>
        </div>
      </details>
      <label>Status<select name="status" defaultValue={product?.status || 'draft'}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
      <label className="wide">Description<textarea name="description" maxLength={6000} rows={4} defaultValue={product?.description}/></label>
      <label className="wide">Variants and stock <small>One per line in the format size | quantity. Use Standard for products without sizes.</small><textarea required name="variants" rows={4} defaultValue={product?variants(product.id).map(row=>row.size+' | '+row.stock).join('\n'):'Standard | 0'}/></label>
      <label>Minimum stock per variant<input type="number" name="minimumStock" min="0" max="1000000" defaultValue={product?.minimum_stock ?? 3}/></label>
      <label>Stock change reason<input name="stockReason" maxLength={300} placeholder="Example: Stock count correction"/></label>
      {!product && <>
        <ProductPhotoPicker newProduct practice={process.env.SHOP_LOCAL_MODE==='practice'}/>
        <label>Photo alt text <small>Describe the photo. Leave blank to use the product name.</small>
          <input name="imageAlt" maxLength={300}/>
        </label>
      </>}
      <label className="check"><input name="featured" type="checkbox" defaultChecked={!!product?.featured}/>Homepage featured</label>
      <label className="check"><input name="bestseller" type="checkbox" defaultChecked={!!product?.bestseller}/>Bestseller</label>
      <div className="inline wide"><button>{product?'Save product':'Create product'}</button>{!product&&<button className="outline" name="next" value="1">Save &amp; add next product</button>}</div>
    </form>
    {product&&<details><summary>Duplicate as draft</summary><form className="panel inline" method="post" action="/api/admin/duplicate-product">
      {hidden(path,product.id)}<input type="hidden" name="request" value={token()}/>
      <label className="check"><input type="checkbox" name="confirm" required/>Copy details and photos with zero stock</label>
      <button>Create draft copy</button>
    </form></details>}
    {product&&<section><h2>Quick updates</h2>
      {variants(product.id).length>0&&<form className="panel fields" action="/api/admin/quick-stock" method="post">{hidden(path,product.id)}
        <input type="hidden" name="revision" value={stockRevision(product.id)}/>
        <label>Variant<select name="variant">{variants(product.id).map(row=><option key={row.id} value={row.id}>{row.size} ({row.stock} available)</option>)}</select></label>
        <label>New stock<input name="stock" type="number" min="0" max="1000000" step="1" required/></label>
        <label>Reason<input name="reason" maxLength={300} required/></label><div><button>Update stock</button></div>
      </form>}
      {variants(product.id).length>0&&<details><summary>Record damaged stock</summary>
        <form className="panel fields" action="/api/admin/damaged-stock" method="post">
          {hidden(path,product.id)}
          <input type="hidden" name="request" value={token()}/>
          <input type="hidden" name="revision" value={stockRevision(product.id)}/>
          <label>Variant<select name="variant">{variants(product.id).map(row=><option key={row.id} value={row.id}>{row.size} ({row.stock} available)</option>)}</select></label>
          <label>Damaged units<input type="number" min="1" max="1000000" name="quantity" required/></label>
          <label>Damage details<input name="reason" maxLength={250} required/></label>
          <label className="check"><input name="confirm" type="checkbox" required/>Remove these units from available stock</label>
          <button>Record damage</button>
        </form>
      </details>}
      {!product.pricing&&<form className="panel inline" action="/api/admin/quick-price" method="post">{hidden(path,product.id)}
        <input type="hidden" name="previous" value={product.price}/>
        <label>New fixed price (INR)<input name="price" type="number" min=".01" max="1000000" step=".01" defaultValue={product.price/100} required/></label>
        <button>Update price</button>
      </form>}
    </section>}
    {movements.length>0&&<details><summary>Recent stock movements</summary><ul>{movements.map((row,index)=><li key={index}>{formatDate(row.recorded)} · {row.size} · {row.delta>0?'+':''}{row.delta} · {row.quantity} remaining · {row.reason}</li>)}</ul></details>}
    {product&&<details><summary>Product activity</summary>
      <ul>{all(`SELECT id,action,recorded FROM owner_activity
        WHERE (entity='product' AND object_id=?) OR (entity='variant' AND object_id IN (SELECT id FROM variants WHERE product=?))
        ORDER BY id DESC LIMIT 50`,product.id,product.id).map(row=><li key={row.id}>{formatDate(row.recorded)} · {row.action}</li>)}</ul>
    </details>}
    {priceHistory.length>0&&<details><summary>Recent price history</summary><ul>{priceHistory.map((row,index)=><li key={index}>{formatDate(row.updated)} · {money(row.old_price)} → {money(row.new_price)} · {row.reason}</li>)}</ul></details>}
    {product&&<section><h2>Certificate photo</h2>
      <form className="panel fields" method="post" action="/api/admin/product-certificate" encType="multipart/form-data">
        {hidden(path,product.id)}
        {get('SELECT 1 FROM product_certificates WHERE product=?',product.id)&&<a href={'/api/certificate/'+product.id} target="_blank" rel="noreferrer">View saved certificate</a>}
        <ProductPhotoPicker single/>
        <label className="check"><input type="checkbox" name="shared" defaultChecked={Boolean(get('SELECT shared FROM product_certificates WHERE product=?',product.id)?.shared)}/>Show this certificate to customers after publishing</label>
        <div className="inline"><button>Save certificate</button><button className="outline" name="remove" value="1">Remove certificate</button></div>
      </form>
    </section>}
    {product&&<VideoEditor product={product.id} path={path}/>}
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
      <details><summary>Replace an existing photo</summary>
        <form className="panel fields" action="/api/admin/replace-photo" method="post" encType="multipart/form-data">
          {hidden(path,product.id)}
          <label>Photo to replace<select name="photo" required>{productPhotos.map(photo=><option key={photo.id} value={photo.id}>{photo.cover?'Cover · ':''}{photo.alt} ({photo.id})</option>)}</select></label>
          <ProductPhotoPicker single/>
          <div><button disabled={!productPhotos.length}>Replace photo</button></div>
        </form>
      </details>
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
function beforeId(value?:string) {
  const cursor=Number(value);
  return Number.isSafeInteger(cursor)&&cursor>0?cursor:Number.MAX_SAFE_INTEGER;
}
function ActivityHistory({q}:{q:Query}) {
  const rows=all('SELECT id,recorded,action,entity,object_id FROM owner_activity WHERE id<? ORDER BY id DESC LIMIT 51',beforeId(q.before));
  return <section id="activity"><h2>Recent account activity</h2>
    {q.before&&<a href="/admin/security#activity">Latest activity</a>}
    {!rows.length&&<p>No activity on this page.</p>}
    <ul>{rows.slice(0,50).map(row=>
      <li key={row.id}><time dateTime={row.recorded}>{formatDate(row.recorded)}</time> · {row.action} · {row.entity} #{row.object_id}</li>)}</ul>
    {rows.length>50&&<a className="button outline" href={'/admin/security?before='+rows[49].id+'#activity'}>Older activity</a>}
  </section>;
}
function StockAudit({q}:{q:Query}) {
  const before=beforeId(q.before);
  const variant=Number(q.history);
  if(q.history!==undefined){
    if(!Number.isSafeInteger(variant)||variant<=0) notFound();
    const item=get(`SELECT p.name,p.sku,v.size,v.stock FROM variants v JOIN products p ON p.id=v.product
      WHERE v.id=? AND p.is_sample=0`,variant);
    if(!item) notFound();
    const rows=all(`SELECT id,recorded,delta,quantity,reason FROM stock_movements
      WHERE variant=? AND id<? ORDER BY id DESC LIMIT 51`,variant,before);
    return <><a href="/admin/inventory?audit=1">Back to stock audit</a>
      <h1>Stock history</h1><p>{item.name} · {item.sku} · {item.size} · {item.stock} currently available</p>
      {q.before&&<a href={'/admin/inventory?history='+variant}>Latest entries</a>}
      <ol>{rows.slice(0,50).map(row=><li key={row.id}>
        <time dateTime={row.recorded}>{formatDate(row.recorded)}</time> · {row.reason} · {row.quantity-row.delta} → {row.quantity} ({row.delta>0?'+':''}{row.delta})
      </li>)}</ol>
      {!rows.length&&<p>No recorded movements on this page.</p>}
      {rows.length>50&&<a className="button outline" href={'/admin/inventory?history='+variant+'&before='+rows[49].id}>Older entries</a>}
    </>;
  }
  const rows=all(`WITH batch AS (
      SELECT v.id,v.size,v.stock,v.active,p.sku,p.name,p.status
      FROM variants v JOIN products p ON p.id=v.product
      WHERE p.is_sample=0 AND v.id<? ORDER BY v.id DESC LIMIT 51
    ), entries AS (
      SELECT variant,quantity,delta,lag(quantity) OVER (PARTITION BY variant ORDER BY id) AS previous,
        row_number() OVER (PARTITION BY variant ORDER BY id DESC) AS position
      FROM stock_movements WHERE variant IN (SELECT id FROM batch)
    ), balances AS (
      SELECT variant,max(quantity) FILTER (WHERE position=1) AS balance,
        count(*) FILTER (WHERE quantity-delta<0 OR previous<>quantity-delta) AS gaps,
        max(quantity-delta) FILTER (WHERE previous IS NULL) AS opening
      FROM entries GROUP BY variant
    )
    SELECT v.*,b.balance,b.gaps,b.opening
    FROM batch v LEFT JOIN balances b ON b.variant=v.id ORDER BY v.id DESC`,before);
  return <><a href="/admin/inventory">Back to inventory</a><h1>Stock audit</h1>
    <p>Compare recorded movements with current quantities. Includes inactive sizes and archived products. Samples are excluded. Check flagged sizes against a physical count before making adjustments.</p>
    {q.before&&<a href="/admin/inventory?audit=1">Newest variants</a>}
    {!rows.length&&<p>No variants on this page.</p>}
    <div className="list">{rows.slice(0,50).map(row=><article key={row.id}>
      <a href={'/admin/inventory?history='+row.id}>{row.name} · {row.sku} · {row.size}</a>
      <span>{row.status}{!row.active?' · inactive':''} · Current {row.stock}</span>
      {row.balance===null?<strong>{row.stock?'Missing movement history':'Zero stock, no movements'}</strong>:<>
        <strong>{row.balance===row.stock?'Balance matches':'Balance mismatch'} · Recorded {row.balance}</strong>
        {row.gaps>0&&<span>History gaps: {row.gaps}</span>}
        {row.opening>0&&<span>Unverified opening stock: {row.opening}</span>}
      </>}
    </article>)}</div>
    {rows.length>50&&<a className="button outline" href={'/admin/inventory?audit=1&before='+rows[49].id}>Older variants</a>}
  </>;
}
function VideoEditor({product,path}:{product:number;path:string}) {
  const slots=gallerySlots(product);
  const identity=<>{hidden(path,product)}<input type="hidden" name="galleryRevision" value={galleryRevision(product)}/></>;
  const available=videoSlots.find(slot=>!slots.includes(slot));
  return <section><h2>Product videos ({slots.length}/{videoSlots.length})</h2>
    <p>Videos appear in position order. Upload one MP4 at a time, up to 6 MB each. H.264 works on most phones.</p>
    {slots.map((slot,index)=><div key={slot} className="panel">
      <h3>Position {slot}</h3>
      <video className="product-video" controls playsInline preload="metadata" aria-label={'Video '+slot} src={videoPath(product,slot)}/>
      {index>0&&<form method="post" action="/api/admin/product-video">
        {identity}<input type="hidden" name="slot" value={slot}/>
        <button className="outline" name="swap" value={slots[index-1]}>Move video {slot} earlier</button>
      </form>}
      <details><summary>Remove video {slot}</summary>
        <form method="post" action="/api/admin/product-video">
          {identity}<input type="hidden" name="slot" value={slot}/>
          <button name="remove" value="1">Confirm removal of video {slot}</button>
        </form>
      </details>
    </div>)}
    <form className="panel inline" method="post" action="/api/admin/product-video" encType="multipart/form-data">
      {identity}
      <label>Video position<select name="slot" defaultValue={available??''} required>
        <option value="" disabled>Choose a position</option>
        {videoSlots.map(slot=><option key={slot} value={slot}>{slot} · {slots.includes(slot)?'Occupied':'Empty'}</option>)}
      </select></label>
      <label>Upload or replace MP4<input name="clip" type="file" required accept="video/mp4,.mp4"/></label>
      {!!slots.length&&<label className="check"><input type="checkbox" name="replace" value="1"/>Replace the video if this position is occupied</label>}
      <button>Save video</button>
    </form>
  </section>;
}

function Inventory({q}:{q:Query}) {
  if(q.audit==='1'||q.history!==undefined) return <StockAudit q={q}/>;
  const suppliers=all('SELECT id,name FROM suppliers ORDER BY name');
  const variants=all(`SELECT v.id,v.size,p.name,p.sku FROM variants v JOIN products p ON p.id=v.product
    WHERE v.active=1 AND p.is_sample=0 AND p.status<>'archived' ORDER BY p.name,v.size`);
  const receipts=all(`SELECT st.*,s.name AS supplier_name,p.name AS product_name,v.size
    FROM stock_purchases st JOIN suppliers s ON s.id=st.supplier JOIN variants v ON v.id=st.variant
    JOIN products p ON p.id=v.product ORDER BY st.id DESC LIMIT 50`);
  const reserved=all(`SELECT p.sku,v.size,sum(i.quantity-coalesce((
    SELECT sum(a.quantity) FROM order_adjustments a WHERE a.order_id=i.order_id AND a.line_key=i.line_key AND a.kind='cancel'
  ),0)) AS units FROM order_items i JOIN orders o ON o.id=i.order_id
    JOIN variants v ON v.id=i.variant JOIN products p ON p.id=v.product
    WHERE o.mode='live' AND o.fulfilment IN ('pending','confirmed','processing','packed')
    GROUP BY v.id HAVING units>0 ORDER BY p.sku,v.size`);
  return <><h1>Inventory receipts</h1>
    <a className="button outline" href="/admin/inventory?audit=1">Review stock history and balances</a>
    <details><summary>Reserved stock ({reserved.reduce((sum,row)=>sum+row.units,0)} units)</summary>
      <p>Open orders awaiting shipment or pickup. These units are already deducted from available stock.</p>
      <ul>{reserved.map(row=><li key={row.sku+':'+row.size}>{row.sku} · {row.size} · {row.units} reserved</li>)}</ul>
    </details>
    {q.received==='1'&&<p role="status">Stock receipt recorded.</p>}
    {suppliers.length&&variants.length?<form className="panel fields" method="post" action="/api/admin/receive-stock">
      {hidden('/admin/inventory')}<input type="hidden" name="request" value={token()}/>
      <label>Product variant<select name="variant" required defaultValue=""><option value="" disabled>Select variant</option>{variants.map(row=>
        <option key={row.id} value={row.id}>{row.name} · {row.sku} · {row.size}</option>)}</select></label>
      <label>Supplier<select name="supplier" required defaultValue=""><option value="" disabled>Select supplier</option>{suppliers.map(row=>
        <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
      <label>Quantity received<input name="quantity" type="number" min="1" max="1000000" step="1" required/></label>
      <label>Unit purchase cost (INR)<input name="unitCost" type="number" min="0" max="1000000" step=".01" required/></label>
      <label>Purchase document reference<input name="reference" maxLength={300} required/></label>
      <label className="check"><input type="checkbox" name="confirm" required/>Confirm stock received</label>
      <div><button>Receive stock</button></div>
    </form>:<p>Add a supplier and a real product variant to begin receiving stock.</p>}
    <section><h2>Recent purchases</h2>{receipts.length?<div className="list">{receipts.map(row=><article key={row.id}>
      <strong>{row.product_name} · {row.size}</strong><span>{row.quantity} × {money(row.unit_cost)}</span>
      <span>{row.supplier_name} · {row.reference}</span><time dateTime={row.recorded}>{formatDate(row.recorded)}</time>
    </article>)}</div>:<p>No purchase receipts yet.</p>}</section>
  </>;
}

function Reports({q}:{q:Query}) {
  const report=salesReport(q.from,q.to);
  const {sales,paid,stock,refunds,purchases}=report;
  return <><h1>Business reports</h1>
    <p>Live sales in Asia/Kolkata time. Stock is the current quantity for published real products.</p>
    <nav className="inline" aria-label="Report periods">{reportPeriods().map(period=>
      <a key={period.label} className="button outline" href={'/admin/reports?from='+period.from+'&to='+period.to}>{period.label}</a>)}</nav>
    <form className="panel inline" method="get" action="/admin/reports">
      <label>From<input type="date" name="from" defaultValue={report.start}/></label>
      <label>To<input type="date" name="to" defaultValue={report.end}/></label><button>Update report</button>
      <a className="button outline" href={'/api/admin/reports.xlsx?from='+report.start+'&to='+report.end}>Download Excel report</a>
      <a className="button outline" href={'/api/admin/reports.pdf?from='+report.start+'&to='+report.end}>Download PDF report</a>
    </form>
    {report.start>report.end?<p role="alert">Choose an end date on or after the start date.</p>:<>
      <section><h2>Orders placed</h2><div className="metrics">
        <div><strong>{sales.orders}</strong>Total orders</div><div><strong>{sales.pending}</strong>Open fulfilments</div>
        <div><strong>{sales.delivered}</strong>Delivered</div><div><strong>{sales.cancelled}</strong>Cancelled</div>
        <div><strong>{money(sales.outstanding)}</strong>Pending COD value</div>
      </div></section>
      <section><h2>Payments collected</h2><div className="metrics">
        <div><strong>{money(paid.merchandise)}</strong>Merchandise</div><div><strong>{money(paid.shipping)}</strong>Delivery fees</div>
        <div><strong>{money(paid.merchandise+paid.shipping)}</strong>Total received</div><div><strong>{money(refunds.amount)}</strong>Cash refunds recorded</div>
      </div><h3>Collections by payment method</h3>
        {report.methods.length?<ul>{report.methods.map(row=><li key={row.payment_method}>
          {row.payment_method.toUpperCase()} · {row.orders} collected · {money(row.collected)}
        </li>)}</ul>:<p>No payments collected in this period.</p>}
        <h3>Profit for paid orders</h3>
        <p>Gross merchandise profit excludes shipping. Net profit adds shipping receipts and subtracts confirmed expenses. Both use payment dates and returns recorded to date.</p>
        <p>Gross merchandise profit: {report.gross===null?'Unavailable — missing historical cost, tax or exchange review required':money(report.gross)}</p>
        <p>Courier costs by dispatch date: {money(report.freight)}. Include once in confirmed expenses.</p>
        <p>Net profit: {report.net===null?'Unavailable until costs and expenses are complete':money(report.net)}</p>
        <form className="panel stack" method="post" action="/api/admin/report-expenses">
          {hidden('/admin/reports')}{/* Exact periods must never be summed across overlapping reports. */}
          <input type="hidden" name="from" value={report.start}/><input type="hidden" name="to" value={report.end}/>
          <input type="hidden" name="previous" value={report.expense?.recorded??''}/>
          <label>Other expenses in INR for {report.start} through {report.end}
            <input name="amount" type="number" min="0" max="1000000000" step=".01" required defaultValue={report.expense?report.expense.amount/100:''}/></label>
          <p>Only this exact date range uses this total. Include shipping costs. Exclude stock costs and refunds already deducted above.</p>
          <label className="check"><input type="checkbox" name="confirm" required/>I confirm the full expense total for this period.</label>
          <button>Save expense total</button>
        </form>
      <p>Excel includes stock movements and sales by SKU and current category. Net units and merchandise use payment dates and deduct cancellations and returns recorded to date. Exchanges retain the original sale.</p>
      {report.best.length>0&&<><h3>Best-selling items</h3><ul>{report.best.map(row=><li key={row.sku+row.name}>{row.name} · {row.sku} ({row.units} units)</li>)}</ul></>}
      </section>
    </>}
    <section><h2>Stock purchases</h2><div className="metrics"><div><strong>{purchases.receipts}</strong>Receipts</div>
      <div><strong>{purchases.units}</strong>Units received</div><div><strong>{money(purchases.cost)}</strong>Recorded purchase cost</div></div></section>
    <section><h2>Stock on hand</h2><div className="metrics"><div><strong>{stock.units}</strong>Units in stock</div>
      <div><strong>{stock.unknown ? 'Incomplete' : money(stock.valuation)}</strong>Inventory value at recorded purchase cost{stock.unknown>0&&<p>{stock.unknown} in-stock units have no purchase cost.</p>}</div>
      <div><strong>{stock.products}</strong>Published products</div>
      <div><strong>{stock.lowProducts}</strong>Low-stock products</div>
      <div><strong>{stock.emptyProducts}</strong>Out-of-stock products</div>
      <div><strong>{stock.low}</strong>Low-stock variants</div><div><strong>{stock.empty}</strong>Out-of-stock variants</div>
    </div><p>Counts exclude samples and inactive variants. A product is low when any available variant is at or below its minimum. It is out of stock when all active variants are empty.</p></section>
  </>;
}

function SilverRates({q}:{q:Query}) {
  const rate=scaledDecimal(q.rate||'',2,1_000_000);
  const preview=rate ? ratePreview(rate) : null;
  const invalid=preview?.rows.some(row=>!row.next);
  return <><h1>Silver pricing</h1><p>Enter the rate for one gram of pure silver. Product purity is applied once to net metal weight. Current rate per gram: {currentSilverRate() ? money(currentSilverRate()) : 'Unset'}</p>
    {q.saved==='1'&&<p role="status">Rate and eligible prices updated.</p>}
    <form className="panel inline" method="get" action="/admin/pricing">
      <label>New rate in INR per gram<input name="rate" type="number" min=".01" max="10000" step=".01" required defaultValue={q.rate}/></label>
      <button>Preview price changes</button>
    </form>
    {preview&&<section><h2>Price preview</h2>{preview.rows.length ? <ul>{preview.rows.map(row=><li key={row.id}>{row.name}: {money(row.price)} → {row.next ? money(row.next) : 'Invalid calculated price'}</li>)}</ul> : <p>No active silver-rate products.</p>}
      <form className="panel inline" action="/api/admin/silver-rate" method="post">{hidden('/admin/pricing?rate='+q.rate)}
        <input type="hidden" name="rate" value={q.rate}/><input type="hidden" name="revision" value={preview.revision}/>
        <button name="confirm" value="1" disabled={invalid}>Confirm rate and prices</button>
      </form>
    </section>}
    <section><h2>Recent rates</h2><ul>{all('SELECT * FROM silver_rates ORDER BY id DESC LIMIT 20').map(row=><li key={row.id}>{formatDate(row.updated)} · {money(row.rate)} per gram</li>)}</ul></section>
  </>;
}

function Orders({id,q}:{id?:string,q:Query}) {
  if (id) {
    const order=get('SELECT * FROM orders WHERE id=?',Number(id));
    if (!order) notFound();
    const customer=JSON.parse(order.customer);
    const items=all('SELECT * FROM order_items WHERE order_id=?',order.id);
    const adjustments=orderAdjustments(order.id);
    const cancelled=adjustments.filter(row=>row.kind==='cancel').reduce((sum,row)=>sum+row.amount,0);
    const due=order.subtotal+order.shipping-cancelled;
    const shipment=get('SELECT * FROM shipment_records WHERE order_id=?',order.id);
    const margin=shipment && order.mode==='live' && order.payment==='paid' &&
      items.length && items.every(i=>Number.isSafeInteger(i.unit_cost)&&i.tax_basis_points===0) &&
      adjustments.every(a=>a.kind==='cancel') ?
      items.reduce((sum,i)=>sum+(i.price-i.unit_cost)*(i.quantity-adjustments.filter(a=>a.line_key===i.line_key)
        .reduce((n,a)=>n+a.quantity,0)),order.shipping-shipment.expense):null;
    const dispatch=order.delivery_method==='shipping'&&!customer.localDelivery;
    const phone=contactDigits(customer.phone||'',true);
    const site=publicOrigin();
    const notice='Varsha Silver · '+order.number+' · '+order.fulfilment+
      (order.tracking?' · '+order.courier+' · '+order.tracking:'');
    if(q.slip==='1' && !['cancelled','delivered'].includes(order.fulfilment)){
      return <section className="print-order"><h1>Packing slip</h1>
        <p>Varsha Silver · {order.number} {order.mode==='demo'?'· TEST ONLY':''}</p>
        <p>{customer.name}<br/>{customer.address} {customer.city} {customer.state} {customer.pin}<br/>{customer.phone}</p>
        {items.map(item=>{
          const n=item.quantity-adjustments.filter(a=>a.line_key===item.line_key&&a.kind==='cancel').reduce((sum,a)=>sum+a.quantity,0);
          return n>0?<p key={item.line_key}>□ {item.name} · {item.size} × {n}</p>:null;
        })}
        <PrintOrder label="Print packing slip"/> <a className="print-hide" href={'/admin/orders/'+id}>Back to order</a></section>;
    }
    const beforeShipment=['pending','confirmed','processing','packed'].includes(order.fulfilment);
    const delivered=order.fulfilment==='delivered';
    const cod=order.mode==='live' && order.payment_method==='cod';
    const paidCod=cod && order.payment==='paid';
    const paymentStatus=order.payment_method==='demo'?'No payment collected':order.payment;
    return <><div className="print-order"><a className="print-hide" href="/admin/orders">← Orders</a><h1>{order.number}</h1>
      {order.mode==='live'&&customer.email&&customer.phone&&<details className="print-hide">
        <summary>Orders with matching email and phone</summary>
        <p>Includes this order. Matching contact details do not verify identity.</p>
        <ul>{all(`SELECT id,number,placed,fulfilment FROM orders WHERE mode='live'
          AND lower(json_extract(customer,'$.email'))=lower(?) AND json_extract(customer,'$.phone')=?
          ORDER BY placed DESC,id DESC`,customer.email,customer.phone).map(item=>
          <li key={item.id}><a href={'/admin/orders/'+item.id}>{item.number}</a> · {formatDate(item.placed)} · {item.fulfilment}</li>)}</ul>
      </details>}
      <details className="print-hide"><summary>Order history</summary>
        <p>{formatDate(order.placed)} · Order received</p>
        {all("SELECT id,action,recorded FROM owner_activity WHERE entity='order' AND object_id=? ORDER BY id",order.id)
          .map(entry=><p key={entry.id}>{formatDate(entry.recorded)} · {entry.action}</p>)}
      </details>
      <details className="print-hide"><summary>Private owner notes</summary>
        {all('SELECT body,recorded FROM order_notes WHERE order_id=? ORDER BY id DESC',order.id).map(row=><p key={row.recorded}>{formatDate(row.recorded)} · {row.body}</p>)}
        <form className="panel stack" action="/api/admin/order-note" method="post">
          {hidden('/admin/orders/'+order.id,order.id)}<input name="request" type="hidden" value={token()}/>
          <label>Private note<textarea name="note" maxLength={1000} required/></label><button>Add note</button>
        </form>
      </details><PrintOrder label="Print order"/><a className="button outline print-hide" href={'/api/receipt/'+order.secret}>Download receipt PDF</a>
      <a className="button outline print-hide" href={'/api/admin/invoice.pdf/'+order.id}>Pro forma invoice PDF</a>
      <p><span className="tag">{order.mode==='demo'?'Demo order':'Live order'}</span> · {formatDate(order.placed)}</p>
      <div className="fields"><section className="panel"><h2>{order.delivery_method==='pickup'?'Showroom pickup':customer.localDelivery?'Local delivery':'Delivery details'}</h2><p>{customer.name}<br/>{order.delivery_method!=='pickup'&&<>{customer.address}<br/>{customer.city}, {customer.state} {customer.pin}<br/></>}{customer.email}<br/>{customer.phone}</p>
          {order.mode==='live'&&<p>{customer.marketingAt?'Email offers requested on '+formatDate(customer.marketingAt):'No email offers requested'}</p>}
          {customer.billingAddress&&<><h3>Billing address</h3><p>{customer.billingAddress}</p></>}</section>
      <section className="panel"><h2>Purchased items</h2>{items.map((row,index)=><p key={index}>{row.name} · {row.size} · {row.quantity} × {money(row.price)}</p>)}
      <p>Subtotal {money(order.subtotal)}<br/>Shipping {money(order.shipping)}<br/><strong>Total {money(order.subtotal+order.shipping)}</strong></p></section></div></div>
      <section>
        <h2>Payment</h2>
        <p>{paymentMethods[order.payment_method]} · {paymentStatus}</p>
        {order.paid_at && <p>Recorded {formatDate(order.paid_at)}</p>}
        {cod && order.payment==='pending' && (order.fulfilment==='delivered'?
          <form action="/api/admin/cod-payment" method="post">
            {hidden('/admin/orders/'+id,order.id)}
            <p>Record {money(due)} after confirming the cash collection.</p>
            <button>Record cash collected</button>
          </form>:<p>Mark the order delivered before recording the cash collection.</p>)}
      </section>
      <section><h2>Order adjustments</h2>
        {adjustments.map(row=><div className="panel" key={row.id}>
          <p>{row.kind} · {row.name} · {row.size} · {row.quantity} · {row.reason}</p>
          {row.kind==='return'&&row.amount>0&&<p>{row.refunded_at?'Cash refund recorded':'Cash refund due'} · {money(row.amount)}</p>}
          {row.kind==='return'&&row.amount>0&&!row.refunded_at&&<form className="inline" action="/api/admin/record-refund" method="post">
            {hidden('/admin/orders/'+id,order.id)}<input type="hidden" name="adjustment" value={row.id}/>
            <label>Cash refund reference<input name="reference" required maxLength={300}/></label>
            <label className="check"><input type="checkbox" name="confirm" required/>Cash has been refunded separately</label>
            <button>Record cash refund</button>
          </form>}
        </div>)}
        {(beforeShipment||delivered)&&items.map(item=>{
          const remaining=item.quantity-adjustments.filter(row=>row.line_key===item.line_key).reduce((sum,row)=>sum+row.quantity,0);
          if (remaining<=0) return null;
          const replacements=delivered ? all(`SELECT b.id,b.size,b.stock FROM variants a JOIN variants b ON a.product=b.product
            WHERE a.id=? AND b.active=1 AND b.stock>0 ORDER BY b.id`,item.variant) : [];
          return <details key={item.line_key}><summary>Adjust {item.name} · {item.size} ({remaining} eligible)</summary>
            <form className="panel fields" action="/api/admin/order-adjustment" method="post">
              {hidden('/admin/orders/'+id,order.id)}
              <input type="hidden" name="line" value={item.line_key}/><input type="hidden" name="request" value={token()}/>
              <label>Action<select name="kind">{beforeShipment?<option value="cancel">Partial cancellation</option>:<><option value="return">Return</option><option value="exchange">Same-product exchange</option></>}</select></label>
              <label>Quantity<input name="quantity" type="number" min="1" max={remaining} defaultValue="1" required/></label>
              <label>Reason<input name="reason" maxLength={300} required/></label>
              {delivered&&<>
                <label>Replacement size for exchanges<select name="replacement"><option value="">Select size</option>{replacements.map(row=><option key={row.id} value={row.id}>{row.size} ({row.stock} available)</option>)}</select></label>
                <label className="check"><input type="checkbox" name="restock"/>Received item is sellable</label>
              </>}
              <label className="check"><input type="checkbox" name="confirm" required/>Approve this adjustment</label>
              <div><button>Save adjustment</button></div>
            </form></details>;
        })}
      </section>
      <h2>Fulfilment</h2>
      {order.mode==='demo'&&get('SELECT 1 FROM sandbox_links WHERE order_id=? AND verified_at IS NOT NULL',order.id)&&<p>Razorpay test payment verified</p>}
      {beforeShipment&&<a className="button outline" href={'/admin/orders/'+id+'?slip=1'}>Packing slip</a>}
      {shipment&&<section className="panel" style={{overflowWrap:'anywhere'}}>
        <h3>Manual booking</h3><p>{shipment.carrier} · {shipment.waybill}</p>
        <p>Declared {money(shipment.declared)} · Insured {money(shipment.insured)} · Freight {money(shipment.expense)}</p>
        <p>Coverage reference · {shipment.evidence}</p>
        <p>Margin after freight, before other expenses · {margin!==null&&Number.isSafeInteger(margin)?money(margin):'Unavailable until payment and costs are resolved'}</p>
      </section>}
      {phone&&order.mode==='live'&&<p><a rel="noreferrer" href={'https://wa.me/'+phone+'?text='+encodeURIComponent(notice)}>Review WhatsApp update</a> · Check the recipient before sending.</p>}
      {site&&order.mode==='live'&&<details><summary>Private tracking link</summary>
        <p>Share only with the verified customer. Anyone with the link can read the receipt.</p>
        <input aria-label="Private tracking URL" readOnly value={new URL('/order-confirmation/'+order.secret,site).href}/></details>}
      <form className="panel fields" action="/api/admin/order" method="post">
        {hidden('/admin/orders/'+id,order.id)}
        <label>Fulfilment status<select name="fulfilment" defaultValue={order.fulfilment}>{statuses.filter(status=>!(order.delivery_method==='pickup'&&status==='shipped')).map(status=><option key={status} disabled={status==='pending' || (paidCod && status!=='delivered')}>{status}</option>)}</select></label>
        {dispatch&&order.fulfilment==='packed'&&<fieldset className="wide stack">
          <legend>Insured jewellery dispatch</legend>
          <p>Book directly after written confirmation of silver jewellery cover for this route and value. This form only records an existing booking.</p>
          <label>Courier<select name="courier"><option value="">Select carrier</option><option>BVC Logistics</option><option>Sequel Logistics</option></select></label>
          <label>Tracking number<input name="tracking" maxLength={60}/></label>
          <label>Declared value in INR<input name="declared" type="number" min=".01" step=".01" defaultValue={(order.subtotal-cancelled)/100}/></label>
          <label>Insured amount in INR<input name="insured" type="number" min=".01" step=".01"/></label>
          <label>Shipping expense in INR<input name="freight" type="number" min="0" step=".01"/></label>
          <label>Insurance reference<input name="insuranceReference" maxLength={300}/></label>
          <label className="check"><input name="silverCovered" type="checkbox" value="yes"/>I checked written silver jewellery insurance and carrier acceptance for this shipment.</label>
        </fieldset>}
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
    {hidden('/admin/settings')}<input type="hidden" name="fullSettings" value="1"/><input type="hidden" name="settingsRevision" value={settingsRevision()}/>
      <label>Homepage announcement<input name="announcement" maxLength={180} defaultValue={values.announcement}/></label>
      <label>First product section<select name="homeOrder" defaultValue={values.homeOrder||'featured'}>
        <option value="featured">Featured jewellery</option><option value="new">New arrivals</option>
        <option value="best">Bestsellers</option></select></label>
      <details className="wide"><summary>WhatsApp message templates</summary>
        <p>Leave blank to use the standard wording. Product details or the order number are added automatically. Customers choose whether to send.</p>
        {Object.entries({productMessage:'Availability enquiry',customMessage:'Custom order enquiry',orderMessage:'Order tracking enquiry'}).map(([key,label])=>
          <label key={key}>{label}<textarea name={key} maxLength={240} defaultValue={values[key]}/></label>)}
      </details>
    {Object.entries({banner:'Banner heading',bannerBody:'Banner copy',address:'Showroom address',phone:'Showroom phone',whatsapp:'WhatsApp number with country code',hours:'Showroom hours',shippingFee:'Shipping fee (INR)'}).map(([key,label])=><label key={key}>{label}<input name={key} defaultValue={values[key]} type={key==='shippingFee'?'number':'text'} step={key==='shippingFee'?'.01':undefined} min={key==='shippingFee'?'0':undefined}/></label>)}
    <label>Banner photo<input type="file" name="image" accept="image/jpeg,image/png,image/webp"/></label>
    {Object.entries({shippingDays:'Shipping estimate',localDays:'Local delivery estimate'}).map(([key,label])=>
      <label key={key}>{label}<input name={key} maxLength={7} defaultValue={values[key]} aria-describedby="estimate-help"/></label>)}
    <small className="wide" id="estimate-help">Enter calendar days after dispatch as one number or a range (1 to 365, for example 3-5). Leave blank to show no estimate.</small>
    <label>Return window from recorded delivery (days)<input name="returnWindowDays" type="number" min="0" max="365" step="1" defaultValue={values.returnWindowDays}/><small>Use zero until an owner-confirmed policy is ready.</small></label>
    <label className="check"><input type="checkbox" name="showPriceBreakdown" defaultChecked={values.showPriceBreakdown==='on'}/>Show calculated silver price breakdown</label>
    <label>Local delivery PIN codes<input name="localPins" maxLength={1000} defaultValue={values.localPins}/>
      <small>Separate six-digit codes with commas. Leave empty to disable. Standard shipping fees and delivery limits still apply.</small></label>
    <details className="wide"><summary>Fixed-price promotion</summary>
      <p>Leave the discount empty to disable. With a code, the offer applies only after the customer enters it in the bag. Without a code it applies automatically. Silver-rate products are excluded.</p>
      <label>Discount (%)<input type="number" min="1" max="99" step="1" name="offerPercent" defaultValue={values.offerPercent}/></label>
      <label>Optional coupon code<input name="offerCode" maxLength={32} defaultValue={values.offerCode}/></label>
    </details>
    <label className="check"><input type="checkbox" name="storePickup" defaultChecked={values.storePickup==='on'}/>Offer showroom pickup at checkout</label>
    <label>Free shipping threshold (INR)<input name="freeShippingThreshold" type="number" min="0" step=".01" defaultValue={values.freeShippingThreshold}/><small>Use zero to disable threshold-based free shipping.</small></label>
    <label>Instagram profile link<input name="instagram" type="url" maxLength={500} placeholder="https://www.instagram.com/yourhandle/" defaultValue={values.instagram}/></label>
    <label className="wide">Cash-on-delivery PIN codes
      <small>Separate PIN codes or area prefixes with commas, for example 380049, 382. Leave blank to accept any valid Indian PIN code.</small>
      <textarea rows={2} name="shippingPins" maxLength={8000} defaultValue={values.shippingPins}/>
    </label>
    <p className="wide">Publish only approved policies. Leave optional terms, exchange, refund, cancellation and payment text empty to hide those pages.</p>
    {['shipping','returns','privacy',...Object.keys(optionalPolicies)].map(key=><label className="wide" key={key}>{key[0].toUpperCase()+key.slice(1)} policy<textarea rows={4} name={key} defaultValue={values[key]}/></label>)}
    <div><button>Save settings</button></div>
  </form></>;
}
import {AccountForm} from './account-form';

export function Admin({path,q,session}:{path:string[],q:Query,session?:string}) {
  const [,page,id]=path;
  if(path.length>3 || (id && !(page==='products'&&id==='new') &&
    (!['orders','products','preview'].includes(page)||!/^[1-9]\d*$/.test(id)||!Number.isSafeInteger(Number(id))))) notFound();
  const signedIn=owner(session);
  const localMode=process.env.SHOP_LOCAL_MODE;
  const notice=localMode&&<p className="panel" lang="gu">{localMode==='catalogue'?'મૂળ દુકાન • અહીંના ફેરફારો વાસ્તવિક કૅટલૉગમાં સાચવાશે.':localMode==='preview'?'ટેસ્ટ ઓર્ડર (4, 5) • આ ખાતું પ્રેક્ટિસથી અલગ છે.':'પ્રેક્ટિસ (1, 2) • અહીં ટેસ્ટ લૉગિન વાપરો.'}</p>;
  if (page==='login') {
    if (signedIn) redirect('/admin');
    return <main className="login"><AdminAppLinks/><Brand/>{notice}<h1>Owner sign-in</h1>
      {q.updated==='1'&&<p role="status">Account updated. Sign in again with your new details.</p>}
      {localMode==='practice'&&<p lang="gu">ટેસ્ટ લૉગિન ભૂલી ગયા? સર્વર બંધ કરો. 05 SETTINGS માં 3 પસંદ કરો.</p>}
      {q.error && <FormError message={q.error}/>}
      <form className="panel stack" action="/api/admin/login" method="post"><label>Email<input name="email" type="email" required autoComplete="username"/></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password"/></label><label>Authenticator or recovery code<input name="secondFactor" autoComplete="one-time-code" maxLength={64} placeholder="Only if two-factor is enabled"/></label><button>Sign in</button></form></main>;
  }
  if (!signedIn) redirect('/admin/login');
  let content;
  if (!page) content=<Dashboard q={q}/>;
  else if (page==='products'&&id) content=<ProductEditor keyValue={id}/>;
  else if (page==='products') {
    const query=q.q?.trim().slice(0,100)||'';
    const total=Number((query
      ? get('SELECT count(*) AS n FROM products WHERE instr(lower(name),lower(?))>0 OR instr(lower(sku),lower(?))>0',query,query)
      : get('SELECT count(*) AS n FROM products'))?.n??0);
    const limit=100;
    const lastPage=Math.max(1,Math.ceil(total/limit));
    const pageNumber=Math.min(lastPage,/^[1-9]\d{0,8}$/.test(q.page??'')?Number(q.page):1);
    const offset=(pageNumber-1)*limit;
    const listPath=(n:number)=>{
      const search=new URLSearchParams();
      if(query) search.set('q',query);
      if(n>1) search.set('page',String(n));
      return '/admin/products'+(search.size?'?'+search:'');
    };
    const products=all(`SELECT id,name,price,status,sku,is_sample,collection,length(trim(description))>0 AS has_description,
      EXISTS(SELECT 1 FROM photos WHERE product=p.id) AS has_photo,
      EXISTS(SELECT 1 FROM variants WHERE product=p.id AND active=1) AS has_size
      FROM products p WHERE ?='' OR instr(lower(name),lower(?))>0 OR instr(lower(sku),lower(?))>0
      ORDER BY id DESC LIMIT ? OFFSET ?`,query,query,query,limit,offset);
    content=<><div className="split"><h1>Products</h1><a className="button" href="/admin/products/new">Add product</a></div>
    {q.imported==='1'&&<p role="status">Imported products saved as drafts.</p>}
    <details><summary>Import or export catalogue</summary>
      <div className="inline"><a href="/api/admin/catalogue.xlsx">Download catalogue (Excel)</a><a href="/api/admin/catalogue.csv">Download CSV</a><a href="/api/admin/catalogue-template.xlsx">Excel import template</a></div>
      <p>Import Excel or UTF-8 CSV with one product per row and these headers: <code>name,category,price,size,stock,description</code>. Use the category slug, INR price and whole-unit stock.</p>
      <p>Category slugs: {categories().map(row=>row.slug).join(', ')}</p>
      <form className="panel inline" action="/api/admin/import-products" method="post" encType="multipart/form-data">
        {hidden('/admin/products')}<input type="hidden" name="request" value={token()}/>
        <label>Catalogue file<input name="catalogue" type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required/></label>
        <label className="check"><input type="checkbox" name="confirm" required/>Create drafts from this file</label>
        <button>Import products</button>
      </form>
    </details>
    {q.archived==='1'&&<p role="status">Published sample products archived.</p>}
    <form className="panel inline" action="/admin/products"><label>Find product<input name="q" defaultValue={query} maxLength={100}/></label><button>Search</button>
      {query&&total>0&&<a href="/admin/products">Clear search</a>}</form>
    {total>0&&<p role="status">Showing {offset+1}–{offset+products.length} of {total} products</p>}
    <details><summary>Archive published sample products</summary><form className="panel inline" action="/api/admin/archive-samples" method="post">{hidden('/admin/products')}<label className="check"><input type="checkbox" name="confirm" required/>Archive all published samples</label><button>Confirm archive</button></form></details>
    {!products.length?<p className="panel" role="status">{query?
      <>No matching products. Try a different name or SKU. <a href="/admin/products">Clear search</a></>:
      <>No products yet. <a href="/admin/products/new">Create your first product</a></>}</p>:
    <form action="/api/admin/bulk-collection" method="post">
      {hidden(listPath(pageNumber))}
      {q.updated==='1'&&<p role="status">Collection changes saved.</p>}
      <details><summary>Change collection for selected products</summary>
        <div className="panel inline">
          <label>Special collection<select required name="collection" defaultValue=""><option disabled value="">Choose collection</option>
            {Object.entries(curatedCollections).map(([value,label])=><option key={value} value={value}>{label}</option>)}
            <option value="none">Remove from collection</option></select></label>
          <label className="check"><input type="checkbox" name="confirm" required/>Apply to selected items (up to 100)</label>
          <button>Save collection</button>
        </div>
      </details>
      <div className="list">{products.map(row=>{
          const missing=[!row.has_photo&&'photo',!row.has_description&&'description',!row.has_size&&'variant'].filter(Boolean);
          return <article key={row.id}>
            <label className="check"><input type="checkbox" name="item" value={row.id+':'+(row.collection||'none')} aria-label={'Select '+row.sku}/>{row.sku}</label>
            <a href={'/admin/products/'+row.id}>{row.name}</a>
            <span>{money(row.price)} · {row.status}{row.is_sample?' · Sample':''} · {row.collection||'No collection'}</span>
            <small>{missing.length?'Missing: '+missing.join(', '):'Photo, description and variant added'}</small>
          </article>;
        })}</div>
    </form>}
    {lastPage>1&&<nav className="inline" aria-label="Catalogue pages">
      {pageNumber>1&&<a className="button outline" href={listPath(pageNumber-1)}>Previous page</a>}
      <span>Page {pageNumber} of {lastPage}</span>
      {pageNumber<lastPage&&<a className="button outline" href={listPath(pageNumber+1)}>Next page</a>}
    </nav>}</>;
  }
  else if (page==='categories') content=<><h1>Categories</h1><form className="panel inline" method="post" action="/api/admin/category">{hidden('/admin/categories')}<label>New category<input required name="name"/></label><button>Add category</button></form>
    <div className="list">{categories().map(row=><form className="panel inline" method="post" action="/api/admin/category" key={row.slug}>{hidden('/admin/categories')}<input type="hidden" name="slug" value={row.slug}/><label>Category name<input required name="name" defaultValue={row.name}/></label><button>Save</button></form>)}</div></>;
  else if (page==='suppliers') content=<><h1>Suppliers</h1><form className="panel inline" method="post" action="/api/admin/supplier">
    {hidden('/admin/suppliers')}<label>Supplier name<input name="name" maxLength={150} required/></label><label>Contact details<input name="contact" maxLength={300}/></label><button>Add supplier</button></form>
    <div className="list">{all('SELECT * FROM suppliers ORDER BY name').map(row=><form className="panel inline" key={row.id} action="/api/admin/supplier" method="post">
      {hidden('/admin/suppliers',row.id)}<label>Supplier name<input name="name" maxLength={150} defaultValue={row.name} required/></label>
      <label>Contact details<input name="contact" maxLength={300} defaultValue={row.contact}/></label><button>Save supplier</button>
    </form>)}</div></>;
  else if (page==='pricing') content=<SilverRates q={q}/>;
  else if (page==='inventory') content=<Inventory q={q}/>;
  else if (page==='reports') content=<Reports q={q}/>;
  else if (page==='orders') content=<Orders id={id} q={q}/>;
  else if (page==='privacy') {
    const limit=50;
    const {total,pending}=get("SELECT count(*) total,count(*) FILTER (WHERE status='pending') pending FROM privacy_requests");
    const last=Math.max(1,Math.ceil(total/limit));
    const current=Math.min(last,Math.max(1,Math.floor(Number(q.page)||1)));
    const link=(n:number)=>'/admin/privacy?page='+n;
    content=<><h1>Order privacy requests</h1>
    <p>Confirm the customer's identity and respond through your normal support channel before resolving a request.</p>
    <p role="status">{pending} pending · {total} total</p>
    <div className="list">{all(`SELECT r.id,r.order_id,r.kind,r.status,r.created,o.number FROM privacy_requests r
      JOIN orders o ON o.id=r.order_id ORDER BY r.status='resolved',r.id DESC LIMIT ? OFFSET ?`,limit,(current-1)*limit).map(row=><article key={row.id}>
      <a href={'/admin/orders/'+row.order_id}>{row.number}</a><span>{row.kind} · {row.status}</span><span>{formatDate(row.created)}</span>
      {row.status==='pending'&&<form className="inline" action="/api/admin/resolve-privacy" method="post">{hidden(link(current),row.id)}
        <label className="check"><input type="checkbox" name="confirm" required/>Response sent securely</label><button>Mark resolved</button>
      </form>}
    </article>)}</div>
    {last>1&&<nav className="inline" aria-label="Privacy request pages">
      {current>1&&<a href={link(current-1)}>Previous page</a>}
      <span>Page {current} of {last}</span>
      {current<last&&<a href={link(current+1)}>Next page</a>}
    </nav>}
    </>;
  }
  else if(page==='account'){
    const account=get('SELECT email,totp_secret IS NOT NULL AS enabled FROM owners WHERE id=1');
    content=<><h1>Account Settings</h1>
      {localMode==='practice'&&<p lang="gu">આ ફેરફાર ફક્ત ટેસ્ટ ખાતામાં થશે. દુકાનનો સાચો પાસવર્ડ વાપરશો નહીં.</p>}
      <AccountForm email={account.email} twoFactor={Boolean(account.enabled)}/></>;
  }
  else if (page==='security') content=<><h1>Owner security</h1>
    <a href="/admin/account">Account Settings</a>
    <p>Two-factor authentication: {get('SELECT totp_secret IS NOT NULL AS enabled FROM owners WHERE id=1')?.enabled?'Enabled':'Not configured'}.</p>
    <p>Sessions expire after 30 minutes of inactivity or eight hours.</p>
    <section><h2>Sign-in history</h2><ul>{all('SELECT id,recorded,result FROM login_history ORDER BY id DESC LIMIT 50').map(row=>
      <li key={row.id}>{formatDate(row.recorded)} · {row.result}</li>)}</ul></section>
    <ActivityHistory q={q}/>
  </>;
  else if (page==='settings') content=<Settings/>;
  else if (page==='preview') {
    const row=get('SELECT * FROM products WHERE id=?',Number(id));
    if (!row) notFound();
    content=<><a href={'/admin/products/'+row.id}>← Edit product</a><h1>{row.name}</h1><p>{money(row.price)} · {row.status}</p><p>{row.description}</p><p>{variants(row.id).map(v=>v.size+' ('+v.stock+' available)').join(' · ')}</p><div className="photo-admin">{photos(row.id).map(photo=><img key={photo.id} src={photoUrl(photo)} alt={photo.alt} width="250" height="220"/>)}</div></>;
  } else notFound();
  return <div className="adminshell"><a className="skip-content" href="#main-content">Skip to main content</a><AdminAppLinks/><aside><Brand href="/admin"/><AdminMenu><nav id="owner-menu" aria-label="Admin navigation">{[['','Dashboard'],['products','Products'],['pricing','Silver pricing'],['categories','Categories'],['suppliers','Suppliers'],['inventory','Inventory'],['orders','Orders'],['reports','Reports'],['settings','Settings'],['account','Account Settings'],['security','Security'],['privacy','Privacy requests']].map(([slug,title])=><a key={title} aria-current={(page||'')===slug?'page':undefined} href={'/admin'+(slug?'/'+slug:'')}>{title}</a>)}</nav></AdminMenu>
    <a href="/">View storefront ↗</a><form action="/api/admin/logout" method="post"><button className="with-icon"><Icon name="box-arrow-right"/>Sign out</button></form></aside>
    <main id="main-content" tabIndex={-1} className="adminmain">{notice}<AdminConnection remaining={sessionRemaining(session)}/>{q.error && <FormError message={q.error}/>}{page==='products'&&id==='new'&&q.saved==='1'&&<p role="status">Product saved. You can add the next product.</p>}{content}</main></div>;
}
