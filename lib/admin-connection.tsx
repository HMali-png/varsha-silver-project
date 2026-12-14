'use client';

import { useEffect, useRef, useState } from 'react';

export function AdminConnection({remaining}:{remaining:number}) {
  useEffect(()=>{
    const deadline=Date.now()+remaining;
    const lock=()=>{
      if (Date.now()<deadline) return;
      document.body.hidden=true;
      window.location.replace('/admin/login');
    };
    const timer=window.setTimeout(lock,remaining+100);
    document.addEventListener('visibilitychange',lock);
    window.addEventListener('pageshow',lock);
    return ()=>{
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange',lock);
      window.removeEventListener('pageshow',lock);
    };
  },[remaining]);
  const [offline,setOffline]=useState(false);
  useEffect(() => {
    const update=()=>setOffline(!navigator.onLine);
    update();
    window.addEventListener('online',update);
    window.addEventListener('offline',update);
    return () => {
      window.removeEventListener('online',update);
      window.removeEventListener('offline',update);
    };
  },[]);
  return offline ? <p className="error" role="status">You are offline. Reconnect before saving changes.</p> : null;
}

export function AdminMenu({children}:{children:React.ReactNode}) {
  const [open,setOpen]=useState(true);
  const trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const mobile=window.matchMedia('(max-width:760px)');
    function sync(){setOpen(!mobile.matches);}
    function escape(event:KeyboardEvent){
      if(event.key!=='Escape'||!mobile.matches||!trigger.current?.parentElement?.contains(document.activeElement)) return;
      setOpen(false);
      trigger.current.focus();
    }
    sync();
    mobile.addEventListener('change',sync);
    document.addEventListener('keydown',escape);
    return ()=>{
      mobile.removeEventListener('change',sync);
      document.removeEventListener('keydown',escape);
    };
  },[]);
  return <>
    <button ref={trigger} type="button" className="admin-toggle" aria-expanded={open} aria-controls="owner-menu" onClick={()=>setOpen(!open)}>
      {open?'Close menu':'Admin menu'}
    </button>
    {children}
  </>;
}
