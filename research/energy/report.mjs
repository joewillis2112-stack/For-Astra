import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {seeds} from './observe.mjs'
const [dir,option]=process.argv.slice(2)
const worlds=[],events=[],summary=[],within=[]
const bySeed={}
const count=(a,f)=>a.filter(f).length
const mean=(a,k)=>a.length?+(a.reduce((v,r)=>v+r[k],0)/a.length).toFixed(8):''
const rate=a=>a.length?count(a,r=>r.task==='Share')/a.length:null
const fields=['seed','being','tick','source','prior','energy','full','task','p','low','p30','high','p100','off','pOff','eaten']
for(const seed of seeds){
 const {world:w,decisions}=JSON.parse(readFileSync(join(dir,seed+'.json'),'utf8'))
 assert.equal(w.seed,seed)
 assert.ok(w.ticks===1600||!w.living)
 assert.equal(decisions.length,w.ready)
 assert.equal(count(decisions,r=>r.task==='Share'),w.moved)
 assert.equal(count(decisions,r=>r.prior&&r.eaten),w.completed)
 assert.equal(new Set(decisions.map(r=>r.being+'/'+r.tick)).size,w.ready)
 const cohort='choices-'+Math.floor(seed/100)
 bySeed[cohort]??=[]
 for(const r of decisions){
  assert.equal(r.seed,seed)
  assert.deepEqual(Object.keys(r),fields)
  assert.ok(!r.eaten||r.task==='Share'&&r.eaten>=r.tick)
  assert.ok(!r.prior||r.prior<r.tick)
  assert.ok(r.p30<=r.p100&&r.p100<=r.pOff&&r.p<=r.pOff)
  bySeed[cohort].push(r)
 }
 worlds.push(w)
 events.push(...decisions)
}
for(const sample of ['previous','fresh']){
 const a=events.filter(e=>(e.seed<18000)===(sample==='previous'))
 const keys=new Set(a.map(e=>e.seed+'/'+e.being))
 for(const key of keys){
  const all=a.filter(r=>r.seed+'/'+r.being===key)
  const high=all.filter(r=>r.full),low=all.filter(r=>!r.full)
  if(!low.length||!high.length)continue
  const {seed,being}=all[0]
  within.push({sample,seed,being,high:high.length,sentHigh:count(high,r=>r.task==='Share'),
   low:low.length,sentLow:count(low,r=>r.task==='Share'),difference:+(rate(high)-rate(low)).toFixed(8)})
 }
 for(const history of ['all','prior','other'])for(const energy of ['all','100plus','under100']){
  const group=a.filter(r=>(history==='all'||!!r.prior===(history==='prior'))&&
   (energy==='all'||!!r.full===(energy==='100plus')))
  const n=f=>count(group,f)
  summary.push({sample,history,energy,opportunities:group.length,islands:new Set(group.map(r=>r.seed)).size,
   sent:n(r=>r.task==='Share'),ate:n(r=>r.task==='Eat'),consumed:n(r=>r.eaten),
   p:mean(group,'p'),p30:mean(group,'p30'),p100:mean(group,'p100'),pOff:mean(group,'pOff'),
   sent30:n(r=>r.low==='Share'),sent100:n(r=>r.high==='Share'),
   enter:n(r=>r.low!=='Share'&&r.high==='Share'),exit:n(r=>r.low==='Share'&&r.high!=='Share'),
   gain:n(r=>r.task!=='Share'&&r.off==='Share'),loss:n(r=>r.task==='Share'&&r.off!=='Share')})
 }
}
for(const [name,rows] of Object.entries({worlds,...bySeed,within,summary})){
 const cols=Object.keys(rows[0]),path=new URL(name+'.csv',import.meta.url)
 const csv=[cols.join(','),...rows.map(r=>{
  assert.deepEqual(Object.keys(r),cols)
  assert.ok(Object.values(r).every(v=>v!=null&&!/[,\r\n"]/.test(v)))
  return cols.map(k=>r[k]).join(',')
 }),''].join('\n')
 if(option==='--check')assert.ok(readFileSync(path,'utf8')===csv,'Stale '+name)
 else writeFileSync(path,csv)
 console.log(name,rows.length)
}
