// Run with Node 20+ in the repository directory. The exact same engine powers index.html.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const source = readFileSync(new URL('index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
new Function(source)
const {World,YEAR,compareYears,emptyYear,census,passage,progress,replay,sampleAt,stride,routeSamples,acts} = new Function(source.split('const $=')[0]+'; return {World,YEAR,compareYears,emptyYear,census,passage,progress,replay,sampleAt,stride,routeSamples,acts}')()
const advance=(w,n)=>{for(let i=0;i<n;i++)w.tick()}
const copy=w=>JSON.parse(JSON.stringify(w.save()))
// This control exists only in this headless test. No switches affect a browser world.
class WithoutDemonstrations extends World {
 observe(){}
}
class WithoutCallLearning extends World {
 learnSound(b,seq){if(seq)for(const key of seq.active)b.sounds[key].n++}
}
function auditHeat(w){
 const h=w.thermal,balance=w.heatBalance(),live=new Map()
 assert.equal(balance.difference,0,'energy balance at tick '+w.t)
 assert.equal(h.carried,h.placed+h.failed+w.beings.filter(b=>b.ember).length)
 assert.equal(h.serial,h.lightning+h.pyrite+h.spread+h.carried)
 assert.equal(h.input,h.lightning*42+h.pyrite*14)
 for(let i=0;i<w.cells.length;i++){
  const c=w.cells[i]
  if(!c.fire)continue
  assert.ok(!w.land[i].water&&c.fire<=64&&c.fire>0)
  assert.equal(h.nodes[c.hot].site,i)
  assert.ok(!live.has(c.hot));live.set(c.hot,c.fire)
 }
 for(let b of w.beings)if(b.ember){
  assert.ok(!live.has(b.coal));live.set(b.coal,b.ember)
  let n=h.nodes[b.coal]
  assert.equal(n.who,b.id);assert.equal(n.site,null)
  assert.equal(n.track.at(-1)[3],b.ember)
 }
 for(let n of Object.values(h.nodes)){
  assert.equal(n.initial+5*n.spent-n.sent-n.lost,live.get(n.id)||0)
  assert.equal(live.has(n.id),n.end===undefined)
  if(!n.parent){
   assert.ok(n.kind==='lightning'||n.kind==='pyrite')
   if(n.kind==='pyrite')assert.ok(w.land[n.site].ore)
  }else{
   const parent=h.nodes[n.parent]
   assert.ok(n.parent<n.id&&parent.at<=n.at)
   if(n.kind==='spread')assert.ok(w.land[parent.site].links.includes(n.site))
   else{
    assert.equal(n.from,parent.site)
    assert.equal(n.initial,Math.min(24,Math.floor(n.before/2)))
    assert.ok(n.track.every(([t,x,y,heat],i)=>t===n.at+i&&heat>=0&&heat<=(i?n.track[i-1][3]:n.initial)))
    if(n.placed)assert.equal(n.delivered,n.track.at(-1)[3])
   }
  }
 }
}
if(process.argv[2]==='--last-seen'){
 for(let seed of process.argv.length>3?process.argv.slice(3).map(Number):[73421,17,343]){
  let w=new World(seed),book=census(w)
  while(w.t<5*YEAR&&w.beings.length)w.tick(book)
  let {recent,found,missing,probes,...counts}=w.searches
  console.log(JSON.stringify({seed,tick:w.t,living:w.beings.length,generation:book.high,...counts}))
 }
}else if(process.argv[2]==='--encounters'){
 for(let seed of process.argv.length>3?process.argv.slice(3).map(Number):[73421,17,343]){
  let w=new World(seed,null,10),book=census(w)
  while(w.t<5*YEAR&&w.beings.length)w.tick(book)
  let {gifts,effects,meetings,...counters}=w.encounters
  console.log(JSON.stringify({seed,tick:w.t,living:w.beings.length,generation:book.high,...counters}))
 }
}else if(process.argv[2]==='--voices'){
 for(const seed of process.argv.length>3?process.argv.slice(3).map(Number):[73421,17,343]){
  let w=new World(seed,null,9),book=census(w)
  for(let i=0;i<5*YEAR&&w.beings.length;i++)w.tick(book)
  let {waves,recent,gaps,effects,...stats}=w.voices
  for(let k of ['total','hidden','asymmetric']){
   let s=stats[k]
   if(s.n){s.base/=s.n;s.model/=s.n}
  }
  console.log(JSON.stringify({seed,t:w.t,living:w.beings.length,generation:book.high,...stats}))
 }
}else if(process.argv[2]==='--fire'){
 for(let seed of (process.argv.length>3?process.argv.slice(3).map(Number):[73421,17,343])){
  let w=new World(seed,null,8),ledger=census(w),pop=[]
  for(let i=1;i<=5*YEAR;i++){
   w.tick(ledger)
   assert.equal(w.heatBalance().difference,0)
   if(i%20===0)auditHeat(w)
   if(i%YEAR===0)pop.push(w.beings.length)
  }
  let {nodes,...stats}=w.thermal
  console.log(JSON.stringify({seed,pop,gen:ledger.high,...stats,balance:w.heatBalance(),
   example:w.fireLine(stats.longest).map(({id,kind,at,who,initial,placed,delivered,ignited,spent})=>({id,kind,at,who,initial,placed,delivered,ignited,spent}))}))
 }
}else if(process.argv[2]==='--places'){
 for(let seed of (process.argv.length>3?process.argv.slice(3).map(Number):[73421,17,343])){
  let w=new World(seed,null,7),ledger=census(w),pop=[],peak=0
  for(let i=1;i<=5*YEAR;i++){
   w.tick(ledger)
   peak=Math.max(peak,w.beings.length)
   if(i%YEAR===0)pop.push(w.beings.length)
  }
  let {examples,recent,afterLoss,...counts}=w.places
  const sample=examples[0]
  console.log(JSON.stringify({seed,pop,peak,gen:ledger.high,delayed:w.study.later,afterDeath:w.study.after,counts,
   example:sample&&{...sample,trace:undefined,death:ledger.lives[sample.source]?.end}}))
 }
}else if(['--survey','--control','--silent-memory'].includes(process.argv[2])){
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
  console.log(JSON.stringify({seed,partial:w.listening.partial,novel:w.listening.novel,retained:w.listening.retained,archive:w.archive.totals,...totals,longer:w.listening.longer,maxRun:w.listening.longest?.stream.length,peak,pop,births:w.serial-w.founders,seen,changed,later,after,relays,counts,heard:sum(s=>s.probes||0),flips:sum(s=>s.flips?.reduce((a,b)=>a+b,0)||0)}))
 }
}else{
 // True position and mortality of an absent contact cannot steer recall.
 {
  let w=new World(11),b=w.beings[0],other=w.beings[1]
  Object.assign(b,{x:35,y:30})
  w.t=80;w.precip=false
  b.contacts={[other.id]:{last:60,n:8,mean:-.3,x:43,y:30}}
  let point=w.lastSeen(b,null)
  assert.deepEqual([point.x,point.y,point.bearing],[43,30,0])
  other.x=1;other.y=1
  assert.deepEqual(w.lastSeen(b,null),point)
  assert.equal(w.lastSeen(b,other),null)
  w.beings.splice(1,1)
  assert.deepEqual(w.lastSeen(b,null),point)
  b.contacts[other.id].x=38
  assert.equal(w.lastSeen(b,null),null)
  b.contacts[other.id].x=43
  w.t=4000
  assert.equal(w.lastSeen(b,null),null)
  w.spawn(35,30,b)
  assert.equal(w.lastSeen(w.beings.at(-1),null),null)
  assert.ok(b.net.every(n=>n.w.length===51&&n.out.length===29&&n.elig.length===29))
 }
 {
  let w=new World(73421),book=census(w),check=replay(w.seed,0),resumed
  let trip=passage(w,book,1,'years'),stop='',firstMissing
  trip.watchSearch=0
  for(let t=1;t<=810;t++){
   w.tick(book)
   check.step()
   if(!stop)stop=progress(w,book,trip)
   if(t===71){
    assert.ok(w.beings.find(b=>b.id===10).search)
    resumed=new World(w.seed,copy(w))
   }else if(resumed)resumed.tick()
   if(t===129)firstMissing=w.searches.missing[0]
   let s=w.searches
   assert.equal(s.started,s.seen+s.elapsed+s.died+s.switched+w.beings.filter(b=>b.search).length)
  }
  assert.ok(check.matches(JSON.stringify(w.save()),JSON.stringify(book)))
  assert.ok(JSON.stringify(w.save())===JSON.stringify(resumed.save()))
  assert.deepEqual([trip.searchEvent.id,trip.searchEvent.other,trip.searchEvent.end],[10,15,81])
  assert.ok(stop)
  assert.ok(firstMissing.absent&&book.lives[firstMissing.other].end<firstMissing.start)
  for(let [from,to,code] of [[1,17,'9'],[17,1,'1']]){
   let a=book.lives[from],b=book.lives[to]
   let sent=sampleAt(a,101-a.start),heard=sampleAt(b,102-b.start)
   assert.deepEqual([sent.sent,heard.heard,heard.speaker],[code,code,from])
  }
  assert.equal(book.lives[1].end,102)
  assert.equal(book.lives[17].end,129)
  assert.deepEqual(w.searches.missing.at(-1),firstMissing)
  assert.deepEqual(w.searches.found.at(-1),trip.searchEvent)
  let s=w.searches,e=s.probes.find(e=>e.end===800)
  assert.deepEqual([e.id,e.other,e.alternative,e.alt.a],[61,74,0,15])
  for(let cases of [s.recent,s.found,s.probes,s.missing]){
   assert.ok(cases.length<=32)
   for(let r of cases){
    let a=book.lives[r.id],b=book.lives[r.other]
    let anchor=sampleAt(b,r.last-1-b.start)
    assert.ok(Math.hypot(r.x-anchor.x,r.y-anchor.y)<.0008)
    assert.equal(r.absent,b.end!==null&&b.end<r.start)
    assert.ok(r.end>=r.start&&r.end-r.start<=20)
    assert.ok(r.turns.every(t=>sampleAt(a,t-a.start).action===acts[18]))
    if(r.changed)assert.ok(r.reason==='seen'&&r.step===r.end-1&&r.alternative!==r.other)
    if(r.reason==='seen')assert.ok(!r.absent&&(b.end===null||b.end>=r.end))
   }
  }
  console.log('Passed: private last sightings, missing contacts, route conservation, next-view comparison, advance and exact v11 replay.')
 }
 // Encounters only use the observer's own history of the current neighbor.
 {
  const w=new World(7,null,10),[b,o]=w.beings
  assert.equal(w.recognition(b,o),null)
  let choice={a:4,withoutCompany:4}
  w.t=1
  w.encounter(b,o,null,1,choice,true,false)
  assert.equal(w.recognition(o,b),null)
  assert.equal(w.encounters.returns,0)
  w.t++
  let first=w.recognition(b,o)
  assert.ok(first.outcome>0&&first.familiar>0)
  w.t=22
  let later=w.recognition(b,o)
  assert.ok(later.familiar<first.familiar&&later.outcome<first.outcome)
  w.encounter(b,o,later,-1,choice,true,false)
  assert.equal(w.encounters.meetings[0].gap,20)
  w.spawn(b.x,b.y,b)
  assert.equal(w.recognition(w.beings.at(-1),o),null)
  assert.ok(w.beings.at(-1).net.every(n=>n.w.length===46))
 }
 {
  let w=new World(73421,null,10),book=census(w),proof=replay(73421,0,10),resumed
  for(let t=1;t<=600;t++){
   w.tick(book);proof.step()
   if(t===139)resumed=new World(w.seed,copy(w))
   else if(resumed)resumed.tick()
   if(t===13){
    let e=w.encounters.gifts[0]
    assert.deepEqual([e.at,e.id,e.other,e.shared],[13,20,15,true])
   }
  }
  assert.ok(proof.matches(JSON.stringify(w.save()),JSON.stringify(book)))
  assert.ok(JSON.stringify(w.save())===JSON.stringify(resumed.save()))
  const v=w.encounters
  assert.ok(v.changed&&v.voice&&v.returns&&v.shares)
  assert.ok(v.familiar<v.sightings)
  assert.ok(v.meetings.every(e=>e.gap>=20))
  assert.ok(v.effects.every(e=>e.switched||e.voice))
  for(let list of [v.meetings,v.gifts,v.effects]){
   assert.ok(list.length<=40)
   for(let e of list){
    let a=book.lives[e.id],b=book.lives[e.other]
    let s=sampleAt(a,e.at-a.start),p=sampleAt(a,e.at-a.start-1),q=sampleAt(b,e.at-b.start-1)
    assert.equal(acts[e.a],s.action)
    assert.equal(e.tone<0?'.':e.tone.toString(16),s.sent)
    assert.equal(e.voice,(e.tone<0)!==e.quiet)
    assert.equal(e.switched,e.a!==e.without)
    assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<6.002)
   }
  }
  console.log('Passed: private encounter memories, fading, returns, independent newborns, observed pairs and exact v10 replay.')
 }
 // The quiet visible neighbor remains the only source of demonstrations.
 {
  const w=new World(55,null,9),b=w.beings[0],neighbor={x:38,y:28,id:2,tone:-1}
  Object.assign(b,{x:37,y:28})
  w.view=[neighbor]
  w.precip=false
  w.voices.waves=[{id:3,x:45,y:28,tone:0,callKey:0,seen:15}]
  let ear=w.hear(b)
  assert.equal(w.sense(b).other,neighbor)
  assert.equal(ear.source.id,3)
  assert.equal(ear.direction,0)
  w.precip=true
  assert.equal(w.hear(b),null)
  w.precip=false
  w.voices.waves.push({id:4,x:37,y:36,tone:5})
  assert.ok(w.hear(b).masked)
  w.voices.waves[1].y=32
  assert.equal(w.hear(b).source.id,4)
  w.visible=()=>false
  assert.ok(w.hear(b).blocked)
  w.voices.waves.pop()
  assert.equal(w.hear(b),null)
  w.listen(b,ear.source)
  let f=w.forecast(b,2)
  assert.deepEqual(f.guesses.map(g=>g.k),[0,2,3])
  assert.deepEqual(f.inputs,[0,0,0,0])
  w.heardEvent(b,ear,2,f,{a:6,withoutPrediction:6,alternative:6})
  for(w.t=1;w.t<=7;w.t++)w.finishHearing(b,w.t===3?1:0)
  assert.deepEqual(b.expectations,{})
  w.finishHearing(b,8)
  assert.deepEqual(b.expectations['0'],{0:[1,1],2:[1,0],3:[1,1]})
  assert.equal(w.voices.completed,1)
  assert.equal(w.voices.total.n,0)
  // A pair only supersedes a familiar single sound after three completions.
  b.stream='a0'
  b.expectations={'*':{0:[12,6]},'0':{0:[5,1]},a0:{0:[2,2]}}
  assert.ok(w.forecast(b,0).inputs[0]<0)
  b.expectations.a0[0]=[3,3]
  assert.ok(w.forecast(b,0).inputs[0]>0)
  assert.equal(w.forecast(b,1).inputs[0],0)
  w.spawn(37,28,b)
  assert.equal(w.beings.at(-1).expectations,undefined)
  assert.ok(b.net.every(n=>n.w.length===44&&n.out.length===28&&n.elig.length===28))
 }
 {
  const w=new World(73421,null,9),book=census(w),proof=replay(w.seed,0,9)
  let restored,early,stop=passage(w,book,1,'years'),reason=''
  stop.watchVoice=0
  for(let i=1;i<=600;i++){
   w.tick(book)
   if(!reason)reason=progress(w,book,stop)
   if(i===157)restored=new World(w.seed,copy(w))
   else if(restored)restored.tick()
   proof.step()
   if(i===35)early=proof.copy.beings.find(b=>b.id===17).pendingCalls.at(-1)
  }
  assert.equal(early.at,35)
  assert.equal(early.speaker,24)
  assert.equal(early.path.length,8)
  assert.ok(proof.matches(JSON.stringify(w.save()),JSON.stringify(book)))
  assert.ok(JSON.stringify(restored.save())===JSON.stringify(w.save()))
  const v=w.voices
  assert.equal(stop.voiceAt,35)
  let turn=v.effects.find(e=>e.id===46&&e.at===506)
  assert.deepEqual([turn.speaker,turn.stream,turn.a,turn.without],[52,'90',16,17])
  assert.ok(reason&&v.changed&&v.masked&&v.unseen&&v.lost&&v.asymmetric.n)
  assert.equal(v.heard,v.completed+v.lost+w.beings.reduce((s,b)=>s+(b.pendingCalls?.length||0),0))
  for(let e of [...v.gaps,...v.effects,...v.recent]){
   let caller=book.lives[e.speaker],listener=book.lives[e.id]
   let sent=sampleAt(caller,e.at-1-caller.start),heard=sampleAt(listener,e.at-listener.start)
   assert.equal(sent.sent,e.stream.at(-1))
   assert.equal(heard.heard,sent.sent)
   assert.equal(heard.speaker,e.speaker)
   assert.equal(heard.action,acts[e.a])
   assert.equal(e.path.length,8)
   assert.ok(e.guesses.every(g=>!(e.seen&(1<<g.k))))
   assert.equal(e.found,e.path.reduce((m,p)=>m|p[2],0))
   for(let [i,[x,y]] of e.path.entries()){
    let p=sampleAt(listener,e.at+i-listener.start)
    assert.ok(Math.abs(x-p.x)<.00051&&Math.abs(y-p.y)<.00051)
   }
  }
  assert.ok(v.gaps.every(e=>e.hidden&&e.guesses.some(g=>g.prior&&(e.callerSeen&(1<<g.k)))))
  assert.ok(v.effects.every(e=>e.a!==e.without))
  console.log('Passed: acoustic masking, delayed learning, call attribution, movement, hearing stop and exact v9 replay.')
 }
 // Known fixtures test extinguishing, rekindling, finite transfer and causal ancestry.
 {
  const lab=new World(17,null,8)
  let i=lab.land.findIndex((p,i)=>p.ore&&lab.cells[i].fuel>8&&p.links.some(j=>lab.cells[j].fuel))
  let j=lab.land[i].links.find(k=>lab.cells[k].fuel)
  let c=lab.cells[i],d=lab.cells[j],b=lab.beings[0],p=lab.land[i]
  lab.weather='Clear';lab.precip=false;lab.t=1
  b.x=p.x;b.y=p.y
  c.wet=.8;assert.equal(lab.strike(i,b),false)
  c.wet=0;assert.ok(lab.strike(i,b));assert.ok(!lab.strike(i,b))
  c.wet=.8;lab.heatTick()
  assert.equal(c.burning,false)
  c.wet=0;lab.heatTick();assert.ok(c.burning)
  c.wet=.9;lab.heatTick();assert.ok(!c.burning)
  c.wet=0;lab.heatTick();assert.equal(lab.thermal.relit,1)
  let total=lab.heatBalance().ground
  lab.transfer(i,j)
  assert.equal(d.fire,9)
  assert.equal(lab.heatBalance().ground,total)
  b.x=lab.land[j].x;b.y=lab.land[j].y
  assert.ok(lab.lift(j,b));assert.ok(!lab.lift(j,b))
  assert.equal(d.fire,5);assert.equal(b.ember,4)
  assert.deepEqual(lab.fireLine(b.coal).map(n=>n.kind),['pyrite','spread','carried'])
  assert.equal(lab.put(j,b),false)
  let water=lab.land.find(p=>p.water)
  b.x=water.x;b.y=water.y;lab.coolHand(b)
  assert.equal(b.ember,0);assert.equal(lab.thermal.failed,1)
  auditHeat(lab)
  let w=new World(73421,null,8),ledger=census(w),resumed
  let watch=passage(w,ledger,1,'years'),stopped=0
  watch.watchFire=0
  for(let t=1;t<=1617;t++){
   w.tick(ledger)
   if(!stopped&&progress(w,ledger,watch)){
    stopped=t
    assert.equal(w.thermal.nodes[watch.fireId].ignited,t)
    assert.equal(w.thermal.nodes[watch.fireId].kind,'carried')
   }
   if(t===275){
    assert.ok(w.beings.some(b=>b.ember))
    resumed=new World(w.seed,copy(w))
   }else if(resumed)resumed.tick()
   if(t%10===0)auditHeat(w)
  }
  assert.ok(stopped>0&&stopped<500)
  assert.deepEqual(copy(w),copy(resumed))
  let proof=replay(w.seed,0,8)
  while(proof.copy.t<w.t)proof.step()
  assert.ok(proof.matches(JSON.stringify(w.save()),JSON.stringify(ledger)))
  assert.ok(w.thermal.failed&&w.thermal.caught&&w.thermal.lightning&&w.thermal.pyrite)
  for(let n of Object.values(w.thermal.nodes))if(n.kind==='carried'){
   let r=ledger.lives[n.who]
   if(!r)continue
   assert.equal(sampleAt(r,n.at-r.start).action,acts[10])
   if(n.placed)assert.equal(sampleAt(r,n.placed-r.start).action,acts[11])
  }
  console.log('Passed: energy accounting, heat sources, rain, smoulders, transport, loss, replay and in-flight recovery.')
 }
 let testBook
 const a=new World(73421,null,7)
 let b=new World(a.seed,null,7)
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
 {
  const check=replay(a.seed,0,7)
  const p=passage(check.copy,check.book,1,'generations')
  let first
  while(check.copy.t<a.t){
   check.step()
   if(!first)first=progress(check.copy,check.book,p)
  }
  assert.equal(first,'Generation reached')
  assert.deepEqual(copy(check.copy),copy(a),'observer must never alter the world')
  const records=JSON.stringify(check.book),state=JSON.stringify(a.save())
  assert.ok(check.matches(state,records))
  assert.ok(!check.matches(state,records+' '))
  const resumed=JSON.parse(records)
  testBook=resumed
  for(let r of Object.values(resumed.lives)){
   assert.equal(r.data.length/stride,(r.end??a.t)-r.start+1)
   let last=sampleAt(r,r.data.length/stride-1),live=a.beings.find(b=>b.id===r.id)
   if(live){
    assert.equal(last.age,live.age)
    assert.ok(Math.abs(live.x-last.x)<=.000501&&Math.abs(live.y-last.y)<=.000501)
   }else assert.ok(r.cause&&last.tick===r.end)
   if(r.parent)assert.ok(resumed.lives[r.parent].children.includes(r.id))
  }
  // An observed call must resolve to a real emission from this particular
  // speaker one tick earlier. Partial matches refer back to that same sample.
  const lives=Object.values(resumed.lives)
  const fragments=lives.flatMap(r=>r.fragments)
  assert.equal(fragments.length,a.listening.partial)
  assert.equal(fragments.filter(f=>f.without!==f.actual).length,a.listening.retained)
  for(let r of lives){
   for(let i=1;i<r.data.length/stride;i++){
    let v=sampleAt(r,i)
    if(!v.speaker)continue
    let source=resumed.lives[v.speaker]
    assert.equal(sampleAt(source,v.tick-1-source.start).sent,v.heard)
   }
   for(let f of r.fragments)assert.equal(sampleAt(r,f.tick-r.start).heard,f.next)
  }
  let old=new World(31)
  advance(old,40)
  let book=census(old),repeat=replay(old.seed,40)
  for(let b of old.beings)assert.equal(sampleAt(book.lives[b.id],0).sent,b.tone<0?'.':b.tone.toString(16))
  let target=passage(old,book,2,'days')
  while(!progress(old,book,target))old.tick(book)
  assert.equal(old.t,80)
  while(repeat.copy.t<old.t)repeat.step()
  assert.ok(repeat.matches(JSON.stringify(old.save()),JSON.stringify(book)))
  let before=JSON.parse(JSON.stringify(book)),reloaded=new World(old.seed,copy(old))
  for(let i=0;i<50;i++){old.tick(book);reloaded.tick(before)}
  assert.deepEqual(before,book)
  assert.deepEqual(copy(old),copy(reloaded))
  let final=new World(65),ledger=census(final),limit=passage(final,ledger,1,'years')
  for(let b of final.beings){b.life=b.age+1;b.lastBirth=b.age}
  final.tick(ledger)
  assert.equal(progress(final,ledger,limit),'Extinction')
  assert.equal(ledger.lost.length,final.founders)
  assert.ok(ledger.lost.every(id=>ledger.lives[id].end===1))
  for(let i=0;i<12;i++)final.tick(ledger)
  assert.equal(final.serial,final.founders)
  assert.equal(final.beings.length,0)
  const many=new World(39)
  while(many.beings.length<131)many.spawn(many.beings[0].x,many.beings[0].y)
  let recent=census(many)
  for(let b of many.beings){b.life=b.age+1;b.lastBirth=b.age}
  many.tick(recent)
  assert.equal(recent.lost.length,128)
  assert.equal(Object.keys(recent.lives).length,128)
  assert.equal(recent.generations[0].deaths,131)
  console.log('Passed: generation stop, full observer replay, timeline continuity, resumed archives and final deaths.')
 }
 {
  // The old slot must retain its original trajectory and its replay format.
  const classic=replay(73421,0,6)
  for(let i=0;i<YEAR;i++)classic.step()
  assert.equal(classic.copy.beings.length,10)
  assert.equal(classic.copy.serial,113)
  assert.equal(classic.copy.listening.partial,167)
  assert.equal(classic.copy.motors,15)
  assert.equal(classic.copy.places,undefined)
  let fresh=new World(21,null,7),old=new World(21,null,6)
  assert.deepEqual(fresh.cells,old.cells)
  assert.equal(fresh.rng,old.rng)
  for(let i=0;i<fresh.beings.length;i++){
   let first=fresh.beings[i],other=old.beings[i]
   assert.deepEqual(first.g,other.g)
   assert.equal(first.x,other.x)
   assert.ok(first.net.every(n=>n.w.length===37&&n.out.length===26&&n.elig.length===26))
  }
  let pupil=fresh.beings[0]
  let actor={id:73,x:3,y:3,shown:true,action:4}
  fresh.observe(pupil,actor,1)
  assert.equal(pupil.sites,undefined,'one glimpse cannot teach a location')
  fresh.observe(pupil,actor,1)
  const site=pupil.sites[0]
  assert.deepEqual(site,{x:3,y:3,act:4,at:0,source:73,strength:pupil.g[3]})
  actor.x=40
  pupil.x=15;pupil.y=3
  let memorized=fresh.recallPlace(pupil)
  assert.equal(memorized.distance,12)
  for(let c of fresh.cells)c.food=c.fire=c.fish=0
  assert.deepEqual(fresh.recallPlace(pupil),memorized,'no remote resource checking')
  fresh.spawn(15,3,pupil)
  assert.equal(fresh.beings.at(-1).sites,undefined,'no inheritance of personal coordinates')
  fresh.t=1500
  assert.equal(fresh.recallPlace(pupil),null,'forgotten places cannot be targeted')
  // Projected wandering uses the same draw and inertia as a real step.
  fresh.view=[]
  let before=fresh.rng,sim=fresh.alternateStep(pupil,0,[],.35)
  assert.equal(fresh.rng,before)
  fresh.move(pupil,pupil.dir+(fresh.rand()-.5)*1.84,.35)
  assert.equal(sim.x,pupil.x);assert.equal(sim.y,pupil.y)
  let s=a.places
  assert.ok(s.afterDistinct>0&&s.socialArrivals>0&&s.examples.length>0)
  assert.equal(s.started,s.arrived+s.ended+a.beings.filter(b=>b.trip).length)
  let book=testBook
  let count=0,distinct=0
  for(let r of Object.values(book.lives)){
   for(let e of r.routes||[]){
    count++
    assert.equal(e.id,r.id)
    let source=book.lives[e.source],at=e.at-Number(e.social)
    let act=sampleAt(source,at-source.start)
    assert.equal(act.action,acts[e.act])
    assert.ok(Math.hypot(e.tx-act.x,e.ty-act.y)<.00072)
    assert.equal(e.gone,!!source.end&&source.end<e.start)
    assert.ok(e.start>r.start&&e.end>=e.start)
    let trace=routeSamples(e)
    assert.equal(trace.length,e.end-e.start+2)
    assert.equal(trace.filter(p=>p.action===acts[15]).length,e.steps)
    for(let p of trace.slice(1)){
     let v=sampleAt(r,p.tick-r.start)
     assert.equal(p.x,v.x);assert.equal(p.y,v.y);assert.equal(p.action,v.action)
    }
    if(e.finalStep){
     assert.ok(Math.hypot(e.x-e.tx,e.y-e.ty)<=1.2)
     assert.equal(e.distinct,Math.hypot(e.alt.x-e.tx,e.alt.y-e.ty)>1.2)
     assert.notEqual(e.alt.a,15)
     if(e.distinct)distinct++
    }
   }
  }
  assert.equal(count,s.arrived+s.ended)
  assert.equal(distinct,s.distinct)
  console.log('Passed: original world, perception, place decay, genuine sources, exact route samples and step projections.')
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
 let untracked=new NoArchive(73421,null,7)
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
 const raw=Array(listener.motors+10).fill(0)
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
 // A familiar pair followed by a completely new third sound must
 // neither erase the old pair nor acquire its weights automatically.
 const pupil=listener.beings.at(-1)
 pupil.sounds={'12':{w:{4:.8},n:3}}
 listener.listen(pupil,{id:7,tone:1,callKey:1})
 listener.listen(pupil,{id:7,tone:2,callKey:2})
 const novel=listener.listen(pupil,{id:7,tone:3,callKey:3})
 assert.equal(novel.fragment,'12')
 assert.equal(novel.newTone,true)
 const mixedScores=Array(26).fill(0)
 listener.applySound(pupil,novel,mixedScores)
 assert.ok(mixedScores[4]>0&&mixedScores[4]<.8)
 assert.equal(novel.noFragment[4],0)
 assert.deepEqual(pupil.sounds['23'].w,{})
 assert.equal(pupil.sounds['12'].w[4],.8)
 assert.ok(!listener.listen(pupil,{id:7,tone:4,callKey:4}).fragment)
 listener.listen(pupil,{id:7,tone:1,callKey:1})
 listener.listen(pupil,{id:7,tone:2,callKey:2})
 assert.equal(listener.listen(pupil,{id:8,tone:3,callKey:3}),null)
 assert.equal(pupil.recognized,null)
 // Resource locations are irregular. Physical contact uses distance.
 assert.equal(z.founders,18)
 assert.ok(z.land.every(p=>p.x>0&&p.x<52&&p.y>0&&p.y<38))
 assert.ok(z.land.some(p=>p.links.length>4))
 for(let [i,p] of z.land.entries())for(let j of p.links){
  let q=z.land[j]
  assert.ok(q.links.includes(i)&&Math.hypot(p.x-q.x,p.y-q.y)<=Math.SQRT2)
 }
 const walker={id:300,x:13.173,y:16.235}
 z.view=[]
 const direction=.371
 z.move(walker,direction,.4)
 assert.ok(Math.abs(Math.atan2(walker.y-16.235,walker.x-13.173)-direction)<1e-10)
 const p=z.land.find(t=>!t.water&&t.h<.19)
 z.view=[{id:10,x:p.x+.03,y:p.y+.02}]
 assert.equal(z.sense({id:3,x:p.x,y:p.y}).other.id,10)
 z.view[0].x=p.x+7
 assert.equal(z.sense({id:3,x:p.x,y:p.y}).other,null)
 assert.equal(z.location(p.x,p.y).water,p.water)
 console.log('Passed: partial familiarity, unfamiliar continuation, free steering, spatial links and range.')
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
 const scores=Array(lab.motors).fill(0)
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
 // A fixed scenario checks relays independent of whether one happens
 // to emerge in this seed during the first year.
 const traceWorld=new World(44)
 traceWorld.t=60;traceWorld.byId=new Map()
 const witness={id:3,action:4,shown:true,x:3.1,y:5.2}
 traceWorld.document(witness,{at:15,source:2,path:[1,2],without:0})
 assert.deepEqual(witness.path,[1,2,3])
 assert.equal(traceWorld.study.later,1)
 assert.equal(traceWorld.study.after,1)
 assert.equal(traceWorld.study.relays,1)
 assert.ok(a.study.later>0)
 assert.equal(a.study.later,a.study.counts.reduce((x,y)=>x+y,0))
 for(const event of [...a.study.recent,a.study.longest,a.study.oldest]){
  assert.ok(event.delay>=20)
  assert.notEqual(event.a,event.without)
  assert.equal(event.id,event.chain.at(-1))
  assert.equal(event.source,event.chain.at(-2))
  assert.equal(new Set(event.chain).size,event.chain.length)
 }
 // An incomplete Inlet checkpoint must start new observation records.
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
 console.log('Passed: delayed imitation, attention, relay provenance, silent comparisons and checkpoint recovery.')
 console.log('Passed: learning, visibility, replay, population accounting, extinction, finite weights, fish and fire.')
}
