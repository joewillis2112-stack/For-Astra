import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World,DAY,census,replay,absenceReplay,absenceFile,passage,progress} from '../attention/engine.mjs'
import {verify,reconstruct} from './verify.mjs'
import {find,tables} from '../logbook/catalog.mjs'
const json=JSON.stringify
const saved=id=>JSON.parse(readFileSync(new URL('being-'+id+'.json',import.meta.url),'utf8'))
test('a verified return stops on the first visible snapshot even if the observer watches nobody',()=>{
 const t=absenceReplay({check:true}),a=replay(19001,0,17,t)
 const live=new World(19001,null,17),book=census(live)
 const skip=passage(live,book,6,'days')
 for(let i=1;i<=120;i++){
  live.tick(book);a.step()
  if(i<120)assert.ok(!progress(live,book,skip))
  if(i===115){
   const part=t.episodes().find(g=>g.id===5&&g.start===40)
   assert.equal(part.reason,'open')
   assert.equal(part.after,null)
  }
 }
 assert.ok(progress(live,book,skip))
 assert.ok(a.matches(json(live.save()),json(book)))
 const e=t.episodes().find(g=>g.id===5&&g.start===40)
 assert.equal(e.reason,'return')
 assert.equal(e.path.length,76)
 assert.deepEqual(e.before.people,[19])
 assert.deepEqual(e.after.people,[25])
 assert.deepEqual(e.after.watching,[])
 assert.equal(e.after.tick,116)
 assert.deepEqual(e.after.probe,{actual:[25],subjectStill:[],othersStill:[],oldWeather:[25],withoutNewborns:[25]})
 assert.equal(e.after.x,e.path.at(-1).x)
 assert.equal(e.path.filter(v=>v.action===5).length,12)
 assert.ok(e.path.every(p=>p.seenBy.length===0&&p.watchedBy.length===0))
})
test('a newborn is a new witness and the parent keeps its ID, age and position',()=>{
 const x=saved(31),g=x.episode,p=g.path.at(-1)
 assert.equal(verify(x).duration,247)
 assert.equal(p.child,46)
 assert.equal(p.id,31)
 assert.deepEqual(g.after.people,[46])
 assert.deepEqual(g.after.probe.subjectStill,[46])
 assert.deepEqual(g.after.probe.withoutNewborns,[])
 assert.equal(g.after.tick,p.tick+1)
 assert.ok(g.path.every((f,i)=>f.id===31&&f.age===g.path[0].age+i&&f.tick===170+i))
 assert.ok(g.path.some(v=>v.heard))
})
test('unsafe food and water on the final unseen action survive export and tampering fails closed',()=>{
 const x=saved(23)
 assert.equal(verify(x).end,'death')
 const last=x.episode.path.at(-1)
 assert.equal(last.tick,96)
 assert.equal(last.losses.food,14)
 assert.equal(last.losses.water,1.2)
 assert.equal(last.held,false)
 assert.ok(last.health<=0&&last.energy>100)
 x.episode.path.splice(8,1)
 assert.throws(()=>verify(x),/differs/)
 assert.throws(()=>reconstruct(19001,23,40,17,40+DAY-2),/full day/)
})
test('the model never counts a projected search or a missing observation as an extra sighting',()=>{
 const t=absenceReplay({check:true,minimum:1}),w=new t.Model(19001,null,17)
 for(let i=0;i<60;i++)w.tick()
 assert.equal(t.totals.actions,t.totals.unseen+t.totals.visible)
 assert.equal(t.totals.unseen,t.episodes().reduce((n,e)=>n+e.path.length,0))
 const b=w.beings[0]
 b.age++
 assert.throws(()=>w.tick(),/Broken life/)
})
test('browser gallery switches outcomes, scrubs, verifies and exports all steps from the isolated example',async()=>{
 const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
 const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
 const world=new World(73421,null,11),book=census(world),initial=json([world.save(),book])
 const elements=new Map(),$=k=>elements.get(k),noop=()=>{}
 function parse(html){
  for(const [,id] of html.matchAll(/\bid="(\w+)"/g))elements.set('#'+id,{isConnected:true,setAttribute:noop,
   getContext:()=>new Proxy({},{get:()=>noop}),set innerHTML(s){this.html=s;parse(s)},get innerHTML(){return this.html}})
 }
 let blob,cb
 const api={world,book,$,paper:{width:1248,height:912},paintIsland:noop,modal:{open:true},performance:{now:()=>0},
  pair:(a,b)=>a+b,stopAudio:noop,freeze:noop,dialog(title,s){elements.clear();parse(s)},document:{createElement:()=>({click:noop})},
  URL:{createObjectURL(o){blob=o;return 'test'},revokeObjectURL:noop},setTimeout:noop,requestAnimationFrame(fn){cb=fn}}
 const view=new Function(...Object.keys(api),part("'use strict'",'const $=')+part('function traceAbsence(','const exchangeCases=')+
  part('function pitches(', 'async function sing(')+part('function voiceCompass(','function room(')+
  part('function showDecision(','function travelDialog(')+';return {traceAbsence}')(...Object.values(api))
 view.traceAbsence(true)
 assert.equal($('#sightTime').textContent,'Tick 115')
 assert.match($('#sightStory').innerHTML,/#5 stays put · nobody/)
 assert.match($('#sightStory').innerHTML,/Others stay put · nobody/)
 $('#sightHear').onclick()
 assert.match($('#sightStep').innerHTML,/Heard #/)
 $('#sightEnd').onclick()
 $('#sightWhy').onclick()
 assert.match($('#odds').innerHTML,/Approach mineral/)
 $('#backDecision').onclick()
 assert.equal($('#sightTime').textContent,'Tick 115')
 $('#sightEat').onclick()
 assert.equal($('#sightTime').textContent,'Tick 42')
 $('#sightPlay').onclick();cb(300)
 assert.equal($('#sightTime').textContent,'Tick 43')
 $('#sightSet1').onclick();cb(600)
 assert.equal($('#sightTime').textContent,'Tick 96')
 assert.match($('#sightStep').innerHTML,/Unsafe food/)
 $('#sightSave').onclick()
 assert.deepEqual(JSON.parse(await blob.text()),saved(23))
 $('#sightSet2').onclick()
 assert.ok($('#sightStory').innerHTML.includes('Still out of sight')||$('#sightStory').innerHTML.includes('No earlier sighting'))
 $('#sightBirth').onclick()
 assert.equal($('#sightTime').textContent,'Tick 416')
 $('#sightWhy').onclick()
 assert.match($('#odds').innerHTML,/Changes to Approach food/)
 assert.match($('#odds').innerHTML,/Remove current audio/)
 assert.equal($('#nextDecision'),undefined)
 $('#backDecision').onclick()
 assert.equal($('#sightTime').textContent,'Tick 416')
 assert.equal(json([world.save(),book]),initial)
})
test('study accounting, retained lives and actual witnesses remain searchable',()=>{
 const data=tables().filter(t=>t.study==='absence')
 const get=name=>data.find(t=>t.path.endsWith('/'+name+'.csv')).data
 const worlds=get('worlds')
 assert.equal(worlds.length,16)
 assert.equal(get('episodes').length,1278)
 for(const w of worlds){
  const rows=get(+w.seed<19200?'episodes':'extended').filter(e=>e.seed===w.seed)
  assert.equal(rows.reduce((n,r)=>n+ +r.duration,0)+ +w.short,+w.unseen)
  assert.equal(+w.visible+ +w.unseen,+w.actions)
  assert.equal(+w.retained,+w.living+Math.min(+w.dead,128))
 }
 for(const being of ['7','31','46'])assert.ok(find({study:'absence',seed:'19102',being,tick:'170'},[],data).length)
})
test('every sight comparison matches its witnesses and the longest absence ended during rest',()=>{
 const data=tables().filter(t=>t.study==='absence')
 const get=name=>data.find(t=>t.path.endsWith('/'+name+'.csv')).data
 const rows=get('boundary'),key=r=>[r.seed,r.being,r.tick].join('/')
 const episodes=new Map([...get('episodes'),...get('extended')].filter(r=>r.end==='return').map(r=>[key(r),r]))
 assert.equal(rows.length,2324)
 for(const r of rows){
  const g=episodes.get(key(r))
  assert.ok(g)
  assert.equal(+g.last+1,+r.seen)
  assert.equal(r.duration,g.duration)
  assert.deepEqual(g.next.split('|').sort(),r.actual.split('|').sort())
  if(!+r.moved)assert.equal(r.subjectStill,r.actual)
  if(!+g.rainChange)assert.equal(r.oldWeather,r.actual)
  episodes.delete(key(r))
 }
 assert.equal(episodes.size,0)
 const longest=rows.find(r=>r.duration==='429')
 assert.equal(longest.action,'Rest')
 assert.equal(longest.actual,'292')
 assert.equal(longest.oldWeather,'')
 assert.equal(longest.subjectStill,'292')
 assert.equal(rows.filter(r=>!r.subjectStill).length,869)
 assert.equal(rows.filter(r=>!r.withoutNewborns).length,329)
})
