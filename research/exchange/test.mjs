import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World,acts,census,decisionReplay,passage,progress,replay} from '../attention/engine.mjs'
import {inspect} from '../logbook/observe.mjs'
import {tables,find} from '../logbook/catalog.mjs'
import {measure,arms} from './observe.mjs'
import {fragments} from './fragments.mjs'
import {probe} from './influences.mjs'

const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
const json=x=>JSON.stringify(x)
const choice=(frame,code)=>frame.cases.find(c=>c.code===code)
test('separate slot, checkpoint, 1× and batched day advance have identical results',()=>{
 const {slot,clockKey,modelVersion}=new Function(part('const versions={','let switching=')+';return {slot,clockKey,modelVersion}')()
 const versions=Array.from({length:10},(_,i)=>new World(14001,null,6+i))
 assert.equal(new Set(versions.map(clockKey)).size,10)
 assert.equal(new Set(versions.map(slot)).size,10)
 assert.deepEqual(versions.map(modelVersion),[6,7,8,9,10,11,12,13,14,15])
 const plain=versions.at(-1),life=census(plain)
 for(let i=0;i<100;i++)plain.tick(life)
 let w=new World(14001,null,15),book=census(w)
 const p=passage(w,book,5,'days')
 for(;;){
  w.tick(book)
  if(w.t===47){w=new World(14001,JSON.parse(json(w.save())));book=JSON.parse(json(book))}
  if(progress(w,book,p))break
 }
 assert.equal(modelVersion(w),15)
 assert.ok(json(plain.save())===json(w.save())&&json(life)===json(book))
 assert.ok(w.encounters.shares>0)
})
test('a body on its birth tick makes no decision and earlier replay odds are preserved',()=>{
 const m=inspect(73421,20,13,11).decision
 assert.equal(choice(m,'actual').action,'Share')
 assert.equal(choice(m,'family').action,'Eat')
 assert.ok(Math.abs(m.cases[0].p[5]-.8186314312648745)<1e-13)
 assert.equal(inspect(73421,1,0,11).decision,null)
 const w=new World(14001,null,15)
 while(w.t<100&&w.serial===18)w.tick()
 assert.ok(w.serial>18)
 assert.equal(inspect(14001,w.serial,w.t,15).decision,null)
})
test('new final sound, previous speaker and older weights survive a full independent replay',()=>{
 const track=decisionReplay(49,452),r=replay(14205,0,15,track)
 const plain=new World(14205,null,15),book=census(plain)
 while(r.copy.t<453){r.step();plain.tick(book)}
 assert.ok(r.matches(json(plain.save()),json(book)))
 const f=track.frame
 assert.deepEqual([f.ending,f.caller,f.novel,f.evidence.source,f.evidence.tick],['c3a',45,true,11,449])
 assert.deepEqual(['actual','earlier','fragment','silent'].map(k=>choice(f,k).action),
  ['Seek cover','Seek cover','Approach another','Approach another'])
 for(const c of f.cases){
  assert.ok(Math.abs(c.p.reduce((a,b)=>a+b)-1)<1e-12)
  const i=acts.indexOf(c.action),lo=c.p.slice(0,i).reduce((a,b)=>a+b,0)
  assert.ok(f.draw>=lo&&f.draw<lo+c.p[i])
 }
})
test('four matched conditions retain item balance and duplicate-free decisions',()=>{
 for(const arm of arms){
  const {world:w,events}=measure(14001,arm,100)
  assert.equal(w.gathered,w.lost+w.eaten+w.carried)
  if(arm==='v15'){
   assert.ok(events.length)
   const r=probe(14001,events)
   assert.equal(r.length,events.length)
   assert.equal(new Set(r.map(x=>x.tick+'-'+x.being)).size,r.length)
  }
 }
 const {examples}=fragments(14001,100)
 assert.equal(examples.find(r=>r.tick===99).earlier,'Approach mineral')
})
test('counterparts, lost opportunities and independent groups stay searchable',()=>{
 const list=tables().filter(t=>t.study==='exchange')
 const rows=key=>list.find(t=>t.path==='exchange/'+key+'.csv').data
 assert.ok(find({study:'exchange',being:'11',seed:'14205',tick:'452'},[],list).length)
 const filtered=rows('reverse').filter(r=>r.arm==='v15'),completed=filtered.filter(r=>r.consumed)
 assert.deepEqual([filtered.length,filtered.filter(r=>+r.sent).length,completed.length],[742,187,112])
 assert.equal(new Set(completed.map(r=>r.seed+'-'+r.item)).size,112)
 assert.ok(completed.every(r=>r.item!==r.priorItem&&+r.consumed>=+r.tick&&+r.tick>+r.meal))
 const r=rows('influences')
 assert.equal(r.filter(e=>+e.sent&&e.kinChoice!=='Share').length,111)
 assert.equal(new Set(rows('fragments').map(r=>r.seed)).size,36)
})
test('decision screen runs both sample callbacks and live replay without changing the island',()=>{
 const elements=new Map(),$=k=>elements.get(k),noop=()=>{}
 const world=new World(73421,null,11),book=census(world)
 while(world.t<13)world.tick(book)
 const old=json([world.save(),book]),modal={open:true,close(){this.open=false}}
 let html,life
 const env={world,book,$,modal,modelVersion:()=>11,performance:{now:()=>0},pair:(a,b)=>a+b,
  lives:(id,tick)=>life=[id,tick],stopAudio:noop,freeze:noop,
  dialog(title,s){
   html=s;elements.clear()
   for(const [,id] of s.matchAll(/\bid="(\w+)"/g))elements.set('#'+id,{isConnected:true})
  }}
 const view=part("'use strict'",'const $=')+part('function pitches(', 'async function sing(')+
  part('function showDecision(','function travelDialog(')
 const api=new Function(...Object.keys(env),view+';return {verify,decisionExample}')(...Object.values(env))
 api.verify(20,13,false,null,{kind:'decision'})
 assert.match(html,/Share.*8.69%/)
 $('#contrast').value='family';$('#contrast').onchange()
 assert.match($('#odds').innerHTML,/Changes to Eat/)
 $('#backDecision').onclick()
 assert.deepEqual(life,[20,13])
 api.decisionExample()
 assert.match(html,/Heard #20.*Last heard from #2 at tick 33/)
 assert.match($('#odds').innerHTML,/Changes to Rest/)
 $('#nextDecision').onclick()
 assert.match(html,/Play c3a.*entirely new/)
 assert.match($('#odds').innerHTML,/Changes to Approach another/)
 $('#contrast').value='earlier';$('#contrast').onchange()
 assert.match($('#odds').innerHTML,/Still Seek cover/)
 $('#backDecision').onclick()
 assert.equal(modal.open,false)
 assert.equal(json([world.save(),book]),old)
})
