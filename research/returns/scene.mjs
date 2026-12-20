// No alternative is written into the world. Use the same collision physics
// and sense() as the engine on the current, pre-ecology-update scene.
import {World,YEAR,instrument,edit} from '../ablation.mjs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
export const seeds=Array.from({length:24},(_,i)=>2001+i)
export const kind=p=>p.act===4?'gather':p.act===5?'eat':'other'
export const fresh=()=>({n:0,selected:0,actual:0,opposite:0,around:0,alternative:0,
   days:0,seen:0,gathered:0,ate:0,energy:0,travel:0,died:0})
export const add=(a,b)=>{for(const k in b)a[k]=(a[k]??0)+b[k];return a}
const get=(obj,k)=>obj[k]??=fresh()
let s=edit(instrument(),'  let {a,recall,alternative}=choice',
  '  probe(this,b,place,d,choice,scores[15],l,near,ear,point);let {a,recall,alternative}=choice')
s=edit(s,'   b.food=null\n  }else if(a===7)','   eaten(b,b.e-oldE);b.food=null\n  }else if(a===7)')
const make=new Function('arm','tally','probe','eaten',s+';return World')
export function sight(w,b,angle,speed){
 const alt={x:b.x,y:b.y,id:b.id,vx:b.vx,vy:b.vy}
 w.move(alt,angle,speed)
 return Number(w.sense(alt).dist[0]<99)
}
export function survey(seed,verify=false){
 const rows={},open=new Map(),lives=new WeakMap()
 let count=0
 function probe(w,b,place,d,ch,p,l,near,ear,point){
  count++
  const life=lives.get(b)??{energy:0,travel:0}
  lives.set(b,life)
  const pending=open.get(b)
  if(pending){
   if(d[0]<99)pending.seen=1
   if(ch.a===4)pending.gathered=1
   if(ch.a===5)pending.ate=1
  }
  if(!place||b.food||d[0]<99)return
  const type=kind(place.p),who=place.p.source===b.id?'own':'social'
  const keys=[type+'-'+who,'all']
  const state={n:1,selected:Number(ch.a===15)}
  const theta=Math.atan2(place.p.y-b.y,place.p.x-b.x)
  const speed=(l.water?.18:.46)*(1-.5*l.h)*(b.hp/200+.5)
  for(const key of keys)add(get(rows,key),state)
  if(ch.a!==15)return
  const results=Array.from({length:8},(_,j)=>sight(w,b,theta+j*Math.PI/4,speed))
  const alt=w.alternateStep(b,ch.withoutPlace,near,speed,ear,point,place)
  const instant={actual:results[0],opposite:results[4],around:results.slice(1).reduce((a,b)=>a+b)/7,
   alternative:Number(w.sense({...alt,id:b.id}).dist[0]<99)}
  for(const key of keys)add(get(rows,key),instant)
  // First eligible return per being after the previous window closed.
  if(!pending&&w.t+20<=YEAR)open.set(b,{keys,t:w.t,travel:life.travel,energy:life.energy,seen:0,gathered:0,ate:0})
 }
 const W=make({},(w,b)=>{lives.get(b).travel+=Math.hypot(b.x-b.px,b.y-b.py)},probe,
   (b,gain)=>{lives.get(b).energy+=gain})
 const w=new W(seed,null,11),control=verify?new World(seed,null,11):null
 while(w.t<YEAR&&w.beings.length){
  w.tick();control?.tick()
  for(const [b,q] of open){
   const died=Number(b.hp<=0||b.age>=b.life)
   if(!died&&w.t-q.t<20)continue
   const life=lives.get(b)
   for(const k of q.keys)add(get(rows,k),{days:1,seen:q.seen,gathered:q.gathered,ate:q.ate,
    energy:life.energy-q.energy,travel:life.travel-q.travel,died})
   open.delete(b)
  }
 }
 assert.equal(open.size,0)
 if(control)assert.deepEqual(w.save(),control.save())
 return {seed,count,ticks:w.t,living:w.beings.length,rows}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const seed of process.argv.slice(2).map(Number))console.log(JSON.stringify(survey(seed,seed===2001)))
}
