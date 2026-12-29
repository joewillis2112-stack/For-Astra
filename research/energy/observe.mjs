import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {World,foodReplay,acts,YEAR} from '../attention/engine.mjs'
import {seeds as previous} from '../kinship/observe.mjs'
export const seeds=[...previous,...previous.map(n=>n+1000)]
const file=p=>readFileSync(new URL('../kinship/'+p+'.csv',import.meta.url),'utf8').trim().split('\n')
const round=n=>+n.toFixed(9)
export function observe(seed,limit=YEAR){
 const past=new Map(),hands=new Map(),decisions=[]
 const key=(a,b)=>a+'-'+b
 const audit=foodReplay(item=>{
  if(!item.last||item.owner===item.start.id)return
  const from=item.last.id,to=item.owner,d=hands.get(key(from,item.last.tick))
  assert.ok(d&&d.source===to)
  d.eaten=item.end.tick
  past.set(key(to,from),d.eaten)
 })
 let probe
 class Model extends audit.Model{
  readMotor(b,scores,base,boost,draw,temp){
   probe=null
   if(!Number.isFinite(scores[7]))return
   const o=this.byId.get(b.attention)
   if(o.food)return
   assert.ok(!Number.isFinite(scores[1])&&Number.isFinite(scores[5])&&b.food)
   const hunger=4*(1-b.e/110)
   function compare(w,value){
    const p=scores.slice(0,w.motors)
    if(value!==null)p[5]+=4*(1-value/110)-hunger
    const a=w.pick(p,0,w.motors,temp,draw)
    return {task:acts[a],chance:p[7]}
   }
   const x=compare(this,null),low=compare(this,30),high=compare(this,100),off=compare(this,110)
   assert.ok(low.chance<high.chance&&high.chance<off.chance)
   const prev=past.get(key(b.id,o.id))
   probe={seed,being:b.id,tick:this.t,source:o.id,prior:prev&&prev<this.t?prev:'',
    energy:round(b.e),full:+(b.e>=100),task:x.task,p:round(x.chance),
    low:low.task,p30:round(low.chance),high:high.task,p100:round(high.chance),
    off:off.task,pOff:round(off.chance),eaten:''}
   if(x.task==='Share')hands.set(key(b.id,this.t),probe)
   decisions.push(probe)
  }
  choose(...args){
   const c=super.choose(...args)
   if(probe)assert.equal(acts[c.a],probe.task)
   return c
  }
 }
 const w=new Model(seed,null,17),control=new World(seed,null,17)
 for(const r of [w,control])while(r.t<limit&&r.beings.length)r.tick()
 assert.ok(JSON.stringify(w.save())===JSON.stringify(control.save()))
 assert.equal(audit.totals.moved,hands.size)
 const count=p=>decisions.filter(p).length
 const world={seed,ticks:w.t,living:w.beings.length,ready:decisions.length,moved:hands.size,
  prior:count(d=>d.prior),back:count(d=>d.prior&&d.task==='Share'),completed:count(d=>d.prior&&d.eaten)}
 if(limit===YEAR&&previous.includes(seed)){
  const [header,...rows]=file('worlds'),fields=header.split(',')
  const old=rows.find(r=>r.startsWith(seed+',neither,')).split(',')
  for(const [k,v] of Object.entries(world))assert.equal(v,+old[fields.indexOf(k)])
  const prior=file('decisions').filter(s=>s.startsWith(seed+',neither,')).map(s=>s.split(','))
  const again=decisions.filter(x=>x.prior)
  assert.deepEqual(again.map(r=>[r.being,r.tick,r.source,r.prior,r.task,r.eaten].join(',')),
   prior.map(r=>[r[2],r[3],r[4],r[6],r[12],r[17]].join(',')))
 }
 return {world,decisions}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [dir,id]=process.argv.slice(2)
 const r=observe(+id)
 writeFileSync(join(dir,id+'.json'),JSON.stringify(r),{flag:'wx'})
 console.log(id,r.world.ready)
}
