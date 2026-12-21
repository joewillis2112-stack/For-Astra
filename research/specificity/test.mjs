import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {nearest,substitute,sameMotor,estimate,advance,observe} from './observe.mjs'
import {fit,predict,train,score,summarize,fitSeeds,testSeeds,repeatSeeds} from './forecast.mjs'
import {classify} from './targets.mjs'

const models=JSON.parse(readFileSync(new URL('coefficients.json',import.meta.url),'utf8'))
const point=(x,at,last,n=4)=>({x,y:0,act:4,at,local:{last,n}})

test('nearest earlier memory, overlapping centers, ties and disjoint substitutes',()=>{
  const p=point(.5,3,13),q=point(.5,2,16),b={x:0,y:0,sites:[p,q,point(0,1,19)]}
  assert.equal(nearest(b,20),p)
  assert.equal(classify(q,b,20,p),'overlap')
  assert.equal(classify(p,b,20,p),'exact')
  assert.equal(classify({...p},b,20,p),'replacedOrExpired')
  const elsewhere=point(4,5,11)
  b.sites.push(point(2,5,13),point(5,1,13,9),point(6,1,13,1),point(4,1,2),point(4,1,19),{...point(4,1,13),act:5},elsewhere)
  assert.equal(substitute(b,p,20),elsewhere)
  assert.equal(classify(elsewhere,b,20,p),'enRoute')
  const unseen=point(.7,2,16)
  delete unseen.local;b.sites.push(unseen)
  assert.equal(classify(unseen,b,20,p),'noPriorSample')
})

test('the same-action comparison excludes different actions, stale and nearby controls, and the last tick',()=>{
  const step=(tick,x,action=1)=>({tick,x,y:0,action,signal:tick/40})
  const p=point(0,8,18)
  const steps=[step(7,0),step(8,3),step(10,0),step(12,3),step(15,0,3),step(18,1.6),step(19,3)]
  const pair=sameMotor(steps,p,1,20)
  assert.deepEqual([pair.insideTick,pair.outsideTick],[10,8])
  assert.equal(sameMotor(steps,p,2,20),null)
  assert.equal(sameMotor([step(9,0),step(20,3)],p,1,23),null)
  assert.equal(sameMotor([step(19,3),step(20,0)],p,1,21),null)
})

test('value decays before updating, and the scoring code only uses historical predictors',()=>{
  const a=advance(null,1,10,.1,1)
  assert.equal(estimate(a,11,10),.1*Math.exp(-1))
  const rows=[{base:0,any:0,signal:.5},{base:0,any:0,signal:.5}]
  const m=fit(rows,'before',false,'signal')
  assert.ok(Math.abs(predict(rows[0],m)-1/2.001)<1e-12)
  const r={...rows[0],action:1,same:.3,local:-.2}
  assert.equal(predict(r,models.actionLocal),predict({...r,signal:-1,future:5},models.actionLocal))
  assert.equal(new Set([...fitSeeds,...testSeeds,...repeatSeeds]).size,64)
  assert.throws(()=>train([{summary:{seed:7101}}]))
})

test('paired estimates weight worlds equally, reject duplicate worlds and retain negative cases',()=>{
  const a={seed:7101,arm:'primary',n:5,referenceMSE:1,alternativeMSE:0,gain:1}
  const b={...a,seed:7102,n:600,alternativeMSE:2,gain:-1}
  const [s]=summarize([a,b])
  assert.deepEqual([s.worlds,s.events,s.gain,s.wins,s.losses],[2,605,0,1,1])
  assert.throws(()=>summarize([a,a]))
})

test('shortening the run leaves forecasts intact and censors only incomplete windows',()=>{
  const w=observe(7101,94),prefix=observe(7101,73)
  const pick=(w,id,t)=>w.entries.find(r=>r.being===id&&r.tick===t)
  const a=pick(w,17,73),b=pick(prefix,17,73)
  const {future,meals,gathers,died,steps,...prior}=a
  assert.deepEqual(b,prior)
  assert.equal(a.direct,1)
  assert.equal(a.gap,64)
  assert.equal(steps,20)
  assert.equal(score(b,models).future,undefined)
  assert.ok(score(a,models).primary.gain>0)
  assert.ok(score(pick(w,12,48),models).primary.gain<0)
  const c=pick(w,19,50)
  assert.ok(score(c,models).swap.gain>0&&score(c,models).sameMotor.gain<0)
})
