import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {seeds,extended} from './observe.mjs'
import {DAY,YEAR} from '../attention/engine.mjs'
const [dir,mode]=process.argv.slice(2)
const worlds=[],episodes=[],summary=[]
const count=(rows,f)=>rows.filter(f).length
const sum=(rows,k)=>rows.reduce((s,r)=>s+r[k],0)
for(const seed of [...seeds,...extended]){
 const {world:w,rows}=JSON.parse(readFileSync(join(dir,seed+'.json'),'utf8'))
 assert.equal(w.seed,seed)
 assert.ok(w.ticks===(extended.includes(seed)?5*YEAR:YEAR)||!w.living)
 assert.equal(w.actions,w.visible+w.unseen)
 assert.equal(w.unseen,w.short+sum(rows,'duration'))
 assert.equal(rows.length,w.episodes)
 const last=new Map()
 for(const r of rows.slice().sort((a,b)=>a.tick-b.tick)){
  assert.equal(seed,r.seed)
  assert.equal(r.last-r.tick+1,r.duration)
  assert.ok(r.duration>=DAY&&r.last<=w.ticks)
  const prev=last.get(r.being)
  if(prev)assert.ok(prev.end!=='death'&&r.tick>prev.last+1)
  last.set(r.being,r)
  assert.equal(!!r.cause,r.end==='death')
  assert.equal(!!r.next,['return','first'].includes(r.end))
  if(r.next)assert.equal(r.end==='return',!!r.previous)
  if(r.end==='open')assert.equal(r.last,w.ticks)
  assert.ok(r.displacement<=r.length+.00001)
 }
 worlds.push(w);episodes.push(...rows)
}
for(const group of ['first','second','year','extended']){
 const rows=episodes.filter(r=>extended.includes(r.seed)?group==='extended':group==='year'||(r.seed<19100?'first':'second')===group)
 for(const end of ['return','first','death','open']){
  const a=rows.filter(r=>r.end===end),n=f=>count(a,f)
  const times=a.map(r=>r.duration).sort((x,y)=>x-y)
  const middle=(times[Math.floor((a.length-1)/2)]+times[Math.floor(a.length/2)])/2
  summary.push({group,end,episodes:a.length,islands:new Set(a.map(e=>e.seed)).size,
   individuals:new Set(a.map(e=>e.seed+'-'+e.being)).size,
   ticks:sum(a,'duration'),median:a.length?middle:'',longest:times.at(-1)??'',startedVisible:n(e=>e.previous),
   sameWitness:n(e=>e.common),watched:n(e=>e.attention),newborn:n(e=>e.newChild),
   weather:n(e=>e.rainChange),solo:n(e=>e.alone),sawSomeone:n(e=>e.near),heard:n(e=>e.input),
   reached:n(e=>e.received),noContact:n(e=>!e.input&&!e.received&&!e.near),
   ate:n(e=>e.meals),meals:sum(a,'meals'),births:sum(a,'births')})
 }
}
for(const [name,data] of Object.entries({worlds,episodes:episodes.filter(r=>r.seed<19200),
 extended:episodes.filter(r=>r.seed>=19200),summary})){
 const keys=Object.keys(data[0]),url=new URL(name+'.csv',import.meta.url)
 const body=[keys.join(','),...data.map(r=>{
  assert.deepEqual(Object.keys(r),keys)
  assert.ok(Object.values(r).every(v=>v!=null&&!/[,\r\n"]/.test(v)))
  return keys.map(k=>r[k]).join(',')
 }),''].join('\n')
 if(mode==='--check')assert.ok(readFileSync(url,'utf8')===body,'Stale '+name)
 else writeFileSync(url,body)
 console.log(name,data.length)
}
