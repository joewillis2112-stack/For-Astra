import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {arms,seeds} from './observe.mjs'
import {YEAR} from '../attention/engine.mjs'

const dir=process.argv[2],check=process.argv[3]==='--check'
const worlds=[],opportunities=[],decisions=[],summary=[],paired=[]
const sum=(a,k)=>a.reduce((n,r)=>n+r[k],0)
const count=(a,f)=>a.filter(f).length
const label=seed=>seed<17100?'first':'second'
for(const seed of seeds)for(const arm of arms){
 const {world:w,groups,events}=JSON.parse(readFileSync(join(dir,seed+'-'+arm+'.json'),'utf8'))
 assert.equal(w.seed,seed)
 assert.equal(w.arm,arm)
 assert.equal(w.born+18-w.deaths,w.living)
 assert.ok(!w.living||w.ticks===YEAR)
 for(const k of ['ready','external','moved','prior','back','completed','failed'])assert.equal(sum(groups,k),w[k])
 for(const e of events){
  assert.equal(e.seed,seed);assert.equal(e.arm,arm)
  assert.ok(e.tick>e.meal)
  assert.equal(e.action==='Share',!!e.item)
  assert.notEqual(e.item,e.priorItem)
  if(e.eaten)assert.ok(e.item&&e.eaten>=e.tick)
 }
 for(const g of groups){
  const a=events.filter(e=>e.line===g.line)
  assert.equal(a.length,g.prior)
  assert.equal(count(a,e=>e.item),g.back)
  assert.equal(count(a,e=>e.eaten),g.completed)
 }
 worlds.push(w);opportunities.push(...groups);decisions.push(...events)
}
for(const batch of ['first','second'])for(const arm of arms){
 const match=r=>label(r.seed)===batch&&r.arm===arm
 const cohort=worlds.filter(match)
 for(const line of ['all','same','other']){
  const select=r=>match(r)&&(line==='all'||line===r.line)
  const rows=opportunities.filter(select),events=decisions.filter(select),completed=events.filter(e=>e.eaten)
  const cols=['offers','occupied','failed','ready','moved','external','prior','back','completed']
  summary.push({batch,arm,line,...Object.fromEntries(cols.map(k=>[k,sum(rows,k)])),
   islands:new Set(completed.map(e=>e.seed)).size,correct:count(completed,e=>e.suspected===e.source),
   mistaken:count(completed,e=>e.suspected&&e.suspected!==e.source),unknown:count(completed,e=>!e.suspected),
   hurt:count(completed,e=>e.bad),noRecognition:count(completed,e=>e.noRecognition!=='Share'),
   noExamples:count(completed,e=>e.noExamples!=='Share')})
 }
 for(const alt of arms){
  if(!(['both-cue','both-bonus','cue-neither','bonus-neither','both-neither','neither-neutral'].includes(arm+'-'+alt)))continue
  const diff=cohort.map(w=>w.completed-worlds.find(b=>b.seed===w.seed&&b.arm===alt).completed)
  paired.push({batch,arm,without:alt,higher:count(diff,x=>x>0),equal:count(diff,x=>x===0),lower:count(diff,x=>x<0),
   difference:diff.reduce((n,d)=>n+d,0)})
 }
}
for(const [name,data] of Object.entries({worlds,opportunities,decisions,summary,paired})){
 const keys=Object.keys(data[0]),path=new URL(name+'.csv',import.meta.url)
 const body=[keys.join(','),...data.map(row=>{
  assert.deepEqual(Object.keys(row),keys)
  assert.ok(Object.values(row).every(v=>v!=null&&!/[,\n\r"]/.test(v)))
  return keys.map(k=>row[k]).join(',')
 }),''].join('\n')
 if(check)assert.ok(body===readFileSync(path,'utf8'),'Stale '+name)
 else writeFileSync(path,body)
 console.log(name,data.length)
}
