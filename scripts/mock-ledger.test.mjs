import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,createHmac} from 'node:crypto';
import {mockLedger} from './mock-ledger.mjs';

test('mock only: signed capture, replay and refund reconciliation in paise',t=>{
  const key=randomBytes(32);
  const ledger=mockLedger(key,'fixture',12500);
  t.after(ledger.close);
  const capture={event:'evt1',txn:'tx1',order:'fixture',mode:'mock',currency:'INR',kind:'capture',amount:12500};
  const refund={...capture,event:'evt2',txn:'tx2',kind:'refund',parent:'tx1',amount:5000};
  const post=e=>{
    const raw=Buffer.from(JSON.stringify(e));
    return ledger.accept(raw,createHmac('sha256',key).update(raw).digest('hex'));
  };
  assert.throws(()=>ledger.accept(Buffer.from(JSON.stringify(capture)),'0'.repeat(64)),/signature/);
  for (const change of [{amount:100},{mode:'live'},{currency:'USD'},{order:'other'}])
    assert.throws(()=>post({...capture,...change}));
  assert.throws(()=>post(refund));
  for(const key of ['card','cvv','upiPin','screenshot','token','customer'])
    assert.throws(()=>post({...capture,[key]:'not-accepted'}),/Unexpected event/);
  assert.equal(post(capture),'recorded');
  assert.equal(post(Object.fromEntries(Object.entries(capture).reverse())),'duplicate');
  assert.equal(ledger.status(),'capture');
  assert.equal(post(capture),'duplicate');
  assert.throws(()=>post({...capture,event:'evt3'}));
  assert.throws(()=>post({...capture,event:'evt3',txn:'tx3'}));
  assert.throws(()=>post({...refund,parent:'wrong'}));
  assert.equal(post(refund),'recorded');
  assert.equal(ledger.status(),'partially-refunded');
  assert.deepEqual(ledger.reconcile([refund,capture]),{matched:true,missing:[],conflicts:[]});
  assert.deepEqual(ledger.reconcile([{...capture,amount:1}]),{matched:false,missing:['tx2'],conflicts:['tx1']});
  assert.equal(ledger.reconcile([capture,refund,refund]).matched,false);
  for(const change of [{parent:'other'},{order:'different'},{mode:'live'},{currency:'USD'},{event:'other'}]){
    assert.deepEqual(ledger.reconcile([capture,{...refund,...change}]),{matched:false,missing:[],conflicts:['tx2']});
  }
  assert.equal(post(refund),'duplicate');
  assert.throws(()=>post({...refund,event:'evt3',txn:'tx3',amount:7501}));
  assert.deepEqual(ledger.summary(),{paid:12500,refunded:5000});
  post({...refund,event:'evt3',txn:'tx3',amount:7500});
  assert.deepEqual(ledger.summary(),{paid:12500,refunded:12500});
  assert.equal(ledger.status(),'refunded');
});

test('mock only: failed and cancelled attempts never settle or refund',t=>{
  for(const kind of ['failed','cancelled']) {
    const key=randomBytes(32);
    const ledger=mockLedger(key,'order',950);
    t.after(ledger.close);
    const attempt={event:'event',txn:'attempt',order:'order',mode:'mock',currency:'INR',kind,amount:950};
    const submit=event=>{
      const raw=Buffer.from(JSON.stringify(event));
      return ledger.accept(raw,createHmac('sha256',key).update(raw).digest('hex'));
    };
    assert.equal(ledger.status(),'pending');
    assert.equal(submit(attempt),'recorded');
    assert.equal(submit(attempt),'duplicate');
    assert.equal(ledger.status(),kind);
    for (const next of ['capture','refund'])
      assert.throws(()=>submit({...attempt,txn:'next',event:'event2',kind:next}));
    assert.deepEqual(ledger.summary(),{paid:0,refunded:0});
  }
});
