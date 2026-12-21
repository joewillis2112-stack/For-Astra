import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {observe,finish} from './observe.mjs'
import {measure} from './distance.mjs'
import {train,tails,summary,forecast} from './evaluate.mjs'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')

test('a failed attempt ends before the next trip, but its fixed window continues',()=>{
  const steps=Array.from({length:41},(_,k)=>({tick:k+1,a:k===0?15:k===3?5:6,x:k>1?5:1,y:0,
    moved:0,motion:k===0?.14:0,maintenance:.2,reward:k===3?1:0,dead:0}))
  const r=finish({x:5,y:0,tick:1,end:2,reason:'redirected',steers:1},steps,41)
  assert.deepEqual([r.duration,r.arrive20,r.reward20,r.meals20,r.reward40],[2,0,1,1,1])
  assert.ok(Math.abs(r.cost20-.54)<1e-12)
  const d=finish({x:5,y:0,tick:1,end:1,reason:'died',steers:1},[{...steps[0],dead:1}],41)
  assert.equal(d.death20,1)
  assert.equal(d.reward40,0)
  const open=finish({x:5,y:0,tick:1},steps.slice(0,1),1)
  assert.equal(open.reason,'open')
  assert.equal(open.arrive20,undefined)
})

test('the observer and both branches leave the natural world unchanged',()=>{
  const w=observe(8101,100,true),noFork=observe(8101,100,false)
  assert.deepEqual(w.trips,noFork.trips)
  assert.deepEqual(w.pairs.map(r=>r.tick),[21,61])
  for(const r of w.pairs){
    assert.equal(r.pathA[0].a,15)
    assert.notEqual(r.pathB[0].a,15)
    assert.ok(r.prob>0&&r.prob<1)
    assert.ok(Math.abs(r.cue-r.prob+r.quiet)<1e-12)
    assert.ok(Math.abs(r.first-r.pathA[0].reward+r.pathB[0].reward)<1e-12)
  }
  const first=w.pairs[0]
  assert.equal(first.other,4)
  assert.equal(first.actual,4)
  assert.equal(first.split,21)
  const check=measure(8301,60)
  assert.ok(check.out.matched&&check.out.competed>0)
  assert.ok(check.out.reranked<=check.out.competed)
})
test('future results do not enter forecasts, and evaluation seeds cannot train them',()=>{
  const models=JSON.parse(read('models.json')),r=observe(8001,30,false).trips[0]
  for(const m of models){
    const p=forecast(r,m)
    assert.ok(Number.isFinite(p))
    assert.equal(p,forecast({...r,arrived:1,end:0,reward20:-100,reason:'died',cost20:100},m))
  }
  assert.throws(()=>train([{totals:{seed:8101}}]))
  assert.equal(tails([{prob:.4},{prob:.2}],'prob'),null)
  const xs=tails([.5,.5,.3,.1].map((prob,tick)=>({prob,tick})),'prob')
  assert.deepEqual([xs.lo[0].tick,xs.hi[0].tick],[3,1])
  const a={seed:1,arm:'prob',target:'reward20',low:0,high:1,n:100,gain:1}
  assert.equal(summary([a,{...a,seed:2,high:-1,n:3,gain:-1}],'contrast','test')[0].gain,0)
})
test('every sampled natural return appears exactly once, with both paths and all tracked costs',()=>{
  const data=JSON.parse(read('replay.html').match(/<script id="records" type="application\/json">(.*?)<\/script>/)[1])
  const [header,...lines]=read('paired.csv').trim().split('\n').map(l=>l.split(','))
  const rows=lines.map(line=>Object.fromEntries(header.map((k,i)=>[k,line[i]])))
  const actual=rows.filter(r=>r.natural==='Revisit a place')
  assert.equal(rows.length,data.total)
  assert.equal(actual.length,data.cases.length)
  assert.equal(actual.length,33)
  for(const [i,c] of data.cases.entries()){
    const r=actual[i]
    assert.deepEqual([c.seed,c.being,c.tick],[+r.seed,+r.being,+r.tick])
    for(const [j,path] of c.paths.entries()){
      assert.equal(data.acts[path[0][2]],j?r.other:r.natural)
      assert.ok(path.length===40||path.at(-1)[5])
      for(const n of [20,40]){
        const p=path.slice(0,n),prefix=(j?'other':'return')+n+'_'
        assert.equal(p.filter(a=>a[2]===5).length,+r[prefix+'meals'])
        assert.ok(Math.abs(p.at(-1)[3]-r[prefix+'charge'])<1e-5)
        assert.ok(Math.abs(p.at(-1)[4]-r[prefix+'reward'])<1e-5)
      }
    }
  }
})
