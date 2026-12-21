// Run from the project root. These are observer and model tests, never game rules.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0]
const {World,census,passage,progress,replay}=new Function(source+'; return {World,census,passage,progress,replay}')()
const seed=73421,clone=x=>JSON.parse(JSON.stringify(x))

// Test equal impressions, opposite outcomes, distance, decay and inheritance.
{
 const w=new World(71,null,12),b=w.beings[0]
 b.x=20;b.y=10
 const left={x:17,y:10,at:0,act:5,source:1,strength:1}
 const right={...left,x:23,source:2}
 b.sites=[left,right]
 assert.equal(w.recallPlace(b).p,right)
 b.px=17;b.py=10
 w.learnPlaces(b,1,1,null)
 assert.ok(left.local.value>0)
 assert.equal(right.local,undefined)
 b.px=23
 w.learnPlaces(b,-1,-1,null)
 assert.ok(right.local.value<0)
 w.t=1
 const p=w.recallPlace(b)
 assert.equal(p.p,left);assert.equal(p.neutral.p,right)
 w.t=40
 assert.ok(w.placeValue(b,left)<p.value)
 b.x=17
 const estimate=w.placePrediction(b)
 assert.ok(estimate>0)
 b.px=b.x;w.learnPlaces(b,-1,-1,estimate)
 assert.equal(w.experience.predictions,1)
 assert.equal(w.placePrediction(b),null)
 assert.ok(left.local.value<0)
 w.spawn(17,10,b)
 assert.equal(w.beings.at(-1).sites,undefined)
 w.t=2000
 assert.equal(w.recallPlace(b),null)
}
// Removing the added signal restores the complete v11 state except new records.
{
 class Neutral extends World{placeValue(){return 0}}
 const w=new World(seed,null,11),z=new Neutral(seed,null,12)
 for(let i=0;i<240;i++){w.tick();z.tick()}
 const normalized=clone(z.save())
 delete normalized.experience
 for(const b of normalized.beings)for(const event of b.sites||[])delete event.local
 assert.deepEqual(normalized,clone(w.save()))
}
// Test the alternate movement by actually substituting the v11 ranking
// from the same pre-tick state for that one being. Check all changed inputs.
{
 const w=new World(seed,null,12),book=census(w),j=passage(w,book,10,'days')
 j.watchRedirect=0
 for(let i=1;i<=37;i++){w.tick(book);assert.equal(progress(w,book,j),'')}
 let action,probability
 class Check extends World{
  placeValue(b,p){return b.id===5?0:super.placeValue(b,p)}
  choose(b,scores,...args){
   const c=super.choose(b,scores,...args)
   if(b.id===5){action=c.a;probability=scores[15]}
   return c
  }
 }
 const alt=new Check(seed,clone(w.save()))
 w.tick(book);alt.tick()
 assert.match(progress(w,book,j),/redirected/)
 const e=j.redirect,b=alt.beings.find(b=>b.id===5)
 assert.deepEqual([e.id,e.tick,e.chosen.at,e.original.at,action],[5,38,14,22,15])
 assert.ok(Math.abs(e.without-probability)<1e-12)
 assert.equal(b.x,e.otherX);assert.equal(b.y,e.otherY)
 assert.ok(e.chosen.priority<e.original.priority&&e.chosen.rank>e.original.rank&&e.gap>=.05)
 assert.ok(e.chosen.local.last<e.tick&&e.original.local.last<e.tick)
}
// Different batch sizes and mid-trajectory JSON restore must be exact.
{
 const world=new World(seed,null,12),ledger=census(world),trial=replay(seed,0,12)
 let copy,book
 for(let i=1;i<=600;i++){
  world.tick(ledger)
  if(i===39){copy=new World(seed,clone(world.save()));book=clone(ledger)}
  if(i>39)copy.tick(book)
 }
 for(let n of [1,4,16,64,100,415])for(let k=0;k<n;k++)trial.step()
 assert.ok(trial.matches(JSON.stringify(world.save()),JSON.stringify(ledger)))
 assert.equal(JSON.stringify(copy.save()),JSON.stringify(world.save()))
 assert.equal(JSON.stringify(book),JSON.stringify(ledger))
 assert.equal(world.experience.first.tick,38)
 assert.ok(world.experience.recent.length<=32)
}
console.log('Passed v12 association, alternate decision, decay, inheritance, restore, timing and v11 neutral control.')
