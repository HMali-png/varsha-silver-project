import {createHmac,timingSafeEqual} from 'node:crypto';
import {get,run,transaction} from './db.mjs';
import {checkoutMode} from './checkout';

export function sandboxEnabled(){
  return checkoutMode()==='demo' && Boolean(process.env.SHOP_DEMO_DB?.trim()) &&
    /^rzp_test_[a-zA-Z0-9]+$/.test(process.env.RAZORPAY_TEST_KEY_ID||'') &&
    Boolean(process.env.RAZORPAY_TEST_KEY_SECRET?.trim());
}

async function provider(path:string,body?:Record<string,unknown>){
  const credentials=process.env.RAZORPAY_TEST_KEY_ID+':'+process.env.RAZORPAY_TEST_KEY_SECRET;
  const response=await fetch('https://api.razorpay.com/v1/'+path,{
    method:body?'POST':'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),
    headers:{Authorization:'Basic '+Buffer.from(credentials).toString('base64'),'Content-Type':'application/json'},
    body:body?JSON.stringify(body):undefined
  });
  if(!response.ok)throw Error('Test provider unavailable');
  return response.json();
}

export async function sandboxPayment(form:FormData){
  const secret=String(form.get('receipt')||'');
  if(!sandboxEnabled()||!/^([a-f0-9]{64})$/.test(secret))return null;
  const order=get("SELECT id,number,subtotal+shipping amount FROM orders WHERE secret=? AND mode='demo' AND fulfilment='pending'",secret);
  if(!order||order.amount<100||get('SELECT 1 FROM order_adjustments WHERE order_id=?',order.id))return null;
  const lookup=()=>get('SELECT * FROM sandbox_links WHERE order_id=?',order.id);
  const intent=lookup();
  if(form.get('step')==='begin'){
    if(intent?.payment_id)return {paid:true};
    let id=intent?.provider_id;
    if(!intent){
      if(!run('INSERT OR IGNORE INTO sandbox_links(order_id,amount) VALUES (?,?)',order.id,order.amount).changes)return null;
      // An ambiguous network failure must be reconciled before another order is created.
      const remote=await provider('orders',{amount:order.amount,currency:'INR',receipt:order.number,partial_payment:false});
      if(!/^order_[a-zA-Z0-9]+$/.test(remote.id)||remote.amount!==order.amount||remote.currency!=='INR'||remote.receipt!==order.number)return null;
      id=remote.id;
      run('UPDATE sandbox_links SET provider_id=? WHERE order_id=? AND provider_id IS NULL',id,order.id);
    }
    if(!id || (intent&&intent.amount!==order.amount))return null;
    return {key:process.env.RAZORPAY_TEST_KEY_ID,order_id:id,amount:order.amount,currency:'INR'};
  }
  const payment=String(form.get('razorpay_payment_id')||'');
  const signature=String(form.get('razorpay_signature')||'');
  if(form.get('step')!=='verify'||!intent?.provider_id||intent.provider_id!==form.get('razorpay_order_id')||
     !/^pay_[a-zA-Z0-9]+$/.test(payment)||!/^[a-f0-9]{64}$/.test(signature))return null;
  const expected=createHmac('sha256',process.env.RAZORPAY_TEST_KEY_SECRET!).update(intent.provider_id+'|'+payment).digest();
  if(!timingSafeEqual(expected,Buffer.from(signature,'hex')))return null;
  if(intent.payment_id)return intent.payment_id===payment?{paid:true}:null;
  const remote=await provider('payments/'+payment);
  if(remote.id!==payment||remote.order_id!==intent.provider_id||remote.status!=='captured'||remote.captured!==true||
    remote.amount!==order.amount||remote.amount!==intent.amount||remote.currency!=='INR'||remote.amount_refunded!==0)return null;
  return transaction(()=>{
    if(!get("SELECT 1 FROM orders WHERE id=? AND mode='demo' AND fulfilment='pending'",order.id))return null;
    run('UPDATE OR IGNORE sandbox_links SET payment_id=?,verified_at=? WHERE order_id=? AND provider_id=? AND payment_id IS NULL',
      payment,new Date().toISOString(),order.id,intent.provider_id);
    return lookup()?.payment_id===payment?{paid:true}:null;
  });
}
