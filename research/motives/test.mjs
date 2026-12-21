import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import {World,W,H,terrain} from './island.mjs'
import {observe} from './observe.mjs'
import {match,travel} from './routes.mjs'
import {seeds} from './terrain.mjs'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const rows=name=>{
  const [header,...data]=read(name+'.csv').trim().split('\n')
  return data.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[header.split(',')[i],v])))
}
test('new seeds have distinct geography and founders, reference is replayable',()=>{
  const a=new World(73421),b=new World(73421),other=new World(9014)
  assert.deepEqual(a.land,b.land)
  assert.deepEqual(a.beings,b.beings)
  assert.notDeepEqual(a.land.slice(0,1),other.land.slice(0,1))
  assert.notDeepEqual(a.beings[0].g,other.beings[0].g)
  const table=rows('terrain')
  assert.deepEqual(table.map(r=>+r.seed),[73421,...seeds])
  for(const r of table){
    assert.deepEqual([+r.width,+r.height,+r.sites,+r.founders],[W,H,2380,18])
    assert.ok(Math.abs(+r.land+ +r.Inlet+ +r.Stream+ +r.Pool-100)<.001)
  }
  assert.equal(terrain(73421,2).caveSites,9)
})
test('unchanged histories, concurrent choices and successful gift under default rules',()=>{
  const w=observe(73421,11,100,20)
  const gift=w.trace.find(r=>r.tick===13)
  assert.deepEqual([gift.parent,gift.neighbor,gift.kin,gift.frail,gift.action,gift.shown],[15,15,true,true,7,true])
  assert.equal(gift.effects.trait.action,5)
  assert.equal(gift.effects.fixed.action,5)
  assert.equal(gift.effects.reinforcement.action,7)
  assert.ok(gift.prob[5]>.81&&gift.prob[7]<.09)
  for(const t of w.trace){
    assert.ok(Math.abs(t.prob.reduce((s,p)=>s+p,0)-1)<1e-9)
    let draw=t.draw
    assert.equal(t.prob.findIndex(p=>(draw-=p)<=0&&p>0),t.action)
  }
  const other=observe(9001,12,110)
  assert.ok(other.pairs.length)
  for(const r of other.pairs){
    assert.equal(r.tick<=91,r.hitA20!==undefined)
    assert.equal(r.tick<=71,r.hitA40!==undefined)
  }
})
test('same body, equal distance, real differences in exposure and travel time',()=>{
  const w={t:50,temp:15,precip:false,location:(x,y)=>({water:x>0,h:0,cave:false}),placeValue:(_,p)=>p.value}
  const a={x:4,y:0,at:48,act:4,local:{},value:.4}
  const c={x:-4,y:0,at:50,act:5,strength:1,value:0}
  const body={x:0,y:0,wet:0,cold:0,hp:100,net:[],sites:[a,c],g:[0,.5]}
  const place={p:a,distance:4,contenders:2,value:a.value,strength:.8}
  const r=match(w,body,place,false)
  assert.ok(r.saving<0&&r.neutral>0&&r.timeSaved<0)
  assert.ok(Math.abs(travel(w,body,c,4,false).time-2.8/.46)<1e-8)
  c.x=-4.11
  assert.equal(match(w,body,place,false),undefined)
  c.x=3.99;c.y=.05
  assert.equal(match(w,body,place,false),undefined)
  assert.equal(match(w,body,{...place,contenders:1},false),undefined)
})
test('all social opportunities and decision effects reconcile',()=>{
  const worlds=rows('worlds').slice(2),actions=rows('actions').filter(r=>r.cohort==='pooled')
  const social=rows('social'),sum=(a,k)=>a.reduce((s,r)=>s+Number(r[k]),0)
  assert.equal(sum(worlds,'decisions'),sum(actions.slice(0,19),'chosen'))
  assert.equal(sum(worlds,'spoken'),+actions[19].chosen)
  for(const k of ['eligible','chosen'])assert.equal(sum(social,k),+actions[2][k])
  assert.equal(sum(social,'needChanges'),+actions[2].need)
  assert.equal(sum(social.filter(r=>r.arm==='zero'),'needChanges'),0)
  for(const r of rows('effects')){
    assert.ok(+r.tested<=+r.eligible&&+r.changed<=+r.positive)
    assert.ok(+r.positive+ +r.negative<=+r.tested)
  }
  assert.equal(sum(worlds,'matched'),sum(rows('routes').filter(r=>r.arm==='all'),'n'))
})
test('offline reader controls traverse all 97 recorded decisions',()=>{
  const html=read('life.html')
  const records=html.match(/type="application\/json">(.*?)<\/script>/)[1]
  const ui=Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],{}]))
  ui.records.textContent=records
  const buttons=[...html.matchAll(/data-tick="(\d+)"/g)].map(m=>({dataset:{tick:m[1]},setAttribute(){}}))
  runInNewContext(html.split('<script>')[1].split('</script>')[0],{document:{
    getElementById:id=>ui[id],querySelectorAll:()=>buttons}})
  assert.match(ui.heading.textContent,/Share/)
  assert.match(ui.options.innerHTML,/81.86%/)
  assert.match(ui.effects.innerHTML,/2.93%/)
  for(const b of buttons){b.onclick();assert.equal(+b.dataset.tick,ui.tick.value)}
  for(let tick=4;tick<=100;tick++){
    ui.tick.oninput({target:{value:tick}})
    assert.equal(ui.next.disabled,tick===100)
    assert.equal(ui.back.disabled,tick===4)
    assert.doesNotMatch(ui.options.innerHTML+ui.effects.innerHTML,/NaN|undefined/)
  }
  ui.back.onclick();assert.equal(ui.tick.value,99)
  ui.next.onclick();assert.equal(ui.tick.value,100)
})
