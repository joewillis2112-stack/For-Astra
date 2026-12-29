import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World,acts,exchangeTrail,hungerChoice,replay,census} from '../attention/engine.mjs'
import {inspect} from '../logbook/observe.mjs'
import {tables,find} from '../logbook/catalog.mjs'
import {observe} from './observe.mjs'

const json=JSON.stringify
test('the verified trail reproduces each eligible draw and its three independent probes',()=>{
 const seed=17005,limit=100,track=exchangeTrail(),a=replay(seed,0,17,track),b=replay(seed,0,17)
 while(a.copy.t<limit){a.step();b.step()}
 assert.ok(a.matches(json(b.copy.save()),json(b.book)))
 const {decisions}=observe(seed,limit)
 assert.equal(decisions.length,track.opportunities.length)
 assert.ok(decisions.length&&decisions.some(e=>e.prior))
 for(const [i,e] of track.opportunities.entries()){
  const r=decisions[i],raw=e.raw.slice(),initial=json(e)
  assert.deepEqual([e.being,e.source,e.tick,e.prior??''],[r.being,r.source,r.tick,r.prior])
  assert.equal(e.shift,(r.low==='Share')!==(r.high==='Share'))
  for(const [level,k,chance] of [[e.energy,'task','p'],[30,'low','p30'],[100,'high','p100'],[110,'off','pOff']]){
   const {action,p}=hungerChoice(e,level)
   assert.equal(acts[action],r[k])
   assert.ok(Math.abs(p[7]-r[chance])<1e-9)
   assert.ok(Math.abs(p.reduce((s,v)=>s+v,0)-1)<1e-12)
  }
  assert.deepEqual(e.raw,raw)
  assert.equal(json(e),initial)
 }
})
test('a wider share interval can lose the draw without changing the recorded task',()=>{
 const r=inspect(18001,5,436,17),{draw,hunger}=r.decision
 assert.equal(r.action,'Move away from sound')
 const [lo,hi,full]=hunger
 assert.ok(lo.share<hi.share&&hi.share<full.share)
 assert.ok(lo.shareStart<draw&&lo.shareStart+lo.share>draw)
 assert.ok(hi.shareStart+hi.share<draw)
 assert.equal(lo.action,'Share')
 assert.equal(hi.action,'Last seen')
})
test('old and fresh counts, both directions of switching and the same-being denominator reconcile',()=>{
 const data=tables().filter(t=>t.study==='energy')
 const get=name=>data.find(t=>t.path.endsWith('/'+name+'.csv')).data
 const choices=data.filter(t=>t.path.includes('/choices-')).flatMap(t=>t.data)
 assert.equal(choices.length,9334)
 for(const being of ['5','48'])assert.ok(find({study:'energy',seed:'18001',tick:'436',being},[],data).length)
 for(const r of get('summary')){
  const matches=choices.filter(e=>(+e.seed<18000)===(r.sample==='previous')&&
   (r.history==='all'||(r.history==='prior')===!!e.prior)&&
   (r.energy==='all'||(r.energy==='100plus')===!!+e.full))
  assert.equal(matches.length,+r.opportunities)
  assert.equal(matches.filter(e=>e.task==='Share').length,+r.sent)
  assert.equal(+r.sent100- +r.sent30,+r.enter- +r.exit)
 }
 const fresh=get('within').filter(r=>r.sample==='fresh')
 assert.equal(fresh.length,306)
 assert.equal(fresh.filter(r=>+r.difference===0).length,222)
})
test('interactive pressure controls keep the live world paused at its last observation',()=>{
 const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
 const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
 const world=new World(17005,null,17),book=census(world)
 while(world.t<100)world.tick(book)
 const saved=json([world.save(),book])
 const el=new Map(),$=k=>el.get(k),noop=()=>{}
 function parse(html){
  for(const [,id] of html.matchAll(/\bid="(\w+)"/g))el.set('#'+id,{isConnected:true,setAttribute:noop,
   set innerHTML(s){this.html=s;parse(s)},get innerHTML(){return this.html}})
 }
 const win={world,book,$,modelVersion:()=>17,modal:{open:true},performance:{now:()=>0},stopAudio:noop,freeze:noop,
  dialog(title,html){el.clear();parse(html)}}
 const api=new Function(...Object.keys(win),part("'use strict'",'const $=')+
  part('const exchangeCases=','function openFood(')+part('function verify(','function travelDialog(')+
  ';return {verify}')(...Object.values(win))
 api.verify(0,null,false,null,{kind:'exchanges'})
 $('#exOlder').onclick()
 const old=$('#exItem').innerHTML
 $('#exCompare').onclick()
 assert.match($('#pressWho').innerHTML,/#19 watched #16 · Tick 67/)
 $('#pressLow').onclick()
 const low=$('#pressTrial').innerHTML
 $('#pressHigh').onclick()
 assert.notEqual(low,$('#pressTrial').innerHTML)
 $('#pressLevel').value=30;$('#pressLevel').oninput()
 assert.equal(low,$('#pressTrial').innerHTML)
 $('#pressReset').onclick()
 assert.equal($('#pressTrial').innerHTML.split('</small>').slice(1).join(''),$('#pressOriginal').innerHTML.split('</small>').slice(1).join(''))
 $('#pressSet1').onclick()
 assert.match($('#pressOriginal').innerHTML,/<b>Share<\/b>/)
 $('#pressBack').onclick()
 assert.equal($('#exItem').innerHTML,old)
 assert.equal(json([world.save(),book]),saved)
})
