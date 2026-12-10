'use client';

import { useEffect, useState } from 'react';

export function AdminConnection() {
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
