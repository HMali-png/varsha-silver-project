import { CheckoutFields } from '../../lib/deferred-forms';
import {sandboxEnabled} from '../../lib/sandbox-payment';
import {TestCheckout} from '../../lib/test-checkout';
import { gallerySlots,videoPath } from '../../lib/video-gallery';
import {storeLabels} from '../../lib/store-labels';
import Image from 'next/image';
import { publicSpecFields, readSpecs } from '../../lib/product-specs';
import { HistoryPreference, RecentlyViewed } from '../../lib/recently-viewed';
import { silverPriceBreakdown } from '../../lib/silver-price.mjs';
import { currentSilverRate } from '../../lib/silver-rate';
import { PrintOrder } from '../../lib/print-order';
import { curatedCollections,optionalPolicies } from '../../lib/catalogue.mjs';
import type { Metadata } from 'next';
import { publicOrigin } from '../../lib/public-origin';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { all,get } from '../../lib/db.mjs';
import { categories, contactDigits, instagramLink, money, orderAdjustments, phoneLink, photos, photoThumb, photoUrl, sessionName, settings, token, variants } from '../../lib/shop';
import { Admin } from '../../lib/admin';
import { parseBag, checkoutMode, deliveryCharge, promotion, offerPrice, type CheckoutMode } from '../../lib/checkout';
import { FormError, BagDrawer, CollectionFilters, MobileShopMenu, ProductGallery, PrivacyRequest } from '../../lib/storefront-ui';
import { Brand } from '../../lib/brand';
import { Icon } from '../../lib/icon';

export const dynamic='force-dynamic';
type Query=Record<string,string|undefined>;
type Product={id:number;name:string;slug:string;category:string;price:number;description:string;featured:number;bestseller:number;is_sample:number;pricing:string|null;specifications:string;collection:keyof typeof curatedCollections|null;sku:string;gross_weight:number|null;net_weight:number|null;purity:number|null;hallmark:string};
const published=():Product[]=>all(`SELECT id,name,slug,category,price,description,featured,bestseller,is_sample,
  pricing,specifications,collection,sku,gross_weight,net_weight,purity,hallmark FROM products
  WHERE status='published' AND (?=0 OR is_sample=0) ORDER BY id DESC`,Number(checkoutMode()==='cod'));
