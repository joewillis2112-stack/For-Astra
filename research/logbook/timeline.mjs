// Keep exact event keys. Detailed examples are searched separately from the short review.
import {acts} from '../ablation.mjs'
export function timeline(World,events){
  const gifts=new WeakMap()
  function note(w,topic,kind,being,source,detail){
    events.push({seed:w.seed,tick:w.t,topic,kind,being,source,detail})
  }
  return class extends World {
    stepBeing(b,observer){
      const food=b.food,prior=this.places.distinct
      super.stepBeing(b,observer)
      if(b.action===8){
        const child=this.beings.at(-1)
        note(this,'population','birth',b.id,child.id,'Child #'+child.id+' generation '+child.gen)
      }
      if(b.hp<=0||b.age>=b.life){
        note(this,'population','death',b.id,b.parent,'Age '+b.age+' generation '+b.gen)
      }
      if(b.action===7&&food&&!b.food){
        const old=gifts.get(food),key=old?.key??(this.t+'-'+b.id)
        note(this,'social','handoff',b.id,b.attention,'Item '+key+(old?.sender===b.attention?' returned to previous sender':''))
        gifts.set(food,{key,sender:b.id})
      }
      if(b.action===5&&gifts.has(food)){
        const {key,sender}=gifts.get(food)
        note(this,'food','consumed',b.id,sender,'Ate transferred item '+key)
      }
      const r=b.lastRecall
      if(r?.t===this.t)note(this,'learning','delayed',b.id,r.source,
        acts[r.a]+' instead of '+acts[r.without]+' after '+r.delay+' ticks. Chain '+r.chain.join(' > ')+(r.gone?' after loss':''))
      if(this.places.distinct>prior){
        const e=this.places.recent[0]
        note(this,'memory','arrival',b.id,e.source,'Event tick '+e.at+'. Alternative '+acts[e.alt.a]+' missed arrival.')
      }
    }
    recordSound(b,seq,choice){
      super.recordSound(b,seq,choice)
      if(!seq.fragment)return
      const kind=(seq.newTone?'novel':'known')+(choice.noFragment!==choice.a?'-changed':'-same')
      note(this,'calls',kind,b.id,seq.speaker,
        b.stream+' retained '+seq.fragment+'. '+acts[choice.a]+' vs '+acts[choice.noFragment])
    }
    finishHearing(b,seen){
      const prior=this.voices.changed
      super.finishHearing(b,seen)
      if(this.voices.changed>prior){
        const e=this.voices.effects[0]
        note(this,'calls','forecast',b.id,e.speaker,'Decision tick '+e.at+'. '+acts[e.a]+' vs '+acts[e.without])
      }
    }
    closeSearch(b,reason){
      const e=b.search
      super.closeSearch(b,reason)
      if(e.changed)note(this,'memory','reunion',b.id,e.other,'Step tick '+e.step+'. Alternate target #'+e.alternative)
    }
    heatTick(){
      const h=this.thermal,prior=h.caught
      super.heatTick()
      if(h.caught===prior)return
      for(const n of Object.values(h.nodes)){
        if(n.kind==='carried'&&n.ignited===this.t)
          note(this,'fire','ignition',n.who,0,'Ember #'+n.id+' placed at tick '+n.placed)
      }
    }
  }
}
