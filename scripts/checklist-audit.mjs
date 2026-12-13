import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {reviewPlan} from './audit-plans.mjs'

const states=['Verified','Implemented but not verified','Partially implemented','Not implemented','Externally blocked','Not applicable']
function rows(ref){
  const source=ref?execFileSync('git',['-c','safe.directory='+process.cwd().replaceAll('\\','/'),'show',ref+':MASTER_CHECKLIST.md'],{encoding:'utf8'}):readFileSync('MASTER_CHECKLIST.md','utf8')
  const items=[...source.matchAll(/^\| (\d+\.\d+) \| (.*?) \| (.*?) \|(.*)$/gm)].map(m=>m.slice(1))
  assert.equal(items.length,701)
  assert.equal(new Set(items.map(r=>r[0])).size,701)
  return items
}
const current=rows()
// Compare literal POST targets in the shop and owner forms with the route branches.
const uiFiles=execFileSync('git',['ls-files','app','lib'],{encoding:'utf8'}).trim().split(/\r?\n/).filter(f=>f.endsWith('.tsx'))
const ui=uiFiles.map(file=>readFileSync(file,'utf8')).join('\n')
const route=readFileSync('app/api/[...action]/route.ts','utf8')
const forms=new Set([...ui.matchAll(/\/api\/([a-z-]+)\/([a-z-]+)(?![a-z.\-])/g)].map(match=>match[0]))
const post=route.slice(route.indexOf('export async function POST'))
const handlers=new Set()
const branches=[...post.matchAll(/^    if \(group==='([a-z-]+)'/gm)]
for(const [i,branch] of branches.entries()){
  const body=post.slice(branch.index,branches[i+1]?.index)
  for(const action of body.matchAll(/action(?:===|!==)'([a-z-]+)'/g))
    handlers.add('/api/'+branch[1]+'/'+action[1])
}
assert.ok(handlers.size>=35)
assert.deepEqual([...forms].sort(),[...handlers].sort(),'Unmatched UI and POST paths')
console.log('Matched POST paths',handlers.size)
// Phase 23 covers written instructions. Device and deployment checks are separate.
const guides=new Map()
for(const [id,file] of current.filter(([id])=>/^23\.0(0[1-9]|10)$/.test(id))){
  const content=readFileSync(file,'utf8')
  assert.ok(content.trim().length>100,id+' '+file)
  const fences=content.match(/^(?:`{3}|~{3})/gm)||[]
  for(let i=0;i<fences.length;i+=2) assert.equal(fences[i],fences[i+1],file+' code block')
  guides.set(file,content)
}
assert.equal(guides.size,10)
const admin=readFileSync('lib/admin.tsx','utf8')+readFileSync('lib/product-photo-picker.tsx','utf8')
const scripts=JSON.parse(readFileSync('package.json','utf8')).scripts
assert.equal(scripts.dev,'next dev --hostname 127.0.0.1')
assert.equal(scripts.start,'next start --hostname 127.0.0.1')
assert.doesNotMatch(guides.get('MOBILE_ADMIN_GUIDE_GU.md'),/http:\/\/(?:192\.168\.|0\.0\.0\.0)/)
const guideChecks=[
  ['README.md','npm run dev -- --port 3000','Test-Path -LiteralPath .env'],
  ['README.md','http://127.0.0.1:3000/admin'],
  ['MOBILE_ADMIN_GUIDE_GU.md','HTTPS','/admin','127.0.0.1'],
  ['MOBILE_ADMIN_GUIDE_GU.md','Admin PWA','Safari','Chrome','Add to Home Screen'],
  ...[
    ['Take photo'],['Choose from gallery'],['Add product','Draft','Preview product'],
    ['Fixed price or override','Update price'],['Preview price changes','Confirm rate and prices'],
    ['Update stock','Receive stock','Review stock history and balances'],
    ['Published','Save product'],['Filter orders','Update order','Record cash collected'],
    ['Stock on hand','Download Excel report','Download PDF report']
  ].map(labels=>['PRODUCT_UPLOAD_GUIDE_GU.md',...labels]),
  ['BACKUP_RESTORE_GUIDE.md','npm run db:backup --','integrity_check','foreign_key_check'],
  ['MOBILE_ADMIN_GUIDE_GU.md','HTTPS','Sign out','Security']
]
for(const [index,[file,...terms]] of guideChecks.entries()){
  const id='23.0'+(11+index)
  for(const term of terms){
    assert.ok(guides.get(file).includes(term),id+' '+file+' '+term)
    if(file==='PRODUCT_UPLOAD_GUIDE_GU.md') assert.ok(admin.includes(term),id+' UI '+term)
  }
}
for(const [id,,state,detail] of current){
  assert(states.includes(state),id)
  assert(detail.split('|').filter(s=>s.trim()).length>=2,id)
}
const counts=Object.fromEntries(states.map(s=>[s,current.filter(r=>r[2]===s).length]))
const report=readFileSync('COMPLETION_REPORT_GU.md','utf8')
const checklist=readFileSync('MASTER_CHECKLIST.md','utf8')
const summary=checklist.split(/\r?\n/)[2].split(/[,\.] /)
const labels=['ચકાસાયેલ','અમલ થયો, ચકાસણી બાકી','આંશિક','અમલ બાકી','બહારની જરૂરિયાતને લીધે અટકેલા','લાગુ પડતા નથી']
for(const [index,state] of states.entries()){
  const label=state==='Not applicable'?'N/A':state
  assert.ok(summary.includes(label+' '+counts[state]),state)
  assert.ok(report.includes('| '+labels[index]+' | '+counts[state]+' |'),labels[index])
}
const percentage=(100*counts.Verified/current.length).toFixed(2)+'%'
assert.ok(summary.includes(percentage),percentage)
assert.ok(report.includes(counts.Verified+' / '+current.length+' = '+percentage),percentage)
assert.ok(report.includes((current.length-counts.Verified)+' ખુલ્લા છે.'),'Open count')
console.log(counts)
for(const ref of ['d3c818d','efa2f8e']){
  const previous=rows(ref)
  let retained=0,added=0,removed=0
  previous.forEach(([id,target,state],i)=>{
    assert.deepEqual(current[i].slice(0,2),[id,target],id)
    const before=['Verified','ચકાસાયેલ'].includes(state)
    const after=current[i][2]==='Verified'
    if(before&&after) retained++
    if(!before&&after) added++
    if(before&&!after) removed++
  })
  console.log(ref,{retained,added,removed})
}

const statusFields={
  'Verified':['Implemented','Recorded pass','No open gap recorded','Retest after changes'],
  'Implemented but not verified':['Implemented','Evidence pending','Acceptance evidence missing','Run acceptance check'],
  'Partially implemented':['Partial','Incomplete','Coverage incomplete','Resolve gap and retest'],
  'Not implemented':['Missing','Pending','Feature unavailable','Assess implementation options'],
  'Externally blocked':['See blocker','Blocked','External dependency','Obtain prerequisite and test'],
  'Not applicable':['Not applicable','Not applicable','None','None']
}
const reportRows=[['ID','Feature name','Current status','Existing problems','Required improvements','Suggested priority','Implementation status','Testing status','Remaining work','Source','Evidence or gap']]
for(const [id,target,state,detail] of current){
  const [source,evidence]=detail.trim().slice(0,-1).split(' | ').map(value=>value.trim())
  assert.ok(source&&evidence,id)
  const [implementation,testing,problem,action]=statusFields[state]
  const verified=state==='Verified'
  const priority=verified?'Monitor':/^(03|07|08|09|10|15|16|17|19|20)\./.test(id)?'High':id==='05.030'?'Optional':'Normal'
  const plan=verified?{gap:problem,action}:reviewPlan(id)
  const remaining=verified?'None recorded':target+' — '+plan.action
  reportRows.push([id,target,state,plan.gap,plan.action,priority,implementation,testing,remaining,source,evidence])
}
const csv='\uFEFF'+reportRows.map(row=>row.map(value=>{
  assert.doesNotMatch(value,/^\s*[=+@-]/)
  return '"'+value.replaceAll('"','""')+'"'
}).join(',')).join('\n')+'\n'
if(process.argv.includes('--write')) writeFileSync('FEATURE_AUDIT.csv',csv)
assert.equal(readFileSync('FEATURE_AUDIT.csv','utf8').replaceAll('\r\n','\n')===csv,true,
  'Refresh FEATURE_AUDIT.csv with node scripts/checklist-audit.mjs --write')
