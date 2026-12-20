// Two deliberately selected contrasts. Rebuild their exact positions from
// the original history and sweep the subsequent world random stream.
import {World,edit,instrument} from '../ablation.mjs'
import assert from 'node:assert/strict'
const seed=3018,id=24,anchors=[445,566],trials=192
let s=edit(instrument(),'  let {a,recall,alternative}=choice',
 '  probe(this,b,place,d,choice.a,l);let {a,recall,alternative}=choice')
const make=new Function('arm','tally','probe',s+';return World')
const shard=Number(process.argv[2]??0),parts=Number(process.argv[3]??1)
const path=[]
let live,current,measurement=null
const cases=new Map()
function probe(w,b,place,d,a,l){
 if(b.id!==id)return
 if(w!==live){
  if(d[0]<99&&!measurement.first)measurement.first=w.t-current.tick
  if(a===5&&!measurement.meal)measurement.meal=w.t-current.tick
  return
 }
 path.push([b.x,b.y])
 if(!anchors.includes(w.t))return
 assert.equal(a,15);assert.ok(!b.food&&d[0]===99)
 const [x,y]=path.at(-21)
 const dir=Math.atan2(place.p.y-b.y,place.p.x-b.x),speed=(l.water?.18:.46)*(1-.5*l.h)*(b.hp/200+.5)
 function move(dir){
  const c={x:b.x,y:b.y,id,vx:b.vx,vy:b.vy,dir}
  w.move(c,dir,speed)
  return c
 }
 current={tick:w.t,at:place.p.at,source:place.p.source,act:place.p.act,
  moves:{toward:move(dir),away:move(dir+Math.PI),straight:move(b.dir),
   back:move(x===b.x&&y===b.y?b.dir:Math.atan2(y-b.y,x-b.x))}}
}
const W=make({},null,probe)
live=new W(seed,null,11)
while(live.t<anchors.at(-1)){
 live.tick()
 if(anchors.includes(live.t)){
  const b=live.beings.find(b=>b.id===id)
  for(const [k,v] of Object.entries(current.moves.toward))assert.equal(b[k],v)
  cases.set(live.t,{...current,state:structuredClone(live.save())})
 }
}
assert.equal(cases.size,2)
const control=new World(seed,null,11)
while(control.t<live.t)control.tick()
assert.deepEqual(live.save(),control.save())
for(const c of cases.values()){
 current=c
 for(let j=shard;j<=trials;j+=parts){
  const rng=j===0?c.state.rng:(c.state.rng+Math.imul(j,2654435761))>>>0
  for(const [name,movement] of Object.entries(c.moves)){
   const w=Object.assign(Object.create(W.prototype),structuredClone(c.state),{land:live.land,rng})
   const b=w.beings.find(b=>b.id===id)
   Object.assign(b,movement)
   measurement={seed,id,tick:c.tick,at:c.at,source:c.source,act:c.act,j,rng,name,first:0,meal:0,died:0}
   for(let k=1;k<=40;k++){
    w.tick()
    if(!w.beings.includes(b)){measurement.died=k;break}
   }
   console.log(JSON.stringify(measurement))
  }
 }
}
