import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {World,acts} from '../ablation.mjs'
import {observe} from './observe.mjs'
import {tables,find} from '../logbook/catalog.mjs'
import {inspect} from '../logbook/observe.mjs'
import {fileURLToPath} from 'node:url'

const sources=tables().filter(t=>t.study==='reunions')
const data=name=>sources.find(t=>t.path==='reunions/'+name+'.csv').data
const rows=[...data('initial'),...data('repeat')]
const count=(a,f)=>a.filter(f).length

test('independent replay recovers complete sightless gaps and end windows',()=>{
  const seed=10111,limit=225
  const {records}=observe(seed,limit)
  const last=new Map(),events=[]
  // Tick order is shuffled. Observe each completed action in execution order.
  class Monitor extends World {
    stepBeing(b,observer){
      super.stepBeing(b,observer)
      if(!last.has(b.id))last.set(b.id,this.t-1)
      if(!b.attention)return
      const gap=this.t-last.get(b.id)-1
      if(gap>=20)events.push([b.id,this.t,b.attention,gap,acts[b.action]])
      last.set(b.id,this.t)
    }
  }
  const w=new Monitor(seed,null,12)
  while(w.t<limit)w.tick()
  assert.deepEqual(records.map(r=>[r.being,r.tick,r.source,r.gap,r.action]),events)
  const example=records.find(r=>r.being===4&&r.tick===187)
  assert.deepEqual([example.gap,example.source,example.prior,example.otherKnown,example.visible],[24,33,0,1,2])
  assert.equal(example.seen20,8)
  assert.equal(example.seen40,'')
  assert.equal(example.p,example.pBlind)
})

test('all sightings survive exact indexing, including close first contacts and deaths',()=>{
  assert.equal(rows.length,2093)
  assert.equal(new Set(rows.map(r=>[r.seed,r.being,r.tick].join('/'))).size,rows.length)
  assert.equal(count(rows,r=>r.newChild==='1'),346)
  for(const r of rows){
    assert.ok(+r.distance<=6&&+r.gap>=20)
    assert.equal(+r.eligible,+(+r.distance>1))
    if(!+r.eligible)assert.deepEqual([+r.newChild,+r.distance,+r.prior],[1,0,0])
    if(!+r.prior)assert.deepEqual([r.action,r.p,r.call],[r.blind,r.pBlind,r.callBlind])
    for(const n of [20,40])assert.equal(r['seen'+n]==='',+r.tick+n>1600)
    if(r.seen40!=='')assert.ok(+r.seen40>=+r.seen20)
  }
  const q={study:'reunions',seed:'10111',tick:'187'}
  const findLife=being=>find({...q,being},[],sources)
  assert.ok(findLife('4').some(h=>h.detail.includes('being=4 tick=187 source=33')))
  assert.ok(findLife('33').some(h=>h.detail.includes('being=4 tick=187 source=33')))
  assert.equal(findLife('99999').length,0)
})
test('a different sampling interval can move the choice against the probability change',()=>{
  const familiar=rows.filter(r=>+r.prior&&+r.eligible)
  assert.equal(familiar.length,855)
  const flips=familiar.filter(r=>r.approach!==r.approachBlind)
  assert.equal(flips.length,9)
  assert.equal(count(flips,r=>(r.p-r.pBlind)*(r.approach-r.approachBlind)<0),2)
  for(const r of familiar){
    for(const [lo,p,a] of [['lo','p','approach'],['blindLo','pBlind','approachBlind']]){
      assert.equal(+(+r.draw>+r[lo]&&+r.draw<=+r[lo]+ +r[p]),+r[a])
    }
  }
  const groups=data('summary').filter(r=>r.arm==='return'&&r.target==='recognition')
  assert.deepEqual(groups.map(r=>[+r.n,+r.worlds]),[[431,16],[424,16]])
  assert.ok(+groups[0].upper<0&&+groups[1].upper>0&&+groups[1].lower<0)
})
test('optional replay version preserves the original v11 interface',()=>{
  assert.deepEqual(inspect(73421,20,13),inspect(73421,20,13,11))
  assert.throws(()=>inspect(73421,20,13,14),/version/)
  const cli=fileURLToPath(new URL('../log.mjs',import.meta.url))
  const result=spawnSync(process.execPath,[cli,'inspect','10111','4','187','12'],{encoding:'utf8'})
  assert.equal(result.status,0,result.stderr)
  const life=JSON.parse(result.stdout)
  assert.deepEqual([life.action,life.version],['Approach another',12])
})
