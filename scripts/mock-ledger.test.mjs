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

test('mock only: competing workers and restart reconcile one settlement and bounded refunds',async t=>{
  const {DatabaseSync}=await import('node:sqlite');
  const {Worker}=await import('node:worker_threads');
  const {mkdtempSync,rmSync}=await import('node:fs');
  const {tmpdir}=await import('node:os');
  const {join}=await import('node:path');
  const dir=mkdtempSync(join(tmpdir(),'varsha-mock-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'fixture.sqlite');
  const key=randomBytes(32);
  const open=()=>new DatabaseSync(file,{timeout:5000});
  const capture={event:'sale',txn:'payment',order:'test',mode:'mock',currency:'INR',amount:12000,kind:'capture'};
  const post=event=>new Promise((resolve,reject)=>{
    const raw=JSON.stringify(event);
    const signature=createHmac('sha256',key).update(raw).digest('hex');
    const worker=new Worker(`
      const {workerData:w,parentPort}=require('node:worker_threads');
      const {DatabaseSync}=require('node:sqlite');
      import(w.module).then(({mockLedger})=>{
        const db=new DatabaseSync(w.file,{timeout:5000});
        try {
          const ledger=mockLedger(Buffer.from(w.key),'test',12000,db);
          parentPort.postMessage(ledger.accept(Buffer.from(w.raw),w.signature));
        } catch(error) { parentPort.postMessage(error.message); }
        finally {db.close();}
      });
    `,{eval:true,workerData:{file,key,raw,signature,module:new URL('./mock-ledger.mjs',import.meta.url).href}});
    let result;
    worker.once('message',value=>{result=value;});
    worker.once('error',reject);
    worker.once('exit',code=>code?reject(new Error('worker exited '+code)):resolve(result));
  });
  const results=await Promise.all(Array.from({length:6},()=>post(capture)));
  assert.deepEqual(results.sort(),[...Array(5).fill('duplicate'),'recorded']);
  const refunds=[1,2].map(i=>({...capture,kind:'refund',txn:'r'+i,event:'e'+i,parent:'payment',amount:8000}));
  const attempts=await Promise.all(refunds.map(post));
  assert.deepEqual([...attempts].sort(),['Unreconciled amount or transaction','recorded']);
  const winner=refunds[attempts.indexOf('recorded')];
  assert.equal(await post(winner),'duplicate');
  assert.equal(await post({...winner,amount:4000}),'Conflicting replay');
  const rest={...winner,amount:4000,event:'final',txn:'r3'};
  assert.equal(await post(rest),'recorded');
  const db=open();
  try {
    for(const args of [[key,'other',12000],[key,'test',12001],[randomBytes(32),'test',12000]])
      assert.throws(()=>mockLedger(...args,db),/Different mock fixture/);
    const ledger=mockLedger(key,'test',12000,db);
    assert.equal(ledger.status(),'refunded');
    assert.deepEqual(ledger.summary(),{paid:12000,refunded:12000});
    assert.equal(ledger.reconcile([capture,winner,rest]).matched,true);
    assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
  } finally {db.close();}
});
