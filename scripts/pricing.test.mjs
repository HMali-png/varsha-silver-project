import { reportFailure } from '../lib/report-failure.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { silverPriceBreakdown, scaledDecimal } from '../lib/silver-price.mjs';

test('pure silver paise per gram, mg and basis points apply purity once',()=>{
  const config={weight:2000,purity:9250,makingMode:'fixed',making:1000,extra:500,discount:200,tax:300};
  assert.deepEqual(silverPriceBreakdown(10000,config),{silver:18500,making:1000,extra:500,discount:200,tax:594,final:20394});
  assert.equal(silverPriceBreakdown(10000,{...config,makingMode:'percent'}).making,1850);
  assert.equal(silverPriceBreakdown(10000,{...config,makingMode:'per-gram'}).making,2000);
  assert.equal(silverPriceBreakdown(10000,{...config,discount:20000}),null);
  assert.equal(silverPriceBreakdown(1,{...config,purity:2500}).silver,1);
  assert.equal(scaledDecimal('1.001',2,10000),null);
});

test('server failure records use fixed categories and discard untrusted data',t=>{
  const sink=t.mock.method(console,'error',()=>{});
  reportFailure('render');
  reportFailure('private-fixture@example.invalid');
  const entries=sink.mock.calls.map(call=>JSON.parse(call.arguments[0]));
  assert.deepEqual(entries.map(e=>e.category),['render','unknown']);
  assert.ok(entries.every(e=>e.event==='shop_failure' && Date.parse(e.at)));
  assert.doesNotMatch(JSON.stringify(entries),/private-fixture/);
});

test('price boundaries, owner-entered tax and fixed item discount rounding',async()=>{
  const {deliveryCharge,offerPrice,promotion,parseBag}=await import('../lib/checkout.ts');
  const input={weight:1000,purity:10000,makingMode:'fixed',making:0,extra:0,discount:0,tax:0};
  assert.equal(silverPriceBreakdown(100000000,input).final,100000000);
  assert.equal(silverPriceBreakdown(100000001,input),null);
  assert.equal(silverPriceBreakdown(1000,input).tax,0);
  assert.equal(silverPriceBreakdown(1000,{...input,tax:125}).tax,13);
  assert.equal(silverPriceBreakdown(1000,{...input,discount:1000}),null);
  for(let percent=1;percent<=99;percent++){
    for(const price of [1,5,10,99,125,10005,99999999,100000000]){
      const expected=Math.max(1,price-Number((BigInt(price)*BigInt(percent)+50n)/100n));
      assert.equal(offerPrice(price,false,percent),expected);
      assert.equal(offerPrice(price,true,percent),price);
    }
  }
  const settings={shippingFee:'49.95',freeShippingThreshold:'999.99',offerCode:'FIXTURE',offerPercent:'12'};
  assert.equal(deliveryCharge(99998,settings),4995);
  assert.equal(deliveryCharge(99999,settings),0);
  assert.equal(promotion(settings,'FIXTURE'),12);
  assert.equal(promotion(settings,'wrong'),0);
  assert.equal(promotion({...settings,offerPercent:'100'},'FIXTURE'),0);
  assert.deepEqual(parseBag('[1,2,3]'),{});
  assert.deepEqual(parseBag('{"1":1,"2":0,"3":100,"4":"2","5":1.1}'),{1:1});
  assert.equal(Object.keys(parseBag(JSON.stringify(Object.fromEntries(Array.from({length:41},(_,i)=>[i+1,1]))))).length,40);
});
