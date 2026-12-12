import {DatabaseSync,backup} from 'node:sqlite'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import test from 'node:test'

const snapshot=process.env.VARSHA_V20_SNAPSHOT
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
        assert.equal(db.prepare('pragma user_version').get().user_version,22)
        assert.equal(db.prepare('pragma integrity_check').get().integrity_check,'ok')
        assert.equal(db.prepare('pragma foreign_key_check').all().length,0)
        const current=db.prepare('select name,sql from sqlite_master order by name').all()
        if(pass) assert.deepEqual(current,schema)
        schema=current
        for(const key of ['adjustments_by_line','adjustments_by_refund','orders_by_payment_date','owner_activity_by_object','movements_by_date','movements_by_reference']){
          assert(current.some(row=>row.name===key),key)
        }
        if(!source) continue
        db.prepare('attach database ? as old').run(source)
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
