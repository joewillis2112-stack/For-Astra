import {World,YEAR,acts,soundHistory} from '../attention/engine.mjs'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'

export const fresh=Array.from({length:12},(_,i)=>14201+i)
export function fragments(seed,limit=YEAR){
 const history=soundHistory(),rows=[],examples=new Map()
 for(const novel of [0,1])for(const prior of ['none','same','other'])
  rows.push({seed,novel,prior,heard:0,changed:0,frozen:0,sameChoice:0,recentOnly:0,
   switched:0,olderOnly:0,first:0})
 let sample
 class Monitor extends World{
  learnSound(b,seq,advantage){
   history.beforeLearning(b,seq,this.t)
   super.learnSound(b,seq,advantage)
  }
  readMotor(b,scores,base,boost,draw,temp,muted,seq){
   if(!seq?.fragment)return
   const {w,past,origin:prior,start}=history.prior(b,seq.fragment)
   assert.equal(seq.prior,0)
   const r=rows.find(x=>x.prior===prior&&x.novel===+seq.newTone)
   const p=seq.noFragment.slice()
   for(const j in w)p[j]+=w[j]*(.15+.45*b.g[1])
   const old=this.pick(p,0,this.motors,temp,draw)
   sample={r,old,past,start}
  }
  recordSound(b,seq,c){
   super.recordSound(b,seq,c)
   if(!seq.fragment)return
   const {r,old,past,start}=sample,a=c.a,zero=c.noFragment
   const changed=a!==zero,frozen=old!==zero
   r.heard++;r.changed+=+changed;r.frozen+=+frozen
   r.sameChoice+=+(changed&&a===old);r.recentOnly+=+(changed&&!frozen)
   r.switched+=+(changed&&frozen&&a!==old);r.olderOnly+=+(!changed&&frozen)
   if(changed&&!r.first)r.first=this.t
   if(changed){
    const k=[r.novel,r.prior,a===old?'stable':frozen?'switched':'recent'].join('-')
    if(!examples.has(k))examples.set(k,{seed,being:b.id,tick:this.t,source:b.speaker,start,
     prior:r.prior,lastSource:past?.source||0,lastTick:past?.tick||0,
     novel:r.novel,known:seq.fragment,next:seq.key[1],task:acts[a],earlier:acts[old],removed:acts[zero],silent:acts[c.alternative]})
   }
  }
 }
 const w=new Monitor(seed,null,15),control=new World(seed,null,15)
 for(const run of [w,control])while(run.t<limit&&run.beings.length)run.tick()
 assert.equal(JSON.stringify(w.save())===JSON.stringify(control.save()),true)
 for(const r of rows){
  assert.equal(r.changed,r.sameChoice+r.recentOnly+r.switched)
  assert.equal(r.frozen,r.sameChoice+r.olderOnly+r.switched)
  if(r.prior==='none')assert.equal(r.frozen,0)
 }
 const sum=k=>rows.reduce((n,r)=>n+r[k],0)
 assert.equal(sum('heard'),w.listening.partial)
 assert.equal(sum('changed'),w.listening.retained)
 return {rows,examples:[...examples.values()]}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [dir,seed]=process.argv.slice(2)
 writeFileSync(join(dir,seed+'-fragment.json'),JSON.stringify(fragments(Number(seed))),{flag:'wx'})
 console.log(seed)
}
