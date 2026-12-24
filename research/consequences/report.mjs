import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {seeds} from './observe.mjs'
import {DAY,YEAR} from '../attention/engine.mjs'

const dir=process.argv[2],check=process.argv[3]==='--check'
const read=seed=>JSON.parse(readFileSync(join(dir,seed+'.json'),'utf8'))
const worlds=[],events=[],outcomes=[],summary=[],cases=[]
const key=r=>[r.seed,r.being,r.tick].join('/')
const arms=['ordinary','matched','alternate']
const seen=new Set()
for(const seed of seeds){
 const {world,events:found,rows}=read(seed)
 assert.equal(world.seed,seed)
 assert.equal(world.ticks,YEAR)
 assert.equal(found.length,world.changes)
 assert.equal(rows.length,found.length*6)
 worlds.push(world)
 for(const e of found){
  assert.equal(seed,e.seed)
  assert.ok(!seen.has(key(e)))
  seen.add(key(e))
  events.push(e)
  for(const horizon of [DAY,DAY*2]){
   const group={event:e,horizon}
   for(const arm of arms){
    const picks=rows.filter(r=>key(e)===key(r)&&r.arm===arm&&r.horizon===horizon)
    assert.equal(picks.length,1)
    const [r]=picks
    assert.ok(r.stop<=horizon&&r.stop>=0)
    assert.equal(r.reason=== 'complete',r.stop===horizon)
    for(const f of ['source','previous','tones','action','without'])assert.equal(r[f],e[f])
    for(const f of ['split','task','voice','neighbor','firstDeath','otherDeath'])
     assert.ok(r[f]===''||Number.isInteger(r[f])&&r[f]>=0&&r[f]<=r.stop)
    for(const f of ['energy','health','distance'])assert.equal(r[f]==='',!r.alive||!r.otherAlive)
    group[arm]=r
    outcomes.push(r)
   }
   cases.push(group)
  }
 }
}
const count=(a,p)=>a.filter(p).length
const islands=a=>new Set(a.map(e=>e.seed)).size
const delta=r=>Math.sign(r.meals-r.otherMeals)
for(const sample of ['previous','fresh']){
 for(const horizon of [DAY,DAY*2]){
  const all=cases.filter(g=>g.horizon===horizon&&(g.event.seed<16000)===(sample==='previous'))
  for(const set of ['full','paired','robust','mixed']){
   // Keep the complete and truncated episodes side by side in full.
   // Other sets require a common observation horizon.
   const paired=all.filter(g=>[g.matched,g.ordinary].every(r=>r.reason==='complete'))
   const robust=paired.filter(g=>g.alternate.reason==='complete')
   const groups={full:all,paired,robust,mixed:robust.filter(g=>g.event.single===0)}[set]
   for(const arm of arms){
    if(set==='paired'&&arm==='alternate')continue
    const r=groups.map(g=>g[arm])
    const n=f=>count(r,f)
    const live=r.filter(x=>x.alive&&x.otherAlive)
    const wander=r.filter(x=>[x.action,x.without].includes('Wander'))
    const meals=r.filter(x=>delta(x))
    summary.push({sample,horizon,set,arm,events:r.length,islands:islands(r),
     roster:n(x=>x.reason==='roster'),year:n(x=>x.reason==='year'),
     wander:wander.length,splitNow:n(x=>x.split===0),wanderSplit:count(wander,x=>x.split===0),
     ordinarySplit:n(x=>x.split!==''),extra:n(x=>x.additional>0),
     nextTask:n(x=>x.task!==''),nextVoice:n(x=>x.voice!==''),otherTask:n(x=>x.neighbor!==''),
     more:n(x=>delta(x)>0),less:n(x=>delta(x)<0),mealIslands:islands(meals),
     gathering:n(x=>x.gather!==x.otherGather),onlyAAlive:n(x=>x.alive&&!x.otherAlive),
     onlyBAlive:n(x=>!x.alive&&x.otherAlive),bothDead:n(x=>!x.alive&&!x.otherAlive),
     bothAlive:live.length,close:count(live,x=>x.distance<.1),far:count(live,x=>x.distance>=1),
     energyGap:count(live,x=>Math.abs(x.energy)>=5),hpGap:count(live,x=>Math.abs(x.health)>=5),
     sameSign:set==='full'||set==='paired'?'':count(groups,g=>delta(g[arm])!==0&&delta(g[arm])===delta(g[arm==='alternate'?'matched':'alternate']))})
   }
  }
 }
}
for(const [name,data] of Object.entries({worlds,events,outcomes,summary})){
 const fields=Object.keys(data[0]),file=new URL(name+'.csv',import.meta.url)
 const lines=data.map(row=>{
  assert.deepEqual(Object.keys(row),fields)
  for(const v of Object.values(row))assert.ok(v!=null&&!/[,\r\n"]/.test(v))
  return fields.map(k=>row[k]).join(',')
 })
 const text=[fields.join(','),...lines,''].join('\n')
 if(check)assert.ok(readFileSync(file,'utf8')===text,'Stale '+name)
 else writeFileSync(file,text)
 console.log(name,data.length)
}
