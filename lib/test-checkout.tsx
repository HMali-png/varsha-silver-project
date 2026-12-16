'use client';
import {useState} from 'react';

export function TestCheckout({receipt}:{receipt:string}){
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const submit=async(fields:Record<string,string>)=>{
    const response=await fetch('/api/checkout/sandbox',{method:'POST',body:new URLSearchParams({...fields,receipt})});
    if(!response.ok)throw Error();
    return response.json();
  };
  const failed=()=>{setMessage('Test payment unverified. Check the test dashboard before retrying.');setBusy(false)};
  async function begin(){
    setBusy(true);setMessage('');
    try {
      const browser=window as Window & {Razorpay?:new(options:unknown)=>{open:()=>void}};
      if(!browser.Razorpay)await new Promise<void>((resolve,reject)=>{
        const script=document.createElement('script');
        script.src='https://checkout.razorpay.com/v1/checkout.js';
        script.referrerPolicy='no-referrer';
        script.onload=()=>resolve();script.onerror=reject;document.head.appendChild(script);
      });
      if(!browser.Razorpay)throw Error();
      const options=await submit({step:'begin'});
      if(options.paid){location.reload();return}
      const checkout=new browser.Razorpay({...options,name:'Varsha Silver TEST',modal:{ondismiss:()=>setBusy(false)},
        handler:async(result:Record<string,string>)=>{
          try{if((await submit({...result,step:'verify'})).paid)location.reload();else failed()}catch{failed()}
        }});
      checkout.open();
    }catch{failed()}
  }
  return <section className="print-hide"><button type="button" disabled={busy} onClick={begin}>Razorpay test payment</button>
    <p role="status">{message||'Test credentials only. No real money.'}</p></section>;
}
