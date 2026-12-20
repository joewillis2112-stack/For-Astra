// Observer-only checks on what the being actually found during each day.
import {edit,instrument,YEAR,World} from '../ablation.mjs'
import {sight,add,kind} from './scene.mjs'
import assert from 'node:assert/strict'
let s=edit(instrument(),'  b.net.push(n)','  born(n);b.net.push(n)')
s=edit(s,'  let {a,recall,alternative}=choice',
 '  probe(this,b,place,d,choice.a,scores,l,near);let {a,recall,alternative}=choice')
const make=new Function('arm','tally','born','probe',s+';return World')
function trace(seed){
 const origin=new WeakMap(),source=new Map(),open=new Map(),decay=new WeakMap()
 const rows={},decisions={}
 let count=0,patch
 function born(n){decay.set(n,n.out.slice())}
 function end(b){
  const q=open.get(b)
  const {keys,stats}=q
  for(const key of keys)add(rows[key]??={},stats)
  open.delete(b)
 }
 function probe(w,b,place,d,a,scores,l,near){
  count++
  patch=near[0]?.[2]
  const q=open.get(b)
  if(q){
   const r=q.stats
   // A sensor fixed at the pre-step position in the actual evolving scene.
   if(!r.fixed&&w.sense(q.camera).dist[0]<99)r.fixed=1
   if(d[0]<99&&!r.seen){
    r.seen=1
    r.firstEmpty=Number(!q.stock[patch])
    r.fixedByFirst=r.fixed
   }
   if(a===4&&!r.gathered){
    r.gathered=1
    r.gatherEmpty=Number(!q.stock[patch])
    r.gatherExact=Number(patch===q.site)
   }
   if(a===5&&!r.ate){
    const i=origin.get(b.food)
    assert.ok(Number.isInteger(i))
    r.ate=1
    r.mealSame=Number(i===q.site)
    r.mealNear=Number(Math.hypot(w.land[i].x-q.p.x,w.land[i].y-q.p.y)<=1.2)
    r.mealEmpty=Number(!q.stock[i])
    r.mealViaShare=Number(!r.gathered)
   }
  }
  if(!place||b.food||d[0]<99)return
  const theta=Math.atan2(place.p.y-b.y,place.p.x-b.x)
  const speed=(l.water?.18:.46)*(1-.5*l.h)*(b.hp/200+.5)
  const toward=sight(w,b,theta,speed),away=sight(w,b,theta+Math.PI,speed)
  const label=toward===away?(toward?'both':'neither'):toward?'toward':'away'
  // Remove only reinforcement from the current readout, retaining decay.
  // Renormalizing p[j] * exp(-learned[j]/T) cancels the original denominator.
  const adjusted=scores.slice(0,w.motors)
  const temp=.56+b.g[2]*.44
  for(let j=0;j<w.motors;j++){
   let delta=0
   for(const n of b.net)delta+=(n.out[j]-decay.get(n)[j])*n.v
   adjusted[j]*=Math.exp(-delta/temp)
  }
  const counter=adjusted[15]/adjusted.reduce((x,y)=>x+y)
  add(decisions[label]??={},{n:1,selected:Number(a===15),intact:scores[15],passive:counter})
  if(a!==15||q||w.t+20>YEAR)return
  const p=place.p,type=kind(p),own=p.source===b.id
  const site=source.get(p.source+'-'+(p.at-Number(!own)))
  if(type!=='other')assert.ok(Number.isInteger(site))
  const stock=Uint8Array.from(w.cells,c=>Number(!!(c.food||c.fish)))
  const keys=[type+'-'+(own?'own':'social'),'all']
  const stats={days:1,seen:0,fixed:0,fixedByFirst:0,firstEmpty:0,gathered:0,gatherEmpty:0,gatherExact:0,
   ate:0,mealNear:0,mealSame:0,mealEmpty:0,mealViaShare:0,stocked:stock[site]??0,
   sightline:Number(place.distance<=(w.precip?4:6)&&w.visible(b.x,b.y,p.x,p.y)),died:0}
  open.set(b,{keys,p,site,stock,camera:{x:b.x,y:b.y,id:b.id},t:w.t,stats})
 }
 const W=make({},(w,b,tone,food)=>{
  for(const n of b.net){
   const wt=decay.get(n)
   for(let j=0;j<w.motors;j++)wt[j]*=.9998
  }
  if(b.action===4){
   assert.ok(Number.isInteger(patch))
   origin.set(b.food,patch)
   source.set(b.id+'-'+w.t,patch)
  }
  if(b.action===5)source.set(b.id+'-'+w.t,origin.get(food))
  const q=open.get(b)
  if(q){
   q.stats.died=Number(b.hp<=0||b.age>=b.life)
   if(q.stats.died||w.t===q.t+20)end(b)
  }
 },born,probe)
 const w=new W(seed,null,11)
 while(w.t<YEAR&&w.beings.length)w.tick()
 assert.equal(open.size,0)
 if(seed===2001||seed===3001){
  const control=new World(seed,null,11)
  while(control.t<YEAR&&control.beings.length)control.tick()
  assert.deepEqual(w.save(),control.save())
 }
 return {seed,count,ticks:w.t,living:w.beings.length,rows,decisions}
}
for(const seed of process.argv.slice(2).map(Number))console.log(JSON.stringify(trace(seed)))
