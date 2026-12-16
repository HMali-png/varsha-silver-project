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
  const [pending,setPending]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    const check=async()=>{
      if(document.hidden||!navigator.onLine)return;
      try{
        const response=await fetch('/api/admin/pending-count',{cache:'no-store',signal:controller.signal});
        if(response.ok)setPending((await response.json()).n);
        else if(response.status===401)window.location.replace('/admin/login');
      }catch{/* Recheck after reconnection. */}
    };
    void check();
    const timer=setInterval(check,location.hostname.includes('.ngrok-free.')?120000:30000);
    document.addEventListener('visibilitychange',check);
    return ()=>{clearInterval(timer);controller.abort();document.removeEventListener('visibilitychange',check)};
  },[]);
  return offline ? <p className="error" role="status">You are offline. Reconnect before saving changes.</p> :
    <div role="status" className="print-hide">{pending>0&&<a href="/admin/orders">Pending orders · {pending}</a>}</div>;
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