const hidden=(name:string,value:string|number)=><input type="hidden" name={name} value={value}/>;
const productLink=(p:Product)=>'/products/'+p.slug;
const categoryLink=(slug:string)=>'/collections/'+slug;
function productEnquiry(product:Product, intro:string) {
  const site=publicOrigin();
  const publicLink=site && !product.is_sample ? new URL(productLink(product),site).href : '';
  return [intro,`${product.name} (${product.sku}, ${money(product.price)}).`,publicLink].filter(Boolean).join(' ');
}
const showroomMap='https://maps.app.goo.gl/ZM6L9GLeXd7Hrokj6';
function policyTitle(slug:string,config:Record<string,string>) {
  if (['shipping','returns','privacy'].includes(slug)) return slug[0].toUpperCase()+slug.slice(1);
  if (Object.hasOwn(optionalPolicies,slug)&&config[slug]?.trim()) return optionalPolicies[slug as keyof typeof optionalPolicies];
}
const footer=[['/about','About'],['/contact','Contact'],['/faq','FAQ'],['/policies/shipping','Shipping'],['/policies/returns','Returns'],['/policies/privacy','Privacy']];
function JsonLd({data}:{data:Record<string,unknown>}) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>;
}
function Photo({product}:{product:Product}) {
  const photo=photos(product.id)[0];
  return photo?<img className="productimg" src={photoThumb(photo)} alt={photo.alt} width="550" height="500" loading="lazy"/>:<div className="no-photo">Photo coming soon</div>;
}
function Save({product,back,saved}:{product:Product;back:string;saved:Set<number>}) {
  const selected=saved.has(product.id);
  return <form method="post" action="/api/wishlist/toggle">{hidden('id',product.id)}{hidden('back',back)}<button className="quiet heart" title={selected?'Remove from wishlist':'Save to wishlist'} aria-label={(selected?'Remove ':'Save ')+product.name} aria-pressed={selected}><Icon name={selected?'heart-fill':'heart'}/></button></form>;
}
function Grid({items,back,saved}:{items:Product[];back:string;saved:Set<number>}) {
  if (!items.length) return <p className="panel">No products found. <a href="/collections">Browse collections</a></p>;
  return <div className="grid">{items.map(product=>{
    const sizes=variants(product.id);
    return <article className="card" key={product.id}>
      <a href={productLink(product)}><Photo product={product}/></a><div className="save"><Save product={product} back={back} saved={saved}/></div>
      <a className="product-name" href={productLink(product)}>{product.name}</a>{Boolean(product.is_sample)&&<small className="tag">Sample catalogue</small>}<p>{money(product.price)}</p>
      {sizes.length===1&&sizes[0].size==='Standard'&&sizes[0].stock>0?<form action="/api/bag/add" method="post">{hidden('back',back)}{hidden('variant',sizes[0].id)}{hidden('quantity',1)}<button className="outline with-icon"><Icon name="cart-plus"/>Add to bag</button></form>:
        <a className="button outline" href={productLink(product)}>{sizes.some(v=>v.stock>0)?'Choose size':'View product'}</a>}
    </article>;
  })}</div>;
}
function CategoryGrid({items}:{items:Product[]}) {
  return <div className="category-grid">{categories().map(row=>{
    const product=items.find(item=>item.category===row.slug);
    return <a href={categoryLink(row.slug)} key={row.slug}>{product&&photos(product.id).length>0&&<Photo product={product}/>}<span>{row.name} ↗</span></a>;
  })}</div>;
}
function whatsappUrl(settings:Record<string,string>, message:string):string|null {
  const phone=contactDigits(settings.whatsapp);
  return phone ? 'https://wa.me/'+phone+'?text='+encodeURIComponent(message) : null;
}
function Showroom({s}:{s:Record<string,string>}) {
  const support=whatsappUrl(s,'Hello Varsha Silver, I have a question about the showroom.');
  return <section className="showroom"><div><h2>Visit our Nikol showroom</h2><p>{s.address}</p><p>{s.hours} · {contactDigits(s.phone,true)&&<a href={phoneLink(s.phone)}>{s.phone}</a>}</p>{support&&<p><a href={support}>WhatsApp the showroom</a></p>}</div><a className="button with-icon" href={showroomMap}><Icon name="geo-alt"/>Get directions</a></section>;
}
function Frame({children,bagPreview,mode,s,q,language,back}:{language:'gu'|'en';back:string;children:ReactNode;bagPreview:ReactNode;mode:CheckoutMode;s:Record<string,string>;q:Query}) {
  const instagram=instagramLink(s.instagram);
  const text=storeLabels[language];
  const categoryLinks=categories().map(row=><a href={categoryLink(row.slug)} key={row.slug}>{row.name}</a>);
  return <><link rel="manifest" href="/varsha-silver.webmanifest"/><meta name="apple-mobile-web-app-title" content="Varsha Silver"/><a className="skip-content" lang={language} href="#main-content">{language==='gu'?'મુખ્ય માહિતી પર જાઓ':'Skip to main content'}</a>
    <div className="announcement">{process.env.SHOP_LOCAL_MODE==='practice'&&<strong lang="gu">પરીક્ષણ</strong>}<span lang={language}>{mode==='demo'?text.demo:mode==='cod'?text.cod:text.browse}</span>
      {back&&<form method="post" action="/api/language/change">{hidden('back',back)}
        <button name="language" value={language==='gu'?'en':'gu'} lang={language==='gu'?'en':'gu'}>{language==='gu'?'English':'ગુજરાતી'}</button>
      </form>}</div><header className="shophead"><div className="head-inner">
    <Brand/>
    <form action="/search" className="search" role="search" lang={language}><input name="q" aria-label={text.searchLabel} placeholder={text.searchLabel} defaultValue={q.q}/><button className="with-icon"><Icon name="search"/>{text.search}</button></form>
    <div className="head-links"><a className="with-icon header-action" href="/wishlist" lang={language} aria-label={text.wishlist}><Icon name="heart"/><span className="header-action-text">{text.wishlist}</span></a>{bagPreview}</div>
  </div><nav aria-label={language==='gu'?'દુકાનનું મેનુ':'Shop navigation'} lang={language}>
    <details className="desktop-shop-nav"><summary>{text.categories}</summary><div className="dropdown">{categoryLinks}<a href="/collections">{text.all}</a></div></details>
    <a className="desktop-shop-nav" href="/new-arrivals">{text.arrivals}</a><a className="desktop-shop-nav" href="/bestsellers">{text.best}</a><a className="desktop-shop-nav" href="/contact">{text.showroom}</a>
    <MobileShopMenu gu={language==='gu'}>
      <a href="/new-arrivals">{text.arrivals}</a><a href="/bestsellers">{text.best}</a><a href="/contact">{text.showroom}</a>
      <h3>{text.categories}</h3>
      <a href="/collections">{text.all}</a>{categoryLinks}
    </MobileShopMenu>
  </nav></header>
  {q.error&&<FormError message={q.error} wrap/>}{children}
  <footer><div><Brand/><p>{s.address}</p>{contactDigits(s.phone,true)&&<a href={phoneLink(s.phone)}>{s.phone}</a>}</div><nav aria-label="Customer care">{footer.map(([href,label])=><a href={href} key={href}>{label}</a>)}{Object.entries(optionalPolicies).map(([key,label])=>s[key]?.trim()&&<a key={key} href={'/policies/'+key}>{label}</a>)}{instagram&&<a className="with-icon"  href={instagram}><Icon name="instagram"/>Instagram</a>}</nav></footer>
    <nav className="shop-bottom" aria-label={language==='gu'?'ઝડપી લિંક્સ':'Mobile shortcuts'} lang={language}>
      <a href="/"><Icon name="house"/>{text.home}</a>
      <a href="/collections"><Icon name="grid"/>{text.shop}</a>
      <a href="/wishlist"><Icon name="heart"/>{text.wishlist}</a>
      <a href="/cart"><Icon name="cart"/>{text.bag}</a>
    </nav></>;
}
export async function generateMetadata({params}:{params:Promise<{page?:string[]}>}):Promise<Metadata> {
  const path = (await params).page ?? [];
  const [route, slug] = path;
  const site = publicOrigin();
  let name: string | undefined;
  let description: string | undefined;
  let image: string | undefined;
  let indexable = false;
  if (route === 'products' && slug && path.length === 2) {
    const row = get("SELECT * FROM products WHERE slug=? AND status='published'",slug);
    if (row) {
      name=row.name;
      description=row.description.trim().replace(/\s+/g,' ').slice(0,155) || 'Explore this piece at Varsha Silver in Nikol, Ahmedabad.';
      const cover=photos(row.id)[0];
      image=cover ? photoUrl(cover) : undefined;
      indexable=!row.is_sample;
    }
  } else if (route === 'collections' && slug && path.length === 2) {
    const category=categories().find(item=>item.slug===slug);
    if (category) {
      name=category.name;
      description='Explore '+category.name+' at Varsha Silver in Nikol, Ahmedabad.';
      indexable=Boolean(get("SELECT 1 FROM products WHERE category=? AND status='published' AND is_sample=0 LIMIT 1",slug));
    }
  } else if (route === 'edits' && slug && path.length===2 && Object.hasOwn(curatedCollections,slug)) {
    name=curatedCollections[slug as keyof typeof curatedCollections];
    indexable=Boolean(get("SELECT 1 FROM products WHERE collection=? AND status='published' AND is_sample=0 LIMIT 1",slug));
  } else if (route === 'policies' && slug && path.length===2 && policyTitle(slug,settings())) {
    name=policyTitle(slug,settings());
    indexable=true;
  } else if (path.length < 2) {
    const names: Record<string,string> = {'new-arrivals':'New arrivals',bestsellers:'Bestsellers',collections:'Jewellery collections',about:'About the showroom',contact:'Contact the showroom',faq:'Frequently asked questions'};
    name=names[route];
    indexable=!route || Boolean(name);
    if (!route) description='Explore silver jewellery at Varsha Silver in Nikol, Ahmedabad. Browse collections, new arrivals and showroom details.';
  }
  if (name && !description) description=name+' at Varsha Silver, Nikol, Ahmedabad. Browse our silver jewellery or contact the showroom.';
  const title=name ? name+' | Varsha Silver' : 'Varsha Silver | Silver Jewellery in Nikol, Ahmedabad';
  const canonical=site && indexable ? new URL('/'+path.map(encodeURIComponent).join('/'),site).href : undefined;
  return {
    title,description,
    robots:canonical ? undefined : {index:false,follow:false},
    alternates:canonical ? {canonical} : undefined,
    openGraph:canonical ? {title,description,url:canonical,siteName:'Varsha Silver',
      images:[new URL(image || '/varsha-logo.webp',site!).href]} : undefined,
  };
}

