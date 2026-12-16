import {DatabaseSync,backup} from 'node:sqlite'
import {existsSync,mkdtempSync,rmSync,linkSync,symlinkSync,readFileSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {execFile,execFileSync} from 'node:child_process'
import {promisify} from 'node:util'
import assert from 'node:assert/strict'
import test from 'node:test'

const localSnapshot=resolve('data/backup-20261212-audit/snapshot.sqlite')
const snapshot=process.env.VARSHA_V20_SNAPSHOT || (existsSync(localSnapshot)?localSnapshot:null)
if(!snapshot) test.skip('restore schema 20 and preserve old columns — set VARSHA_V20_SNAPSHOT',()=>{})
test('refuse a newer database without changing its contents or journal mode',t=>{
  const folder=mkdtempSync(join('data','future-check-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  const file=join(folder,'future.sqlite')
  const db=new DatabaseSync(file)
  db.exec('CREATE TABLE newer(id INTEGER); PRAGMA user_version=24')
  db.close()
  const before=readFileSync(file)
  const env={...process.env,SHOP_DB:file,SHOP_CHECKOUT_MODE:'disabled'}
  assert.throws(()=>execFileSync(process.execPath,['scripts/shop.mjs','migrate'],{env,stdio:'pipe'}),/Unsupported shop database version/)
  assert.deepEqual(readFileSync(file),before)
})
test('seven workers can initialize the same fresh database',async t=>{
  const dir=mkdtempSync(join('data','parallel-open-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const file=join(dir,'fixture.sqlite')
  const env={...process.env,SHOP_DB:file,SHOP_CHECKOUT_MODE:'disabled'}
  const run=promisify(execFile)
  const workers=await Promise.allSettled(Array.from({length:7},()=>
    run(process.execPath,['scripts/shop.mjs','migrate'],{env,timeout:15000})))
  for(const worker of workers) if(worker.status==='rejected') throw worker.reason
  const db=new DatabaseSync(file)
  try {
    assert.equal(db.prepare('PRAGMA journal_mode').get().journal_mode,'wal')
    assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok')
    assert.equal(db.prepare('SELECT count(*) n FROM orders').get().n,0)
  } finally {db.close()}
})
test('upgrade a schema 22 video fixture and back up both gallery positions',async t=>{
  const dir=mkdtempSync(join('data','gallery-upgrade-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const file=join(dir,'fixture.sqlite')
  const env={...process.env,SHOP_DB:file,SHOP_CHECKOUT_MODE:'disabled'}
  const prior=new DatabaseSync(file)
  try {
    prior.exec(`CREATE TABLE products(id INTEGER PRIMARY KEY);
      CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
      CREATE TABLE product_videos(product INTEGER PRIMARY KEY REFERENCES products(id),clip BLOB NOT NULL);
      INSERT INTO products VALUES (1);
      INSERT INTO settings VALUES ('hours','Keep unchanged');
      INSERT INTO product_videos VALUES (1,x'010203');
      PRAGMA user_version=22;`)
  } finally {prior.close()}
  const migrate=()=>execFileSync(process.execPath,['scripts/shop.mjs','migrate'],{env})
  migrate()
  const upgraded=new DatabaseSync(file)
  const saved=join(dir,'copy.sqlite')
  try {
    upgraded.exec("INSERT INTO additional_product_videos VALUES (1,2,x'040506')")
    await backup(upgraded,saved)
  } finally {upgraded.close()}
  migrate()
  for(const path of [file,saved]){
    const db=new DatabaseSync(path,{readOnly:true})
    try {
      assert.equal(db.prepare('PRAGMA user_version').get().user_version,23)
      assert.equal(db.prepare('SELECT value FROM settings').get().value,'Keep unchanged')
      assert.deepEqual(db.prepare('SELECT hex(clip) AS clip FROM video_gallery ORDER BY slot').all().map(row=>row.clip),['010203','040506'])
      assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok')
      assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[])
    } finally {db.close()}
  }
})
for(const source of [null,...(snapshot?[snapshot]:[])]) {
  test(source?'restore schema 20 and preserve old columns':'initialize empty shop and repeat migration',async t=>{
    const folder=mkdtempSync(join('data','migration-check-'))
    t.after(()=>rmSync(folder,{recursive:true,force:true}))
    const file=join(folder,'test.sqlite')
    if(source){
      const original=new DatabaseSync(source,{readOnly:true})
      try{
        assert.equal(original.prepare('pragma user_version').get().user_version,20)
        await backup(original,file)
      }finally{original.close()}
    }
    if(source){
      const saved=join(folder,'manual.sqlite')
      execFileSync(process.execPath,['scripts/shop.mjs','backup',saved],{env:{...process.env,SHOP_DB:file,SHOP_CHECKOUT_MODE:'disabled'}})
      for(const path of [file,saved]){
        const check=new DatabaseSync(path,{readOnly:true})
        try{assert.equal(check.prepare('pragma user_version').get().user_version,20)}
        finally{check.close()}
      }
    }
    let schema
    for(let pass=0;pass<2;pass++){
      execFileSync(process.execPath,['scripts/shop.mjs','migrate'],{env:{...process.env,SHOP_DB:file,SHOP_CHECKOUT_MODE:'disabled'}})
      const db=new DatabaseSync(file,{readOnly:true})
      try{
        assert.equal(db.prepare('pragma user_version').get().user_version,23)
        assert.equal(db.prepare('pragma integrity_check').get().integrity_check,'ok')
        assert.equal(db.prepare('pragma foreign_key_check').all().length,0)
        const current=db.prepare('select name,sql from sqlite_master order by name').all()
        if(pass) assert.deepEqual(current,schema)
        schema=current
        for(const key of ['adjustments_by_line','adjustments_by_refund','orders_by_payment_date','owner_activity_by_object','movements_by_date','movements_by_reference']){
          assert(current.some(row=>row.name===key),key)
        }
        if(!source) continue
        db.prepare('attach database ? as old').run(join(folder,'manual.sqlite'))
        const quote=name=>'"'+name.replaceAll('"','""')+'"'
        for(const row of db.prepare("select name from old.sqlite_master where type='table'").all()){
          const table=quote(row.name)
          const cols=db.prepare('pragma old.table_info('+table+')').all().map(c=>quote(c.name)).join(',')
          for(const [a,b] of [['old','main'],['main','old']]){
            assert(!db.prepare('select '+cols+' from '+a+'.'+table+' except select '+cols+' from '+b+'.'+table+' limit 1').get(),table)
          }
        }
      }finally{db.close()}
    }
  })
}

test('demo refuses business database aliases and SQLite sidecar collisions before opening',t=>{
  const dir=mkdtempSync(join('data','demo-boundary-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const real=join(dir,'real')
  mkdirSync(real)
  const file=join(real,'business.sqlite')
  const alias=join(dir,'alias.sqlite')
  const junction=join(dir,'linked')
  const base={...process.env,SHOP_DB:file,SHOP_CHECKOUT_MODE:'demo'}
  const migrate=demo=>execFileSync(process.execPath,['scripts/shop.mjs','migrate'],{env:{...base,SHOP_DEMO_DB:demo},stdio:'pipe'})
  const db=new DatabaseSync(file)
  db.exec("CREATE TABLE sentinel (value TEXT); INSERT INTO sentinel VALUES ('untouched')")
  db.close()
  const original=readFileSync(file)
  linkSync(file,alias)
  symlinkSync(resolve(real),junction,'junction')
  for(const path of [alias,join(junction,'business.sqlite'),file+'-wal',file+'-shm',file+'-journal']){
    assert.throws(()=>migrate(path),/separate SHOP_DEMO_DB/)
    assert.deepEqual(readFileSync(file),original)
  }
  migrate(join(dir,'ok.sqlite'))
  assert.deepEqual(readFileSync(file),original)
})

test('database, demo and backup paths reject public, build and Git folders before creation',t=>{
  const dir=mkdtempSync(join('data','private-storage-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100}));
  const root=resolve(dir);
  const cli=resolve('scripts/shop.mjs');
  const run=(settings)=>execFileSync(process.execPath,[cli,'migrate'],{
    env:{...process.env,SHOP_CHECKOUT_MODE:'disabled',...settings},cwd:root,stdio:'pipe'
  });
  const business=join(root,'private.sqlite');
  run({SHOP_DB:business});
  const sentinel=readFileSync(business);
  for(const name of ['public','.next','.git']){
    const target=join(root,name);
    mkdirSync(target);
    const alias=join(root,'alias-'+name);
    symlinkSync(target,alias,'junction');
    for(const folder of [target,alias]){
      const path=join(folder,'nested','test.sqlite');
      assert.throws(()=>run({SHOP_DB:path}),/private directory/);
      assert.throws(()=>run({SHOP_DB:business,SHOP_CHECKOUT_MODE:'demo',SHOP_DEMO_DB:path}),/private directory/);
      assert.throws(()=>execFileSync(process.execPath,[cli,'backup',path],{
        env:{...process.env,SHOP_DB:business,SHOP_CHECKOUT_MODE:'disabled'},cwd:root,stdio:'pipe'
      }),/private directory/);
      assert.throws(()=>readFileSync(path),{code:'ENOENT'});
      assert.deepEqual(readFileSync(business),sentinel);
    }
  }
});

test('sample seeding preserves same-name owner records and never assigns them stock or photos',t=>{
  const dir=mkdtempSync(join('data','seed-boundary-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'fixture.sqlite');
  const env={...process.env,SHOP_DB:file,SHOP_CHECKOUT_MODE:'disabled'};
  const cli=command=>execFileSync(process.execPath,['scripts/shop.mjs',command],{env});
  cli('migrate');
  const db=new DatabaseSync(file);
  try {
    db.exec(`INSERT INTO categories(slug,name) VALUES ('rings','Rings');
      INSERT INTO products(slug,name,category,price,description,status,featured,bestseller)
        VALUES ('moonstone-ring','Moonstone Ring','rings',18377,'Owner fixture','draft',0,0),
        ('hammered-band','Hammered Band','rings',43210,'Owner with photo','published',0,0);
      INSERT INTO variants(product,size,stock) VALUES (1,'Custom',3),(2,'Custom',4);
      INSERT INTO photos(product,alt,position,cover,image) VALUES (2,'Owner photo',0,1,x'12345678');
      INSERT INTO settings(key,value) VALUES ('hours','Fixture only');`);
    const records=()=>[
      db.prepare('SELECT * FROM products WHERE id IN (1,2) ORDER BY id').all(),
      db.prepare('SELECT * FROM variants WHERE product IN (1,2) ORDER BY id').all(),
      db.prepare('SELECT * FROM photos WHERE product IN (1,2) ORDER BY id').all(),
      db.prepare("SELECT value FROM settings WHERE key='hours'").get()
    ];
    const before=records();
    for(let attempt=0;attempt<2;attempt++){
      cli('seed');
      assert.equal(db.prepare('SELECT count(*) n FROM photos WHERE product=1').get().n,0);
      assert.deepEqual(records(),before);
      assert.equal(db.prepare('SELECT count(*) n FROM products WHERE is_sample=1').get().n,38);
      assert.equal(db.prepare("SELECT count(*) n FROM photos f JOIN products p ON p.id=f.product WHERE f.source IS NOT NULL AND p.is_sample=0").get().n,0);
    }
  } finally {db.close();}
});
