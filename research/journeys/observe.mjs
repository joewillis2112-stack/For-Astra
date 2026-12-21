// Offline hooks. Neither instrumentation nor branch state enters the live engine.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {World,YEAR,acts,edit} from '../ablation.mjs'

const state=new WeakMap()
const sum=(list,f)=>list.reduce((s,x)=>s+f(x),0)
const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8')
  .split('<script>')[1].split('const $=')[0]
let code=edit(source,'  let placeDelta,otherInput',`  capture(this,b,place,input,d)
  let placeDelta,otherInput`)
code=edit(code,'  let adjusted=scores.slice(0,this.motors),a=trial(scores)',`  let adjusted=scores.slice(0,this.motors)
  const forced=select(this,b,adjusted,temp)
  let a=trial(scores)
  if(forced==='return')a=15
  if(forced==='other'){
   const remaining=adjusted.slice()
   remaining[15]=-Infinity
   a=trial(remaining)
  }`)
function capture(w,b,place,input,d){
  const s=state.get(w)
  if(s.focus&&s.focus!==b.id)return
  s.pre=null
  if(!place)return
  const start=!b.trip||w.t-b.trip.last>20||place.p.at!==b.trip.at||place.p.source!==b.trip.source
  if(start)s.pre={place,input,d,prior:b.net.map(n=>n.v)}
}

// Selection never reads the draw. The pre-sampling scores are copied for
// the readout. The normal sampler still runs in both continuations.
function select(w,b,scores,temp){
  const s=state.get(w)
  if(s.focus&&b.id!==s.focus)return
  if(!s.pre)return
  Object.assign(s.pre,{scores,temp})
  if(s.sample&&!b.trip&&!s.mark){
    s.mark=proposal(w,b,s.pre)
    s.mark.rng=w.rng
  }
  if(w.t===s.at&&b.id===s.focus){
    const entry=proposal(w,b,s.pre)
    assert.deepEqual({...entry,rng:w.rng},s.expected)
    s.applied++
    return s.force
  }
}

function proposal(w,b,{place,input,d,prior,scores,temp}){
  // Keep the return option and the rest of the score computation intact.
  // In the comparison only the current destination inputs 20..36 are muted.
  const silent=scores.slice(),raw=scores.slice()
  for(const [i,n] of b.net.entries()){
    let v=.27*prior[i]
    for(let j=0;j<input.length;j++)if(j<20||j>=37)v+=n.w[j]*input[j]
    const change=n.v-Math.tanh(v)
    for(let j=0;j<silent.length;j++)silent[j]-=change*n.out[j]
  }
  w.pick(raw,0,w.motors,temp,.5)
  w.pick(silent,0,w.motors,temp,.5)
  const p=place.p
  return {seed:w.seed,tick:w.t,being:b.id,fromX:b.x,fromY:b.y,x:p.x,y:p.y,
    anchor:p.at,source:p.source,kind:p.act,distance:place.distance,strength:place.strength,
    value:place.value,rank:place.rank,options:place.contenders,body:input.slice(0,15),
    carrying:+!!b.food,visibleFood:+(d[0]<99),prob:raw[15],quiet:silent[15],cue:raw[15]-silent[15]}
}

const Offline=new Function('capture','select',code+';return World')(capture,select)
class Probe extends Offline{
  compareRecall(b,place,choice,scores,speed){
    super.compareRecall(b,place,choice,scores,speed)
    const s=state.get(this)
    if(s.focus&&s.focus!==b.id)return
    if(s.mark?.being===b.id&&s.mark.tick===this.t)s.actual=choice.a
    if(choice.a!==15||!s.pre)return
    const r=proposal(this,b,s.pre)
    assert.equal(r.prob,scores[15])
    s.trips.set(b.id+'/'+this.t,r)
  }
  tracePlace(b,...args){
    const s=state.get(this),p=this.places,n=p.arrived+p.ended
    super.tracePlace(b,...args)
    if(s.focus&&s.focus!==b.id)return
    // One decision may finish the old trip AND complete a new one.
    for(const e of p.recent.slice(0,p.arrived+p.ended-n)){
      const r=s.trips.get(b.id+'/'+e.start)
      assert.ok(r&&!r.reason)
      assert.deepEqual([r.x,r.y,r.anchor,r.source],[e.tx,e.ty,e.at,e.source])
      Object.assign(r,{reason:e.reason,end:e.end,steers:e.steps,steered:+e.finalStep})
    }
  }
  learnPlaces(b,advantage,reward,test){
    super.learnPlaces(b,advantage,reward,test)
    const s=state.get(this)
    if(s.focus&&s.focus!==b.id)return
    if(!s.people.has(b.id))s.people.set(b.id,[])
    const a=b.action,moving=a===0||a>=15||[1,2,3,12,13].includes(a)
    s.people.get(b.id).push({tick:this.t,x:b.x,y:b.y,a,reward,
      moved:Math.hypot(b.x-b.px,b.y-b.py),motion:moving?.14:0,
      maintenance:(a===6?.14:.24)+b.cold*.34+.004*b.net.length,
      energy:b.e,hp:b.hp,dead:+(b.hp<=0||b.age>=b.life)})
  }
}
function setup(w,extra={}){
  const s={trips:new Map(),people:new Map(),...extra}
  state.set(w,s)
  return s
}

