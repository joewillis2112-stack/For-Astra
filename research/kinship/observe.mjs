import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
import {World,YEAR,foodReplay,acts} from '../attention/engine.mjs'

export const arms=['both','cue','bonus','neither','neutral']
export const seeds=[17000,17100].flatMap(base=>Array.from({length:6},(_,i)=>base+i+1))
function rules(Base,arm){
 if(arm==='neutral')return class extends Base{sharingBias(){return 0}}
 if(arm==='cue')return class extends Base{sharingBias(){return 1}}
 if(arm==='bonus')return class extends Base{
  sharingBias(b){return super.sharingBias(b,b.root===this.byId.get(b.attention).root)}
 }
 return Base
}
const key=(a,b)=>a+'/'+b
export function observe(seed,arm,limit=YEAR){
 assert.ok(arms.includes(arm))
 const version=['both','cue'].includes(arm)?16:17
 const groups=['same','other'].map(line=>({seed,arm,line,offers:0,occupied:0,failed:0,
  ready:0,expected:0,moved:0,external:0,prior:0,back:0,completed:0}))
 const past=new Map(),sent=new Map(),events=[]
 const audit=foodReplay(r=>{
  if(!r.last||r.start.id===r.owner)return
  const giver=r.last.id,eater=r.owner
  const hand=sent.get(key(r.last.tick,giver))
  assert.equal(hand.to,eater)
  const {group,event}=hand
  group.external++
  if(event){
   assert.notEqual(event.priorItem,r.number)
   assert.equal(event.source,eater)
   group.completed++
   event.eaten=r.end.tick
   event.damage=+r.end.bad
  }
  past.set(key(eater,giver),{meal:r.end.tick,priorItem:r.number,bad:+r.end.bad,
   suspected:r.end.clue?.who||0,clue:r.end.clue?.kind||'unknown'})
 })
 const lineages=new Map()
 let probe
 class Model extends rules(audit.Model,arm){
  spawn(...args){
   super.spawn(...args)
   const b=this.beings.at(-1)
   lineages.set(b.id,b.root)
  }
  readMotor(b,scores,base,boost,draw,temp,muted,seq,delta,social){
   probe=null
   if(!Number.isFinite(scores[7]))return
   const other=this.byId.get(b.attention),same=b.root===other.root
   const group=groups[same?0:1]
   group.offers++
   if(other.food){group.occupied++;return}
   const p=scores.slice(0,this.motors)
   const choose=s=>this.pick(s,0,this.motors,temp,draw)
   const a=choose(p)
   group.ready++
   group.expected+=p[7]
   const prev=past.get(key(b.id,other.id))
   let event=null
   if(prev&&prev.meal<this.t){
    group.prior++
    const blind=social?choose(scores.slice(0,this.motors).map((v,i)=>v-social[i])):a
    const solo=choose(base.slice())
    event={seed,arm,being:b.id,tick:this.t,source:other.id,line:group.line,...prev,
     sightings:b.contacts?.[other.id]?.n||0,action:acts[a],chance:+p[7].toFixed(8),
     noRecognition:acts[blind],noExamples:acts[solo],item:'',eaten:'',damage:''}
    events.push(event)
   }
   if(a===7){
    group.moved++
    if(event)group.back++
    sent.set(key(this.t,b.id),{to:other.id,event,group})
   }
   probe={a,event}
  }
  choose(...args){
   const choice=super.choose(...args)
   if(probe){
    assert.equal(choice.a,probe.a)
    if(probe.event)assert.equal(acts[choice.withoutCompany],probe.event.noRecognition)
   }
   return choice
  }
 }
 const w=new Model(seed,null,version),Plain=rules(World,arm),control=new Plain(seed,null,version)
 for(const run of [w,control])while(run.t<limit&&run.beings.length)run.tick()
 assert.ok(JSON.stringify(w.save())===JSON.stringify(control.save()),'Observer changed world')
 for(const r of audit.offers)for(const h of r.tries){
  const group=groups[wLine(h)]
  if(!h.sent){group.failed++;continue}
  const hand=sent.get(key(h.tick,h.id))
  assert.ok(hand&&hand.to===h.to&&hand.group===group)
  if(hand.event){
   assert.notEqual(hand.event.priorItem,r.number)
   hand.event.item=r.number
  }
 }
 function wLine(h){return lineages.get(h.id)===lineages.get(h.to)?0:1}
 const t=audit.totals
 assert.equal(t.gathered,t.eaten+t.lost+t.carried)
 assert.equal(t.moved,sent.size)
 for(const group of groups){
  assert.equal(group.offers,group.ready+group.occupied)
  assert.ok(group.failed<=group.occupied&&group.completed<=group.back&&group.back<=group.prior)
  group.expected=+group.expected.toFixed(6)
 }
 const sum=k=>groups.reduce((n,g)=>n+g[k],0)
 assert.equal(sum('external'),t.delivered-t.original)
 assert.equal(sum('moved'),t.moved)
 assert.equal(sum('failed'),t.failed)
 assert.equal(sum('prior'),events.length)
 assert.equal(sum('back'),events.filter(e=>e.item).length)
 return {world:{seed,arm,ticks:w.t,living:w.beings.length,born:w.serial-w.founders,deaths:w.deaths,...t,
   ready:sum('ready'),external:sum('external'),prior:sum('prior'),back:sum('back'),completed:sum('completed')},groups,events}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [dir,seed,arm]=process.argv.slice(2)
 const r=observe(+seed,arm)
 writeFileSync(join(dir,seed+'-'+arm+'.json'),JSON.stringify(r),{flag:'wx'})
 console.log(seed,arm,r.world.completed)
}
