import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const states=['Verified','Implemented but not verified','Partially implemented','Not implemented','Externally blocked','Not applicable']
function rows(ref){
  const source=ref?execFileSync('git',['-c','safe.directory='+process.cwd().replaceAll('\\','/'),'show',ref+':MASTER_CHECKLIST.md'],{encoding:'utf8'}):readFileSync('MASTER_CHECKLIST.md','utf8')
  const items=[...source.matchAll(/^\| (\d+\.\d+) \| (.*?) \| (.*?) \|(.*)$/gm)].map(m=>m.slice(1))
  assert.equal(items.length,701)
  assert.equal(new Set(items.map(r=>r[0])).size,701)
  return items
}
const current=rows()
for(const [id,,state,detail] of current){
  assert(states.includes(state),id)
  assert(detail.split('|').filter(s=>s.trim()).length>=2,id)
}
console.log(Object.fromEntries(states.map(s=>[s,current.filter(r=>r[2]===s).length])))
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