export function outcome(line,r){
  const hit=line.find(a=>(a.x-r.x)**2+(a.y-r.y)**2<=1.44)
  return {reward:sum(line,a=>a.reward),meals:sum(line,a=>+(a.a===5)),gathers:sum(line,a=>+(a.a===4)),
    death:line.at(-1)?.dead||0,reach:+!!hit,charge:sum(line,a=>a.maintenance+a.motion)}
}

export function finish(r,steps,limit){
  const start=r.tick-steps[0].tick
  assert.equal(steps[start].a,15)
  if(!r.reason)Object.assign(r,{reason:'open',end:limit})
  const route=steps.slice(start,start+r.end-r.tick+1)
  assert.equal(route.at(-1).tick,r.end)
  const hours=route.slice(0,20),arrived=r.reason==='arrived'
  const effort=hours=>sum(hours,a=>a.maintenance+a.motion)
  assert.equal(outcome(route,r).reach,+arrived)
  const directed=sum(route,a=>+(a.a===15))
  if(r.reason!=='open')assert.equal(directed,r.steers)
  Object.assign(r,{steers:directed,duration:route.length,walk:sum(route,a=>a.moved),
    motion:sum(route,a=>a.motion),cost:effort(route),arrived:+arrived})
  for(const n of [20,40]){
    if(r.tick+n-1>limit)continue
    const parts=steps.slice(start,start+n),stats=outcome(parts,r)
    assert.ok(parts.length===n||stats.death)
    r['reward'+n]=stats.reward
    if(n===20)Object.assign(r,{cost20:effort(hours),arrive20:+(arrived&&route.length<=20),
      meals20:stats.meals,gather20:stats.gathers,death20:stats.death})
  }
  if(arrived&&r.end+20<=limit){
    const after=steps.slice(start+route.length,start+route.length+20)
    r.afterMeals=sum(after,a=>+(a.a===5))
    r.afterGather=sum(after,a=>+(a.a===4))
    r.afterDeath=+(route.at(-1).dead||after.at(-1)?.dead||0)
  }
  return r
}

function fork(snapshot,land,expected,force){
  const copy=Object.assign(Object.create(Probe.prototype),snapshot,{land})
  const s=setup(copy,{focus:expected.being,at:expected.tick,force,expected,applied:0})
  const random=[]
  for(let i=0;i<40;i++){
    if(copy.beings.length)copy.tick()
    random.push(copy.rng)
  }
  assert.equal(s.applied,1)
  const line=s.people.get(expected.being)
  assert.ok(line.length===40||line.at(-1).dead)
  assert.equal(line[0].a===15,force==='return')
  return {random,line}
}

function pair(snapshot,land,r,actual){
  const a=fork(structuredClone(snapshot),land,r,'return')
  const b=fork(snapshot,land,r,'other')
  const split=a.random.findIndex((x,i)=>x!==b.random[i])
  return {...r,actual,other:b.line[0].a,split:split<0?null:r.tick+split,
    first:a.line[0].reward-b.line[0].reward,
    return20:outcome(a.line.slice(0,20),r),other20:outcome(b.line.slice(0,20),r),
    return40:outcome(a.line,r),other40:outcome(b.line,r),
    pathA:a.line,pathB:b.line}
}

export function observe(seed,limit=YEAR,branches=seed>=8101){
  assert.ok(Number.isInteger(seed)&&seed>0&&Number.isInteger(limit)&&limit>=1&&limit<=YEAR)
  const w=new Probe(seed,null,12),s=setup(w),pairs=[]
  let eligible=0
  while(w.t<limit&&w.beings.length){
    s.sample=branches&&w.t%40===20&&w.t+40<=limit
    if(s.sample)eligible++
    const snapshot=s.sample?structuredClone(w.save()):null
    s.mark=null
    w.tick()
    if(s.mark)pairs.push(pair(snapshot,w.land,s.mark,s.actual))
  }
  const control=new World(seed,null,12)
  while(control.t<limit&&control.beings.length)control.tick()
  assert.deepEqual(w.save(),control.save(),'observer changed history')
  const trips=[...s.trips.values()].map(r=>finish(r,s.people.get(r.being),limit))
  const p=w.places,count=key=>trips.filter(r=>r.reason===key).length
  const totals={seed,ticks:w.t,living:w.beings.length,births:w.serial-w.founders,deaths:w.deaths,
    started:trips.length,arrived:count('arrived'),redirected:count('redirected'),faded:count('faded'),
    died:count('died'),open:count('open'),eligible,pairs:pairs.length,matched:1}
  assert.deepEqual([trips.length,totals.arrived,totals.redirected+totals.faded+totals.died,totals.open],
    [p.started,p.arrived,p.ended,w.beings.filter(b=>b.trip).length])
  assert.equal(sum(trips,r=>r.steers),w.experience.returns)
  for(const r of pairs){
    const line=s.people.get(r.being),i=r.tick-line[0].tick
    assert.equal(line[i].a,r.actual)
    if(r.actual===15||r.actual===r.other)
      assert.deepEqual(line.slice(i,i+40),r.actual===15?r.pathA:r.pathB)
  }
  return {totals,trips,pairs}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [folder,...seeds]=process.argv.slice(2)
  assert.ok(folder&&seeds.length)
  for(const seed of seeds.map(Number)){
    const w=observe(seed)
    writeFileSync(join(folder,seed+'.json'),JSON.stringify(w),{flag:'wx'})
    console.log(JSON.stringify(w.totals))
  }
}
