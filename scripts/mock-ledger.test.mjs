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
  assert.equal(post(capture),'recorded');
  assert.equal(post(capture),'duplicate');
  assert.throws(()=>post({...capture,event:'evt3'}));
  assert.throws(()=>post({...capture,event:'evt3',txn:'tx3'}));
  assert.throws(()=>post({...refund,parent:'wrong'}));
  assert.equal(post(refund),'recorded');
  assert.equal(post(refund),'duplicate');
  assert.throws(()=>post({...refund,event:'evt3',txn:'tx3',amount:7501}));
  assert.deepEqual(ledger.summary(),{paid:12500,refunded:5000});
  post({...refund,event:'evt3',txn:'tx3',amount:7500});
  assert.deepEqual(ledger.summary(),{paid:12500,refunded:12500});
});
