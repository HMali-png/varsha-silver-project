'use client';

import { useEffect, useState } from 'react';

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
