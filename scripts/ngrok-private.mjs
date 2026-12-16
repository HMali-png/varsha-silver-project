import {execFileSync,spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {createServer,request} from 'node:http'
import {once} from 'node:events'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {existsSync,readFileSync,writeFileSync,mkdtempSync,rmSync,lstatSync,realpathSync} from 'node:fs'
import assert from 'node:assert/strict'
import {assertPrivateStorage,overlapsStorage} from '../lib/storage-paths.mjs'

const env=process.env, action=process.argv[2], check=action==='check'
if(check&&!env.VARSHA_CHECK_FOLDER){
  const folder=mkdtempSync(join(tmpdir(),'varsha-preview-'))
  try{
    execFileSync(process.execPath,['scripts/ngrok-private.mjs','check'],{env:{...env,VARSHA_CHECK_FOLDER:folder},stdio:'inherit'})
  }finally{rmSync(folder,{recursive:true,force:true,maxRetries:5})}
  process.exit(0)
}
const root=check?env.VARSHA_CHECK_FOLDER:join(env.LOCALAPPDATA,'VarshaSilver-Preview')
const file=name=>join(root,name)
const running=file('tunnel.running'), stop=file('stop.request')
if(action==='stop'){
  if(!existsSync(running)){console.log('No preview running.');process.exit(0)}
  writeFileSync(stop,readFileSync(running))
  for(let i=0;i<60&&existsSync(running);i++)await new Promise(done=>setTimeout(done,250))
  if(existsSync(running))throw Error('Stop not confirmed. Close preview window and check the ngrok dashboard.')
  console.log('Preview stopped.');process.exit(0)
}
const local=action==='local'
const host=check?'preview.invalid':env.VARSHA_PREVIEW_DOMAIN
const email=check?'test@example.invalid':env.VARSHA_PREVIEW_EMAIL
const token=env.NGROK_AUTHTOKEN
delete env.NGROK_AUTHTOKEN
if(!check && !local && (action!=='approved'||!process.stdin.isTTY||!token||!existsSync(file('owner.xml'))||
  !/^[a-z0-9-]+\.ngrok-free\.(app|dev)$/.test(host||'')||!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]+$/.test(email||'')))
  throw Error('Use the owner-approved Windows preview shortcut.')
