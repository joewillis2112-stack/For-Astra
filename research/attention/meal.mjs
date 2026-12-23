// Exploratory follow-up to one switch in steps.csv. Drop a single learning
// contribution. Keep the food, action, reward and all ordinary learning intact.
import {World,acts} from './engine.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const seed=11002,watcher=12,meal=73,decision=94
const person=w=>w.beings.find(b=>b.id===watcher)
function otherState(w){
 const state=w.save(),b=person(w)
 // The gallery and the watcher's scores are expected to differ. Keep
 // selected attention, contact histories, all bodies, minds and RNG.
 return JSON.stringify({...state,attending:undefined,beings:state.beings.map(o=>o!==b?o:{
  ...o,gaze:undefined,contacts:Object.fromEntries(Object.entries(o.contacts).map(([id,m])=>[id,{...m,focus:undefined}]))
 })})
}
function simulate(drop){
 let gathered
 class Probe extends World{
  learnFocus(b,f,advantage){
   if(b.id!==watcher||this.t!==meal)return super.learnFocus(b,f,advantage)
   assert.deepEqual([b.action,b.attention,b.food],[5,23,null])
   assert.ok(advantage>1&&b.gain>12)
   const before=b.gaze.weights.slice()
   super.learnFocus(b,f,advantage)
   if(drop==='all'||drop==='general')b.gaze.weights=before.map(x=>.9998*x)
   for(const q of f.options)if(q.id&&(drop==='all'||drop==='individual'||drop==='#'+q.id)){
    b.contacts[q.id].focus.value=q.personal
   }
  }
  stepBeing(b,observer){
   if(b.id===watcher&&this.t===meal)assert.equal(b.food,gathered)
   super.stepBeing(b,observer)
   if(b.id===watcher&&this.t===71){
    assert.equal(b.action,4)
    gathered=b.food
    assert.ok(gathered)
   }
  }
 }
 const w=new Probe(seed,null,13)
 const states=[]
 while(w.t<decision){
  w.tick()
  if(w.t===meal)assert.equal(acts[w.beings.find(b=>b.id===23).action],'Wander')
  if(w.t>=meal&&w.t<decision)states.push(otherState(w))
 }
 const b=person(w),event=b.gaze.last
 assert.equal(event.nearest,27)
 const [a,c]=[23,27].map(id=>event.options.find(o=>o.id===id))
 return {states,draw:[a.noise,c.noise,event.options[0].noise],row:{
  seed,being:watcher,tick:decision,meal,arm:drop,source:b.attention,action:acts[b.action],p23:a.p,p27:c.p,x:b.x,y:b.y
 }}
}
const natural=simulate('none')
const result=[natural.row]
for(const drop of ['all','general','individual','#23','#27']){
 const copy=simulate(drop)
 for(const [i,state] of copy.states.entries())assert.ok(state===natural.states[i],drop+' diverged at '+(meal+i))
 assert.deepEqual(copy.draw,natural.draw)
 result.push(copy.row)
}
assert.deepEqual(result.map(r=>r.source),[23,27,23,27,27,27])
assert.ok(result.every(r=>r.action==='Approach another'))
const file=new URL('meal.csv',import.meta.url)
const csv=[Object.keys(result[0]),...result.map(Object.values)].map(row=>row.join(',')+'\n').join('')
if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8'),csv)
else writeFileSync(file,csv)
console.log(csv.trim())
