// Look at the sole extinction in the three-way comparison. Compare decisions
// until the first difference, then use each history's own death records.
import {World,census,acts,YEAR} from '../attention/engine.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const seed=13003
class Muted extends World{learnMeal(b){super.learnMeal(b,0)}}
const a=new World(seed,null,13),b=new World(seed,null,14),c=new Muted(seed,null,14)
const ar=census(a),br=census(b)
const lines=['seed,tick,being,event,original,foodMemory']
const record=(t,id,event,left,right)=>lines.push([seed,t,id,event,left,right].join(','))
let focus=false,task=false,split=false,meal=false
while(a.t<YEAR&&a.beings.length){
 const left=a.beings.slice(),right=new Map(b.beings.map(o=>[o.id,o]))
 a.tick(ar)
 if(b.beings.length){b.tick(br);c.tick()}
 if(!split)for(const x of left){
  const y=right.get(x.id)
  if(!y)continue
  if(!meal&&x.action===5&&x.gaze.last){
   meal=true;record(a.t,x.id,'meal in company',x.attention,y.attention)
  }
  if(!focus&&x.attention!==y.attention){
   focus=true;record(a.t,x.id,'first different watcher target',x.attention,y.attention)
  }
  if(!task&&x.action!==y.action){
   task=true;record(a.t,x.id,'first different task',acts[x.action],acts[y.action])
  }
 }
 if(!split&&a.rng!==b.rng){split=true;record(a.t,'','random streams separated',a.rng,b.rng)}
 if(a.t%200===0||a.t===b.t&&!b.beings.length)record(a.t,'','living',a.beings.length,b.beings.length)
}
assert.deepEqual(c.save(),b.save())
assert.deepEqual([a.beings.length,b.beings.length,b.t],[6,0,1202])
for(const life of Object.values(br.lives))if(life.end===b.t)record(life.end,life.id,'last death','',life.cause)
const file=new URL('exception.csv',import.meta.url),csv=lines.join('\n')+'\n'
if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8'),csv)
else writeFileSync(file,csv)
console.log(csv.trim())
