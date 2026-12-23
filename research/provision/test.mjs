import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World,census,acts,replay,passage,progress,foodReplay,focusReplay} from '../attention/engine.mjs'
import {opportunities} from './return.mjs'
import {counts} from './births.mjs'
import {diagnose,paired} from './links.mjs'
import {observe} from './observe.mjs'
const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const section=(a,b)=>source.slice(source.indexOf('function '+a+'('),source.indexOf('function '+b+'('))
const valid=new Function('acts',section('validFoodMemory','drawAttention')+';return w=>validAttention(w)&&validFoodMemory(w)')(acts)

test('only local, recognizable, unambiguous evidence can identify a candidate',()=>{
 const w=new World(13009,null,14),b=w.beings[0]
 const view=(chosen,...ids)=>({chosen:{id:chosen},options:[{id:0},...ids.map(id=>({id,d2:1})),{id:9,d2:2}]})
 b.food={sender:8}
 assert.equal(w.acquisition(b,null).kind,'unseen')
 assert.equal(w.acquisition(b,view(0,3)).kind,'unknown')
 assert.equal(w.acquisition(b,view(3,3)).who,3)
 b.contacts={3:{n:1,last:0}}
 b.gaze.last=view(3,3)
 assert.equal(w.acquisition(b,null).who,3)
 assert.equal(w.acquisition(b,view(0,3)).who,3)
 assert.equal(w.acquisition(b,view(0,7)).kind,'crowded')
 assert.equal(w.acquisition(b,view(3,7,3)).who,0)
 b.held=w.acquisition(b,null)
 w.learnMeal(b,-1)
 assert.ok(b.contacts[3].focus.value<0)
 w.learnMeal(b,1)
 assert.equal(b.contacts[3].focus.value,0)
 assert.equal(b.contacts[8],undefined)
 w.spawn(0,0,b)
 assert.equal(w.beings.at(-1).held,null)
 assert.equal(w.beings.at(-1).lastMeal,null)
})

test('real items can return, be blocked, or be lost at death without multiplying',()=>{
 for(const blocked of [false,true]){
  const track=foodReplay()
  class Chain extends track.Model{
   focusNoise(b,id){return id?30:0}
   choose(b,scores,...args){
    const choice=super.choose(b,scores,...args)
    const a=(b.id===1?[4,7,6,5]:[blocked?4:6,6,blocked?6:7,6])[this.t-1]
    assert.ok(Number.isFinite(scores[a])&&scores[a]>0)
    return {...choice,a,recall:null}
   }
  }
  const w=new Chain(13009,null,14)
  w.beings.length=2
  const i=w.land.findIndex(l=>!l.water&&l.h<.3)
  w.cells[i].food=3
  for(const b of w.beings)Object.assign(b,{x:w.land[i].x,y:w.land[i].y,e:25})
  w.tick()
  const first=w.beings.find(b=>b.id===1).food
  w.tick();w.tick()
  assert.equal(w.beings.find(b=>b.id===1).food,first)
  if(blocked)w.beings.find(b=>b.id===2).life=1
  w.tick()
  const {totals:s,offers:[r]}=track
  assert.deepEqual([s.failed,s.moved,s.returned,s.lost,s.eaten],blocked?[1,0,0,1,1]:[0,2,1,0,1])
  assert.equal(r.end.id,1)
  assert.equal(s.original,blocked?0:1)
  assert.equal(r.end.clue.kind,blocked?'gathered':'single')
 }
})

test('after-action receipt, save between turns, skipped ticks and v14 replay agree exactly',()=>{
 const w=new World(13105,null,14),book=census(w),p=passage(w,book,4,'days')
 p.watchFood=0
 for(let i=0;i<32;i++)w.tick(book)
 assert.match(progress(w,book,p),/Food/)
 const eater=w.beings.find(b=>b.id===2)
 assert.ok(eater.food)
 assert.equal(eater.held,null)
 const restored=new World(w.seed,structuredClone(w.save())),archive=structuredClone(book)
 while(w.t<80){w.tick(book);restored.tick(archive)}
 assert.deepEqual(restored.save(),w.save())
 assert.deepEqual(archive,book)
 assert.ok(valid(w.save()))
 const bad=structuredClone(w.save())
 bad.beings[0].lastMeal={count:1,kind:'single',at:10,tick:11,who:9911,change:1}
 assert.equal(valid(bad),false)
 const tracker=foodReplay(),trial=replay(w.seed,0,14,tracker)
 while(trial.copy.t<w.t)trial.step()
 assert.ok(trial.matches(JSON.stringify(w.save()),JSON.stringify(book)))
 assert.equal(tracker.offers[0].last.after,true)
 assert.deepEqual([tracker.offers[0].end.clue.at,tracker.offers[0].end.clue.who],[33,32])
})

