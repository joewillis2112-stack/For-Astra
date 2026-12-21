// Fork one movement only after both controllers chose return, with the
// same pre-step state, speed and draw. Keep all other beings and ticks.
import {World,YEAR} from '../ablation.mjs'
import assert from 'node:assert/strict'
function test(seed){
  let main,anchor=null,active=null
  const events=[],windows=[],data=new WeakMap()
  class Observed extends World{
    recordRedirect(b,place,choice){
      const event=super.recordRedirect(b,place,choice)
      if(!event||this!==main)return event
      events.push({seed,tick:this.t,being:b.id,gap:event.gap,selectedAt:place.p.at,originalAt:place.neutral.p.at,
        selectedValue:place.value,originalValue:place.neutral.value})
      if(!active&&!anchor&&this.t+40<=YEAR)anchor={tick:this.t,id:b.id,move:choice.otherHeading}
      return event
    }
    learnPlaces(b,advantage,reward,test){
      super.learnPlaces(b,advantage,reward,test)
      if(active&&active.id===b.id){
        const r=data.get(this)
        r.reward+=reward;r.ate+=Number(b.action===5);r.steps++
      }
    }
  }
  main=new Observed(seed,null,12)
  const previous=new World(seed,null,11)
  while(previous.t<YEAR&&previous.beings.length)previous.tick()
  while(main.t<YEAR&&main.beings.length){
    main.tick()
    if(!anchor)continue
    active=anchor;anchor=null
    const branch=Object.assign(Object.create(Observed.prototype),structuredClone(main.save()),{land:main.land})
    const other=branch.beings.find(b=>b.id===active.id)
    if(other)Object.assign(other,active.move)
    assert.equal(main.rng,branch.rng)
    for(const w of [main,branch])data.set(w,{reward:0,ate:0,steps:0})
    for(let t=1;t<=40;t++){
      for(const w of [main,branch])if(w.beings.length)w.tick()
      if(t!==20&&t!==40)continue
      const row={seed,tick:active.tick,id:active.id,follow:t}
      for(const [key,w] of [['learned',main],['prior',branch]]){
        const r=data.get(w),died=Number(!w.beings.some(b=>b.id===active.id))
        if(!died)assert.equal(r.steps,t)
        Object.assign(row,{[key+'Reward']:r.reward,[key+'Meals']:r.ate,[key+'Died']:died,[key+'Steps']:r.steps})
      }
      windows.push(row)
    }
    active=null
  }
  const {loss,baseline,first,recent,...counts}=main.experience
  assert.equal(events.length,counts.redirects)
  assert.ok(counts.redirects<=counts.both&&counts.both<=counts.returns&&counts.reranked<=counts.competed)
  if(seed===6001||seed===73421){
    const control=new World(seed,null,12)
    while(control.t<YEAR&&control.beings.length)control.tick()
    assert.deepEqual(main.save(),control.save())
  }
  return {summary:{seed,v11Ticks:previous.t,v11Living:previous.beings.length,v11Births:previous.serial-previous.founders,
    v12Ticks:main.t,v12Living:main.beings.length,v12Births:main.serial-main.founders,...counts,
    sumSquaredError:loss,zeroError:baseline},events,windows,first}
}
for(const seed of process.argv.slice(2).map(Number))console.log(JSON.stringify(test(seed)))
