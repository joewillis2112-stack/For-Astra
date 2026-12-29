import {World,sightProbe,acts} from '../attention/engine.mjs'
import {seeds,extended} from './observe.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const [dir,arg]=process.argv.slice(2)
function measure(seed){
 const name=extended.includes(seed)?'extended':'episodes'
 const [header,...lines]=readFileSync(new URL(name+'.csv',import.meta.url),'utf8').trim().split('\n')
 const keys=header.split(',')
 const rows=lines.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[keys[i],v])))
  .filter(r=>+r.seed===seed&&r.end==='return').sort((a,b)=>a.last-b.last||a.being-b.being)
 const w=new World(seed,null,17)
 let old=[],spots=[],rain
 return rows.map(r=>{
  while(w.t<=+r.last){
   assert.ok(w.beings.length)
   rain=w.precip
   old=spots
   spots=w.beings.map(b=>({id:b.id,x:b.x,y:b.y,age:b.age,action:b.action}))
   w.tick()
  }
  // Rebuild both snapshots separately, independent of the replay's px and py.
  for(const b of spots)b.old=old.find(p=>p.id===b.id)
  const id=+r.being,b=spots.find(x=>x.id===id),p=sightProbe(w,id,spots,rain)
  assert.deepEqual(p.actual,r.next.split('|').map(Number).sort((a,b)=>a-b))
  assert.equal(+(rain!==w.precip),+r.rainChange)
  const moved=+(b.x!==b.old.x||b.y!==b.old.y)
  if(!moved)assert.deepEqual(p.subjectStill,p.actual)
  if(!+r.rainChange)assert.deepEqual(p.oldWeather,p.actual)
  return {seed,being:id,tick:+r.tick,seen:w.t,duration:+r.duration,action:acts[b.action],moved,
   ...Object.fromEntries(Object.entries(p).map(([key,ids])=>[key,ids.join('|')]))}
 })
}
if(arg&&arg!=='--check'){
 const rows=measure(+arg)
 writeFileSync(join(dir,arg+'.views'),JSON.stringify(rows),{flag:'wx'})
 console.log(arg,rows.length)
}else{
 const rows=[...seeds,...extended].flatMap(seed=>JSON.parse(readFileSync(join(dir,seed+'.views'))))
 assert.equal(rows.length,2324)
 const keys=Object.keys(rows[0])
 const csv=[keys.join(','),...rows.map(r=>keys.map(k=>r[k]).join(',')),''].join('\n')
 const url=new URL('boundary.csv',import.meta.url)
 if(arg==='--check')assert.ok(readFileSync(url,'utf8')===csv,'Stale sight comparisons')
 else writeFileSync(url,csv)
 for(const [name,filter] of [['year',r=>r.seed<19200],['extended',r=>r.seed>=19200],['all',()=>true]]){
  const a=rows.filter(filter)
  for(const [horizon,sub] of [['all',a],['5days',a.filter(r=>r.duration>=100)]]){
   const count=f=>sub.filter(f).length
   console.log(name,horizon,sub.length,'moved',count(r=>r.moved),'needed',count(r=>!r.subjectStill),
    'others',count(r=>!r.othersStill),'rain',count(r=>!r.oldWeather),'birth',count(r=>!r.withoutNewborns),
    'both',count(r=>!r.subjectStill&&!r.othersStill),'none',count(r=>r.subjectStill&&r.othersStill&&r.oldWeather&&r.withoutNewborns))
  }
 }
}
