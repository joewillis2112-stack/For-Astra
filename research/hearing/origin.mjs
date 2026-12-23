import {World,YEAR,acts} from '../attention/engine.mjs'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
export function origin(seed,limit=YEAR){
 const log=new WeakMap(),results=[]
 class Model extends World{
  recordBoundary(b,e,seq,c){
   super.recordBoundary(b,e,seq,c)
   if(!e?.joined)return
   if(!log.has(b))log.set(b,new Map())
   const bank=log.get(b),tones=e.first+e.next
   const r=bank.get(tones)??{single:0,mixed:0,firstTick:this.t,firstA:e.previous,firstB:e.source}
   assert.equal(seq.key,tones)
   assert.equal(seq.prior,r.single+r.mixed)
   if(!e.same&&c.a!==c.bare)results.push({seed,being:b.id,tick:this.t,source:e.source,previous:e.previous,
    tones,action:acts[c.a],without:acts[c.bare],...r})
   if(e.same)r.single++;else r.mixed++
   bank.set(tones,r)
  }
 }
 const world=new Model(seed,null,16)
 while(world.beings.length&&world.t<limit)world.tick()
 assert.equal(world.acoustics.shifted,results.length)
 return results
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [dir,seed]=process.argv.slice(2)
 writeFileSync(join(dir,seed+'-prior.json'),JSON.stringify(origin(+seed)),{flag:'wx'})
 console.log(seed)
}
