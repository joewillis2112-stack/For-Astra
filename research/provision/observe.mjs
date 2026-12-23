import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {World,YEAR,foodReplay,acts} from '../attention/engine.mjs'

function oneItem(seed,r){
 const e=r.end,meal=e?.kind==='meal'
 return {seed,item:r.number,food:r.fish?'fish':'fruit',gather:r.start.tick,gatherer:r.start.id,attempts:r.tries.length,
  transfers:r.tries.filter(h=>h.sent).length,source:r.last?.id||0,received:r.last?.tick??'',acted:r.last?+r.last.after:'',
  being:r.owner,tick:e?.tick??'',end:e?.kind||'carried',seen:r.last?+r.last.seen:'',
  inView:meal?+e.inView:'',watched:meal?e.watched:'',damage:meal?+e.bad:'',gain:meal?e.gain:'',
  advantage:meal?e.advantage:'',watchChange:meal?e.change:'',senderChange:meal?e.senderChange:''}
}
export function ledger(seed,limit=YEAR){
 const earlier=new Map(),examples=[],meals=[]
 const stats={self:0,selfGood:0,selfBad:0,selfPositive:0,selfBy:0,selfUp:0,selfDown:0,offered:0}
 const track=foodReplay(r=>{
  const e=r.end
  if(r.last){
   const match=earlier.get(e.id)
   if(match)examples.push({r:match,arm:'self',pair:r.number})
   examples.push({r,arm:'received',pair:r.number})
   meals.push(r)
  }else{
   earlier.set(e.id,r)
   stats.self++
   if(r.tries.length)stats.offered++
   stats.selfGood+=+!e.bad
   stats.selfBad+=+e.bad
   stats.selfPositive+=+(e.advantage>0)
   stats.selfBy+=+(e.watched!==0)
   stats.selfUp+=+(e.change>0)
   stats.selfDown+=+(e.change<0)
  }
 })
 const w=new track.Model(seed,null,13)
 while(w.t<limit&&w.beings.length)w.tick()
 const totals={seed,ticks:w.t,living:w.beings.length,...track.totals,...stats}
 assert.equal(totals.eaten,stats.self+meals.length)
 assert.equal(totals.delivered,meals.length)
 assert.equal(totals.distinct,track.offers.filter(r=>r.last).length)
 assert.equal(totals.attempts,track.offers.reduce((n,r)=>n+r.tries.length,0))
 const items=track.offers.map(r=>oneItem(seed,r))
 const attempts=track.offers.flatMap(r=>r.tries.map((t,i)=>({seed,item:r.number,tick:t.tick,order:i+1,
  source:t.id,being:t.to,sent:+t.sent,alreadyActed:+t.after,seenBeforeEnd:+t.seen})))
 return {w,totals,items,attempts,examples}
}

// Fork before the meal. Mask just the policy gradient for this watcher and tick.
// The reward and its other uses, familiarity and decay all stay in place.
export function branch(w,e){
 let touched=0
 class Remove extends World{
  learnFocus(b,f,a){
   if(this.t===e.tick&&b.id===e.id){touched++;a=0}
   super.learnFocus(b,f,a)
  }
 }
 const copy=new Remove(w.seed,structuredClone(w.save()))
 const a=w.beings.find(b=>b.id===e.id),b=copy.beings.find(b=>b.id===e.id)
 const row={firstWatch:'',actualWatch:'',otherWatch:'',firstTask:'',actualTask:'',otherTask:'',split:'',follow:0}
 let real=0,other=0,alive=true,otherAlive=true
 function step(){
  if(copy.beings.length)copy.tick()
  const age=w.t-e.tick
  if(age===0){
   assert.equal(touched,1)
   assert.deepEqual([a.action,a.attention,a.gain],[5,e.watched,e.gain])
   assert.deepEqual([a.action,a.attention,a.e,a.hp,w.rng],[b.action,b.attention,b.e,b.hp,copy.rng])
  }else{
   if(alive&&otherAlive){
    if(row.firstWatch===''&&a.attention!==b.attention){
     row.firstWatch=age;row.actualWatch=a.attention;row.otherWatch=b.attention
    }
    if(row.firstTask===''&&a.action!==b.action){
     row.firstTask=age;row.actualTask=acts[a.action];row.otherTask=acts[b.action]
    }
   }
   if(alive&&a.action===5)real++
   if(otherAlive&&b.action===5)other++
  }
  if(row.split===''&&w.rng!==copy.rng)row.split=age
  alive=w.beings.includes(a);otherAlive=copy.beings.includes(b)
  row.follow=age
  if(age===20||age===40){
   row['meals'+age]=real;row['altMeals'+age]=other
   row['dead'+age]=+!alive;row['altDead'+age]=+!otherAlive
  }
 }
 return {step,row}
}
export function observe(seed,limit=YEAR){
 const {w,totals,items,attempts,examples}=ledger(seed,limit)
 const trial=new World(seed,null,13),active=[],probes=new Map()
 while(trial.t<w.t){
  for(const {r} of examples)if(r.end.tick===trial.t+1&&!probes.has(r.number)){
   const p=branch(trial,r.end)
   active.push(p);probes.set(r.number,p.row)
  }
  trial.tick()
  for(let i=active.length-1;i>=0;i--){
   const p=active[i];p.step()
   if(p.row.follow===40)active.splice(i,1)
  }
 }
 assert.deepEqual(w.save(),trial.save())
 const windows=examples.map(({r,arm,pair})=>{
  const row={arm,pair,...oneItem(seed,r),...probes.get(r.number)}
  for(const n of [20,40])for(const k of ['meals','altMeals','dead','altDead'])row[k+n]??=''
  return row
 })
 return {totals,items,attempts,windows}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [dir,...seeds]=process.argv.slice(2)
 for(const seed of seeds.map(Number)){
  const r=observe(seed)
  writeFileSync(join(dir,'food-'+seed+'.json'),JSON.stringify(r),{flag:'wx'})
  console.log(seed,r.totals.eaten,r.totals.delivered,r.windows.length)
 }
}
