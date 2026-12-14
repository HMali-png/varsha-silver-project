'use client';

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Icon } from './icon';

export function FormError({message,wrap=false}:{message:string,wrap?:boolean}) {
  const alert=useRef<HTMLParagraphElement>(null);
  useEffect(()=>{ alert.current?.focus(); },[message]);
  return <p className={wrap?'wrap error':'error'} tabIndex={-1} role="alert" ref={alert}>{message}</p>;
}

function isPlainClick(event: MouseEvent<HTMLElement>) {
  return event.button === 0 && !event.defaultPrevented &&
    !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

function useShopDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const titleId = useId();

  function open(event: MouseEvent<HTMLElement>) {
    const modal = dialog.current;
    if (!isPlainClick(event) || !modal?.showModal || modal.open) return;
    event.preventDefault();
    trigger.current = event.currentTarget;
    modal.showModal();
  }

  return { dialog, titleId, open, restoreFocus: () => trigger.current?.focus() };
}

function DialogHeader({ title, titleId, gu=false }: { gu?:boolean; title: string; titleId: string }) {
  return <div className="shop-dialog-header">
    <h2 id={titleId}>{title}</h2>
    <form method="dialog"><button className="outline with-icon" type="submit"><Icon name="x-lg"/> {gu?'બંધ કરો':'Close'}</button></form>
  </div>;
}

export function MobileShopMenu({ children, gu }: { gu:boolean; children: ReactNode }) {
  const { dialog, titleId, open, restoreFocus } = useShopDialog();

  return <>
    <details className="mobile-shop-menu">
      <summary onClick={open}><span className="with-icon"><Icon name="list"/>{gu?'મેનુ':'Menu'}</span></summary>
      <div className="mobile-shop-links">{children}</div>
    </details>
    <dialog className="shop-dialog navigation-drawer" ref={dialog} aria-labelledby={titleId} onClose={restoreFocus}>
      <DialogHeader gu={gu} title={gu?'ખરીદી':'Shop'} titleId={titleId}/>
      <div className="mobile-shop-links">{children}</div>
    </dialog>
  </>;
}

export function CollectionFilters({ children }: { children: ReactNode }) {
  const { dialog, titleId, open, restoreFocus } = useShopDialog();

  return <>
    <details className="filters">
      <summary onClick={event => { if (window.matchMedia('(max-width: 760px)').matches) open(event); }}><span className="with-icon"><Icon name="sliders"/>Filter and sort</span></summary>
      {children}
    </details>
    <dialog className="shop-dialog filter-drawer" ref={dialog} aria-labelledby={titleId} onClose={restoreFocus}>
      <DialogHeader title="Filter and sort" titleId={titleId}/>
      {children}
    </dialog>
  </>;
}

export function BagDrawer({ count, children, gu }: { gu:boolean; count: number; children: ReactNode }) {
  const { dialog, titleId, open, restoreFocus } = useShopDialog();

  return <>
    <a className="with-icon header-action" href="/cart" onClick={open} aria-haspopup="dialog" lang={gu?"gu":"en"} aria-label={gu?"બેગમાં વસ્તુઓ "+count:`Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`}>
      <Icon name="cart"/><span className="header-action-text">{gu?'બેગ':'Bag'}</span><strong className="bag-count">{count}</strong>
    </a>
    <dialog className="shop-dialog bag-drawer" ref={dialog} aria-labelledby={titleId} onClose={restoreFocus}>
      <DialogHeader gu={gu} title={gu?'બેગ':'Shopping bag'} titleId={titleId}/>
      {children}
    </dialog>
  </>;
}

