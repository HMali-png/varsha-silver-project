import {execFile,execFileSync} from 'node:child_process'
import {promisify,parseEnv} from 'node:util'
import {existsSync,readFileSync,writeFileSync,realpathSync,statSync,lstatSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {randomBytes,X509Certificate} from 'node:crypto'
import {createServer,get} from 'node:https'
import {isIPv4} from 'node:net'
import {networkInterfaces} from 'node:os'
import {once} from 'node:events'
import {setTimeout as wait} from 'node:timers/promises'
import {DatabaseSync} from 'node:sqlite'
import {assertPrivateStorage,overlapsStorage} from '../lib/storage-paths.mjs'
import {createServer as httpServer} from 'node:http'
import {rmSync} from 'node:fs'
import {passwordHash,verify} from '../lib/password.mjs'

const env=process.env
const port=3443
const dir=join(env.LOCALAPPDATA,'VarshaSilver-Mobile')
const file=name=>join(dir,name)
const ps=join(env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')
const args=action=>['-NoProfile','-NonInteractive','-File',resolve('scripts/wifi-certificate.ps1'),action]
const options={windowsHide:true,timeout:20000,encoding:'utf8'}
const command=(action,input)=>execFileSync(ps,args(action),{...options,input,stdio:['pipe','pipe','pipe']}).trim()
const read=name=>readFileSync(file(name),'utf8')
const email='camera@example.invalid'
const fail=message=>{throw new Error(message)}
const cli=(args,extra={})=>execFileSync(process.execPath,['scripts/shop.mjs',...args],{env:{...env,...extra},windowsHide:true,stdio:'ignore'})
const openRead=path=>new DatabaseSync(path,{readOnly:true,timeout:5000})
function validateDB(path,test){
  if(!existsSync(path)||lstatSync(path).isSymbolicLink()||statSync(path).nlink!==1||realpathSync.native(path).toLowerCase()!==path.toLowerCase())fail('DATABASE')
  const db=openRead(path)
  try{
    if(![23,24].includes(db.prepare('pragma user_version').get().user_version)||
       db.prepare('pragma quick_check').get().quick_check!=='ok'||db.prepare('pragma foreign_key_check').get())fail('DATABASE')
    const account=db.prepare('SELECT email,password,totp_secret FROM owners WHERE id=1').get()
    const practice=account?.email===email || Boolean(db.prepare("SELECT 1 FROM owner_activity WHERE action='Practice account updated' AND entity='owner'").get())
    if(!account||account.totp_secret||practice!==test)fail('DATABASE')
    if(test&&db.prepare('SELECT 1 FROM orders LIMIT 1').get())fail('DATABASE')
    return account
  }finally{db.close()}
}
async function database(real){
  const business=resolve('data/shop.sqlite')
  const fixture=file('practice.sqlite')
  const dot=existsSync('.env')?parseEnv(readFileSync('.env','utf8')):{}
  for(const p of [business,fixture])assertPrivateStorage(p)
  if(resolve(dot.SHOP_DB||business)!==business||overlapsStorage(business,fixture)||
     !existsSync(business)||['cod','demo'].includes(dot.SHOP_CHECKOUT_MODE?.trim()))fail('DATABASE')
  env.SHOP_CHECKOUT_MODE='disabled'
  env.SHOP_DEMO_DB=''
  env.SHOP_TOTP_KEY=''
  env.SHOP_LOCAL_MODE=real?'catalogue':'practice'
  env.SHOP_DB=real?business:fixture
  if(real){
    if(!process.stdin.isTTY)fail('CONFIRM')
    validateDB(business,false)
    const {createInterface}=await import('node:readline/promises')
    const prompt=createInterface({input:process.stdin,output:process.stdout})
    try{
      if(await prompt.question('મૂળ દુકાન ખોલવા માલિકે USE REAL CATALOGUE લખવું પડશે. ')!=='USE REAL CATALOGUE')fail('CONFIRM')
    }finally{prompt.close()}
    const snapshot=file('catalogue-'+Date.now()+'.sqlite')
    cli(['backup',snapshot])
    validateDB(snapshot,false)
    console.log('ચકાસેલો બૅકઅપ',snapshot)
  }
  validateDB(env.SHOP_DB,!real)
}
function identity(host,ca){
  const {bundle,pass,cert}=JSON.parse(command('Certificate'))
  const leaf=new X509Certificate(Buffer.from(cert,'base64'))
  if(!leaf.checkIP(host)||!leaf.checkIssued(ca)||!leaf.verify(ca.publicKey)||leaf.ca||
     Date.now()<leaf.validFromDate.getTime()||Date.now()>=leaf.validToDate.getTime())fail('CERT')
  return {pfx:Buffer.from(bundle,'base64'),passphrase:pass,minVersion:'TLSv1.2'}
}
function probe(origin,ca,path,status){
  return new Promise((ok,bad)=>{
    const req=get(origin+path,{ca:ca.toString(),agent:false,timeout:12000},res=>{
      res.resume()
      if(res.statusCode!==status||!res.socket.authorized||(path==='/admin'&&res.headers.location!=='/admin/login'))bad(new Error('HEALTH'))
      else ok()
    })
    req.once('timeout',()=>req.destroy(new Error('HEALTH')))
    req.once('error',bad)
  })
}
async function stop(){
  if(!existsSync(file('running.json')))return
  const state=JSON.parse(read('running.json'))
  if(state.stopped)return
  writeFileSync(file('stop.txt'),state.id)
  for(let tries=0;tries<60;tries++){
    await wait(250)
    const current=JSON.parse(read('running.json'))
    if(current.id===state.id&&current.stopped){console.log('ખાનગી સર્વર બંધ થયું.');return}
  }
  fail('STOP')
}
export function qr(url,name='Admin-QR.png'){
  const tool=resolve('data/qr-tools')
  const script="import sys;sys.path.insert(0,sys.argv[1]);import qrcode;qrcode.make(sys.argv[2],box_size=12,border=5).save(sys.argv[3])"
  execFileSync('python.exe',['-I','-B','-c',script,tool,url,file(name)],{windowsHide:true,stdio:'ignore',timeout:10000})
}
export function practiceAccount(){
  const fixture=file('practice.sqlite')
  assertPrivateStorage(fixture)
  if(overlapsStorage(resolve('data/shop.sqlite'),fixture))fail('DATABASE')
  return validateDB(fixture,true)
}
async function resetPractice(){
  command('Access')
  practiceAccount()
  const input=JSON.parse(readFileSync(0,'utf8').replace(/^\uFEFF/,''))
  const {password,repeat}=input
  const email=input.email.trim().toLowerCase()
  const label='[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?'
  const [local,domain,...extra]=email.split('@')
  if(extra.length||!domain||email.length>254||!new RegExp('^'+label+'(?:[.]'+label+')+$').test(domain)||
     !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local))fail('MAIL')
  if(password!==repeat)fail('MISMATCH')
  if(password.trim().length<14||password.length>128||/[\r\n]/.test(password)||password.includes('\0'))fail('LENGTH')
  const db=new DatabaseSync(file('practice.sqlite'))
  try{
    db.exec('BEGIN IMMEDIATE')
    if(verify(password,db.prepare('SELECT password FROM owners WHERE id=1').get().password))fail('REUSED')
    db.prepare('UPDATE owners SET email=?,password=? WHERE id=1').run(email,passwordHash(password))
    db.exec("DELETE FROM sessions; DELETE FROM recovery_codes; DELETE FROM login_attempts; INSERT INTO owner_activity(actor,action,entity,object_id,recorded) VALUES(1,'Practice account updated','owner',1,datetime('now'))")
    const row=db.prepare('SELECT password FROM owners WHERE id=1 AND email=?').get(email)
    if(!verify(repeat,row.password))fail('INPUT')
    db.exec('COMMIT')
  }finally{db.close()}
  const saved=practiceAccount()
  if(saved.email!==email||!verify(repeat,saved.password))fail('DATABASE')
  console.log('સફળ • ટેસ્ટ લૉગિન સાચવ્યું અને ફરી વાંચીને ચકાસ્યું.')
  try{rmSync(file('camera.dpapi'),{force:true})}
  catch{console.warn('જૂની સુરક્ષિત ફાઇલ દૂર થઈ નથી. નવું લૉગિન જ વાપરો.')}
}
function checkPractice(){
  const account=practiceAccount()
  const db=openRead(file('practice.sqlite'))
  try{
    if(account.email===email&&!db.prepare("SELECT 1 FROM owner_activity WHERE action='Practice account updated' AND entity='owner'").get()){
      console.error('નવું ટેસ્ટ લૉગિન હજી સાચવાયું નથી. 05 SETTINGS માં 3 પસંદ કરો.')
      process.exitCode=2
    }
  }finally{db.close()}
}
async function laptop(real){
  const port=real?3452:3450
  const host='127.0.0.1',origin='http://'+host+':'+port
  if(!existsSync('.next/BUILD_ID'))fail('BUILD')
  const server=httpServer()
  server.listen(port,host)
  await once(server,'listening')
  await database(real)
  Object.assign(env,{NODE_ENV:'production',SHOP_ORIGIN:origin,OWNER_PASSWORD:'',RAZORPAY_TEST_KEY_ID:'',RAZORPAY_TEST_KEY_SECRET:''})
  const {default:next}=await import('next')
  const app=next({dev:false,hostname:host,port})
  await app.prepare()
  const handle=app.getRequestHandler()
  server.on('request',(req,res)=>{
    if(req.headers.host!==host+':'+port||Object.keys(req.headers).some(k=>k==='forwarded'||k.startsWith('x-forwarded-')))return res.writeHead(403).end()
    handle(req,res).catch(()=>{if(!res.headersSent)res.writeHead(500);res.end()})
  })
  for(const path of ['/api/health','/admin/login','/']){
    const res=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000)})
    if(!res.ok)fail('HEALTH')
    await res.arrayBuffer()
  }
  const state={id:randomBytes(24).toString('hex'),pid:process.pid,origin,mode:real?'catalogue':'laptop'}
  const record=()=>writeFileSync(file('running.json'),JSON.stringify(state))
  record()
  console.log(real?'મૂળ દુકાન':'માત્ર પ્રેક્ટિસ',origin+'/',origin+'/admin','\nઆ બારી ખુલ્લી રાખો. બંધ કરવા 02 દબાવો.')
  let closing=false
  function close(){
    if(closing)return
    closing=true
    server.close(async()=>{await app.close();state.stopped=true;record();process.exit(0)})
  }
  process.once('SIGINT',close)
  process.once('SIGTERM',close)
  setInterval(()=>{if(existsSync(file('stop.txt'))&&read('stop.txt')===state.id)close()},400)
}
async function launch(action){
  if(action==='stop')return stop()
  if(action==='reset')return resetPractice()
  if(action==='check-practice')return checkPractice()
  if(action==='laptop'||action==='catalogue')return laptop(action==='catalogue')
  if(action!=='practice')fail('CONFIG')
  if(!existsSync('.next/BUILD_ID'))fail('BUILD')
  const {hostIP:host,phone,fingerprint}=JSON.parse(read('config.json'))
  const wifiAddresses=()=>networkInterfaces()['Wi-Fi']?.filter(i=>i.family==='IPv4'&&!i.internal).map(i=>i.address)??[]
  const detected=wifiAddresses()
  if(detected.length!==1||detected[0]!==host){
    console.error('હાલનું Wi-Fi IPv4',detected.join(', ')||'મળ્યું નથી','· ફોનની કડી બંધ છે.')
    fail('NETWORK')
  }
  if(!isIPv4(host)||!isIPv4(phone)||host===phone||!/^([1]0\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)||
      host.slice(0,host.lastIndexOf('.'))!==phone.slice(0,phone.lastIndexOf('.')))fail('NETWORK')
  command('Check')
  const ca=new X509Certificate(readFileSync(file('Varsha-Silver-CA.crt')))
  if(ca.fingerprint256.replaceAll(':','')!==fingerprint||!ca.ca||!ca.verify(ca.publicKey))fail('CERT')
  const origin='https://'+host+':'+port
  if(action==='practice'&&existsSync(file('running.json'))){
    const current=JSON.parse(read('running.json'))
    if(!current.stopped&&current.mode===action&&current.origin===origin){
      try{
        await probe(origin,ca,'/admin/login',200)
        console.log('ફોન માટે ટેસ્ટ સર્વર પહેલેથી ચાલુ છે.',origin+'/admin')
        return
      }catch{/* A previous server may have exited without updating its status. */}
    }
  }
  env.NODE_ENV='production'
  env.SHOP_ORIGIN=origin
  const state={id:randomBytes(24).toString('hex'),pid:process.pid,mode:action,origin}
  let ready=false,closing=false
  const onWifi=()=>{
    const addresses=wifiAddresses()
    return addresses.length===1&&addresses[0]===host
  }
  const server=createServer(identity(host,ca),(req,res)=>{
    if(!ready||closing||!onWifi()||![host,phone].includes(req.socket.remoteAddress)||
       req.headers.host!==host+':'+port||!req.url?.startsWith('/')||req.url.startsWith('//')||
       Object.keys(req.headers).some(k=>k==='forwarded'||k.startsWith('x-forwarded-'))){
      res.writeHead(400).end();return
    }
    handle(req,res).catch(()=>{if(!res.headersSent)res.writeHead(500);res.end()})
  })
  server.prependListener('connection',socket=>{
    if(!ready||closing||![host,phone].includes(socket.remoteAddress))socket.destroy()
  })
  server.listen({port,host,exclusive:true})
  await once(server,'listening')
  await database(action==='catalogue')
  qr(origin+'/admin')
  qr(origin+'/','Website-QR.png')
  const {default:next}=await import('next')
  const app=next({dev:false,hostname:host,port})
  const handle=app.getRequestHandler()
  await app.prepare()
  ready=true
  for(const [path,status] of [['/api/health',200],['/admin',307],['/admin/login',200],['/',200]])await probe(origin,ca,path,status)
  const record=()=>writeFileSync(file('running.json'),JSON.stringify(state))
  record()
  console.log(action==='practice'?'પરીક્ષણની અલગ દુકાન':'મૂળ કૅટલૉગ',env.SHOP_DB)
  console.log('એડમિન',origin+'/admin','\nગ્રાહક',origin+'/','\nQR',file('Admin-QR.png'),'\nCA SHA-256',ca.fingerprint256)
  console.log('આ વિન્ડો ચાલુ રાખો. બંધ કરવા 02 વાપરો.')
  const close=(code=0)=>{
    if(closing)return
    closing=true
    server.close(async()=>{
      await app.close()
      state.stopped=true
      record()
      process.exit(code)
    })
  }
  process.once('SIGINT',()=>close())
  process.once('SIGTERM',()=>close())
  setInterval(()=>{
    if(existsSync(file('stop.txt'))&&read('stop.txt')===state.id)close()
  },500)
  let checking=false
  setInterval(async()=>{
    if(checking||closing)return
    checking=true
    try{await promisify(execFile)(ps,args('Check'),options)}
    catch{console.error('ખાનગી નેટવર્ક અથવા ફાયરવૉલ બદલાયું. સર્વર બંધ થાય છે.');close(1)}
    finally{checking=false}
  },30000)
  setInterval(async()=>{
    try{server.setSecureContext(identity(host,ca));await probe(origin,ca,'/api/health',200)}
    catch{console.error('પ્રમાણપત્રનું નવીકરણ નિષ્ફળ. સર્વર બંધ થાય છે.');close(1)}
  },12*60*60*1000)
}
export async function mobile(action){
  try{await launch(action)}
  catch(err){
    const reason=String(err.stderr||err.message||'')
    const messages={MAIL:'ટેસ્ટ ઇમેઇલનું સરનામું તપાસો.',MISMATCH:'બંને પાસવર્ડ સરખા નથી.',LENGTH:'પાસવર્ડ 14 થી 128 અક્ષરનો રાખો.',REUSED:'જૂનો ટેસ્ટ પાસવર્ડ ફરી ન વાપરો.',INPUT:'લૉગિન ચકાસી શકાયું નથી.',EADDRINUSE:'પસંદ કરેલો પોર્ટ વપરાય છે. બીજી નકલ ચાલુ કરી નથી.',EADDRNOTAVAIL:'Wi-Fi સરનામું બદલાયું છે.',
      DATABASE:'ડેટાબેઝ, સંગ્રહ, લૉગિન અથવા મોડ મેળ ખાતા નથી. ડેટા બદલશો નહીં.',
      CONFIRM:'માલિકની સ્પષ્ટ પુષ્ટિ જરૂરી છે.',NETWORK:'ફોન માટે મંજૂર ખાનગી Wi-Fi અથવા IP મળ્યું નથી. લેપટોપ માટે 01 માં 1 ખોલો.',
      PUBLIC_PROFILE:'Windows આ Wi-Fiને ખાનગી માનતું નથી. મંજૂર ખાનગી Wi-Fi પર પાછા જોડાઓ. લેપટોપ માટે 01 માં 1 ખોલો.',
      FIREWALL:'મંજૂર ફાયરવૉલ નિયમ તપાસો. ફાયરવૉલ બંધ ન કરશો.',
      CERT:'પ્રમાણપત્ર તપાસો.',ROOT_EXPIRY:'સ્થાનિક CA બદલવાની જરૂર છે.',
      CONFIG:'ખાનગી ગોઠવણી મળી નથી.',STOP:'ચાલુ સર્વર મળ્યું નથી અથવા બંધ થયાની પુષ્ટિ બાકી છે.',
      BUILD:'પહેલાં npm run build ચલાવો.',HEALTH:'HTTPS તપાસ નિષ્ફળ ગઈ.'}
    console.error(err.code||Object.keys(messages).find(k=>reason.includes(k))||'START',messages[err.code]||messages[Object.keys(messages).find(k=>reason.includes(k))]||'ખાનગી સર્વર શરૂ ન થયું. Windows ખાતું, કી અને QR સાધન તપાસો.')
    process.exit(1)
  }
}
