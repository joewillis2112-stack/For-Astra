// Check an already captured, single-seed trace. Never advances a world.
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {runs,find} from './catalog.mjs'
import {acts} from '../ablation.mjs'

const [id,path]=process.argv.slice(2)
const book=runs().find(x=>x.id===id)
assert.equal(book?.results?.worlds.length,1,'Use a recorded single-seed run and the path to its trace')
const [{metrics:m,seed,events}]=book.results.worlds
const input=readFileSync(path)
const rows=(path.endsWith('.gz')?gunzipSync(input):input).toString().trim().split('\n').map(line=>JSON.parse(line))
const metrics=Object.fromEntries(('generation decisions returns gather eat calls echo novelChanged earlyPartial earlyNovel '+
  'earlyRetained earlyNovelChanged items returned consumed shares births deaths distinct delayed relays heard pairs '+
  'partial novel retained forecast sightings familiar caught').split(' ').map(k=>[k,0]))
const inventory=new Map(),known=new Map(),roots=new Map(),identities=[]
for(let i=1;i<=18;i++)roots.set(i,i)
metrics.peak=roots.size
const key=(kind,tick,being,source)=>[kind,tick,being,source].join('/')
for(const [i,row] of rows.entries()){
  const t=row.tick
  assert.equal(t,i+1)
  const record=(kind,b,s)=>identities.push(key(kind,t,b,s))
  assert.equal(row.decisions.length,roots.size)
  const active=new Set()
  for(const [b,a,voice,stream,speaker,other,generation] of row.decisions){
    assert.ok(roots.has(b)&&!active.has(b))
    active.add(b)
    metrics.generation=Math.max(metrics.generation,generation)
    metrics.decisions++
    if(voice>=0)metrics.calls++
    if(stream){
      metrics.heard++
      if(stream.length>=2)metrics.pairs++
      if(voice>=0&&stream.endsWith(voice.toString(16)))metrics.echo++
    }
    if(other){
      metrics.sightings++
      if(!known.has(b))known.set(b,new Set())
      if(known.get(b).has(other))metrics.familiar++
      known.get(b).add(other)
    }
    // Reconstruct object custody in actual action order using the legal moves.
    if(a===4){
      assert.ok(!inventory.has(b))
      inventory.set(b,{sender:0})
      metrics.gather++
    }
    if(a===5){
      const item=inventory.get(b)
      assert.ok(item)
      if(item.sender){record('consumed',b,item.sender);metrics.consumed++}
      inventory.delete(b)
      metrics.eat++
    }
    if(a===7&&!inventory.has(other)){
      const item=inventory.get(b)
      assert.ok(item&&other)
      if(!item.sender)metrics.items++
      if(other===item.sender)metrics.returned++
      item.sender=b
      inventory.delete(b)
      inventory.set(other,item)
      metrics.shares++
      record('handoff',b,other)
    }
    if(a===15)metrics.returns++
  }
  for(const [parent,child,g] of row.born){
    assert.ok(roots.has(parent)&&!roots.has(child))
    roots.set(child,roots.get(parent))
    metrics.births++
    metrics.generation=Math.max(g,metrics.generation)
    record('birth',parent,child)
  }
  for(const [b,parent] of row.dead){
    assert.ok(roots.delete(b))
    inventory.delete(b)
    metrics.deaths++
    record('death',b,parent)
  }
  assert.equal(row.living,roots.size)
  metrics.peak=Math.max(metrics.peak,row.living)
  for(const [b,s,stream,fragment,novel,a,without] of row.partial){
    const changed=a!==without
    record((novel?'novel':'known')+(changed?'-changed':'-same'),b,s)
    metrics.partial++
    metrics.novel+=Number(novel)
    metrics.retained+=Number(changed)
    metrics.novelChanged+=Number(novel&&changed)
    if(t<=200){
      metrics.earlyPartial++
      metrics.earlyNovel+=Number(novel)
      metrics.earlyRetained+=Number(changed)
      metrics.earlyNovelChanged+=Number(novel&&changed)
    }
    assert.ok(book.timeline.some(e=>e.tick===t&&e.being===b&&e.source===s&&
      e.detail===stream+' retained '+fragment+'. '+acts[a]+' vs '+acts[without]))
  }
  for(const [b,s,,chain] of row.delayed){
    metrics.delayed++
    metrics.relays+=Number(chain.length>=3)
    record('delayed',b,s)
  }
  for(const [b,s] of row.place){metrics.distinct++;record('arrival',b,s)}
  for(const [b,s] of row.forecast){metrics.forecast++;record('forecast',b,s)}
  for(const [b,s] of row.reunion)record('reunion',b,s)
  for(const [b] of row.heat){metrics.caught++;record('ignition',b,0)}
}
Object.assign(metrics,{ticks:rows.length,living:roots.size,roots:new Set(roots.values()).size})
for(const [k,v] of Object.entries(metrics))assert.equal(v,m[k],k)
const keys=book.timeline.map(e=>key(e.kind,e.tick,e.being,e.source))
assert.deepEqual(keys.sort(),identities.sort())
const old={'Birth':'birth','Handoff':'handoff','Delayed imitation':'delayed',
 'Known final sound, same action':'known-same','Known final sound, action changed':'known-changed',
 'New final sound, same action':'novel-same','New final sound, action changed':'novel-changed'}
const kept=events.filter(e=>keys.includes(key(old[e.kind],e.tick,e.being,e.source)))
// Exercise search with study, seed, tick, topic and actor, not text-only matches.
const q={study:id,seed:String(seed)}
const one=e=>find({...q,topic:e.topic,tick:String(e.tick),being:String(e.being)},[book],[])
for(const [i,e] of book.timeline.entries()){
  assert.ok(one(e).some(h=>h.path.endsWith('timeline.jsonl')&&h.line===i+1),'Lookup missed line '+(i+1))
}
assert.equal(find({...q,tick:String(m.ticks+1)},[book],[]).length,0)
assert.equal(find({...q,seed:String(seed+1)},[book],[]).length,0)
console.log(JSON.stringify({id,seed,ticks:m.ticks,decisions:m.decisions,metricsRecounted:Object.keys(metrics).length,
 metricsTotal:Object.keys(m).length,events:keys.length,originalExamplesMatching:kept.length,
 exactLookups:keys.length,negativeQueries:2}))
