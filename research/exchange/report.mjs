import {arms,seeds} from './observe.mjs'
import {fresh} from './fragments.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const dir=process.argv[2],check=process.argv.includes('--check')
const read=name=>JSON.parse(readFileSync(join(dir,name+'.json')))
const runs=seeds.flatMap(seed=>arms.map(arm=>{
 const r=read(seed+'-'+arm)
 assert.equal(r.world.seed,seed)
 assert.equal(r.world.arm,arm)
 assert.equal(r.world.living,18+r.world.born-r.world.deaths)
 return r
}))
const studies=[...seeds,...fresh].map(seed=>read(seed+'-fragment'))
const effects=seeds.flatMap(seed=>read(seed+'-probe'))
const events=runs.flatMap(r=>r.events)
const sum=(rows,k)=>rows.reduce((n,r)=>n+r[k],0)
const count=(rows,fn)=>rows.filter(fn).length
const compact=v=>typeof v==='number'&&!Number.isInteger(v)?+v.toFixed(9):v
function save(name,rows){
 const fields=Object.keys(rows[0])
 const csv=[fields.join(','),...rows.map(r=>{
  assert.deepEqual(Object.keys(r),fields)
  return fields.map(k=>{
   const v=compact(r[k])
   assert.ok(typeof v==='number'?Number.isFinite(v):typeof v==='string'&&!/[,\n"]/.test(v))
   return v
  }).join(',')
 })].join('\n')+'\n'
 const path=new URL(name+'.csv',import.meta.url)
 if(check)assert.ok(readFileSync(path,'utf8')===csv,'Stale '+name)
 else writeFileSync(path,csv)
 console.log(name,rows.length)
}
const groups=[140,141,142],windows=[],comparisons=[]
for(const arm of arms)for(const group of groups.slice(0,2)){
 const own=r=>Math.floor(r.seed/100)===group
 const worlds=runs.map(r=>r.world).filter(w=>own(w)&&w.arm===arm)
 assert.equal(worlds.length,12)
 const control=worlds.map(w=>runs.find(r=>r.world.seed===w.seed&&r.world.arm==='v14').world)
 for(const metric of ['external','injury','living','born','moved']){
  const d=worlds.map((w,i)=>w[metric]-control[i][metric])
  comparisons.push({group,arm,metric,total:sum(worlds,metric),baseline:sum(control,metric),
   higher:count(d,x=>x>0),lower:count(d,x=>x<0),same:count(d,x=>x===0)})
 }
 for(const limit of [20,40,1600]){
  const e=events.filter(r=>r.arm===arm&&own(r)&&r.lag<=limit)
  const eaten=e.filter(r=>r.consumed)
  windows.push({group,arm,limit,available:e.length,ready:sum(e,'eligible'),expected:sum(e,'chance'),
   sent:sum(e,'sent'),selfGathered:count(e,r=>r.own===1),eaten:eaten.length,injuries:sum(eaten,'damage'),
   worlds:new Set(eaten.map(r=>r.seed)).size,pairs:new Set(eaten.map(r=>[r.seed,...[r.being,r.source].sort((a,b)=>a-b)].join('-'))).size})
  if(limit===1600)assert.equal(eaten.length,sum(worlds,'reversedMeals'))
 }
}
const sounds=runs.flatMap(r=>r.sounds),growth=studies.flatMap(r=>r.rows)
for(const seed of seeds){
 const s=sounds.filter(r=>r.seed===seed),g=growth.filter(r=>r.seed===seed)
 assert.equal(sum(s,'fragment'),sum(g,'changed'))
 assert.equal(sum(s.filter(r=>r.type==='newTone'),'heard'),sum(g.filter(r=>r.novel),'heard'))
 assert.equal(sum(s.filter(r=>r.type==='newPair'),'heard'),sum(g.filter(r=>!r.novel),'heard'))
}
assert.equal(effects.length,count(events,r=>r.arm==='v15'&&r.eligible))
save('worlds',runs.map(r=>r.world))
save('paired',comparisons)
save('windows',windows)
save('reverse',events)
save('influences',effects)
save('hearing',sounds)
save('samples',runs.flatMap(r=>r.samples))
save('fragments',growth)
save('episodes',studies.flatMap(r=>r.examples))
save('family',seeds.map(seed=>read(seed+'-family')))
