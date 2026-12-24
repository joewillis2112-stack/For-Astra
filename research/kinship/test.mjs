import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World,acts,census,passage,progress,replay,exchangeTrail} from '../attention/engine.mjs'
import {inspect} from '../logbook/observe.mjs'
import {tables,find} from '../logbook/catalog.mjs'
import {observe} from './observe.mjs'

const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
const json=JSON.stringify
const env=part("'use strict'",'const $=')
const {slot,modelVersion,clockKey,validHearing,exchangeCases}=new Function(env+
 part('const versions={','let switching=')+part('function validHearing(','function voiceCompass(')+
 part('const exchangeCases=','function exchangeExample(')+';return {slot,modelVersion,clockKey,validHearing,exchangeCases}')()
test('v17 hides lineage from the entire controller, including descendants and all motor choices',()=>{
 class Check extends World{
  stepBeing(b,...args){
   assert.ok(this.view.every(o=>o.root===undefined))
   return super.stepBeing(b,...args)
  }
 }
 const a=new Check(17005,null,17),b=new World(17005,null,17)
 for(const q of b.beings)q.root=1
 const neutral=w=>json(w.save(),(key,v)=>key==='root'?0:v)
 for(let i=0;i<120;i++){
  a.tick();b.tick()
  assert.equal(a.rng,b.rng)
 }
 assert.ok(a.serial>18&&a.encounters.shares>0)
 assert.ok(neutral(a)===neutral(b))
 const older=new World(17005,null,16),changed=new World(17005,null,16)
 for(const q of changed.beings)q.root=1
 for(let i=0;i<30;i++){older.tick();changed.tick()}
 assert.notEqual(json(older.beings[0].net),json(changed.beings[0].net))
})
test('v17 has its own save and clock, exact 1×, resume, archive and accelerated playback',()=>{
 let w=new World(17005,null,17),book=census(w)
 const old=new World(w.seed,null,16)
 assert.equal(slot(w),'strangers')
 assert.equal(modelVersion(w),17)
 assert.equal(modelVersion(old),16)
 assert.notEqual(clockKey(w),clockKey(old))
 const track=exchangeTrail(),control=replay(w.seed,0,17,track),p=passage(w,book,5,'days')
 while(true){
  w.tick(book)
  if(w.t===63){
   w=new World(w.seed,JSON.parse(json(w.save())))
   book=JSON.parse(json(book))
   assert.ok(validHearing(w))
  }
  if(progress(w,book,p))break
 }
 while(control.copy.t<100)control.step()
 assert.ok(control.matches(json(w.save()),json(book)))
 assert.equal(track.returns.length,2)
 assert.equal(track.groups.reduce((s,g)=>s+g.given,0),w.encounters.shares)
 assert.equal(track.returns[0].prior.bad,true)
 assert.notEqual(track.returns[0].prior.number,track.returns[0].number)
 assert.equal(track.returns[0].solo,acts.indexOf('Revisit a place'))
})
test('birth labels stay with the observer, unavailable family removals stay absent',()=>{
 const r=inspect(17005,19,67,17),d=r.decision
 assert.ok(d.kin&&d.hiddenLineage&&d.transfer)
 assert.ok(!d.cases.some(x=>x.code==='family'))
 assert.ok(d.cases.find(x=>x.code==='offer').p[7]<d.cases[0].p[7])
 assert.equal(r.action,'Share')
 assert.equal(d.cases.find(c=>c.code==='examples').action,'Revisit a place')
})
test('all five variants conserve food and references reconcile with both participants and the eight examples',()=>{
 const data=tables().filter(t=>t.study==='kinship')
 const get=name=>data.find(t=>t.path.endsWith('/'+name+'.csv')).data
 const worlds=get('worlds'),events=get('decisions')
 assert.equal(worlds.length,60)
 for(const w of worlds){
  assert.equal(+w.gathered,+w.eaten+ +w.lost+ +w.carried)
  assert.equal(+w.moved,+w.attempts- +w.failed)
  assert.equal(events.filter(e=>e.seed===w.seed&&e.arm===w.arm&&e.eaten).length,+w.completed)
 }
 const selected=events.filter(e=>e.arm==='neither'&&e.eaten)
 assert.deepEqual(selected.map(r=>[+r.seed,+r.being,+r.source,+r.tick,+r.eaten]),exchangeCases)
 assert.equal(get('motors').length,selected.length)
 for(const being of ['19','16']){
  assert.ok(find({study:'kinship',seed:'17005',being,tick:'67'},[],data).length)
 }
 const {world,events:sample}=observe(17005,'neither',100)
 assert.equal(world.completed,2)
 assert.ok(sample.some(e=>e.tick===67&&e.item===223))
})
test('meal viewer switches between verified examples without touching the active world',()=>{
 const world=new World(73421,null,11),book=census(world),old=json([world.save(),book])
 const el=new Map(),$=k=>el.get(k),noop=()=>{}
 function parse(html){
  for(const [,id] of html.matchAll(/\bid="(\w+)"/g))el.set('#'+id,{isConnected:true,setAttribute:noop,
   set innerHTML(s){this.html=s;parse(s)},get innerHTML(){return this.html}})
 }
 const win={world,book,$,modal:{open:true},performance:{now:()=>0},stopAudio:noop,freeze:noop,
  dialog(title,html){el.clear();parse(html)}}
 const api=new Function(...Object.keys(win),env+part('const exchangeCases=','function openFood(')+
  ';return {exchangeExample}')(...Object.values(win))
 api.exchangeExample(2)
 assert.match($('#exItem').innerHTML,/Item 193/)
 assert.match($('#exItem').innerHTML,/Item 223/)
 assert.match($('#exItem').innerHTML,/Caused harm/)
 $('#exCases').value='3'
 $('#exCases').onchange()
 assert.match($('#exItem').innerHTML,/Item 304/)
 $('#exSet1').onclick()
 assert.ok($('#exOlder'))
 assert.equal(json([world.save(),book]),old)
})
test('local score removal and whole-history removal have separate denominators',()=>{
 const data=tables().filter(t=>t.study==='kinship')
 const get=name=>data.find(t=>t.path.endsWith('/'+name+'.csv')).data
 const scored=get('motors'),neutral=get('unscored')
 assert.equal(scored.filter(r=>r.offer!=='Share').length,5)
 assert.ok(scored.every(r=>+r.offerChance<+r.actualChance&&r.recognition==='Share'))
 assert.equal(neutral.length,4)
 assert.ok(neutral.every(r=>r.updates==='Share'&&+r.updatesChance>+r.actualChance))
 assert.equal(neutral.filter(r=>r.neural!=='Share').length,2)
})
