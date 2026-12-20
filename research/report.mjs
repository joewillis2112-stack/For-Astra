// Merge independent JSON-line runs, check them and export one row per seed and condition.
// Usage from the repo root: node research/report.mjs runs.jsonl probes.jsonl transfers.jsonl
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {seeds,arms,acts} from './ablation.mjs'
const read=file=>readFileSync(file,'utf8').trim().split('\n').map(s=>JSON.parse(s))
const [runs,probes,meals]=process.argv.slice(2).map(read)
const get=(list,seed,arm)=>{
 const matches=list.filter(x=>x.seed===seed&&x.arm===arm)
 assert.equal(matches.length,1,'expected one '+seed+' '+arm)
 return matches[0]
}
const around=(x,n=5)=>Number(x.toFixed(n))
const sum=(xs,k)=>xs.reduce((n,x)=>n+x[k],0)
function csv(name,rows){
 let keys=Object.keys(rows[0])
 assert.ok(rows.every(r=>keys.every(k=>Number.isFinite(r[k])||
  (typeof r[k]==='string'&&!/[,\r\n"]/.test(r[k])))))
 writeFileSync(new URL(name+'.csv',import.meta.url),[keys.join(','),...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n')+'\n')
}
assert.equal(runs.length,seeds.length*Object.keys(arms).length)
assert.equal(probes.length,seeds.length)
assert.equal(meals.length,seeds.length*3)
let results=[],trials=[],handovers=[],cases=[]
for(let seed of seeds){
 const p=get(probes,seed,undefined),control=get(runs,seed,'intact')
 assert.deepEqual([p.ticks,p.living,p.all.n,p.all.heard],[control.ticks,control.living,control.decisions,control.heard])
 for(let arm of Object.keys(arms)){
  const {motors,...row}=get(runs,seed,arm)
  results.push({...row,...Object.fromEntries(acts.map((label,i)=>[label,motors[i]]))})
 }
 for(let arm of ['intact','rules','noFoodBias']){
  let row=get(meals,seed,arm),ref=get(runs,seed,arm)
  assert.deepEqual([row.decisions,row.transfers,row.meals],[ref.decisions,ref.transfers,ref.motors[5]])
  handovers.push(row)
 }
 for(let [arm,r] of Object.entries(p.all.rows)){
  const {n,heard}=p.all
  trials.push({seed,arm,n,heard,flip:r.flip,voiceFlip:r.voiceFlip,meanMotorTV:around(r.tv/n,9),
   meanSoundTV:around(r.voiceTV/n,9),meanFoodProbability:around(r.foodMass/n,9),
   meanCallProbability:around(r.callProbability/n,9),meanEchoPerHearing:around(r.echoProbability/heard,9),
   nFirst200:p.early.n,flipFirst200:p.early.rows[arm].flip,nLater:p.mature.n,flipLater:p.mature.rows[arm].flip})
 }
 for(let [tick,variants] of Object.entries(p.example)){
  for(let [arm,[choice,chance]] of Object.entries(variants)){
   cases.push({seed,tick,watcher:tick==='118'?17:61,arm,choice,lastSeenProbability:chance})
  }
 }
}
csv('worlds',results);csv('decisions',trials);csv('transfers',handovers);csv('examples',cases)
for(let arm of Object.keys(arms)){
 let rows=runs.filter(r=>r.arm===arm),n=sum(rows,'decisions')
 console.log(arm,'survived',rows.filter(r=>r.living>0).length,'living',sum(rows,'living'),
  'actions',n,'transfers',sum(rows,'transfers'),'echo %',around(100*sum(rows,'echo')/sum(rows,'heard')))
}
for(let arm of Object.keys(probes[0].all.rows)){
 let rows=trials.filter(r=>r.arm===arm),n=sum(rows,'n')
 const percent=(key,base='n')=>around(100*sum(rows,key)/sum(rows,base),4)
 const mean=(key,base='n')=>around(100*rows.reduce((a,r)=>a+r[key]*r[base],0)/sum(rows,base),4)
 console.log(arm,n,sum(rows,'flip'),percent('flip'),mean('meanMotorTV'),percent('voiceFlip'),
   mean('meanSoundTV'),mean('meanEchoPerHearing','heard'),percent('flipFirst200','nFirst200'),percent('flipLater','nLater'))
}
for(let arm of ['intact','rules','noFoodBias']){
 const rows=meals.filter(r=>r.arm===arm)
 console.log(arm,...['transfers','unique','returned','deliveredMeals','meals'].map(k=>sum(rows,k)),Math.max(...rows.map(r=>r.maxChain)))
}
csv('demonstrations',seeds.flatMap(seed=>Object.values(get(probes,seed,undefined).local)))
csv('reinforcement',seeds.flatMap(seed=>Object.values(get(probes,seed,undefined).reinforced)))
const byAction=[]
for(let arm of Object.keys(probes[0].all.rows)){
 const rows=probes.map(p=>p.perAction[arm])
 for(let i=0;i<acts.length;i++){
  const records=rows.map(r=>r[i]),actual=probes.map(p=>p.perAction.intact[i])
  const full=sum(actual,'mass'),retained=sum(records,'retained'),lost=sum(records,'lost'),gained=sum(records,'gained')
  const alternative=sum(records,'mass')
  assert.ok(Math.abs(full+gained-lost-alternative)<1e-6)
  byAction.push({arm,action:acts[i],selected:sum(actual,'retained'),retained,halved:sum(records,'halved'),halvedAndChanged:sum(records,'halvedAndChanged'),expected:around(full),
   alternative:around(alternative),lost:around(lost),gained:around(gained),lostFraction:around(lost/full,7)})
 }
 const changed=byAction.filter(r=>r.arm===arm)
 assert.equal(sum(changed,'selected')-sum(changed,'retained'),sum(trials.filter(r=>r.arm===arm),'flip'))
 assert.ok(Math.abs(sum(changed,'lost')-probes.reduce((v,p)=>v+p.all.rows[arm].tv,0))<.001)
}
csv('actions',byAction)
