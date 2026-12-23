import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World,sameBearing,replay,census,passage,progress} from '../attention/engine.mjs'
import {find,tables} from '../logbook/catalog.mjs'
import {hear} from './observe.mjs'
import {origin} from './origin.mjs'

const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
const json=JSON.stringify
const {validHearing,modelVersion,slot,clockKey}=new Function(part("'use strict'",'const $=')+
 part('function validHearing(','function voiceCompass(')+part('const versions={','let switching=')+
 ';return {validHearing,modelVersion,slot,clockKey}')()
test('circular distance, levels, silence and masking delimit calls',()=>{
 const cue=(deg,volume)=>({direction:deg*Math.PI/180,volume})
 assert.ok(sameBearing(cue(180,.5),cue(-135,.75)))
 assert.ok(!sameBearing(cue(180,.5),cue(-134,.75)))
 assert.ok(!sameBearing(cue(0,.751),cue(0,.5)))
 const w=new World(15107,null,16),b=w.beings[0]
 const probe={...cue(0,.25),source:{tone:0,id:3}}
 for(const gap of [null,{masked:true}]){
  assert.equal(w.boundary(b,probe),null)
  assert.equal(w.boundary(b,gap),null)
  assert.equal(b.cue,null)
 }
})
test('relabeling every received voice changes audit identities but preserves every local decision',()=>{
 class Relabel extends World{
  hear(b){
   const ear=super.hear(b)
   if(ear?.source)ear.source={...ear.source,id:100000+this.t}
   return ear
  }
 }
 const a=new World(15107,null,16),b=new Relabel(15107,null,16)
 const decisions=w=>w.beings.map(x=>[x.id,x.stream,x.recognized,x.action,x.tone,x.attention,x.x,x.y])
 for(let i=0;i<120;i++){
  a.tick();b.tick()
  assert.deepEqual(decisions(a),decisions(b))
  assert.equal(a.rng,b.rng)
 }
 assert.ok(a.acoustics.same>0)
 assert.equal(b.acoustics.same,0)
 assert.deepEqual(a.beings.map(x=>[x.sounds,x.expectations,x.net]),b.beings.map(x=>[x.sounds,x.expectations,x.net]))
})
test('independent slot, JSON resume between tones and ordinary time agree with accelerated replay',()=>{
 let w=new World(15107,null,16),book=census(w)
 const p=passage(w,book,6,'days'),control=replay(15107,0,16)
 assert.equal(modelVersion(w),16)
 assert.equal(slot(w),'hearing')
 assert.notEqual(clockKey(w),clockKey(new World(15107,null,15)))
 while(true){
  w.tick(book)
  if(w.t===112){
   const copy=JSON.parse(json(w.save()))
   assert.ok(validHearing(copy))
   w=new World(15107,copy);book=JSON.parse(json(book))
  }
  if(progress(w,book,p))break
 }
 while(control.copy.t<120)control.step()
 assert.ok(control.matches(json(w.save()),json(book)))
 assert.ok(validHearing(w))
 const bad=structuredClone(w.save())
 bad.acoustics.effects[0].before.volume=0
 assert.ok(!validHearing(bad))
})
test('a pair learned only across voices affects a later action and remains searchable by all sources',()=>{
 const r=hear(15107,16,113)
 const e=r.episodes.find(x=>x.being===24&&x.tick===113)
 assert.deepEqual([e.previous,e.source,e.tones,e.action,e.without],[33,1,'8a','Wander','Approach food'])
 const earlier=origin(15107,113).find(x=>x.being===24&&x.tick===113)
 assert.deepEqual([earlier.single,earlier.mixed,earlier.firstA,earlier.firstB],[0,1,27,9])
 const data=tables().filter(t=>t.study==='hearing')
 for(const being of [27,9,33,1,24])
  assert.ok(find({study:'hearing',seed:'15107',tick:'113',being:String(being)},[],data).length)
 const rows=data.find(t=>t.path.endsWith('origins.csv')).data
 assert.equal(rows.length,95)
 assert.equal(rows.filter(row=>+row.single===0).length,24)
})
test('production hearing gallery navigates both error types, opens a verified decision and plays the isolated example',()=>{
 const world=new World(15107,null,16),book=census(world)
 while(world.t<113)world.tick(book)
 const old=json([world.save(),book]),elements=new Map(),$=k=>elements.get(k),noop=()=>{}
 const buttons=[{setAttribute:noop},{setAttribute:noop},{setAttribute:noop}]
 const modal={open:true,close(){this.open=false}}
 function parse(html){
  for(const [,id] of html.matchAll(/\bid="(\w+)"/g))elements.set('#'+id,{isConnected:true,
   set innerHTML(v){this.html=v;parse(v)},get innerHTML(){return this.html}})
 }
 let html
 const env={world,book,$,modal,all:()=>buttons,modelVersion:()=>16,performance:{now:()=>0},
  pair:(a,b)=>a+b,stopAudio:noop,freeze:noop,dialog(title,s){html=s;elements.clear();parse(s)}}
 const view=part("'use strict'",'const $=')+part('function pitches(', 'async function sing(')+
  part('function voiceCompass(','function room(')+part('function showDecision(','function travelDialog(')
 const api=new Function(...Object.keys(env),view+';return {voiceGallery,decisionExample}')(...Object.values(env))
 api.voiceGallery()
 assert.match($('#boundaryCase').innerHTML,/Two voices heard as one/)
 buttons[2].onclick()
 assert.match($('#boundaryCase').innerHTML,/One voice heard as two/)
 buttons[1].onclick();$('#nextBoundary').onclick();$('#prevBoundary').onclick()
 buttons[0].onclick();$('#inspectBoundary').onclick()
 assert.match(html,/First pair at ticks 39–40 from #27 and #9/)
 assert.match($('#odds').innerHTML,/Changes to Approach food/)
 api.decisionExample('blend')
 assert.match(html,/v16 · #24 · Tick 113/)
 assert.match($('#odds').innerHTML,/Changes to Approach food/)
 assert.equal(json([world.save(),book]),old)
})
