import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {World,DAY,YEAR,acts,callFutures} from '../attention/engine.mjs'
import {origin} from '../hearing/origin.mjs'
import {seeds as earlier} from '../hearing/observe.mjs'

export const seeds=[...earlier,...earlier.map(n=>n+1000)]
const old=readFileSync(new URL('../hearing/origins.csv',import.meta.url),'utf8').trim().split('\n').slice(1)
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function compare(trial,e){
 const [ref,...others]=trial.runs
 assert.equal(acts[ref.path[0].action],e.action)
 const rows=[]
 for(const [j,r] of others.entries()){
  assert.equal(acts[r.path[0].action],e.without)
  const at=k=>r.path.findIndex((p,i)=>!p.death&&!ref.path[i].death&&k(ref.path[i],p,i))
  const task=at((a,b,i)=>i>0&&a.action!==b.action),voice=at((a,b,i)=>i>0&&a.voice!==b.voice)
  const neighbor=at((a,b)=>b.others>0)
  for(const horizon of [DAY,2*DAY]){
   const stop=Math.min(horizon,r.path.length-1),a=ref.path[stop],b=r.path[stop]
   const alive=!a.death&&!b.death
   const dist=Math.hypot(a.x-b.x,a.y-b.y)
   const incomplete=stop<horizon
   const seen=x=>x<0||x>stop?'':x
   rows.push({seed:e.seed,being:e.being,tick:e.tick,source:e.source,previous:e.previous,tones:e.tones,
    prior:e.single?e.mixed?'both':'single':'mixed',action:e.action,without:e.without,
    arm:['ordinary','matched','alternate'][j],horizon,stop,reason:!incomplete?'complete':
      r.stop===e.tick+stop?'roster':'year',split:trial.split===null?'':seen(trial.split-e.tick),
    additional:b.extra,task:seen(task),voice:seen(voice),neighbor:seen(neighbor),
    firstDeath:a.death?a.tick-e.tick:'',otherDeath:b.death?b.tick-e.tick:'',
    meals:a.meals,otherMeals:b.meals,gather:a.gathered,otherGather:b.gathered,
    energy:alive?+(a.energy-b.energy).toFixed(5):'',health:alive?+(a.hp-b.hp).toFixed(5):'',
    distance:alive?+dist.toFixed(5):'',alive:+!a.death,otherAlive:+!b.death})
  }
 }
 return rows
}
export function observe(seed,limit=YEAR){
 const events=origin(seed,limit)
 if(earlier.includes(seed)&&limit===YEAR)
  assert.deepEqual(events.map(e=>Object.values(e).join(',')),old.filter(s=>s.startsWith(seed+',')))
 const w=new World(seed,null,16),ongoing=[],rows=[]
 let i=0
 while(w.beings.length&&w.t<limit){
  while(events[i]?.tick===w.t+1){
   const e=events[i++],trial=callFutures(w,e.being,'pair',true)
   ongoing.push({e,trial})
  }
  w.tick()
  for(let j=ongoing.length-1;j>=0;j--){
   const {e,trial}=ongoing[j]
   trial.step()
   if(w.t-e.tick>=2*DAY||w.t===limit||!w.beings.length){
    assert.ok(equal(w.save(),trial.runs[0].world.save()),'Unmodified branch lost the recorded trajectory')
    rows.push(...compare(trial,e));ongoing.splice(j,1)
   }
  }
 }
 assert.equal(rows.length,events.length*6)
 assert.equal(w.acoustics.shifted,events.length)
 return {world:{seed,ticks:w.t,living:w.beings.length,merged:w.acoustics.merged,
   known:w.acoustics.known,changes:events.length,mixed:events.filter(e=>!e.single).length},events,rows}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [dir,seed]=process.argv.slice(2)
 const r=observe(+seed)
 writeFileSync(join(dir,seed+'.json'),JSON.stringify(r),{flag:'wx'})
 console.log(seed,r.events.length)
}