test('an isolated meal update changes the watched person and the available movement',()=>{
 const tracker=foodReplay(),w=new tracker.Model(13009,null,14),book=census(w)
 while(w.t<153){
  w.tick(book)
  if(w.t===118){
   const view=w.beings.find(b=>b.id===29).gaze.last.options
   assert.ok(view.find(q=>q.id===21).d2<1&&view.find(q=>q.id===17).d2>1)
  }
 }
 const r=tracker.offers[0],e=r.end
 assert.deepEqual([r.fish,r.number,r.last.id,e.id,e.tick,e.watched,e.clue.who],[true,308,21,29,113,17,21])
 assert.equal(e.change,0)
 assert.ok(e.senderChange>.17)
 const pair=focusReplay(e),trial=replay(w.seed,0,14,pair)
 while(trial.copy.t<w.t)trial.step()
 assert.ok(trial.matches(JSON.stringify(w.save()),JSON.stringify(book)))
 const [a,b]=pair.paths
 assert.deepEqual(a.slice(0,5),b.slice(0,5))
 assert.deepEqual([a[5].attention,b[5].attention,a[5].action,b[5].action,pair.split],[21,17,6,2,126])
})

test('research harness keeps blocked and unresolved observations and verifies matched histories',()=>{
 const run=paired(13014,80)
 assert.equal(run.rows[0].kind,'crowded')
 assert.equal(run.rows[0].inferred,0)
 assert.equal(run.rows[0].change,0)
 assert.equal(run.result.firstWatch,59)
 const reference=observe(12002,250),shadow=diagnose(12002,250)
 assert.equal(reference.totals.eaten,shadow.totals.eaten)
 assert.equal(reference.windows.at(-1).follow,18)
 assert.equal(reference.windows.at(-1).meals20,'')
 const [chance]=opportunities(12002,13,250).cases
 assert.deepEqual([chance.tick,chance.follow,chance.source,chance.being],[232,18,23,4])
 assert.equal(counts(12002,'learned',250).living,reference.totals.living)
})

test('viewer verifies a trail, jumps to the changed task, returns and plays an isolated example',()=>{
 // Exercise production callbacks in a small DOM fixture. Browser layout is separate.
 const world=new World(13009,null,14),book=census(world)
 while(world.t<153)world.tick(book)
 const old=JSON.stringify([world.save(),book]),elements=new Map()
 const $=id=>elements.get(id),buttons=[]
 const noop=()=>{},context=new Proxy({},{get:()=>noop})
 const canvas=(width=860,height=448)=>({width,height,getContext:()=>context})
 const paint='function paintIsland(){}'
 function el(){return {isConnected:true,setAttribute(k,v){this[k]=v},
  set innerHTML(html){this.html=html;parse(html)},get innerHTML(){return this.html}}}
 function parse(html){
  for(const [,tag,id] of html.matchAll(/<(\w+)[^>]*?\sid="(\w+)"/g))elements.set('#'+id,tag==='canvas'?canvas():el())
  if(html.includes('id="foodKinds"'))buttons.splice(0,buttons.length,el(),el(),el())
 }
 const modal={open:true,close(){this.open=false}}
 const env={world,book,$,manual:0,modal,all:s=>s==='#foodKinds button'?buttons:[],
  document:{createElement:()=>canvas()},paper:canvas(1248,912),modelVersion:()=>14,performance:{now:()=>0},
  pair:(a,b)=>a+' '+b,stat:()=>'',stopAudio:noop,freeze:noop,
  dialog(title,html){elements.clear();parse(html)}}
 elements.set('#attentionButton',el())
 const view=source.split('const $=')[0]+paint+section('drawOutcome','experienceGallery')+section('verify','travelDialog')
 const api=new Function(...Object.keys(env),view+';return {openFood,mealExample}')(...Object.values(env))
 api.openFood()
 assert.match($('#foodCase').innerHTML,/#21 gave it to #29.*Watched #17.*Sender #21 \+0\.172/)
 buttons[1].onclick()
 assert.match($('#foodCase').innerHTML,/No matching/)
 buttons[0].onclick()
 $('#mealTest').onclick()
 $('#difference').onclick()
 assert.match($('#atStep').textContent,/Tick 118/)
 assert.match($('#outcomes').innerHTML,/Rest.*Watched #21.*Approach another.*Watched #17/)
 $('#backTurn').onclick()
 assert.match($('#foodCase').innerHTML,/Fish 308/)
 api.mealExample()
 $('#difference').onclick()
 assert.match($('#atStep').textContent,/Tick 118/)
 $('#backTurn').onclick()
 assert.equal(modal.open,false)
 assert.equal(JSON.stringify([world.save(),book]),old)
})
