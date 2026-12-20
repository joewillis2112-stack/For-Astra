// Follow an unmodified v11 history. Start two independent continuations of
// the full world at the end of an eligible step. Only heading and movement
// change. All three paths then consume their own ordinary v11 draws.
import {World,YEAR,instrument,edit} from '../ablation.mjs'
import {kind} from './scene.mjs'
import assert from 'node:assert/strict'
const day=20
let s=edit(instrument(),'  let {a,recall,alternative}=choice',
 '  observe(this,b,d,choice.a,place,l);let {a,recall,alternative}=choice')
s=edit(s,'   b.food=null\n  }else if(a===7)','   eaten(this,b,b.e-oldE);b.food=null\n  }else if(a===7)')
const make=new Function('arm','tally','observe','eaten',s+';return World')
const blank=()=>({seen:0,first:21,gather:0,ate:0,energy:0,travel:0,died:0,steps:0})
function run(seed){
 const confirm=seed>=3001,history=new WeakMap()
 let window=null,anchor=null,records=[],count=0,live
 const data=new WeakMap()
 function observe(w,b,d,a,place,l){
  if(w===live){
   count++
   const path=history.get(b)??[]
   path.push([b.x,b.y])
   if(path.length>day+1)path.shift()
   history.set(b,path)
  }
  if(window){
   if(b.id!==window.id)return
   const r=data.get(w)
   r.steps++
   if(d[0]<99&&!r.seen){r.seen=1;r.first=w.t-window.tick}
   if(a===4)r.gather=1
   if(a===5)r.ate=1
   return
  }
  if(anchor||w!==live||a!==15||b.food||d[0]<99||w.t>YEAR-day)return
  const theta=Math.atan2(place.p.y-b.y,place.p.x-b.x)
  const speed=(l.water?.18:.46)*(1-.5*l.h)*(b.hp/200+.5)
  const move=dir=>{
   const p={x:b.x,y:b.y,vx:b.vx,vy:b.vy,id:b.id,dir}
   w.move(p,dir,speed)
   return p
  }
  // The path control needs no information about eating or gathering.
  const [[x,y]]=history.get(b)
  const back=x===b.x&&y===b.y?b.dir:Math.atan2(y-b.y,x-b.x)
  anchor={seed,id:b.id,tick:w.t,type:kind(place.p),own:Number(place.p.source===b.id),
   age:w.t-place.p.at,distance:place.distance,energy:b.e,fromX:b.x,fromY:b.y,
   ...(confirm?{back:move(back)}:{}),toward:move(theta),away:move(theta+Math.PI),straight:move(b.dir)}
 }
 const W=make({},(w,b)=>{
  if(window&&b.id===window.id)data.get(w).travel+=Math.hypot(b.x-b.px,b.y-b.py)
 },observe,(w,b,gain)=>{if(window&&b.id===window.id)data.get(w).energy+=gain})
 live=new W(seed,null,11)
 function fork(p){
  const w=Object.create(W.prototype)
  Object.assign(w,structuredClone(live.save()),{land:live.land})
  const b=w.beings.find(b=>b.id===window.id)
  if(b)Object.assign(b,p)
  assert.equal(w.rng,live.rng)
  return w
 }
 while(live.t<YEAR&&live.beings.length){
  live.tick()
  if(!anchor)continue
  window=anchor;anchor=null
  const {toward,away,straight,back,fromX,fromY,...entry}=window
  const b=live.beings.find(b=>b.id===window.id)
  if(b)for(const k of Object.keys(toward))assert.equal(b[k],toward[k])
  const worlds={toward:live,away:fork(away),straight:fork(straight)}
  if(confirm)worlds.back=fork(back)
  for(const [name,w] of Object.entries(worlds)){
   const p=window[name],r=blank()
   r.travel=Math.hypot(p.x-fromX,p.y-fromY)
   data.set(w,r)
  }
  for(let j=0;j<day;j++)for(const w of Object.values(worlds))if(w.beings.length)w.tick()
  for(const [name,w] of Object.entries(worlds)){
   const r=data.get(w)
   r.died=Number(!w.beings.some(q=>q.id===entry.id))
   if(!r.died)assert.equal(r.steps,day)
   records.push({...entry,name,...r})
  }
  window=null
 }
 if(seed===2001||seed===3001){
  const original=new World(seed,null,11)
  while(original.t<YEAR&&original.beings.length)original.tick()
  assert.deepEqual(live.save(),original.save())
 }
 return {seed,count,ticks:live.t,living:live.beings.length,records}
}
for(const seed of process.argv.slice(2).map(Number))console.log(JSON.stringify(run(seed)))
