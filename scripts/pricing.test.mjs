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
