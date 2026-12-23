import {seeds} from './observe.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const read=name=>JSON.parse(readFileSync(join(process.argv[2],name+'.json')))
const runs=[],origins=[]
for(const seed of seeds){
 for(const version of [15,16]){
  const r=read(seed+'-'+version),w=r.world
  assert.deepEqual([w.seed,w.version,w.living],[seed,version,18+w.born-w.deaths])
  assert.ok(w.ticks===1600||!w.living)
  for(const e of r.rows)assert.ok(e.shifted<=e.known&&e.known<=e.merged&&e.merged<=e.changed&&e.split<=e.same)
  runs.push(r)
  if(version===15)continue
  const history=read(seed+'-prior'),changes=r.episodes.filter(e=>e.why==='effect')
  assert.equal(changes.length,history.length)
  for(const [i,e] of history.entries()){
   const r=changes[i]
   for(const k of ['seed','being','tick','source','previous','tones','action','without'])assert.equal(r[k],e[k])
   assert.equal(r.prior,e.single+e.mixed)
   assert.ok(e.firstTick<e.tick&&e.action!==e.without)
   origins.push(e)
  }
 }
}
for(const [name,rows] of Object.entries({worlds:runs.map(r=>r.world),errors:runs.flatMap(r=>r.rows),
 episodes:runs.flatMap(r=>r.episodes),origins})){
 const keys=Object.keys(rows[0]),url=new URL(name+'.csv',import.meta.url)
 const data=[keys.join(','),...rows.map(row=>{
  assert.deepEqual(Object.keys(row),keys)
  const out=keys.map(k=>row[k])
  assert.ok(out.every(v=>typeof v==='number'?Number.isFinite(v):typeof v==='string'&&!/[,"\n]/.test(v)))
  return out.join(',')
 })].join('\n')+'\n'
 if(process.argv.includes('--check'))assert.ok(readFileSync(url,'utf8')===data)
 else writeFileSync(url,data)
 console.log(name,rows.length)
}
