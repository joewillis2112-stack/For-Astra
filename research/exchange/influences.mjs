import {World,acts} from '../attention/engine.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'

export function probe(seed,events){
 const initial=new WeakMap(),rows=[],keys=new Map()
 for(const e of events)if(e.eligible)keys.set(e.tick+'-'+e.being,e)
 let target=null
 class Monitor extends World{
  neuron(b){
   super.neuron(b)
   const n=b.net.at(-1);initial.set(n,n.out.slice())
  }
  focusChoice(b,visible){
   const f=super.focusChoice(b,visible)
   target=f?.shared.id
   return f
  }
  readMotor(b,scores,base,boost,draw,temp,muted,seq,delta,social){
   const e=keys.get(this.t+'-'+b.id)
   if(!e)return
   const raw=scores.slice(0,this.motors),o=this.view.find(x=>x.id===e.source)
   assert.ok(o&&b.attention===o.id&&b.food&&!this.byId.get(o.id).food)
   const kin=+(b.root===o.root),item=e.item||0
   const row={seed,being:b.id,tick:this.t,source:o.id,kin,item,sent:e.sent,meal:+!!e.consumed,shared:target}
   for(const [code,v] of Object.entries({
    full:raw,kin:raw.map((v,i)=>i===7?v-kin*2*b.g[4]:v),
    face:social?raw.map((v,i)=>v-social[i]):raw,imitate:base,
    weights:raw.map((v,i)=>v-b.net.reduce((s,n)=>s+n.v*(n.out[i]-initial.get(n)[i]),0))
   })){
    const copy=v.slice(),a=this.pick(copy,0,this.motors,temp,draw)
    if(code==='full'){assert.equal(acts[a],e.action);assert.equal(copy[7],e.chance)}
    row[code+'Choice']=acts[a];row[code+'Chance']=copy[7]
   }
   rows.push(row)
  }
 }
 const w=new Monitor(seed,null,15)
 while(w.t<(events.at(-1)?.tick||0))w.tick()
 assert.equal(rows.length,keys.size)
 return rows
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [dir,seed]=process.argv.slice(2)
 const {events}=JSON.parse(readFileSync(join(dir,seed+'-v15.json')))
 writeFileSync(join(dir,seed+'-probe.json'),JSON.stringify(probe(Number(seed),events)),{flag:'wx'})
 console.log(seed)
}