export default async function Page({params,searchParams}:{params:Promise<{page?:string[]}>;searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const path=(await params).page||[];
  const q=Object.fromEntries(Object.entries(await searchParams).map(([key,value])=>[key,Array.isArray(value)?value[0]:value]));
  const jar=await cookies();
  const language=jar.get('varsha_language')?.value==='gu'?'gu':'en';
  const text=storeLabels[language];
  if (process.env.VERCEL === '1' && path[0]==='admin') notFound();
  if (path[0]==='admin') return <Admin path={path} q={q} session={jar.get(sessionName)?.value}/>;
  const [route,slug]=path;
  if (path.length>2) notFound();
  const s=settings();
  const mode=checkoutMode();
  const listings=['collections','edits','bestsellers','new-arrivals','search','wishlist'];
  const items=(!route||listings.includes(route))?published():[];
  const saved=new Set((jar.get('varsha_saved')?.value||'').split(',').map(Number));
  const bag=parseBag(jar.get('varsha_bag')?.value);
  const count=Object.values(bag).reduce((sum,value)=>sum+value,0);
  const offer=mode==='disabled'?0:promotion(s,jar.get('varsha_offer')?.value);
  const lines=Object.entries(bag).map(([id,quantity])=>{
    const row=get("SELECT v.size,v.stock,v.active,p.name,p.slug,p.price,p.pricing,p.is_sample,p.status FROM variants v JOIN products p ON p.id=v.product WHERE v.id=? AND v.active=1 AND p.status='published'",Number(id));
    const original=row?.price??0;
    if (row) row.price=offerPrice(original,Boolean(row.pricing),offer);
    const available=Boolean(row?.active&&row.status==='published'&&row.stock>=quantity&&!(mode==='cod'&&row.is_sample));
    return {id,quantity,row,available,savings:available?(original-row.price)*quantity:0};
  });
  const ready=lines.length>0&&lines.every(line=>line.available);
  const savings=lines.reduce((total,line)=>total+line.savings,0);
  const subtotal=lines.reduce((total,{row,quantity})=>total+(row?.price||0)*quantity,0);
  const shipping=deliveryCharge(subtotal,s);
  const bagPreview=<BagDrawer count={count} gu={language==='gu'}>
    {!lines.length?<p>{language==='gu'?'તમારી બેગ ખાલી છે.':'Your bag is empty.'} <a href="/collections">{language==='gu'?'કલેક્શન જુઓ':'Browse collections'}</a></p>:<>
      <ul className="bag-drawer-items">{lines.map(({id,quantity,row,available})=><li className="bag-drawer-line" key={id}>
        <div>{row?.status==='published'?<a href={'/products/'+row.slug}>{row.name}</a>:row?.name||'Unavailable item'}
          <p>{row?.size ? row.size+' · ' : ''}Quantity {quantity}</p>
          {!available&&<p className="bag-drawer-unavailable">Quantity unavailable</p>}</div>
        <strong>{money((row?.price||0)*quantity)}</strong>
      </li>)}</ul>
      <div className="bag-drawer-summary">
        <p>Subtotal <strong>{money(subtotal)}</strong></p>
        {mode!=='disabled'&&<>
          <p>{mode==='demo'?'Demo shipping':'Shipping'} <strong>{money(shipping)}</strong></p>
          <p className="price">Total <strong>{money(subtotal+shipping)}</strong></p>
        </>}
        <div className="inline"><a className="button outline" href="/cart">View bag</a>{ready&&mode!=='disabled'&&<a className="button" href="/checkout">Checkout</a>}</div>
      </div>
    </>}
  </BagDrawer>;
  const back='/'+path.join('/')+(Object.entries(q).some(([key,value])=>key!=='error'&&value)?'?'+new URLSearchParams(Object.entries(q).filter(([key,value])=>key!=='error'&&value).map(([key,value])=>[key,value!])).toString():'');
  let content;
  if (!route) {
    const banner=s.bannerPhoto?'/api/banner':'/hero.png';
    const sections=[
      {id:'featured',title:text.featured,url:'/collections',products:items.filter(p=>p.featured)},
      {id:'new',title:text.arrivals,url:'/new-arrivals',products:items},
      {id:'best',title:text.best,url:'/bestsellers',products:items.filter(p=>p.bestseller)}
    ].sort((a,b)=>Number(b.id===s.homeOrder)-Number(a.id===s.homeOrder));
    content=<main id="main-content" tabIndex={-1}>{s.announcement&&<aside className="panel" aria-label="Announcement">{s.announcement}</aside>}<section className="hero"><div className="hero-copy"><p>THE VARSHA SILVER COLLECTION</p><h1>{s.banner}</h1><p>{s.bannerBody}</p><a className="button" href="/collections">{text.explore} ↗</a></div><Image src={banner} unoptimized={Boolean(s.bannerPhoto)} alt={s.bannerPhoto?"Varsha Silver collection":"Silver jewellery arranged on plum velvet"} width={1536} height={1024} sizes="(max-width: 800px) 100vw, 58vw" loading="eager" fetchPriority="high"/></section>
      <div className="wrap"><div className="split"><h2>{text.categories}</h2><a href="/collections">All collections →</a></div><CategoryGrid items={items}/>
      {sections.map(({id,title,url,products})=>products.length>0&&<section key={id}>
        <div className="split"><h2>{title}</h2><a href={url}>View all →</a></div>
        <Grid items={products.slice(0,4)} saved={saved} back="/"/>
      </section>)}
      <Showroom s={s}/></div></main>;
  } else if (route==='collections'&&!slug) content=<main id="main-content" tabIndex={-1} className="wrap"><h1>{text.collections}</h1>
    <CategoryGrid items={items}/>
    <section><h2>{text.occasion}</h2><div className="category-grid">
      {Object.entries(curatedCollections).map(([key,label])=>{
        const group=items.filter(p=>p.collection===key);
        if (!group.length) return null;
        const cover=group.find(p=>photos(p.id).length);
        return <a key={key} href={'/edits/'+key}>{cover&&<Photo product={cover}/>}<span>{label} →</span></a>;
      })}
    </div></section></main>;
  else if (listings.includes(route)) {
    const groups=categories();
    const category=groups.find(row=>row.slug===slug);
    const groupNames=new Map(groups.map(row=>[row.slug,row.name]));
    const edit=route==='edits'&&slug&&Object.hasOwn(curatedCollections,slug) ? slug as keyof typeof curatedCollections : null;
    if ((route==='collections'&&!category)||(route==='edits'&&!edit)||(route!=='collections'&&route!=='edits'&&slug)) notFound();
    const title=category?.name||(edit&&curatedCollections[edit])||({bestsellers:text.best,'new-arrivals':text.arrivals,search:text.searchLabel,wishlist:text.wishlist} as Record<string,string>)[route];
    const words=(q.q||'').toLowerCase().trim().split(/\s+/).filter(Boolean);
    let list=items.filter(p=>{
      if (category) return p.category===category.slug;
      if (edit) return p.collection===edit;
      if (route==='bestsellers') return p.bestseller;
      if (route==='wishlist') return saved.has(p.id);
      if (route==='search') {
        const content=[p.name,p.sku,p.description,p.category.replaceAll('-',' '),groupNames.get(p.category)].join(' ').toLowerCase();
        return words.every(word=>content.includes(word));
      }
      return true;
    });
    if (q.min && /^\d+$/.test(q.min)) list=list.filter(p=>p.price>=Number(q.min)*100);
    if (q.size || q.stock==='1'){
      const size=q.size?.trim().toLowerCase();
      const matches=new Set(all(`SELECT v.product,v.size FROM variants v JOIN products p ON p.id=v.product
        WHERE v.active=1 AND p.status='published' AND (?=0 OR v.stock>0)`,Number(q.stock==='1'))
        .filter(row=>!size||row.size.toLowerCase()===size).map(row=>row.product));
      list=list.filter(p=>matches.has(p.id));
    }
    const tags=['color','finish'] as const;
    for (const field of tags) {
      const value=q[field]?.trim().toLowerCase();
      if (value) list=list.filter(p=>readSpecs(p.specifications)[field]?.toLowerCase()===value);
    }
    if (q.max) list=list.filter(p=>p.price<=Number(q.max)*100);
    if (q.sort==='low') list.sort((a,b)=>a.price-b.price);
    if (q.sort==='high') list.sort((a,b)=>b.price-a.price);
    const limit=48;
    const last=Math.max(1,Math.ceil(list.length/limit));
    const current=Math.max(1,Math.min(last,Math.floor(Number(q.page)||1)));
    const pageLink=(n:number)=>{
      const params=new URLSearchParams();
      for(const key of ['q','min','max','stock','size','color','finish','sort']) if(q[key]) params.set(key,q[key]);
      if(n>1) params.set('page',String(n));
      return '/'+path.map(encodeURIComponent).join('/')+(params.size?'?'+params:'');
    };
    const active=[q.min?'From ₹'+q.min:'',q.size?'Size '+q.size:'',q.color?'Colour '+q.color:'',q.finish?'Finish '+q.finish:'',q.max?'Up to ₹'+q.max:'',q.stock==='1'?'In stock':'',q.sort==='low'?'Price low to high':q.sort==='high'?'Price high to low':''].filter(Boolean);
    content=<main id="main-content" tabIndex={-1} className="wrap"><p className="crumb"><a href="/">Home</a> / <a href="/collections">Collections</a>{category&&' / '+category.name}</p><h1>{title}</h1>
    {route==='search'&&<p>{words.length?'Results for “'+q.q+'”':<>Try <a href="/search?q=payal">payal</a>, <a href="/search?q=kada">kada</a> or <a href="/search?q=ring">rings</a>.</>}</p>}
    {route==='wishlist'&&list.length>0&&<div className="inline">
      {Array.from({length:Math.ceil(list.length/8)},(_,i)=>{
        const group=list.slice(i*8,i*8+8);
        const text='My Varsha Silver wishlist\n'+group.map(p=>p.sku+' '+p.name.slice(0,50)).join('\n');
        return <a key={i} className="button outline" rel="noreferrer" href={'https://wa.me/?text='+encodeURIComponent(text)}>
          Share wishlist on WhatsApp{list.length>8?' ('+(i*8+1)+'–'+(i*8+group.length)+')':''}</a>;
      })}
    </div>}
    {route!=='wishlist'&&<CollectionFilters><form className="inline panel" method="get">
      {q.q&&hidden('q',q.q)}<label>Minimum price (INR)<input name="min" type="number" min="0" defaultValue={q.min}/></label><label>Size<input name="size" maxLength={60} defaultValue={q.size}/></label>
      {['color','finish'].map(field=><label key={field}>{field==='color'?'Colour':'Finish'}<input name={field} maxLength={150} defaultValue={q[field]}/></label>)}<label>Maximum price (INR)<input name="max" type="number" min="1" defaultValue={q.max}/></label>
      <label className="check"><input type="checkbox" name="stock" value="1" defaultChecked={q.stock==='1'}/>In stock</label>
      <label>Sort<select name="sort" defaultValue={q.sort||''}><option value="">Newest</option><option value="low">Price low to high</option><option value="high">Price high to low</option></select></label><button>Apply</button>
    </form></CollectionFilters>}
    <p>{list.length} {list.length===1?'product':'products'} {active.map(value=><span className="tag" key={value}>{value}</span>)} {active.length>0&&<a href={'/'+path.join('/')+(q.q?'?q='+encodeURIComponent(q.q):'')}>Clear filters</a>}</p>
    {route==='wishlist'&&!list.length?<p className="panel" role="status">
      {language==='gu'?'તમારી મનપસંદ યાદી ખાલી છે. વસ્તુ ઉમેરવા હૃદયનું નિશાન દબાવો.':'Your wishlist is empty. Select the heart on a product to save it here.'}
      {' '}<a href="/collections">{text.explore}</a>
    </p>:<Grid items={list.slice((current-1)*limit,current*limit)} saved={saved} back={back}/>}
    {last>1&&<nav className="inline" lang={language} aria-label={language==='gu'?'વસ્તુઓનાં પાનાં':'Product pages'}>
      {current>1&&<a href={pageLink(current-1)}>{language==='gu'?'પાછલું પાનું':'Previous page'}</a>}
      <span>{current} / {last}</span>
      {current<last&&<a href={pageLink(current+1)}>{language==='gu'?'આગલું પાનું':'Next page'}</a>}
    </nav>}</main>;
  } else if (route==='products') {
    if(!slug) notFound();
    const product:Product|undefined=get(`SELECT id,name,slug,category,price,description,featured,bestseller,is_sample,
      pricing,specifications,collection,sku,gross_weight,net_weight,purity,hallmark FROM products
      WHERE slug=? AND status='published' AND (?=0 OR is_sample=0)`,slug,Number(mode==='cod'));
    if (!product) notFound();
    const breakdown=s.showPriceBreakdown==='on' && product.pricing ? silverPriceBreakdown(currentSilverRate(),JSON.parse(product.pricing)) : null;
    const sizes=variants(product.id);
    const gallery=photos(product.id);
    const specs=readSpecs(product.specifications);
    const videos=gallerySlots(product.id);
    const category=categories().find(c=>c.slug===product.category);
    const recommended:Product[]=all(`SELECT id,name,slug,category,price,description,featured,bestseller,is_sample,
      pricing,specifications,collection,sku,gross_weight,net_weight,purity,hallmark FROM products
      WHERE status='published' AND category<>? AND is_sample=0
      AND (featured OR bestseller OR (collection<>'' AND collection=?))
      ORDER BY abs(price-?),id DESC LIMIT 4`,product.category,product.collection??null,product.price);
    const whatsapp=whatsappUrl(s,productEnquiry(product,s.productMessage||'Is this available?'));
    const custom=whatsappUrl(s,productEnquiry(product,s.customMessage||'Can I request a custom version of this piece?'));
    const site=publicOrigin();
    const url=site ? new URL(productLink(product),site).href : '';
    const share=site&&!product.is_sample?'https://wa.me/?text='+encodeURIComponent(product.name+' '+url):null;
    const structured=site&&!product.is_sample ? {
      '@context':'https://schema.org','@type':'Product',name:product.name,sku:product.sku,
      description:product.description,brand:{'@type':'Brand',name:'Varsha Silver'},url,
      image:gallery.map(photo=>new URL(photoUrl(photo),site).href),
      ...(mode==='cod' ? {offers:{'@type':'Offer',url,priceCurrency:'INR',price:(product.price/100).toFixed(2),
        availability:sizes.some(row=>row.stock>0)?'https://schema.org/InStock':'https://schema.org/OutOfStock'}} : {})
    } : null;
    content=<main id="main-content" tabIndex={-1} className="wrap">{structured&&<JsonLd data={structured}/>}
      {structured&&site&&category&&<JsonLd data={{
        '@context':'https://schema.org','@type':'BreadcrumbList',
        itemListElement:[
          {'@type':'ListItem',position:1,name:'Home',item:site.href},
          {'@type':'ListItem',position:2,name:category.name,item:new URL(categoryLink(product.category),site).href},
          {'@type':'ListItem',position:3,name:product.name,item:url}
        ]
      }}/>}<p className="crumb"><a href="/">Home</a> / <a href={categoryLink(product.category)}>{category?.name}</a> / {product.name}</p>
      <div className="product-detail"><div><ProductGallery images={gallery.map(photo=>({id:photo.id,src:photoUrl(photo),thumb:photoThumb(photo),alt:photo.alt}))}/>
        {videos.length>0&&<section aria-label="Product videos">
          {videos.map((slot,index)=><video key={slot} className="product-video" controls playsInline preload="none"
            aria-label={product.name+' video '+(index+1)+' of '+videos.length} src={videoPath(product.id,slot)}>
            <a href={videoPath(product.id,slot)}>Open video {index+1}</a>
          </video>)}
        </section>}</div>
        <div><h1>{product.name}</h1>{Boolean(product.is_sample)&&<p className="tag">Sample item · not available for live orders</p>}<p className="price">{money(product.price)}</p>
        {breakdown?.final===product.price&&<details><summary>Price breakdown</summary><dl>
          <dt>Silver value</dt><dd>{money(breakdown.silver)}</dd><dt>Making charges</dt><dd>{money(breakdown.making)}</dd>
          {breakdown.extra>0&&<><dt>Additional charges</dt><dd>{money(breakdown.extra)}</dd></>}
          {breakdown.discount>0&&<><dt>Discount</dt><dd>{money(breakdown.discount)}</dd></>}
          {breakdown.tax>0&&<><dt>Tax</dt><dd>{money(breakdown.tax)}</dd></>}
        </dl></details>}
        {sizes.some(row=>row.stock>0)?<form className="stack purchase" method="post" action="/api/bag/add">
          {hidden('back',back)}{sizes.length===1&&sizes[0].size==='Standard'?hidden('variant',sizes[0].id):<label>Size<select name="variant" required defaultValue=""><option value="" disabled>Select a size</option>{sizes.map(row=><option key={row.id} value={row.id} disabled={!row.stock}>{row.size}{row.stock?'':' · Out of stock'}</option>)}</select></label>}
          <label>Quantity<input name="quantity" type="number" min="1" max="99" defaultValue="1" required/></label><div className="inline"><button className="with-icon"><Icon name="cart-plus"/>Add to bag</button>{mode!=='disabled'&&<button className="outline" name="buy" value="1">Buy now</button>}</div>
        </form>:<p className="tag">Out of stock</p>}
        <Save product={product} back={back} saved={saved}/><p>{product.description}</p>
        <details><summary>Product specifications</summary><dl><dt>SKU</dt><dd>{product.sku}</dd>
          {product.gross_weight!==null&&<><dt>Gross weight</dt><dd>{product.gross_weight/1000} g</dd></>}
          {product.net_weight!==null&&<><dt>Net silver weight</dt><dd>{product.net_weight/1000} g</dd></>}
          {product.purity!==null&&<><dt>Silver purity</dt><dd>{product.purity/100}%</dd></>}
          {product.hallmark&&<><dt>Hallmark details</dt><dd>{product.hallmark}</dd></>}
          {Object.entries(publicSpecFields).map(([field,label])=>{
            const value=specs[field as keyof typeof publicSpecFields];
            return value&&<div key={field}><dt>{label}</dt><dd>{value}</dd></div>;
          })}
          {specs.lengthMm!==undefined&&<><dt>Length</dt><dd>{specs.lengthMm} mm</dd></>}
          {specs.widthMm!==undefined&&<><dt>Width</dt><dd>{specs.widthMm} mm</dd></>}
          {specs.stoneMg!==undefined&&<><dt>Stone weight</dt><dd>{specs.stoneMg/1000} g</dd></>}
        </dl></details>
        {get('SELECT 1 FROM product_certificates WHERE product=? AND shared=1',product.id)&&<p><a href={'/api/certificate/'+product.id} target="_blank" rel="noreferrer">View product certificate image</a></p>}
        <details><summary>Jewellery care</summary><p>Store dry and separately. Wipe gently with a soft cloth after wearing.</p></details><p><a href="/contact">Ask the showroom</a></p><p className="inline">
          {whatsapp&&<a href={whatsapp} rel="noreferrer">WhatsApp enquiry</a>}
          {custom&&<a href={custom} rel="noreferrer">Custom order enquiry</a>}
          {share&&<a href={share} rel="noreferrer">Share on WhatsApp</a>}</p></div>
      </div><h2>{text.related}</h2><Grid items={items.filter(p=>p.category===product.category&&p.id!==product.id).slice(0,4)} back={back} saved={saved}/> {recommended.length>0&&<section><h2>{text.recommended}</h2>
        <Grid items={recommended} back={back} saved={saved}/></section>}
      <RecentlyViewed slug={product.slug} name={product.name}/></main>;
  } else if (route==='checkout'&&mode==='disabled') {
    content=<main id="main-content" tabIndex={-1} className="wrap"><h1>Online checkout is unavailable</h1><p>Contact our showroom to ask about ordering.</p><div className="inline"><a className="button" href="/contact">Contact the showroom</a><a href="/cart">Return to bag</a></div></main>;
  } else if (route==='cart'||route==='checkout') {
    const request=token();
    content=<main id="main-content" tabIndex={-1} className="wrap"><h1>{route==='cart'?'Shopping bag':mode==='demo'?'Demo checkout':'Checkout'}</h1>
      {!lines.length?<p>Your bag is empty. <a href="/collections">Browse collections</a></p>:<div className="checkout-grid"><section className="panel"><h2>Order summary</h2>
      {lines.map(({id,quantity,row,available})=><article className="bagline" key={id}>
        <div>{row?.status==='published'?<a href={'/products/'+row.slug}>{row.name}</a>:row?.name||'Unavailable item'}<p>{row?.size} · {quantity} × {money(row?.price||0)}</p>
        {!available&&<p className="error">Quantity unavailable</p>}</div>
        {route==='cart'&&<><form className="inline" action="/api/bag/set" method="post">{hidden('variant',id)}{hidden('back','/cart')}<label>Quantity<input type="number" name="quantity" min="1" max="99" defaultValue={quantity} required/></label><button className="outline">Update</button></form>
        <form action="/api/bag/set" method="post">{hidden('variant',id)}{hidden('quantity',0)}{hidden('back','/cart')}<button className="quiet with-icon"><Icon name="trash"/>Remove</button></form></>}
      </article>)}
      <p>Subtotal <strong>{money(subtotal)}</strong></p>
      {savings>0&&<p data-offer-savings={savings}>You save {money(savings)} with {offer}% off eligible fixed-price items. Prices above include the discount.</p>}
      {mode!=='disabled'&&route==='cart'&&s.offerCode&&<form method="post" action="/api/coupon/apply" className="inline">
        <label>Coupon code<input name="code" maxLength={32}/></label><button>Apply</button>
        {offer>0&&<small>Apply an empty code to remove the discount.</small>}
      </form>}
      {mode==='disabled'?<p>Online checkout is unavailable. <a href="/contact">Contact the showroom to order.</a></p>:<>
        {(route==='cart'||!ready)&&<><p>{mode==='demo'?'Demo shipping':'Shipping'} <strong>{money(shipping)}</strong></p><p className="price">Total {money(subtotal+shipping)}</p></>}
        {route==='cart'&&ready&&<a className="button" href="/checkout">Checkout</a>}
      </>}{route==='checkout'&&<a href="/cart">Edit bag</a>}</section>
      {route==='checkout'&&ready&&<form className="panel fields" action="/api/checkout/place" method="post">
        {hidden('request',request)}{hidden('offer',String(offer))}{hidden('back','/checkout')}{hidden('mode',mode)}
        {hidden('quotedSubtotal',String(subtotal))}{hidden('quotedShipping',String(shipping))}
        <div className="wide"><h2>{mode==='demo'?'Test order':'Order details'}</h2>
          {mode==='demo'&&<p>Use sample contact details. No payment will be collected.</p>}
        </div>
        <CheckoutFields pickupAvailable={s.storePickup==='on'} localAvailable={Boolean(s.localPins)} demo={mode==='demo'} shippingInfo={s.shipping} shippingDays={s.shippingDays} localDays={s.localDays}
          shippingLabel={money(shipping)} shippedTotal={money(subtotal+shipping)} pickupTotal={money(subtotal)}/>
      </form>}</div>}</main>;
  } else if (route==='order-confirmation') {
    const order=slug&&/^[a-f0-9]{64}$/.test(slug)&&get(`SELECT id,number,subtotal,shipping,mode,payment_method,payment,fulfilment,courier,tracking,delivery_method,
      CASE WHEN json_valid(customer) THEN json_extract(customer,'$.deliveryDays') END AS deliveryDays FROM orders WHERE secret=?`,slug);
    if (!order) notFound();
    const fulfilmentLabels: Record<string,string>={pending:'Order received',confirmed:'Confirmed',processing:'Processing',packed:'Packed',shipped:'Shipped',delivered:'Delivered',cancelled:'Cancelled'};
    const orderSupport=whatsappUrl(s,(s.orderMessage||'Can you confirm the status of my order?')+' '+order.number+'.');
    const isDemo=order.mode==='demo';
    const isCod=order.payment_method==='cod';
    const isPickup=order.delivery_method==='pickup';
    const cancelled=order.fulfilment==='cancelled';
    const adjustments=orderAdjustments(order.id);
    const reductions=adjustments.filter(row=>row.kind==='cancel').reduce((sum,row)=>sum+row.amount,0);
    const paymentLabels: Record<string,string>={
      paid:'Payment received',
      refunded:'Payment refunded',
      failed:'Payment unsuccessful',
      pending:cancelled?(isCod?'No payment due':'Payment unconfirmed'):(isCod?(isPickup?'Due at pickup':'Due on delivery'):'Awaiting payment confirmation')
    };
    content=<main id="main-content" tabIndex={-1} className="wrap print-order">
      <h1>{cancelled?'Order cancelled':isDemo?'Demo order recorded':'Order received'}</h1>
      {isDemo&&order.fulfilment==='pending'&&sandboxEnabled()&&
        (get('SELECT verified_at FROM sandbox_links WHERE order_id=?',order.id)?.verified_at?
          <p>Razorpay test payment verified. No real money.</p>:<TestCheckout receipt={slug!}/>)}
      <p>Order {order.number}. <span className="print-hide">Save this link to check your order status.</span></p><PrintOrder/> <a className="button outline print-hide" href={'/api/receipt/'+slug}>Download receipt PDF</a>
      <section className="panel" aria-labelledby="order-status">
        <h2 id="order-status">Order status</h2>
        <p><strong>Fulfilment</strong> {fulfilmentLabels[order.fulfilment]||'Awaiting an update'}</p>
        {!isPickup&&!cancelled&&order.fulfilment!=='delivered'&&<p>{order.deliveryDays
          ? `Estimated delivery in ${order.deliveryDays} ${order.deliveryDays==='1'?'day':'days'} after dispatch.`
          : <a href="/contact">Contact the showroom for a delivery estimate</a>}</p>}
        {isPickup&&!cancelled&&<p><strong>Showroom pickup</strong> {s.address}. {order.fulfilment!=='delivered'&&'Contact the showroom to confirm when the order is ready.'}</p>}
        <p><strong>Payment</strong> {isDemo?'Demo · No payment was collected.':`${isCod?(isPickup?'Cash at showroom':'Cash on delivery'):'Online payment'} · ${paymentLabels[order.payment]||'Awaiting an update'}`}</p>
        {!cancelled&&order.courier&&<p style={{overflowWrap:'anywhere'}}><strong>Courier</strong> {order.courier}</p>}
        {!cancelled&&order.tracking&&<p style={{overflowWrap:'anywhere'}}><strong>Tracking number</strong> {order.tracking}</p>}
        {cancelled&&<p><a href="/contact">Contact the showroom</a> if you have questions about this cancellation.</p>}
      </section>
      <section aria-labelledby="order-summary">
        <h2 id="order-summary">Order summary</h2>
        {all('SELECT name,size,quantity,price FROM order_items WHERE order_id=?',order.id).map((row,index)=><p key={index}>{row.name} · {row.size} · {row.quantity} × {money(row.price)}</p>)}
        {adjustments.length>0&&<ul>{adjustments.map(row=><li key={row.id}>{row.kind==='cancel'?'Cancelled':row.kind==='return'?'Returned':'Exchanged'}: {row.quantity} × {row.name} · {row.size}{row.kind==='return'&&row.amount>0?' · '+(row.refunded_at?'Refund recorded':'Refund pending')+' '+money(row.amount):''}</li>)}</ul>}
        <p>Shipping {money(order.shipping)}</p><p className="price">Original total {money(order.subtotal+order.shipping)}</p>
        {reductions>0&&!cancelled&&<p>Adjusted total {money(order.subtotal+order.shipping-reductions)}</p>}
      </section>
        {!isDemo&&slug&&<PrivacyRequest receipt={slug}/>}
      <div className="inline print-hide"><a className="button" href="/collections">Continue shopping</a>{orderSupport&&!isDemo&&<a href={orderSupport} rel="noreferrer">Ask about this order on WhatsApp</a>}</div>
    </main>;
  } else if (route==='contact'&&!slug) content=<main id="main-content" tabIndex={-1} className="wrap"><h1>{text.contact}</h1><Showroom s={s}/></main>;
  else if (route==='about'&&!slug) content=<main id="main-content" tabIndex={-1} className="wrap prose"><h1>About Varsha Silver</h1><p>Explore silver jewellery at Varsha Silver in Nikol, Ahmedabad. Browse the collections online or visit the showroom to compare pieces and ask about fit and availability.</p><a href="/contact">Find the showroom</a></main>;
  else if (route==='faq'&&!slug) content=<main id="main-content" tabIndex={-1} className="wrap prose"><h1>Frequently asked questions</h1><h2>How do I choose a size?</h2><p>Choose from the sizes shown on the product page. Contact the showroom if you need help with fit.</p><h2>Can I place a real order online?</h2><p>{mode==='cod'?'Yes. Place your order online and pay on delivery.':mode==='demo'?'Online checkout is in demo mode. Call the showroom to ask about purchasing.':'Call the showroom to ask about purchasing.'}</p>{s.hours&&<><h2>What are the showroom hours?</h2><p>{s.hours}</p></>}</main>;
  else if (route==='policies'&&slug&&policyTitle(slug,s)) content=<main id="main-content" tabIndex={-1} className="wrap prose"><h1>{policyTitle(slug,s)}</h1><p style={{whiteSpace:'pre-line'}}>{s[slug]}</p>
    {slug==='privacy'&&<section>
      <h2>{language==='gu'?'આ બ્રાઉઝરમાં સાચવેલી માહિતી':'Data on this browser'}</h2>
      <p>{language==='gu'?'બૅગ, પસંદ કરેલી વસ્તુઓ અને ભાષાની કુકી ૩૦ દિવસ માટે અને ઑફરની કુકી એક કલાક માટે રહે છે. કુકી કાઢવાથી તમારા ઓર્ડર બદલાશે નહીં.':'Bag, saved items and language cookies last 30 days. The offer cookie lasts one hour. Clearing these cookies leaves your orders unchanged.'}</p>
      <form method="post" action="/api/privacy/clear"><button className="outline">{language==='gu'?'ખરીદીની કુકી કાઢો':'Clear shopping cookies'}</button></form>
      {q.cleared==='1'&&<p role="status">Shopping cookies cleared. ખરીદીની કુકી કાઢી છે.</p>}
      <p>{language==='gu'?'છેલ્લે જોયેલી પાંચ વસ્તુઓ આ બ્રાઉઝરમાં રહે છે. આ વિકલ્પ બંધ કરવાથી યાદી કાઢી નાખવામાં આવશે.':'Up to five recently viewed products stay on this browser until cleared. Turning this off removes the list and saves your preference.'}</p>
      <HistoryPreference gu={language==='gu'}/>
    </section>}
    <a href="/contact">Contact the showroom</a></main>;
  else notFound();
  const home=!route ? publicOrigin() : null;
  return <Frame language={language} back={route==='order-confirmation'?'':back} bagPreview={bagPreview} mode={mode} s={s} q={q}>
    {home&&<JsonLd data={{
      '@context':'https://schema.org','@type':'Organization','@id':home.href+'#organization',
      name:'Varsha Silver',url:home.href,
      ...(s.address?.trim()?{location:{
        '@type':'JewelryStore','@id':home.href+'#showroom',name:'Varsha Silver',
        url:home.href,address:s.address,...(contactDigits(s.phone,true)?{telephone:s.phone}:{})
      }}:{})
    }}/>}
    {content}
  </Frame>;
}

