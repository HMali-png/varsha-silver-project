import test from 'node:test';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,rmSync,readdirSync,linkSync,mkdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {setTimeout as delay} from 'node:timers/promises';
import {scheduleBackups} from './backup-schedule.mjs';

test('scheduled local snapshots restore correctly, enforce retention and skip a recent snapshot', {timeout:30000},async t=>{
  const dir=mkdtempSync(join(tmpdir(),'varsha-rotation-'));
  const env={...process.env,SHOP_DB:join(dir,'shop.sqlite'),SHOP_CHECKOUT_MODE:'disabled',
    SHOP_BACKUP_DIR:join(dir,'private'),SHOP_BACKUP_RETENTION:'2'};
  let stop;
  t.after(()=>{stop?.();rmSync(dir,{recursive:true,force:true});});
  execFileSync(process.execPath,['scripts/shop.mjs','seed'],{env});
  assert.throws(()=>scheduleBackups({...env,SHOP_BACKUP_DIR:'public'}),/private directory/);
  assert.throws(()=>scheduleBackups({...env,SHOP_CHECKOUT_MODE:'demo'}),/demo/);
  for(const args of [['backup-auto','public'],['backup','public/blocked-test.sqlite']]){
    assert.throws(()=>execFileSync(process.execPath,['scripts/shop.mjs',...args],{env,stdio:'pipe'}),/private directory/);
  }
  await new Promise(done=>{
    let count=0;
    stop=scheduleBackups(env,{interval:75,poll:30,onSuccess:()=>{
      if (++count===3){stop();done();}
    }});
  });
  const files=readdirSync(env.SHOP_BACKUP_DIR);
  assert.equal(files.length,2);
  const missing=join(dir,'missing.sqlite');
  const invalid=join(dir,'empty.sqlite');
  new DatabaseSync(invalid).close();
  for (const source of [missing,invalid]) {
    assert.throws(()=>execFileSync(process.execPath,['scripts/shop.mjs','backup-auto'],{
      env:{...env,SHOP_DB:source},stdio:'pipe'
    }));
    assert.deepEqual(readdirSync(env.SHOP_BACKUP_DIR),files);
  }
  assert(!readdirSync(dir).includes('missing.sqlite'));
  const empty=new DatabaseSync(invalid,{readOnly:true});
  try {assert.equal(empty.prepare('pragma user_version').get().user_version,0);}
  finally {empty.close();}
  stop=scheduleBackups(env,{poll:25});
  await delay(350);
  stop();
  assert.deepEqual(readdirSync(env.SHOP_BACKUP_DIR),files);
  for (const file of files){
    const db=new DatabaseSync(join(env.SHOP_BACKUP_DIR,file),{readOnly:true});
    try{
      assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
      assert.equal(db.prepare('SELECT count(*) n FROM products').get().n,40);
      assert.equal(db.prepare('PRAGMA user_version').get().user_version,24);
      for(const [sql,index] of [
        ["SELECT amount FROM order_adjustments WHERE order_id=1 AND line_key=1 AND kind='return'",'adjustments_by_line'],
        ["SELECT number FROM orders WHERE mode='live' AND payment='paid' AND paid_at>'2025'",'orders_by_payment_date'],
        ["SELECT delta FROM stock_movements WHERE recorded>'2025' ORDER BY recorded,id",'movements_by_date'],
        ["SELECT action FROM owner_activity WHERE entity='product' AND object_id=1 ORDER BY id",'owner_activity_by_object']
      ]) assert.ok(db.prepare('EXPLAIN QUERY PLAN '+sql).all().some(row=>row.detail.includes(index)),index);
      assert.equal(db.prepare('SELECT count(*) n FROM photos').get().n,40);
    } finally {db.close();}
  }
});

test('backup targets and rotation preserve active databases and their aliases',t=>{
  const dir=mkdtempSync(join(tmpdir(),'varsha-storage-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const folder=join(dir,'private');
  mkdirSync(folder);
  const source=join(folder,'varsha-scheduled-2000-01-01T00-00-00-000Z-aaaaaaaa.sqlite');
  const alias=join(dir,'alias.sqlite');
  const env={...process.env,SHOP_DB:source,SHOP_CHECKOUT_MODE:'disabled',SHOP_BACKUP_DIR:folder,SHOP_BACKUP_RETENTION:'2'};
  const run=(args,settings=env)=>execFileSync(process.execPath,['scripts/shop.mjs',...args],{env:settings,stdio:'pipe'});
  run(['seed']);
  linkSync(source,alias);
  assert.throws(()=>run(['backup',join(dir,'copy.sqlite')],{...env,SHOP_CHECKOUT_MODE:'demo',SHOP_DEMO_DB:alias}),/separate demo database/);
  assert.throws(()=>run(['backup',source+'-journal']),/overlaps database/);
  run(['backup-auto']);
  run(['backup-auto']);
  assert.ok(existsSync(source));
  const restored=new DatabaseSync(source,{readOnly:true});
  try {assert.ok(restored.prepare('SELECT count(*) n FROM products').get().n>0);}
  finally {restored.close();}
});
