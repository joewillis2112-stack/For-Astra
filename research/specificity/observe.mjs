// Offline observer. State about past actions stays outside the simulated beings.
import {World,YEAR} from '../ablation.mjs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'

const d2=(p,q)=>(p.x-q.x)**2+(p.y-q.y)**2
export function nearest(b,t){
  let best=null,dist=Infinity
  for(const p of b.sites||[]){
    if(!p.local||t-p.local.last<2)continue
    const d=d2(b,p)
    if(d<=1.44&&d<dist){best=p;dist=d}
  }
  return best
}

export function substitute(b,p,t){
  let match=null,lag=Infinity,size=Infinity
  for(const q of b.sites){
    if(q.act!==p.act||!q.local||t-q.local.last<2||d2(p,q)<=5.76)continue
    const ratio=q.local.n/p.local.n,dt=Math.abs(p.local.last-q.local.last)
    const dn=Math.abs(q.local.n-p.local.n)
    if(ratio<.5||ratio>2||dt>10)continue
    if(dt<lag||dt===lag&&dn<size){match=q;lag=dt;size=dn}
  }
  return match
}

// The latest earlier matching motor at this event is selected first. Never
// search for a more convenient earlier visit if its comparison is missing.
export function sameMotor(steps,p,action,t){
  let local=null,away=null
  for(let i=steps.length-1;i>=0;i--){
    const a=steps[i]
    if(a.tick<p.at)break
    if(a.tick<=t-2&&a.action===action&&d2(a,p)<=1.44){local=a;break}
  }
  if(!local)return null
  let gap=Infinity
  for(let i=steps.length-1;i>=0;i--){
    const a=steps[i],dt=Math.abs(a.tick-local.tick)
    if(a.tick<local.tick-10)break
    if(dt>10||a.tick>t-2||a.action!==action||d2(a,p)<=5.76)continue
    if(dt<=gap){away=a;gap=dt}
  }
  return away?{inside:local.signal,insideTick:local.tick,outside:away.signal,outsideTick:away.tick,
    insideDistance:Math.sqrt(d2(local,p)),outsideDistance:Math.sqrt(d2(away,p))}:null
}

export const estimate=(m,t,tau)=>m?m.value*Math.exp(-(t-m.tick)/tau):0
export function advance(m,t,tau,alpha,signal){
  const before=estimate(m,t,tau)
  return {value:before+alpha*(signal-before),tick:t}
}

export function observe(seed,limit=YEAR){
  assert.ok(Number.isSafeInteger(seed)&&seed>=0&&seed<2**32)
  assert.ok(Number.isSafeInteger(limit)&&limit>0&&limit<=YEAR)
  const people=new Map(),entries=[]
  class Watched extends World{
    stepBeing(b,observer){
      if(!people.has(b.id))people.set(b.id,{steps:[],motor:[],events:[],lastTarget:null})
      super.stepBeing(b,observer)
    }
    placePrediction(b){
      const value=super.placePrediction(b),p=nearest(b,this.t),h=people.get(b.id)
      assert.equal(value,p?this.placeValue(b,p):null)
      if(!p)return value
      // Capture the actual object before a demonstration or new act can
      // replace it. The inputs below are all measured before acting.
      const q=substitute(b,p,this.t),land=this.location(b.x,b.y)
      const {dist}=this.sense(b)
      h.pending={p,row:{seed,tick:this.t,being:b.id,anchor:p.at,kind:p.act,source:p.source,
        x:b.x,y:b.y,centerX:p.x,centerY:p.y,previous:p.local.last,gap:this.t-p.local.last-1,
        samples:p.local.n,direct:Number(h.lastTarget===p),cameBy:b.action,local:value,
        base:b.base,energy:b.e/110,hp:b.hp/100,cold:b.cold,wet:b.wet,alone:b.alone,
        food:+!!b.food,ember:+!!b.ember,rain:+!!this.precip,water:+!!land.water,
        cave:+!!land.cave,height:land.h,cues:dist.map(d=>1/(1+d)),
        decoy:q?this.placeValue(b,q):null,
        ...(q?{otherAnchor:q.at,otherLast:q.local.last,otherSamples:q.local.n,
          separation:Math.sqrt(d2(p,q))}:{})}}
      return value
    }
    compareRecall(b,place,choice,scores,speed){
      super.compareRecall(b,place,choice,scores,speed)
      people.get(b.id).lastTarget=choice.a===15?place.p:null
    }
    learnPlaces(b,advantage,reward,test){
      const h=people.get(b.id),t=this.t,a=b.action,signal=Math.max(-1,Math.min(1,advantage))
      const tau=20*(3+12*b.g[1]),alpha=.04+.16*b.g[0]
      assert.equal(test!==null,!!h.pending)
      if(h.pending){
        const {p,row}=h.pending
        assert.equal(t,row.tick)
        assert.equal(test,row.local)
        Object.assign(row,{action:a,any:estimate(h.any,t,tau),same:estimate(h.motor[a],t,tau),
          signal,match:sameMotor(h.steps,p,a,t)})
        h.events.push([row,h.steps.length])
        entries.push(row)
        h.pending=null
      }
      // The present outcome can only inform later predictions.
      h.any=advance(h.any,t,tau,alpha,signal)
      h.motor[a]=advance(h.motor[a],t,tau,alpha,signal)
      h.steps.push({tick:t,x:b.px,y:b.py,action:a,signal})
      super.learnPlaces(b,advantage,reward,test)
    }
  }
  const w=new Watched(seed,null,12),control=new World(seed,null,12)
  for(const s of [w,control])while(s.t<limit&&s.beings.length)s.tick()
  assert.deepEqual(w.save(),control.save(),'observer changed the simulation')
  const f=w.experience
  assert.equal(entries.length,f.predictions)
  for(const [key,total] of [['local',f.loss],['zero',f.baseline]]){
    const sum=entries.reduce((v,r)=>v+(r.signal-(r[key]??0))**2,0)
    assert.equal(sum,total)
  }
  const living=new Set(w.beings.map(b=>b.id))
  let decisions=0
  for(const [id,h] of people){
    decisions+=h.steps.length
    for(const [r,i] of h.events){
      assert.equal(h.steps[i].tick,r.tick)
      if(r.tick+20>limit)continue
      const next=h.steps.slice(i+1,i+21)
      const died=!living.has(id)&&h.steps.at(-1).tick<=r.tick+20
      if(!died)assert.equal(next.length,20)
      Object.assign(r,{future:next.reduce((s,a)=>s+a.signal,0)/20,
        meals:next.filter(a=>a.action===5).length,gathers:next.filter(a=>a.action===4).length,
        died:+died,steps:next.length})
    }
  }
  return {summary:{seed,ticks:w.t,decisions,living:w.beings.length,births:w.serial-w.founders,
    deaths:w.deaths,reentries:f.predictions,returns:f.returns,redirects:f.redirects,
    loss:f.loss,zeroLoss:f.baseline,matched:1},entries}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [directory,...args]=process.argv.slice(2)
  assert.ok(directory&&args.length,'Supply an output directory and one or more seeds')
  for(const seed of args.map(Number)){
    const data=observe(seed)
    writeFileSync(join(directory,seed+'.json'),JSON.stringify(data),{flag:'wx'})
    console.log(seed,data.entries.length,'re-entries, replay matched')
  }
}