assert.equal(realpathSync.native(root).toLowerCase(),resolve(root).toLowerCase())
const id=randomBytes(24).toString('hex')
if(existsSync(running)){
  const previous=JSON.parse(readFileSync(running,'utf8'))
  try{process.kill(previous.pid,0);throw Error('Preview already running.')}catch(e){if(e.code!=='ESRCH')throw e}
}
writeFileSync(running,JSON.stringify({id,pid:process.pid}))
const gate=randomBytes(32).toString('hex')
const agent=resolve('data/ngrok.exe'),config=file('agent.yml'),policy=file('access.json')
const origin=local?'http://127.0.0.1:3451':'https://'+host
const db=file('test.sqlite')
let server,app,child,timer
try{
  const business=resolve('data/shop.sqlite')
  assertPrivateStorage(db)
  assert(!overlapsStorage(db,business))
  for(const suffix of ['','-wal','-shm','-journal']){
    const stat=lstatSync(db+suffix,{throwIfNoEntry:false})
    if(stat)assert(stat.isFile()&&stat.nlink===1)
  }
  Object.assign(env,{SHOP_ORIGIN:origin,SHOP_DB:file('unused.sqlite'),SHOP_DEMO_DB:db,SHOP_CHECKOUT_MODE:'demo',
    SHOP_LOCAL_MODE:'preview',SHOP_TOTP_KEY:'',NODE_ENV:'production'})
  if(local||check||!env.RAZORPAY_TEST_KEY_ID){env.RAZORPAY_TEST_KEY_ID='';env.RAZORPAY_TEST_KEY_SECRET=''}
  const cli=(args,extra)=>execFileSync(process.execPath,['scripts/shop.mjs',...args],{env:{...env,...extra},stdio:'ignore'})
  const password=randomBytes(20).toString('base64url')
  const practice=check?null:(await import('./mobile-admin.mjs')).practiceAccount()
  if(!existsSync(db)){
    cli(['seed'])
    cli(['owner','preview@example.invalid'],{OWNER_PASSWORD:password})
    const fixture=new DatabaseSync(db)
    fixture.exec("INSERT INTO settings(key,value) VALUES('private_preview','isolated-v1')")
    fixture.close()
  }
  const fixture=new DatabaseSync(db,{readOnly:true})
  try{
    assert(fixture.prepare("SELECT 1 FROM settings WHERE key='private_preview' AND value='isolated-v1'").get())
    assert(!fixture.prepare("SELECT 1 FROM orders WHERE mode!='demo' LIMIT 1").get())
    assert.equal(fixture.prepare('pragma quick_check').get().quick_check,'ok')
  }finally{fixture.close()}
  if(practice){
    const copy=new DatabaseSync(db)
    try{
      copy.exec('BEGIN IMMEDIATE')
      copy.prepare('UPDATE owners SET email=?,password=? WHERE id=1').run(practice.email,practice.password)
      copy.exec('DELETE FROM sessions; DELETE FROM recovery_codes; COMMIT')
    }finally{copy.close()}
  }
  if(local){
    const {default:next}=await import('next')
    app=next({dev:false,hostname:'127.0.0.1',port:3451})
    await app.prepare()
    const handler=app.getRequestHandler()
    server=createServer((req,res)=>{
      if(req.headers.host!=='127.0.0.1:3451'||req.headers.forwarded||req.headers['x-forwarded-host']){
        res.writeHead(403).end();return
      }
      handler(req,res).catch(()=>{if(!res.headersSent)res.writeHead(500);res.end()})
    })
    server.listen(3451,'127.0.0.1')
    await once(server,'listening')
    writeFileSync(running,JSON.stringify({id,pid:process.pid,local:true,ready:true}))
    console.log('ફક્ત નમૂનાનો ઓર્ડર',origin+'/',origin+'/admin')
    const close=()=>server.close()
    process.once('SIGINT',close);process.once('SIGTERM',close)
    timer=setInterval(()=>{if(existsSync(stop)&&readFileSync(stop,'utf8')===readFileSync(running,'utf8'))close()},500)
    await once(server,'close')
  }else{
  writeFileSync(config,'version: "3"\nagent:\n  web_addr: false\n  update_check: false\n')
  const rules={on_http_request:[
    {actions:[{type:'oauth',config:{provider:'google'}}]},
    {expressions:["!(actions.ngrok.oauth.identity.email in ['"+email+"'])"],actions:[{type:'deny',config:{status_code:403}}]},
    {actions:[{type:'add-headers',config:{headers:{'x-varsha-preview':gate}}}]}
  ]}
  writeFileSync(policy,JSON.stringify(rules))
  execFileSync(agent,['config','check','--config',config],{stdio:'pipe',timeout:10000})
  const {default:next}=await import('next')
  app=next({dev:false,hostname:'127.0.0.1'})
  await app.prepare()
  const handle=app.getRequestHandler()
  let checking=false
  server=createServer((req,res)=>{
    if(checking){res.writeHead(503).end();return}
    if(req.headers['x-varsha-preview']!==gate||req.headers.host!==host||req.headers['x-forwarded-proto']!=='https'||
       !req.url?.startsWith('/')||req.url.startsWith('//')||req.headers.upgrade){
      res.writeHead(403,{'Cache-Control':'no-store'}).end();return
    }
    delete req.headers['x-varsha-preview']
    delete req.headers.forwarded
    req.headers['x-forwarded-host']=host
    req.headers['x-forwarded-port']='443'
    handle(req,res).catch(()=>{if(!res.headersSent)res.writeHead(500);res.end()})
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const port=server.address().port
  const probe=(path,allowed=false,body='',source=origin)=>new Promise((ok,bad)=>{
    const headers={host,'x-forwarded-proto':'https',origin:source,'content-type':'application/x-www-form-urlencoded'}
    if(allowed)headers['x-varsha-preview']=gate
    const req=request({hostname:'127.0.0.1',port,path,headers,method:body?'POST':'GET',timeout:12000},res=>{
      res.resume();res.on('end',()=>ok(res))
    })
    req.on('error',bad);req.on('timeout',()=>req.destroy());req.end(body)
  })
  for(const path of ['/','/admin','/admin/login','/api/health','/api/admin/reports.pdf','/api/photo/1','/api/admin/invoice.pdf/1','/varsha-logo.webp'])
    assert.equal((await probe(path)).statusCode,403)
  assert.equal((await probe('/api/admin/photo',false,'id=1')).statusCode,403)
  assert.equal((await probe('/api/admin/photo',true,'id=1')).statusCode,401)
  assert.equal((await probe('/api/health',true)).statusCode,200)
  assert.equal((await probe('/admin',true)).statusCode,307)
  assert.equal((await probe('/api/admin/pending-count',true)).statusCode,401)
  assert.equal((await probe('/api/admin/login',true,'email=a','https://wrong.invalid')).statusCode,403)
  if(check){
    const login=await probe('/api/admin/login',true,new URLSearchParams({email:'preview@example.invalid',password}).toString())
    assert.equal(login.statusCode,303)
    const cookie=login.headers['set-cookie'].find(v=>v.startsWith('varsha_owner='))
    for(const attr of ['HttpOnly','Secure','SameSite'])assert(cookie?.toLowerCase().includes(attr.toLowerCase()))
    console.log('Local access gate, isolated database, admin session, origin and cookie checks passed. No tunnel opened.')
  }else{
    checking=true
    child=spawn(agent,['http','http://127.0.0.1:'+port,'--config',config,'--url',origin,'--traffic-policy-file',policy,'--inspect=false'],
      {windowsHide:true,stdio:'inherit',env:{SystemRoot:env.SystemRoot,USERPROFILE:env.USERPROFILE,LOCALAPPDATA:env.LOCALAPPDATA,
        TEMP:env.TEMP,TMP:env.TMP,NGROK_AUTHTOKEN:token}})
    const exited=once(child,'exit')
    let protectedRoute=false
    for(let i=0;i<12&&child.exitCode===null;i++){
      await new Promise(done=>setTimeout(done,1000))
      const res=await fetch(origin+'/admin',{redirect:'manual',headers:{'ngrok-skip-browser-warning':'1'},signal:AbortSignal.timeout(5000)}).catch(()=>null)
      const location=res?.headers.get('location')
      if(location&&[302,303,307].includes(res.status)){
        const target=new URL(location,origin)
        if(target.protocol==='https:'&&target.hostname==='accounts.google.com'){
          protectedRoute=true
          break
        }
      }
    }
    if(!protectedRoute)throw Error('Google સુરક્ષા ચકાસાઈ નથી. કડી બંધ કરી.')
    const {qr}=await import('./mobile-admin.mjs')
    qr(origin+'/admin')
    qr(origin+'/','Website-QR.png')
    checking=false
    writeFileSync(running,JSON.stringify({id,pid:process.pid,ready:true}))
    console.log('ફક્ત માલિક માટે ટેસ્ટ',origin+'/',origin+'/admin')
    const close=()=>{server.close();child.kill()}
    process.once('SIGINT',close);process.once('SIGTERM',close)
    timer=setInterval(()=>{if(existsSync(stop)&&readFileSync(stop,'utf8')===readFileSync(running,'utf8'))close()},500)
    const [code]=await exited
    if(code)throw Error('Agent stopped. Check account, policy and domain.')
  }
  }
}finally{
  clearInterval(timer)
  if(child&&child.exitCode===null)child.kill()
  if(server){server.close();server.closeAllConnections()}
  if(app)await app.close()
  rmSync(policy,{force:true})
  rmSync(running,{force:true})
}
