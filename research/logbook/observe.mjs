// Pure observer. Data lives outside each being. Never draw from the world RNG.
import assert from 'node:assert/strict'
import {World,acts,decisionReplay} from '../attention/engine.mjs'
import {timeline} from './timeline.mjs'
import {auditTick} from './trace.mjs'
import {topics,names} from './topics.mjs'

export function observe(seed,ticks,ledger=[],trace=null) {
  const events=[], seen=new Set(), items=new WeakMap()
  const m={generation:0,decisions:0,returns:0,gather:0,eat:0,calls:0,echo:0,novelChanged:0,
    earlyPartial:0,earlyNovel:0,earlyRetained:0,earlyNovelChanged:0,items:0,returned:0,consumed:0,shares:0}
  function example(topic,kind,w,b,detail,source=0){
    if(seen.has(kind))return
    seen.add(kind)
    events.push({topic,kind,tick:w.t,being:b.id,source,detail})
  }
  class Observed extends World {
    recordSound(b,seq,choice){
      super.recordSound(b,seq,choice)
      if(!seq.fragment)return
      const changed=choice.noFragment!==choice.a
      const detail=`Heard ${b.stream} from #${seq.speaker}. Retained ${seq.fragment}. Chose ${acts[choice.a]}. Without it, ${acts[choice.noFragment]}.`
      if(seq.newTone&&changed)m.novelChanged++
      if(this.t<=200){
        m.earlyPartial++
        if(seq.newTone)m.earlyNovel++
        if(changed)m.earlyRetained++
        if(seq.newTone&&changed)m.earlyNovelChanged++
      }
      example('calls',(seq.newTone?'New final sound':'Known final sound')+(changed?', action changed':', same action'),this,b,detail,seq.speaker)
    }
    stepBeing(b,observer){
      const food=b.food
      super.stepBeing(b,observer)
      const a=b.action
      m.decisions++
      m.generation=Math.max(m.generation,b.gen)
      if(b.tone>=0){
        m.calls++
        if(b.stream&&b.stream.at(-1)===b.tone.toString(16))m.echo++
      }
      if(a===4)m.gather++
      if(a===5){
        m.eat++
        if(items.has(food))m.consumed++
        example('food','Meal',this,b,'Ate '+(food.fish?'fish':'gathered food')+'.')
      }
      if(a===7&&food&&!b.food){
        assert.equal(this.byId.get(b.attention).food,food)
        m.shares++
        if(!items.has(food))m.items++
        if(items.get(food)===b.attention)m.returned++
        items.set(food,b.id)
        example('social','Handoff',this,b,'Transferred an item to #'+b.attention+'.',b.attention)
      }
      if(a===8){
        const child=this.beings.at(-1)
        m.generation=Math.max(m.generation,child.gen)
        example('population','Birth',this,b,'Parent of #'+child.id+' in generation '+child.gen+'.',child.id)
      }
      if(a===15)m.returns++
      if(a===18){
        const other=b.search?.other??this.searches.recent[0].other
        example('memory','Last sighting',this,b,'Stepped toward the last sighting of #'+other+'.',other)
      }
      if(b.lastRecall?.t===this.t)example('learning','Delayed imitation',this,b,
        `Chose ${acts[a]} after witnessing #${b.lastRecall.source} ${b.lastRecall.delay} ticks earlier.`,b.lastRecall.source)
      if(a===10&&b.shown)example('fire','Ember pickup',this,b,'Lifted an ember.')
    }
  }
  const Tracked=timeline(Observed,ledger)
  const w=new Tracked(seed,null,11), twin=new World(seed,null,11)
  m.peak=w.beings.length
  while(w.t<ticks&&w.beings.length){
    w.tick()
    if(trace===null)twin.tick()
    else auditTick(twin,trace)
    m.peak=Math.max(m.peak,w.beings.length)
    assert.equal(w.serial-w.deaths,w.beings.length)
    assert.equal(w.heatBalance().difference,0)
  }
  assert.deepEqual(w.save(),twin.save(),'Observer changed the saved world')
  const {study,places,voices,encounters,searches,listening,thermal}=w
  assert.equal(m.shares,encounters.shares)
  assert.equal(voices.heard,voices.completed+voices.lost+w.beings.reduce((n,b)=>n+(b.pendingCalls?.length||0),0))
  assert.equal(searches.started,searches.seen+searches.switched+searches.died+searches.elapsed+w.beings.filter(b=>b.search).length)
  assert.equal(thermal.carried,thermal.placed+thermal.failed+w.beings.filter(b=>b.ember).length)
  Object.assign(m,{ticks:w.t,living:w.beings.length,births:w.serial-w.founders,deaths:w.deaths,
    roots:new Set(w.beings.map(b=>b.root)).size,arrived:places.arrived,places:places.started,distinct:places.distinct,
    searches:searches.started,reunions:searches.seen,absent:searches.absent,
    demos:study.seen,changed:study.changed,delayed:study.later,relays:study.relays,
    heard:voices.heard,pairs:Object.values(listening.pairs).reduce((s,p)=>s+p.n,0),
    partial:listening.partial,novel:listening.novel,retained:listening.retained,forecast:voices.changed,
    sightings:encounters.sightings,familiar:encounters.familiar,recognition:encounters.changed,
    lightning:thermal.lightning,strikes:thermal.pyrite,carried:thermal.carried,placed:thermal.placed,
    failed:thermal.failed,caught:thermal.caught})
  for(const k of names)for(const field of Object.keys(topics[k].metrics)){
    assert.ok(Number.isSafeInteger(m[field])&&m[field]>=0,field)
  }
  return {seed,stop:m.living?'limit':'extinction',metrics:m,events}
}

// Reconstruct only the requested life on the intact trajectory, including its final tick.
export function inspect(seed,id,tick,version=11){
  if(![11,12,13,14,15,16,17].includes(version))throw Error('Unsupported replay version')
  const audit=decisionReplay(id,tick)
  const w=new audit.Model(seed,null,version),heard=new Map()
  let b,previous=0
  while(w.t<tick&&w.beings.length){
    b=w.beings.find(x=>x.id===id)
    w.tick()
    // The original object remains available on its final tick.
    b??=w.beings.find(x=>x.id===id)
    if(b?.stream){
      const sound=b.stream.at(-1)
      previous=heard.get(sound)??0
      heard.set(sound,previous+1)
    }
  }
  if(w.t!==tick)throw Error('Population extinct before this tick')
  if(tick===0)b=w.beings.find(x=>x.id===id)
  if(!b)throw Error('Being absent at the requested tick')
  return {seed,id,tick,decision:audit.frame?{...audit.frame,actionOrder:acts}:null,...(version>=14?{acquisition:b.held,lastMeal:b.lastMeal}:{}),...(version>=13?{watched:b.attention||0,attention:b.gaze.last}:{}),alive:w.beings.includes(b),parent:b.parent,generation:b.gen,age:b.age,
    action:tick&&b.age?acts[b.action]:null,x:b.x,y:b.y,energy:b.e,health:b.hp,
    stream:b.stream||'',speaker:b.speaker||0,previousHearingsOfLastSound:b.stream?previous:null,
    emitted:b.tone>=0?b.tone.toString(16):null,carryingFood:Boolean(b.food),rememberedPlaces:b.sites?.length||0}
}
