import {World,foodReplay,YEAR,acts} from '../attention/engine.mjs'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

function row(seed,version,r,h){
 const e=r.end,source=r.last.id
 assert.ok(h&&h.at>=r.last.tick&&h.at<=r.last.tick+1&&h.at<=e.tick)
 const correct=h.who===source
 return {seed,version,item:r.number,tick:e.tick,being:e.id,source,received:r.last.tick,noticed:h.at,
  watched:e.watched,kind:h.kind,candidates:h.count,inferred:h.who,correct:+correct,damage:+e.bad,
  advantage:e.advantage,change:h.change??'',senderChange:e.senderChange}
}

// Apply the proposed identification test to the original v13 history
// without supplying a sender, changing a score or consuming a random draw.
export function diagnose(seed,limit=YEAR){
 const clues=new Map(),previous=new WeakMap(),rows=[]
 const tr=foodReplay(r=>{if(r.last)rows.push(row(seed,13,r,clues.get(r.owner)))})
 class Shadow extends tr.Model{
  sense(b){
   const f=super.sense(b)
   if(b.food&&previous.get(b)!==b.food)clues.set(b.id,this.acquisition(b,f.attention))
   return f
  }
  stepBeing(b,observer){
   super.stepBeing(b,observer)
   previous.set(b,b.food)
  }
 }
 const w=new Shadow(seed,null,13)
 while(w.t<limit&&w.beings.length)w.tick()
 return {rows,totals:tr.totals}
}
export function paired(seed,limit=YEAR){
 const rows=[],credited=new Map(),pending=[]
 const tr=foodReplay(r=>{
  const h=r.end.clue
  if(!r.last){assert.equal(h.kind,'gathered');return}
  rows.push(row(seed,14,r,h))
  if(h.change)pending.push([r.owner+':'+h.who,r.end.tick])
 })
 class Silent extends World{learnMeal(b,value){super.learnMeal(b,0)}}
 const w=new tr.Model(seed,null,14),mute=new Silent(seed,null,14)
 const result={seed,ticks:0,muteTicks:0,living:0,muteLiving:0,births:0,muteBirths:0,
  firstWatch:'',being:'',watched:'',otherwise:'',linked:'',firstTask:'',actor:'',task:'',otherTask:'',split:''}
 while((w.t<limit&&w.beings.length)||(mute.t<limit&&mute.beings.length)){
  const same=!result.firstTask&&!result.split
  const active=same?w.beings.slice():[],alt=same?new Map(mute.beings.map(b=>[b.id,b])):null
  if(w.t<limit&&w.beings.length)w.tick()
  if(mute.t<limit&&mute.beings.length)mute.tick()
  if(same)for(const a of active){
   const b=alt.get(a.id)
   if(!result.firstWatch&&a.attention!==b.attention){
    const link=credited.get(a.id+':'+a.attention)||credited.get(a.id+':'+b.attention)
    Object.assign(result,{firstWatch:w.t,being:a.id,watched:a.attention,otherwise:b.attention,linked:link||''})
   }
   if(!result.firstTask&&a.action!==b.action)Object.assign(result,{firstTask:w.t,actor:a.id,task:acts[a.action],otherTask:acts[b.action]})
  }
  for(const [key,tick] of pending.splice(0))credited.set(key,tick)
  if(!result.split&&w.rng!==mute.rng)result.split=w.t
 }
 assert.equal(rows.length,tr.totals.delivered)
 const intact=new World(seed,null,14)
 while(intact.t<w.t)intact.tick()
 assert.deepEqual(w.save(),intact.save())
 const {gathered:ownMeals,...attribution}=w.attribution
 assert.equal(ownMeals+tr.totals.delivered,tr.totals.eaten)
 Object.assign(result,{ticks:w.t,muteTicks:mute.t,living:w.beings.length,muteLiving:mute.beings.length,
  births:w.serial-w.founders,muteBirths:mute.serial-mute.founders,...tr.totals,ownMeals,...attribution})
 return {rows,result}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [dir,...seeds]=process.argv.slice(2)
 for(const seed of seeds.map(Number)){
  const data=seed<13000?diagnose(seed):paired(seed)
  writeFileSync(join(dir,'links-'+seed+'.json'),JSON.stringify(data),{flag:'wx'})
  console.log(seed,data.rows.length,data.result?.firstWatch)
 }
}
