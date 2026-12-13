'use client';

import { useEffect, useState } from 'react';

type ViewedProduct={slug:string; name:string};

const storageKey='varsha-recently-viewed';
const disabledKey='varsha-history-disabled';

export function HistoryPreference({gu}:{gu:boolean}) {
  const [enabled,setEnabled]=useState<boolean|null>(null);
  const [unavailable,setUnavailable]=useState(false);
  useEffect(()=>{
    try { setEnabled(localStorage.getItem(disabledKey)!=='1'); }
    catch { setUnavailable(true); }
  },[]);
  if (unavailable) return <p role="status">{gu?'બ્રાઉઝરમાં પસંદગી સાચવી શકાઈ નથી.':'Browser storage is unavailable.'}</p>;
  if (enabled===null) return null;
  return <label className="check"><input type="checkbox" checked={enabled} onChange={event=>{
    const allow=event.target.checked;
    try {
      if (allow) localStorage.removeItem(disabledKey);
      else {
        localStorage.removeItem(storageKey);
        localStorage.setItem(disabledKey,'1');
      }
      setEnabled(allow);
    } catch { setUnavailable(true); }
  }}/>{gu?'તાજેતરમાં જોયેલી વસ્તુઓ યાદ રાખો':'Remember recently viewed products'}</label>;
}

export function RecentlyViewed({slug,name}:ViewedProduct) {
  const [recent,setRecent]=useState<ViewedProduct[]>([]);
  useEffect(()=>{
    try {
      if (localStorage.getItem(disabledKey)==='1') { setRecent([]); return; }
      const stored:unknown=JSON.parse(localStorage.getItem(storageKey)||'[]');
      const previous=Array.isArray(stored) ? stored.filter((item):item is ViewedProduct=>
        Boolean(item&&typeof item.name==='string'&&item.name.length<=300&&
          typeof item.slug==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)&&item.slug!==slug)).slice(0,4) : [];
      setRecent(previous);
      localStorage.setItem(storageKey,JSON.stringify([{slug,name},...previous]));
    } catch {
      setRecent([]);
    }
  },[slug,name]);

  return recent.length ? <section>
    <h2>Recently viewed</h2>
    <ul>{recent.map(item=><li key={item.slug}><a href={'/products/'+item.slug}>{item.name}</a></li>)}</ul>
    <button className="outline" type="button" onClick={()=>{
      try { localStorage.removeItem(storageKey); } catch {}
      setRecent([]);
    }}>Clear recently viewed</button>
  </section> : null;
}
