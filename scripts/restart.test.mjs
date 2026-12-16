import assert from 'node:assert/strict'
import {spawn,execFileSync} from 'node:child_process'
import {randomBytes,createHash} from 'node:crypto'
import {mkdtempSync,mkdirSync,readFileSync,existsSync,copyFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {setTimeout as wait} from 'node:timers/promises'
import {createRequire} from 'node:module'
import {once} from 'node:events'
const {chromium}=createRequire(import.meta.url)(process.env.VARSHA_PLAYWRIGHT||'playwright-core')
const root=mkdtempSync(resolve('data/restart-')),dir=join(root,'VarshaSilver-Mobile')
mkdirSync(dir)
let file=join(dir,'practice.sqlite'), state=join(dir,'running.json'), origin='http://127.0.0.1:3450'
const password=randomBytes(24).toString('hex'),email='restart@example.invalid'
const env={...process.env,LOCALAPPDATA:root,SHOP_DB:file,SHOP_CHECKOUT_MODE:'disabled',SHOP_DEMO_DB:''}
const cli=(args,extra={})=>execFileSync(process.execPath,['scripts/shop.mjs',...args],{env:{...env,...extra},windowsHide:true,timeout:30000})
cli(['seed'])
cli(['owner',email],{OWNER_PASSWORD:password})
const init=new DatabaseSync(file)
init.exec("INSERT INTO owner_activity(actor,action,entity,object_id,recorded) VALUES(1,'Practice account updated','owner',1,datetime('now'))")
init.close()
let server,browser,page,writer
async function start(preview=false){
  server=spawn(process.execPath,preview?['scripts/ngrok-private.mjs','local']:['scripts/shop.mjs','mobile','laptop'],{env,windowsHide:true,stdio:'inherit'})
  for(let n=0;n<200;n++){
    assert.equal(server.exitCode,null)
    if(existsSync(state)){
      const current=JSON.parse(readFileSync(state))
      if(current.pid===server.pid&&!current.stopped&&current.ready!==false&&current.local!==undefined)return
      if(current.pid===server.pid&&!current.stopped&&current.mode==='laptop')return
    }
    await wait(150)
  }
  throw Error('startup')
}
async function login(secret=password){
  browser=await chromium.launch({executablePath:process.env.VARSHA_BROWSER})
  page=await browser.newPage()
  page.setDefaultTimeout(10000)
  await page.goto(origin+'/admin')
  await page.getByLabel('Email').fill(email.toUpperCase())
  await page.getByLabel('Password').fill(secret)
  await page.getByRole('button',{name:'Sign in'}).click()
  await page.waitForURL(origin+'/admin')
  await page.reload()
  assert.equal(page.url(),origin+'/admin')
}
async function post(action,multipart){
  const r=await page.request.post(origin+'/api/admin/'+action,{headers:{Origin:origin},multipart,maxRedirects:0})
  assert.equal(r.status(),303,action)
  assert(!r.headers().location.includes('error='),r.headers().location)
}
async function stop(){
  await post('logout',{})
  await page.goto(origin+'/admin')
  assert(page.url().includes('/admin/login'))
  await browser.close()
  const closed=once(server,'exit')
  cli(['mobile','stop'])
  await closed
  cli(['mobile','stop'])
}
const hashes=[]
async function verify(i){
  const db=new DatabaseSync(file,{readOnly:true})
  try{
    assert.equal(db.prepare('pragma integrity_check').get().integrity_check,'ok')
    assert.equal(db.prepare('pragma foreign_key_check').all().length,0)
    assert.equal(db.prepare("select value from settings where key='announcement'").get().value,'Restart '+i)
    const rows=db.prepare("select p.name,p.price,v.stock,f.id,f.image from products p join variants v on p.id=v.product join photos f on p.id=f.product where p.name like 'Restart %' order by p.id").all()
    assert.equal(rows.length,i)
    for(const [j,r] of rows.entries()){
      assert.equal(r.name,'Restart '+(j+1))
      assert.equal(r.price,100*(1501+j))
      assert.equal(r.stock,j+3)
      assert(r.image.length>0)
      const hash=createHash('sha256').update(r.image).digest('hex')
      hashes[j]??=hash
      assert.equal(hash,hashes[j])
      const photo=await page.request.get(origin+'/api/photo/'+r.id)
      assert.equal(photo.status(),200)
      assert.equal(createHash('sha256').update(await photo.body()).digest('hex'),hash)
    }
  }finally{db.close()}
}
try{
  for(let i=1;i<=5;i++){
    await start()
    if(i===1)assert.throws(()=>cli(['mobile','laptop']))
    await login()
    await post('settings',{announcement:'Restart '+i,homeOrder:'best',productMessage:'Check availability',customMessage:'Custom sizing',back:'/admin/settings',whatsapp:'919999999999'})
    await post('product',{name:'Restart '+i,category:'rings',description:'Silver ring for restart testing',price:String(1500+i),status:'draft',variants:'12 | '+(i+2),back:'/admin/products/new',image:{name:'ring.jpg',mimeType:'image/jpeg',buffer:readFileSync('public/catalogue/'+i+'.jpg')}})
    await verify(i)
    await stop()
    await start()
    await login()
    await verify(i)
    await stop()
    console.log('PASS',i)
  }
  await start()
  await login()
  await page.context().setOffline(true)
  await assert.rejects(page.goto(origin+'/admin/settings'))
  await page.context().setOffline(false)
  await page.goto(origin+'/admin/settings')
  assert.equal(page.url(),origin+'/admin/settings')
  await browser.close()
  writer=spawn(process.execPath,['-e',`
    const db=new (require('node:sqlite').DatabaseSync)(process.env.SHOP_DB)
    db.exec("BEGIN IMMEDIATE; UPDATE settings SET value='lost' WHERE key='announcement'; DELETE FROM photos")
    console.log('ready')
    setInterval(()=>{},1000)
  `],{env,windowsHide:true})
  await once(writer.stdout,'data')
  for(const proc of [server,writer]){
    const closed=once(proc,'exit')
    proc.kill()
    await closed
  }
  await start()
  await login()
  await verify(5)
  await stop()
  console.log('PASS crash, rollback and offline')
  const snapshot=join(root,'saved.sqlite')
  cli(['backup',snapshot])
  env.LOCALAPPDATA=join(root,'restored')
  const restored=join(env.LOCALAPPDATA,'VarshaSilver-Mobile')
  mkdirSync(restored,{recursive:true})
  file=join(restored,'practice.sqlite')
  state=join(restored,'running.json')
  assert.throws(()=>cli(['mobile','check-practice']))
  assert(!existsSync(file))
  copyFileSync(snapshot,file)
  env.SHOP_DB=file
  cli(['migrate'])
  await start()
  await login()
  await verify(5)
  await stop()
  console.log('PASS missing database, restore and migrate')
  const preview=join(env.LOCALAPPDATA,'VarshaSilver-Preview')
  mkdirSync(preview)
  state=join(preview,'tunnel.running')
  origin='http://127.0.0.1:3451'
  const demo=join(preview,'test.sqlite')
  const config={SHOP_CHECKOUT_MODE:'demo',SHOP_DEMO_DB:demo}
  cli(['seed'],config)
  cli(['owner',email],{...config,OWNER_PASSWORD:password})
  const fixture=new DatabaseSync(demo)
  fixture.exec("INSERT INTO settings VALUES('private_preview','isolated-v1')")
  fixture.close()
  const changed=randomBytes(20).toString('hex')
  for(let n=0;n<2;n++){
    await start(true)
    await login(n?changed:password)
    if(!n)await post('account',{email,password,newPassword:changed,repeatPassword:changed})
    await browser.close()
    const closed=once(server,'exit')
    execFileSync(process.execPath,['scripts/ngrok-private.mjs','stop'],{env,windowsHide:true})
    await closed
  }
  console.log('PASS preview password restart')
}finally{
  await browser?.close()
  if(writer?.exitCode===null)writer.kill()
  if(server?.exitCode===null)server.kill()
}
