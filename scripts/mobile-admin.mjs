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
    if(db.prepare('pragma user_version').get().user_version!==23||
       db.prepare('pragma quick_check').get().quick_check!=='ok'||db.prepare('pragma foreign_key_check').get())fail('DATABASE')
    const account=db.prepare('SELECT email,totp_secret FROM owners WHERE id=1').get()
    if(!account||account.totp_secret||(account.email===email)!==test)fail('DATABASE')
    if(test&&db.prepare('SELECT 1 FROM orders LIMIT 1').get())fail('DATABASE')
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
  }else if(!existsSync(fixture)){
    if(existsSync(file('camera.dpapi')))fail('DATABASE')
    const pass=randomBytes(15).toString('base64url')
    cli(['seed'])
    cli(['owner',email],{OWNER_PASSWORD:pass})
    command('Save',pass)
  }
  if(!real&&!existsSync(file('camera.dpapi')))fail('DATABASE')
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
  if(!existsSync(file('running.json')))fail('STOP')
  const state=JSON.parse(read('running.json'))
  if(state.stopped)fail('STOP')
  writeFileSync(file('stop.txt'),state.id)
  for(let tries=0;tries<60;tries++){
    await wait(250)
    const current=JSON.parse(read('running.json'))
    if(current.id===state.id&&current.stopped){console.log('ખાનગી સર્વર બંધ થયું.');return}
  }
  fail('STOP')
}
function qr(url){
  const tool=resolve('data/qr-tools')
  const script="import sys;sys.path.insert(0,sys.argv[1]);import qrcode;qrcode.make(sys.argv[2],box_size=12,border=5).save(sys.argv[3])"
  execFileSync('python.exe',['-I','-B','-c',script,tool,url,file('Admin-QR.png')],{windowsHide:true,stdio:'ignore',timeout:10000})
}
async function launch(action){
  if(!existsSync(file('config.json')))fail('CONFIG')
  if(action==='stop')return stop()
  if(action==='login'){
    if(!process.stdout.isTTY)fail('CONFIRM')
    console.log('માત્ર નમૂનાનું ઇમેઇલ',email,'\nપાસવર્ડ',command('Show'));return
  }
  if(!['practice','catalogue'].includes(action))fail('CONFIG')
  if(!existsSync('.next/BUILD_ID'))fail('BUILD')
  const {hostIP:host,phone,fingerprint}=JSON.parse(read('config.json'))
  if(!isIPv4(host)||!isIPv4(phone)||host===phone||!/^([1]0\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)||
      host.slice(0,host.lastIndexOf('.'))!==phone.slice(0,phone.lastIndexOf('.')))fail('NETWORK')
  command('Check')
  const ca=new X509Certificate(readFileSync(file('Varsha-Silver-CA.crt')))
  if(ca.fingerprint256.replaceAll(':','')!==fingerprint||!ca.ca||!ca.verify(ca.publicKey))fail('CERT')
  const origin='https://'+host+':'+port
  env.NODE_ENV='production'
  env.SHOP_ORIGIN=origin
  const state={id:randomBytes(24).toString('hex'),pid:process.pid,mode:action,origin}
  let ready=false,closing=false
  const onWifi=()=>networkInterfaces()['Wi-Fi']?.some(i=>i.address===host)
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
  console.log('આ વિન્ડો ચાલુ રાખો. બંધ કરવા STOP_VARSHA_ADMIN.cmd વાપરો.')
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
    const messages={EADDRINUSE:'પોર્ટ 3443 વપરાય છે. બીજી નકલ ચાલુ કરી નથી.',EADDRNOTAVAIL:'Wi-Fi સરનામું બદલાયું છે.',
      DATABASE:'ડેટાબેઝ, સંગ્રહ, લૉગિન અથવા મોડ મેળ ખાતા નથી. ડેટા બદલશો નહીં.',
      CONFIRM:'માલિકની સ્પષ્ટ પુષ્ટિ જરૂરી છે.',NETWORK:'મંજૂર ખાનગી Wi-Fi અથવા IP મળ્યું નથી.',
      FIREWALL:'મંજૂર ફાયરવૉલ નિયમ તપાસો. ફાયરવૉલ બંધ ન કરશો.',
      CERT:'પ્રમાણપત્ર તપાસો.',ROOT_EXPIRY:'સ્થાનિક CA બદલવાની જરૂર છે.',
      CONFIG:'ખાનગી ગોઠવણી મળી નથી.',STOP:'ચાલુ સર્વર મળ્યું નથી અથવા બંધ થયાની પુષ્ટિ બાકી છે.',
      BUILD:'પહેલાં npm run build ચલાવો.',HEALTH:'HTTPS તપાસ નિષ્ફળ ગઈ.'}
    console.error(messages[err.code]||messages[Object.keys(messages).find(k=>reason.includes(k))]||'ખાનગી સર્વર શરૂ ન થયું. Windows ખાતું, કી અને QR સાધન તપાસો.')
    process.exit(1)
  }
}
