// Run with Node 20+ in the repository directory. The exact same engine powers index.html.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const source = readFileSync(new URL('index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
new Function(source)
const {World,YEAR,compareYears,emptyYear} = new Function(source.split('const $=')[0]+'; return {World,YEAR,compareYears,emptyYear}')()
const advance=(w,n)=>{for(let i=0;i<n;i++)w.tick()}
const copy=w=>JSON.parse(JSON.stringify(w.save()))
// This control exists only in this headless test. No switches affect a browser world.
class WithoutDemonstrations extends World {
 observe(){}
}
class WithoutCallLearning extends World {
 learnSound(b,seq){if(seq)for(const key of seq.active)b.sounds[key].n++}
}
if(['--survey','--control','--silent-memory'].includes(process.argv[2])){
 const Model=process.argv.includes("--silent-memory")?WithoutCallLearning:process.argv.includes('--control')?WithoutDemonstrations:World
 for(let seed of (process.argv.length>3?process.argv.slice(3).map(Number):[17,343,1234,6891,52780,73421])){
  let w=new Model(seed),pop=[],peak=0
  for(let i=1;i<=5*YEAR;i++){
   w.tick()
   peak=Math.max(peak,w.beings.length)
   if(i%YEAR===0)pop.push(w.beings.length)
  }
  const {seen,changed,later,after,relays,counts}=w.study
  const calls=Object.values(w.signals)
  const sum=f=>calls.reduce((n,s)=>n+f(s),0)
  const pairs=Object.values(w.listening.pairs)
  const totals=Object.fromEntries(['n','repeat','trials','known','changes','strict'].map(k=>[k,pairs.reduce((sum,r)=>sum+r[k],0)]))
  console.log(JSON.stringify({seed,archive:w.archive.totals,...totals,longer:w.listening.longer,maxRun:w.listening.longest?.stream.length,peak,pop,births:w.serial-w.founders,seen,changed,later,after,relays,counts,heard:sum(s=>s.probes||0),flips:sum(s=>s.flips?.reduce((a,b)=>a+b,0)||0)}))
 }
}else{
 const a=new World(73421)
 let b=new World(a.seed)
 const weights=JSON.stringify(b.beings[0].net[0].out)
 advance(a,YEAR+17)
 advance(b,1)
 assert.notEqual(JSON.stringify(b.beings.find(o=>o.id===1).net[0].out),weights)
 advance(b,256)
 b=new World(b.seed,copy(b))
 for(let n=YEAR+17-257;n>0;n-=64)advance(b,Math.min(n,64))
 assert.deepEqual(copy(a),copy(b),'batch and JSON restore must reproduce all state')
 assert.equal(a.beings.length,a.serial-a.deaths)
 assert.ok(a.serial>a.founders)
 for(let o of a.beings){
  assert.ok(o.g.every(g=>g>=0&&g<=1))
  assert.ok(o.net.every(n=>n.out.every(Number.isFinite)))
 }
 // The same speaker can repeat a pair without increasing the distinct count.
 const atlas=new World(300)
 const caller=atlas.beings[0]
 caller.tone=13
 atlas.t=1
 atlas.emission(caller,2,0)
 assert.equal(atlas.archive.current.totals[0],0,'no cross-year pair')
 atlas.t=2
 atlas.emission(caller,2,0)
 atlas.t++
 atlas.emission(caller,2,0)
 atlas.emission(caller,2,1)
 assert.deepEqual(atlas.archive.current.pairs['2d'],[[2,1],[1,1],[0,0],[0,0]])
 const year=(n,region)=>{
  let yr=emptyYear(n)
  yr.totals=[300,300,300,300]
  yr.pairs.ab=yr.totals.map((_,i)=>i===region?[12,4]:[1,1])
  return yr
 }
 let overlap=compareYears(year(1,0),year(4,0))
 assert.equal(overlap.same,1)
 assert.equal(overlap.expected,.25)
 const rotated=compareYears(year(1,0),year(4,3))
 assert.equal(rotated.same,0)
 assert.equal(rotated.expected,.25)
 const thin=year(4,0)
 thin.totals=[300,249,249,249]
 assert.equal(compareYears(year(1,0),thin).early,0)
 let solo=year(1,0)
 solo.pairs.ab[0][1]=1
 assert.equal(compareYears(solo,year(4,0)).early,0)
 for(let i=1;i<=4;i++){
  atlas.archive.current=year(i,0)
  atlas.closeYear()
 }
 assert.equal(atlas.archive.totals.same,1)
 assert.equal(atlas.archive.comparisons[0].from,1)
 assert.equal(atlas.archive.comparisons[0].to,4)
 // Disabling the entire observer archive must leave the simulation unchanged.
 class NoArchive extends World {emission(){} closeYear(){}}
 let untracked=new NoArchive(73421)
 advance(untracked,YEAR+17)
 const plain=w=>{
  let s=copy(w)
  delete s.archive
  for(let b of s.beings){delete b.emitted;delete b.callYear}
  return s
 }
 assert.deepEqual(plain(a),plain(untracked))
 console.log('Passed: unique speakers, year boundaries, turnover baseline and observer independence.')
 const listener=new World(42)
 const b0=listener.beings[0]
 const call=(id,tone)=>listener.listen(b0,{id,tone,callKey:tone})
 assert.equal(call(1,0),null)
 assert.equal(call(2,1),null,'switching speakers ends a run')
 assert.equal(call(2,-1),null)
 assert.equal(call(2,0),null,'a gap ends a run')
 let seq=call(2,1)
 assert.equal(seq.key,'01')
 b0.action=4
 listener.learnSound(b0,seq,1)
 assert.ok(b0.sounds['01'].w[4]>0)
 assert.equal(call(2,0).key,'10')
 seq=call(2,1)
 assert.equal(seq.longest,2)
 assert.ok(seq.active.includes('101'))
 const raw=Array(25).fill(0)
 listener.applySound(b0,seq,raw)
 assert.ok(raw[4]>0)
 assert.deepEqual(seq.bare,seq.swapped)
 assert.equal(seq.bare[4],0)
 listener.spawn(b0.x,b0.y,b0)
 assert.ok(!listener.beings.at(-1).sounds)
 // Disable the update alone. With no pair weights every swapped choice
 // must match the original even though visible imitation remains enabled.
 let zero=new WithoutCallLearning(73421)
 advance(zero,180)
 const rows=Object.values(zero.listening.pairs)
 assert.ok(rows.some(r=>r.trials))
 assert.ok(rows.every(r=>r.changes===0))
 for(const r of Object.values(a.listening.pairs)){
  assert.equal(r.n,r.local.reduce((x,y)=>x+y,0))
  assert.ok(r.known<=r.trials&&r.strict<=r.known&&r.strict<=r.changes)
  if(r.strict)assert.ok(r.example.prior&&r.example.opposite&&r.example.a!==r.example.bare)
 }
 console.log('Passed: speaker continuity, learned order, inheritance and zero-weight control.')
 const z=new World(17)
 z.beings=[]
 for(let c of z.cells){c.fire=c.fish=0}
 z.weather='Clear'
 advance(z,30)
 assert.equal(z.beings.length,0)
 assert.ok(z.cells.every(c=>!c.fish&&!c.fire))
 const pupil={x:12.5,y:11.5}
 z.view=[{id:44,x:14.5,y:11.5}]
 z.land[11*112+13].cave=true
 assert.equal(z.sense(pupil).other,null)
 z.land[11*112+13].cave=false
 z.land[11*112+13].h=.1
 z.land[11*112+12].cave=false
 z.land[11*112+12].h=.1
 z.land[11*112+14].cave=false
 z.land[11*112+14].h=.1
 assert.equal(z.sense(pupil).other.id,44)
 // Require an uninterrupted view. Neither a late arrival nor an intervening
 // occlusion should teach a gesture. Zero imitation suppresses copying.
 const lab=new World(51)
 const learner=lab.beings[0]
 const example={id:9999,action:10,shown:true,path:[9998,9999]}
 lab.observe(learner,example,0)
 lab.observe(learner,null,0)
 lab.observe(learner,example,0)
 assert.deepEqual(learner.memory,{})
 const gene=learner.g[3]
 learner.g[3]=0
 lab.observe(learner,example,0)
 assert.deepEqual(learner.memory,{})
 learner.g[3]=gene
 lab.observe(learner,example,0)
 assert.equal(learner.memory[10].source,9999)
 assert.equal(lab.study.seen,1)
 lab.spawn(learner.x,learner.y,learner)
 assert.deepEqual(lab.beings.at(-1).memory,{})
 // Identical scores in the silent comparison must never produce a flip.
 // The entire comparison must take exactly one random draw.
 const scores=Array(15).fill(0)
 const before=lab.rng
 lab.rand()
 const expected=lab.rng
 lab.rng=before
 const choice=lab.choose(learner,scores.slice(),0,scores.slice())
 assert.equal(choice.a,choice.alternative)
 assert.equal(lab.rng,expected)
 lab.t=2000
 lab.choose(learner,scores.slice(),0,null)
 assert.deepEqual(learner.memory,{})
 assert.ok(a.study.later>0&&a.study.after>0&&a.study.relays>0)
 assert.equal(a.study.later,a.study.counts.reduce((x,y)=>x+y,0))
 for(const event of [...a.study.recent,a.study.longest,a.study.oldest]){
  assert.ok(event.delay>=20)
  assert.notEqual(event.a,event.without)
  assert.equal(event.id,event.chain.at(-1))
  assert.equal(event.source,event.chain.at(-2))
  assert.equal(new Set(event.chain).size,event.chain.length)
 }
 // Old worlds have no observational history. Start recording at migration.
 const legacy=copy(a)
 delete legacy.archive
 delete legacy.listening
 delete legacy.study
 for(const o of legacy.beings){
  for(let k of ["stream","speaker","traces","sounds","emitted","callYear"])delete o[k]
  delete o.memory
  delete o.shown
  delete o.path
  delete o.attention
 }
 for(const s of Object.values(legacy.signals)){
  delete s.probes
  delete s.flips
 }
 const upgraded=new World(legacy.seed,legacy)
 assert.equal(upgraded.archive.current.complete,false)
 assert.equal(upgraded.listening.since,a.t)
 assert.equal(upgraded.study.since,a.t)
 assert.equal(upgraded.study.seen,0)
 advance(upgraded,50)
 console.log('Passed: delayed imitation, occlusion, relay provenance, silent comparisons and legacy migration.')
 console.log('Passed: learning, visibility, replay, population accounting, extinction, finite weights, fish and fire.')
}
