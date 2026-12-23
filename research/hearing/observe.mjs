import {World,YEAR,acts,sameBearing} from '../attention/engine.mjs'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'

export const seeds=[15000,15100].flatMap(a=>Array.from({length:8},(_,i)=>a+i+1))
export function hear(seed,version,limit=YEAR){
 const last=new WeakMap(),episodes=[],examples=new Set()
 const rows=['visible','outside'].map(view=>({seed,version,view,same:0,changed:0,merged:0,split:0,known:0,shifted:0}))
 let weight=0,streams=0,max=0
 class Model extends World{
  choose(b,scores,context,muted,seq,...rest){
   weight=seq?.prior||0
   return super.choose(b,scores,context,muted,seq,...rest)
  }
  heardEvent(b,ear,seen,f,choice){
   super.heardEvent(b,ear,seen,f,choice)
   const e=b.pendingCalls.at(-1),p=last.get(b)
   last.set(b,{...e,stream:e.stream.at(-1)})
   streams+=+(e.stream.length===1)
   max=Math.max(max,e.stream.length)
   if(!p||p.at+1!==this.t){assert.equal(e.stream.length,1);return}
   const r=rows[+(p.hidden||e.hidden)],same=p.speaker===e.speaker,join=sameBearing(p,e)
   assert.equal(e.stream.length>1,version===16?join:same)
   if(same)r.same++;else r.changed++
   if(join===same)return
   const altered=version===16&&join&&choice.a!==choice.bare
   if(join){r.merged++;if(weight&&version===16)r.known++;if(altered)r.shifted++}
   else r.split++
   const why=altered?'effect':join?'merged':'split',k=r.view+why
   if(version===16&&(altered||!examples.has(k))){
    examples.add(k)
    episodes.push({seed,version,being:b.id,tick:this.t,source:e.speaker,previous:p.speaker,
     view:r.view,why,tones:p.stream+e.stream.at(-1),prior:weight,action:acts[e.a],without:acts[choice.bare],
     angle:Math.round(Math.acos(Math.cos(p.direction-e.direction))*1800/Math.PI)/10,
     ratio:+(Math.max(p.volume,e.volume)/Math.min(p.volume,e.volume)).toFixed(5)})
   }
  }
 }
 const w=new Model(seed,null,version),plain=new World(seed,null,version)
 for(const run of [w,plain])while(run.t<limit&&run.beings.length)run.tick()
 assert.ok(JSON.stringify(w.save())===JSON.stringify(plain.save()))
 const sum=k=>rows[0][k]+rows[1][k]
 if(version===16)for(const k of ['same','changed','merged','split','known','shifted'])assert.equal(w.acoustics[k],sum(k))
 assert.equal(w.voices.heard-streams,sum('same')+(version===16?sum('merged')-sum('split'):0))
 const world={seed,version,ticks:w.t,heard:w.voices.heard,streams,max,partial:w.listening.partial,
  retained:w.listening.retained,born:w.serial-w.founders,living:w.beings.length,deaths:w.deaths}
 return {world,rows,episodes}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [dir,seed,version]=process.argv.slice(2)
 writeFileSync(join(dir,seed+'-'+version+'.json'),JSON.stringify(hear(+seed,+version)),{flag:'wx'})
 console.log(seed,version)
}
