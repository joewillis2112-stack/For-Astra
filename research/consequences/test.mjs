import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World,callFutures,acts,census} from '../attention/engine.mjs'
import {tables,find} from '../logbook/catalog.mjs'
import {follow} from './follow.mjs'

const json=JSON.stringify
function beforeCall(){
 const w=new World(15107,null,16)
 while(w.t<112)w.tick()
 return w
}
test('no omission keeps all full states and random draws exact through day two',()=>{
 const w=beforeCall(),trial=callFutures(w,24,'none',true)
 for(let i=0;i<=40;i++){
  trial.step()
  w.tick()
  if([0,20,40].includes(i))for(const r of trial.runs){
   assert.ok(json(w.save())===json(r.world.save()))
   assert.equal(r.extra,0)
  }
 }
 assert.equal(trial.split,null)
 assert.throws(()=>trial.step(),/complete/)
})
test('removing one learned pair changes movement while matched draws largely close the gap',()=>{
 const w=beforeCall(),start=json(w.save()),trial=callFutures(w,24,'pair',true)
 for(let i=0;i<=40;i++)trial.step()
 const [a,b,c,d]=trial.runs.map(r=>r.path)
 assert.equal(json(w.save()),start)
 assert.deepEqual([a,b,c,d].map(path=>acts[path[0].action]),['Wander',...Array(3).fill('Approach food')])
 assert.equal(trial.split,113)
 assert.ok(a[40].energy-b[40].energy>10)
 assert.ok(Math.abs(a[40].energy-c[40].energy)<.03)
 assert.equal(c[40].extra,2)
 for(const path of [a,b,c,d]){
  const first=w.beings.find(b=>b.id===24)
  for(const p of path){
   const predicted=first.hp+p.recovered-Object.values(p.losses).reduce((x,y)=>x+y,0)
   assert.ok(Math.abs(predicted-p.hp)<1e-8)
  }
 }
})
test('a fragment can be isolated, a missing influence cannot, and the length is bounded',()=>{
 const x=follow(14001,19,99,15,'fragment',0)
 assert.equal(x.fragment,'56')
 assert.equal(x.matched.snapshots.length,1)
 const turn=x.matched.snapshots[0]
 assert.equal(turn.recorded.task,'Approach mineral')
 assert.equal(turn.alternative.task,'Rest')
 assert.throws(()=>follow(14001,19,99,15,'pair',1),/No such/)
 assert.throws(()=>follow(14001,19,99,15,'fragment',41),/0 to 40/)
})
test('a roster change censors shared draws even if the subject is alive',()=>{
 const p=follow(15006,19,194,16,'pair')
 assert.equal(p.matched.through,232)
 assert.equal(p.matched.stop,'population changed')
 assert.equal(p.ordinary.through,234)
 assert.ok(p.matched.snapshots.at(-1).distance!=null)
})
test('two cohorts include every decision, truncated comparisons and both matching schemes',()=>{
 const data=tables().filter(t=>t.study==='consequences')
 const get=name=>data.find(t=>t.path.endsWith('/'+name+'.csv')).data
 const events=get('events'),rows=get('outcomes'),summary=get('summary')
 assert.equal(events.length,268)
 assert.equal(get('worlds').length,32)
 assert.equal(rows.length,events.length*6)
 for(const being of [27,9,33,1,24])assert.ok(find({study:'consequences',seed:'15107',tick:'113',being:String(being)},[],data).length)
 const fresh=rows.filter(r=>+r.seed>=16000&&r.arm==='matched'&&r.horizon==='40')
 assert.equal(fresh.filter(r=>r.reason==='roster').length,40)
 const set=summary.find(r=>r.sample==='fresh'&&r.set==='paired'&&r.horizon==='40'&&r.arm==='matched')
 assert.equal(+set.events,fresh.filter(r=>r.reason==='complete').length)
 assert.deepEqual([set.more,set.less],['15','22'])
})
test('the live viewer respects elapsed history, and examples scrub and return without advancing the world',()=>{
 const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
 const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
 const world=new World(15107,null,16),book=census(world)
 while(world.t<113)world.tick(book)
 const old=json([world.save(),book])
 const elements=new Map(),$=k=>elements.get(k),noop=()=>{}
 function parse(html){
  for(const [,id] of html.matchAll(/\bid="(\w+)"/g))elements.set('#'+id,{isConnected:true,setAttribute:noop,
   getContext:()=>new Proxy({},{get:()=>noop}),set innerHTML(v){this.html=v;parse(v)},get innerHTML(){return this.html}})
 }
 const env={world,book,$,modal:{open:true},modelVersion:()=>16,performance:{now:()=>0},paper:{width:1248,height:912},
  document:{createElement:()=>({})},paintIsland:noop,pair:(a,b)=>a+b,stopAudio:noop,freeze:noop,
  dialog(title,s){elements.clear();parse(s)}}
 const view=part("'use strict'",'const $=')+part('function pitches(', 'async function sing(')+
  part('function voiceCompass(','function room(')+part('function drawOutcome(','function compareTurnPaths(')+
  part('function showDecision(','function travelDialog(')
 const api=new Function(...Object.keys(env),view+';return {verify,decisionExample}')(...Object.values(env))
 api.verify(24,113,false,null,{kind:'decision'})
 assert.match($('#followCall').textContent,/first step/)
 $('#followCall').onclick()
 assert.equal($('#pathTime').max,0)
 assert.equal($('#dayStep').disabled,true)
 assert.equal($('#nextPath'),undefined)
 api.decisionExample('blend')
 $('#followCall').onclick()
 $('#endStep').onclick()
 assert.equal($('#pathTime').value,40)
 assert.match($('#outcomes').innerHTML,/78.78/)
 $('#freeCalls').onclick()
 assert.match($('#outcomes').innerHTML,/68.67/)
 $('#jumpMeal').onclick()
 assert.equal($('#pathTime').value,14)
 $('#matchCalls').onclick()
 $('#dayStep').onclick()
 assert.equal($('#pathTime').value,20)
 $('#backTurn').onclick()
 assert.match($('#odds').innerHTML,/Changes to Approach food/)
 assert.equal(json([world.save(),book]),old)
})
test('an extra meal cannot explain a fire injury that preceded it',()=>{
 const {matched,ordinary}=follow(16003,43,889,16,'pair')
 const end=matched.snapshots.at(-1)
 assert.equal(matched.firstHarmDifference,905)
 assert.equal(matched.firstMealDifference,925)
 assert.deepEqual([end.recorded.meals,end.alternative.meals],[2,1])
 assert.deepEqual([end.recorded.losses,end.alternative.losses],[{fire:28},{fire:4}])
 assert.equal(ordinary.snapshots.at(-1).alternative.died,921)
})
