import assert from 'node:assert/strict'
import {World,acts,DAY,decisionReplay,callFutures} from '../attention/engine.mjs'

export function follow(seed,being,tick,version,omit,horizon=2*DAY){
 assert.ok([11,12,13,14,15,16,17].includes(version),'Expected a model from v11 to v17')
 assert.ok(['pair','fragment'].includes(omit),'Select pair or fragment')
 assert.ok(Number.isSafeInteger(horizon)&&horizon>=0&&horizon<=2*DAY,'Expected 0 to 40 subsequent ticks')
 assert.ok(Number.isSafeInteger(tick)&&tick>=1&&tick+horizon<=8000,'Comparison must fit in ticks 1 to 8000')
 const track=decisionReplay(being,tick,tick)
 const history=new track.Model(seed,null,version)
 while(history.t<tick&&history.beings.length)history.tick()
 const f=track.frame,change=f?.cases.find(c=>c.code===omit)
 assert.ok(f,'No action for that being at that tick')
 assert.ok(change,'No such learned sound at this decision')
 const trial=callFutures(new World(seed,track.windowData.before),being,omit)
 const [ref,ordinary,matched]=trial.runs
 do{
  trial.step()
  if(history.t<ref.world.t)history.tick()
 }while(ref.world.beings.length&&ref.world.t<tick+horizon)
 assert.ok(JSON.stringify(ref.world.save())===JSON.stringify(history.save()),'World replay failed')
 assert.equal(acts[ref.path[0].action],f.cases[0].action)
 for(const alt of [ordinary,matched])assert.equal(acts[alt.path[0].action],change.action)
 const round=x=>+x.toFixed(4)
 const state=p=>({task:acts[p.action],meals:p.meals,gathered:p.gathered,
  losses:Object.fromEntries(Object.entries(p.losses).filter(([,v])=>v).map(([k,v])=>[k,round(v)])),
  recovery:round(p.recovered),
  ...(p.death?{died:p.tick,cause:p.death}:{energy:round(p.energy),health:round(p.hp),
    voice:p.voice<0?null:p.voice.toString(16)})})
 function compare(run){
  const end=run.path.length-1
  const first=fn=>{
   const i=run.path.findIndex((p,j)=>fn(ref.path[j],p,j))
   return i<0?null:i+tick
  }
  const snapshots=[...new Set([0,Math.min(DAY,end),end])].map(i=>{
   const a=ref.path[i],b=run.path[i]
   return {tick:i+tick,recorded:state(a),alternative:state(b),
    distance:a.death||b.death?null:round(Math.hypot(a.x-b.x,a.y-b.y))}
  })
  return {through:tick+end,stop:run.stop?'population changed':end===horizon?'complete':'recorded extinction',
   firstHarmDifference:first((a,b)=>Object.keys(a.losses).some(k=>a.losses[k]!==b.losses[k])),
   firstMealDifference:first((a,b)=>a.meals!==b.meals),
   firstLaterTaskDifference:first((a,b,i)=>i&&!a.death&&!b.death&&a.action!==b.action),
   firstOtherTaskDifference:first((a,b)=>!a.death&&!b.death&&b.others),
   ...(run===ordinary?{firstRandomStateDifference:trial.split}:{extraDraws:run.extra}),snapshots}
 }
 return {seed,being,tick,version,omit,horizon,verified:true,heard:f.ending,fragment:f.fragment||null,
  intervention:'Omit the selected learned score once. Both simulations keep learning. Shared draws end at the first population change.',
  ordinary:compare(ordinary),matched:compare(matched)}
}
