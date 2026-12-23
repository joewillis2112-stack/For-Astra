import {World,YEAR,acts,focusReplay} from './engine.mjs'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

class Equal extends World{learnFocus(){}}
function count(seed,arm,w){
 const s=w.attending
 return {seed,arm,ticks:w.t,living:w.beings.length,births:w.serial-w.founders,deaths:w.deaths,
  lines:new Set(w.beings.map(b=>b.root)).size,scenes:s.scenes,multiple:s.multiple,
  ignored:s.ignored,watched:w.encounters.sightings,farther:s.farther,
  changed:s.changed,swaps:s.swaps,personal:s.personal,approaches:s.approaches,
  fartherApproaches:s.distant,swapsBeforeApproach:s.turns,
  demos:w.study.seen,imitations:w.study.changed,gifts:w.encounters.shares,
  calls:Object.values(w.signals).reduce((n,r)=>n+r.n,0)}
}
export function observe(seed,limit=YEAR,quota=4){
 const events=[[],[]],active=[],pairs=[]
 class Monitor extends World{
  recordFocus(b,f){
   super.recordFocus(b,f)
   if(!f||!f.chosen.id||!f.neutral.id||f.chosen===f.neutral)return
   const list=events[+(b.action===2)]
   if(list.length<quota)list.push(b.gaze.last)
  }
 }
 const w=new Monitor(seed,null,13),equal=new Equal(seed,null,13)
 while(w.t<limit&&w.beings.length)w.tick()
 while(equal.t<limit&&equal.beings.length)equal.tick()
 const rows=[count(seed,'learned',w),count(seed,'equal',equal)]
 for(const r of rows){
  assert.equal(r.living,18+r.births-r.deaths)
  assert.equal(r.scenes,r.watched+r.ignored)
  assert.ok(r.fartherApproaches<=r.approaches&&r.swaps<=r.changed&&r.swaps<=r.multiple)
 }
 assert.equal(equal.attending.changed,0)
 // A second natural trajectory supplies identical pre-tick checkpoints.
 const intact=new World(seed,null,13)
 const sample=events.flat().sort((a,b)=>a.tick-b.tick)
 while(intact.t<w.t){
  for(const e of sample)if(e.tick===intact.t+1){
   const track=focusReplay(e)
   const branch=new track.Model(seed,structuredClone(intact.save()))
   active.push({e,track,branch})
  }
  intact.tick()
  for(const probe of active){
   const {track,branch,e}=probe
   if(intact.t-e.tick>40)continue
   branch.tick()
   track.observe(branch)
   const real=track.paths[0].at(-1),actor=intact.beings.find(b=>b.id===e.id)
   assert.ok(real)
   if(actor)assert.deepEqual([real.action,real.attention,real.x,real.y,real.energy],
     [actor.action,actor.attention,actor.x,actor.y,actor.e])
   else assert.ok(real.death)
   if(intact.t-e.tick===40||intact.t===w.t){
    assert.deepEqual(branch.save(),intact.save())
    probe.branch=null
   }
  }
 }
 assert.deepEqual(w.save(),intact.save())
 for(const {e,track} of active){
  const [a,b]=track.paths,first=a[0],alt=b[0]
  assert.equal(first.attention,e.selected)
  assert.equal(alt.attention,e.neutral)
  const row={seed,being:e.id,tick:e.tick,arm:first.action===2?'approach':'other',
   source:e.selected,without:e.neutral,shared:e.shared,nearest:e.nearest,candidates:e.options.length-1,
   actual:acts[first.action],alternative:acts[alt.action],gap:Math.hypot(first.x-alt.x,first.y-alt.y),
   split:track.split??'',follow:a.length-1}
  for(const n of [20,40])for(const [side,path] of [['actual',a],['alternative',b]]){
   const end=path[n]
   row[side+'Meals'+n]=end?.meals??''
   row[side+'Died'+n]=end?+!!end.death:''
   row[side+'Health'+n]=end?.hp??''
  }
  pairs.push(row)
 }
 return {rows,pairs}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [dir,...seeds]=process.argv.slice(2)
 for(const seed of seeds.map(Number)){
  const data=observe(seed)
  writeFileSync(join(dir,seed+'.json'),JSON.stringify(data),{flag:'wx'})
  console.log(seed,data.rows[0].living,data.rows[0].swaps,data.pairs.length)
 }
}
