'use client';

import { useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Icon } from './icon';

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

function DialogHeader({ title, titleId }: { title: string; titleId: string }) {
  return <div className="shop-dialog-header">
    <h2 id={titleId}>{title}</h2>
    <form method="dialog"><button className="outline with-icon" type="submit"><Icon name="x-lg"/>Close</button></form>
  </div>;
}

export function MobileShopMenu({ children }: { children: ReactNode }) {
  const { dialog, titleId, open, restoreFocus } = useShopDialog();

  return <>
    <details className="mobile-shop-menu">
      <summary onClick={open}><span className="with-icon"><Icon name="list"/>Menu</span></summary>
      <div className="mobile-shop-links">{children}</div>
    </details>
    <dialog className="shop-dialog navigation-drawer" ref={dialog} aria-labelledby={titleId} onClose={restoreFocus}>
      <DialogHeader title="Shop" titleId={titleId}/>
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

export function BagDrawer({ count, children }: { count: number; children: ReactNode }) {
  const { dialog, titleId, open, restoreFocus } = useShopDialog();

  return <>
    <a className="with-icon header-action" href="/cart" onClick={open} aria-haspopup="dialog" aria-label={`Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`}>
      <Icon name="cart"/><span className="header-action-text">Bag</span><strong className="bag-count">{count}</strong>
    </a>
    <dialog className="shop-dialog bag-drawer" ref={dialog} aria-labelledby={titleId} onClose={restoreFocus}>
      <DialogHeader title="Shopping bag" titleId={titleId}/>
      {children}
    </dialog>
  </>;
}

type ProductImage = { id: number; src: string; thumb?: string; alt: string };

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const { dialog, titleId, open, restoreFocus } = useShopDialog();
  const [selected, setSelected] = useState(0);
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
    <dialog className="shop-dialog gallery-dialog" ref={dialog} aria-labelledby={titleId} onClose={restoreFocus}>
      <DialogHeader title="Product photos" titleId={titleId}/>
      <img src={main.src} alt={main.alt} loading="lazy"/>
      {images.length > 1 && <div className="gallery-controls">
        <button type="button" className="outline" onClick={() => setSelected((selected + images.length - 1) % images.length)}>Previous</button>
        <span aria-live="polite">{selected + 1} / {images.length}</span>
        <button type="button" className="outline" onClick={() => setSelected((selected + 1) % images.length)}>Next</button>
      </div>}
    </dialog>
  </>;
}
