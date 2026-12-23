import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World,census,replay,passage,progress,focusReplay,acts} from './engine.mjs'
const seed=73421
const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const valid=new Function('acts',source.slice(source.indexOf('function validAttention'),source.indexOf('function drawAttention'))+';return validAttention')(acts)
const clone=o=>JSON.parse(JSON.stringify(o))
test('fresh attention is equal, local, order independent and can select nobody',()=>{
 const w=new World(seed,null,13),b=w.beings[0]
 const initial=w.rng
 Object.assign(b,{x:30,y:23})
 w.precip=false
 w.view=[{id:4,x:32,y:23,root:b.root},{id:3,x:35,y:23,root:3},{id:7,x:37,y:23}]
 b.contacts={4:{n:80,last:0,mean:1}}
 const observed=w.sense(b)
 assert.deepEqual(observed.attention.options.map(p=>[p.id,p.p]),[[0,1/3],[3,1/3],[4,1/3]])
 w.view.reverse()
 assert.deepEqual(w.sense(b),observed)
 w.precip=true
 assert.equal(w.sense(b).attention.options.length,2)
 w.precip=false
 w.visible=(x,y,u)=>u!==32
 assert.equal(w.sense(b).attention.nearest.id,3)
 w.visible=()=>true
 w.focusNoise=(b,id)=>id===0?50:0
 const none=w.sense(b)
 assert.equal(none.other,null)
 assert.equal(none.dist[1],99)
 assert.equal(none.near[1],undefined)
 w.focusNoise=(b,id)=>id===3?50:0
 const far=w.sense(b)
 assert.deepEqual([far.other.id,far.dist[1],...far.near[1]],[3,25,35,23,-1])
 assert.equal(w.rng,initial)
})
test('experience acts in both directions and is private to the watcher',()=>{
 const w=new World(seed,null,13),a=w.beings[0],b=w.beings[1],c=w.beings[2]
 w.t=20
 a.contacts={[b.id]:{last:20,mean:0,n:1},[c.id]:{last:20,mean:0,n:1}}
 w.focusNoise=(o,id)=>id===b.id?.001:0
 const before=w.focusChoice(a,[b,c])
 w.learnFocus(a,before,-1)
 const negative=w.focusChoice(a,[b,c])
 assert.ok(negative.options.find(o=>o.id===b.id).p<1/3)
 assert.notEqual(negative.chosen.id,b.id)
 assert.equal(negative.neutral.id,b.id)
 for(let i=0;i<3;i++)w.learnFocus(a,before,1)
 const after=w.focusChoice(a,[b,c])
 assert.ok(after.options.find(o=>o.id===b.id).p>1/3)
 assert.ok(after.options.find(o=>o.id===c.id).personal<0)
 const stored=after.options.find(o=>o.id===b.id).personal
 w.t+=200
 assert.ok(w.focusChoice(a,[b,c]).options.find(o=>o.id===b.id).personal<stored)
 w.spawn(a.x,a.y,a)
 const child=w.beings.at(-1)
 assert.deepEqual(child.gaze,{weights:[0,0,0,0],last:null})
 assert.equal(child.contacts,undefined)
 assert.deepEqual(child.gaze,b.gaze)
})
test('looking away still permits company, without false imitation or sightings',()=>{
 class Ignore extends World{focusNoise(b,id){return id===0?100:0}}
 const w=new Ignore(seed,null,13)
 const [b,o]=w.beings
 b.x=o.x=30;b.y=o.y=22
 b.attention=o.id;b.alone=.5;o.shown=true;o.action=4
 w.tick()
 assert.equal(b.alone,.38)
 assert.equal(b.attention,0)
 assert.ok(b.gaze.last.options.length>1)
 assert.equal(b.contacts,undefined)
 assert.equal(b.memory[4],undefined)
 assert.equal(w.encounters.sightings,0)
 assert.equal(w.study.seen,0)
 assert.equal(w.attending.scenes,w.attending.ignored)
})
test('pausing, saving mid-run, changing batch sizes and replaying are identical',()=>{
 const w=new World(seed,null,13),book=census(w),p=passage(w,book,8,'days')
 p.watchFocus=0
 let restored,books
 for(let i=1;i<=160;i++){
  w.tick(book)
  if(i===42){restored=new World(seed,clone(w.save()));books=clone(book)}
  else if(restored)restored.tick(books)
  if(i<57)assert.equal(progress(w,book,p),'')
  if(i===57)assert.match(progress(w,book,p),/Attention/)
 }
 assert.deepEqual([p.focusEvent.id,p.focusEvent.selected,p.focusEvent.neutral],[6,26,30])
 assert.ok(valid(clone(w.save())))
 const bad=clone(w.save());bad.beings[0].gaze.weights[1]=null
 assert.equal(valid(bad),false)
 assert.equal(JSON.stringify(restored.save()),JSON.stringify(w.save()))
 assert.deepEqual(books,book)
 const trial=replay(seed,0,13)
 for(const n of [1,4,16,64,75])for(let i=0;i<n;i++)trial.step()
 assert.ok(trial.matches(JSON.stringify(w.save()),JSON.stringify(book)))
 const s=w.attending
 assert.equal(s.scenes,s.ignored+w.encounters.sightings)
 assert.ok([s.turnsLog,s.swapsLog,s.scenesLog].every(v=>v.length<=24))
})
test('same-tick branch can change the motor or change only whom the being approaches',()=>{
 const w=new World(seed,null,13),ledger=census(w)
 while(w.t<137)w.tick(ledger)
 for(const [tick,id,selected,alternative,action] of [[57,6,26,30,3],[97,13,8,21,2]]){
  const event=w.attending.turnsLog.find(r=>r.tick===tick&&r.id===id)
  const track=focusReplay(event),trial=replay(seed,0,13,track)
  while(trial.copy.t<w.t)trial.step()
  assert.ok(trial.matches(JSON.stringify(w.save()),JSON.stringify(ledger)))
  const [a,b]=track.paths
  assert.deepEqual([a.length,b.length],[41,41])
  assert.deepEqual([a[0].attention,b[0].attention,a[0].action,b[0].action],[selected,alternative,2,action])
  assert.ok(Math.hypot(a[0].x-b[0].x,a[0].y-b[0].y)>.05)
 }
})
test('nearest-only control reproduces complete v12 behavior without the new records',()=>{
 class Legacy extends World{
  focusChoice(b,v){const f=super.focusChoice(b,v);if(f)f.chosen=f.nearest;return f}
  learnFocus(){}
 }
 const a=new World(seed,null,12),b=new Legacy(seed,null,13)
 for(let i=0;i<240;i++){a.tick();b.tick()}
 const state=clone(b.save())
 delete state.attending
 for(const o of state.beings)delete o.gaze
 assert.deepEqual(state,clone(a.save()))
})
test('gallery controls inspect a neighbor, replay both paths, scrub and return without changing the world',()=>{
 // Run the actual gallery and verifier against a minimal DOM. No rendering or layout assertions.
 const world=new World(seed,null,13),book=census(world)
 while(world.t<137)world.tick(book)
 const before=JSON.stringify([world.save(),book])
 const e=world.attending.turnsLog.find(r=>r.tick===97&&r.id===13)
 const elements=new Map(),buttons=[]
 const context=new Proxy({},{get:()=>()=>{}})
 function element(){
  return {isConnected:true,getContext:()=>context,setAttribute(k,v){this[k]=v},
   set innerHTML(html){this.html=html;parse(html)},get innerHTML(){return this.html}}
 }
 function parse(html){
  for(const [,id] of html.matchAll(/\bid="(\w+)"/g))elements.set('#'+id,element())
  if(html.includes('data-face-id')){
   buttons.length=0
   for(const [,faceId] of html.matchAll(/data-face-id="(\d+)"/g))buttons.push({...element(),dataset:{faceId}})
  }
 }
 const $=id=>elements.get(id)
 elements.set('#attentionButton',element())
 const noop=()=>{}
 const env={world,book,$,acts,replay,focusReplay,DAY:20,W:52,H:38,paper:{},manual:0,painted:0,season:()=>0,
  all:q=>q==='.focusOption'?buttons:[],modal:{open:true},dialog(title,html){elements.clear();parse(html)},
  stat:()=>'',stopAudio:noop,freeze:noop,modelVersion:()=>13,performance:{now:()=>0}}
 const view=source.slice(source.indexOf('function drawOutcome('),source.indexOf('function experienceGallery('))
 const verify=source.slice(source.indexOf('function verify('),source.indexOf('function travelDialog('))
 const open=new Function(...Object.keys(env),view+verify+';return attentionGallery')(...Object.values(env))
 open(e)
 assert.match($('#focusBody').innerHTML,/Watched · #8.*Equal · #21.*42\.7%/)
 assert.match($('#focusDetail').textContent,/20 prior sightings/)
 const button=buttons.find(b=>b.dataset.faceId==='21')
 button.onclick()
 assert.equal(button['aria-pressed'],'true')
 assert.match($('#focusDetail').textContent,/42 prior sightings/)
 $('#verifyFocus').onclick()
 assert.match($('#outcomes').innerHTML,/Approach another.*Watched #8.*Approach another.*Watched #21/)
 $('#dayStep').onclick()
 assert.match($('#atStep').textContent,/Tick 117/)
 $('#endStep').onclick()
 assert.match($('#atStep').textContent,/Tick 137/)
 $('#backTurn').onclick()
 assert.match($('#focusBody').innerHTML,/#13 · Tick 97/)
 assert.equal(JSON.stringify([world.save(),book]),before)
})
