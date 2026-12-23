// Remove the single update at the harmful meal while preserving consumption
// and injury. Recompute the probabilities at the three later opportunities.
import {World,acts} from '../attention/engine.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const seed=13101,being=27,source=61,meal=665
const lines=['seed,being,source,meal,tick,arm,watched,task,share,eat,chosen,health,energy']
for(const arm of ['actual','without']){
 class Probe extends World{
  learnMeal(b,v){super.learnMeal(b,arm==='without'&&b.id===being&&this.t===meal?0:v)}
  choose(b,scores,...args){
   const choice=super.choose(b,scores,...args)
   if(b.id===being&&[685,689,693].includes(this.t))lines.push([seed,being,source,meal,this.t,arm,b.attention,
    acts[choice.a],scores[7],scores[5],scores[choice.a],b.hp,b.e])
   return choice
  }
 }
 const w=new Probe(seed,null,14)
 while(w.t<693){
  w.tick()
  if(w.t===meal){
   const b=w.beings.find(o=>o.id===being)
   assert.equal(b.lastMeal.who,source)
   assert.ok(arm==='actual'?b.lastMeal.change<0:b.lastMeal.change===0)
   lines.push([seed,being,source,meal,w.t,arm,b.attention,acts[b.action],'','','',b.hp,b.e])
  }
 }
}
const file=new URL('harm.csv',import.meta.url),csv=lines.map(r=>Array.isArray(r)?r.join(','):r).join('\n')+'\n'
if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8'),csv)
else writeFileSync(file,csv)
console.log(csv.trim())