type ProductImage = { id: number; src: string; thumb?: string; alt: string };

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const { dialog, titleId, open, restoreFocus } = useShopDialog();
  const [selected, setSelected] = useState(0);
  const [actualSize,setActualSize]=useState(false);
  const viewport=useRef<HTMLDivElement>(null);
  const center=()=>{
    const box=viewport.current;
    if(box) box.scrollTo((box.scrollWidth-box.clientWidth)/2,(box.scrollHeight-box.clientHeight)/2);
  };
  useEffect(()=>{
    if(actualSize){
      center();
      viewport.current?.focus({preventScroll:true});
    }
  },[actualSize]);
  function step(delta:number){
    setActualSize(false);
    setSelected(index=>(index+delta+images.length)%images.length);
  }
  const main = images[selected];
  if (!main) return <div className="no-photo">Photo coming soon</div>;

  return <>
    <a className="gallery-main" href={main.src} target="_blank" rel="noreferrer" onClick={open}
      aria-haspopup="dialog" aria-label={`View larger: ${main.alt}`}>
      <img className="productimg" src={main.src} alt={main.alt} width="550" height="500" fetchPriority="high"/>
      <span className="gallery-zoom-label with-icon"><Icon name="zoom-in"/>View larger</span>
    </a>
    {images.length > 1 && <div className="thumbs">
      {images.map((image, index) => <a key={image.id} href={image.src} target="_blank" rel="noreferrer"
        aria-current={index === selected ? 'true' : undefined} aria-label={`Show photo ${index + 1}: ${image.alt}`}
        onClick={event => { if (isPlainClick(event)) { event.preventDefault(); setSelected(index); } }}>
        <img src={image.thumb ?? image.src} alt={image.alt} width="80" height="80" loading="lazy"/>
      </a>)}
    </div>}
    <dialog className="shop-dialog gallery-dialog" ref={dialog} aria-labelledby={titleId}
      onClose={()=>{setActualSize(false);restoreFocus();}}
      onKeyDown={event=>{
        if(actualSize||images.length<2||event.altKey||event.metaKey||event.ctrlKey) return;
        if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
          event.preventDefault();
          step(event.key==='ArrowLeft'?-1:1);
        }
      }}>
      <DialogHeader title="Product photos" titleId={titleId}/>
      <div className="gallery-viewport" ref={viewport} data-actual={actualSize}
        tabIndex={actualSize?0:-1} role="region" aria-label={actualSize?'Full size photo. Scroll to see details.':'Photo preview'}>
        <img src={main.src} alt={main.alt} loading="lazy" onLoad={actualSize?center:undefined}/>
      </div>
      <button type="button" className="outline" onClick={()=>setActualSize(value=>!value)}>
        {actualSize?'Fit to screen':'View actual size'}
      </button>
      {images.length > 1 && <div className="gallery-controls">
        <button type="button" className="outline" onClick={() => step(-1)}>Previous</button>
        <span aria-live="polite">{selected + 1} / {images.length}</span>
        <button type="button" className="outline" onClick={() => step(1)}>Next</button>
      </div>}
    </dialog>
  </>;
}

export function PrivacyRequest({receipt}:{receipt:string}) {
  const [status,setStatus]=useState<'idle'|'sending'|'failed'|'done'>('idle');
  return <details className="print-hide"><summary>Request access, correction or deletion of order data</summary>
    <form className="inline" action="/api/privacy/request" method="post" onSubmit={async event=>{
      event.preventDefault();
      const data=new FormData(event.currentTarget);
      setStatus('sending');
      try {
        // Native POST inherits no-referrer and sends Origin: null. Never forward the receipt path.
        const response=await fetch('/api/privacy/request',{
          method:'POST',body:data,mode:'same-origin',redirect:'error',
          referrerPolicy:'strict-origin',headers:{Accept:'application/json'}
        });
        setStatus(response.ok?'done':'failed');
      } catch {setStatus('failed');}
    }}>
      <input type="hidden" name="receipt" value={receipt}/>
      <label>Request<select name="kind" onChange={()=>setStatus('idle')} disabled={status==='sending'}>
        <option value="access">Access my order data</option>
        <option value="correction">Correct my order data</option>
        <option value="erasure">Request deletion of my order data</option>
        <option value="optout">Stop marketing for this order</option>
      </select></label>
      <button disabled={status==='sending'||status==='done'}>Send request</button>
    </form>
    {status==='sending'&&<p role="status">Sending your request…</p>}
    {status==='done'&&<p role="status">Your request has been recorded.</p>}
    {status==='failed'&&<p role="alert">Could not submit your request. Retry or contact the showroom.</p>}
  </details>;
}
