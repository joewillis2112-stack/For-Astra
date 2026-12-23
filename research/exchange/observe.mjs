import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
import {World,YEAR,foodReplay,acts} from '../attention/engine.mjs'

export const arms=['v14','noBonus','noCutoff','v15']
export const seeds=[0,100].flatMap(k=>Array.from({length:12},(_,i)=>14001+k+i))
function rules(Base,arm){
 if(arm==='noFamily')return class extends Base{sharingBias(){return 1}}
 if(arm==='noBonus')return class extends Base{transferCredit(){return 0}}
 if(arm==='noCutoff')return class extends Base{canOffer(){return true}}
 return Base
}
const key=(a,b)=>a+'-'+b
export function measure(seed,arm,limit=YEAR){
 assert.ok(arms.includes(arm)||arm==='noFamily')
 const version=arm==='v15'||arm==='noFamily'?15:14
 let fragment,novel,offer
 const past=new Map(),events=[],confirmed=new Map(),sounds=new Map(),samples=new Map()
 const stats={seed,arm,decisions:0,external:0,injury:0,reversedMeals:0,available:0,eligible:0,ready:0,expected:0}
 const track=foodReplay(r=>{
  if(!r.last||r.start.id===r.owner)return
  stats.external++
  stats.injury+=+r.end.bad
  const giver=r.last.id,eater=r.owner
  const e=confirmed.get(key(r.last.tick,giver))
  if(e){
   assert.equal(e.source,eater)
   assert.notEqual(e.priorItem,r.number)
   e.consumed=r.end.tick;e.damage=+r.end.bad
   stats.reversedMeals++
  }
  past.set(key(eater,giver),{meal:r.end.tick,priorItem:r.number,injured:+r.end.bad})
 })
 class Probe extends rules(track.Model,arm){
  heardEvent(b,ear,seen,f,c){
   super.heardEvent(b,ear,seen,f,c)
   if(version!==15)return
   const e=b.pendingCalls.at(-1),s=b.stream
   const type=s.length===1?'single':b.recognized?'known':fragment?novel?'newTone':'newPair':'unknown'
   const view=e.hidden?'hidden':'visible',k=key(type,view)
   if(!sounds.has(k))sounds.set(k,{seed,view,type,heard:0,changed:0,toward:0,away:0,other:0,
    pair:0,fragment:0,forecast:0,canGive:0,gaveAction:0,silentGive:0})
   const row=sounds.get(k)
   row.heard++;row.changed+=+(e.a!==e.silent)
   row.toward+=+(e.a===16);row.away+=+(e.a===17)
   row.other+=+(e.a!==e.silent&&e.a!==16&&e.a!==17)
   row.pair+=+(c.bare!==c.a);row.fragment+=+(c.noFragment!==c.a)
   row.forecast+=+(c.withoutPrediction!==c.a)
   if(b.attention===e.speaker&&offer){
    row.canGive++;row.gaveAction+=+(e.a===7);row.silentGive+=+(e.silent===7)
   }
   const why=c.noFragment!==c.a?'fragment':c.bare!==c.a?'pair':
    c.withoutPrediction!==c.a?'prediction':b.attention===e.speaker&&(e.a===7)!==(e.silent===7)?'offer':
    e.hidden&&e.a===16?'approach':null
   if(why&&!samples.has(why))samples.set(why,{seed,being:b.id,tick:this.t,source:e.speaker,why,view,type,
    ending:s.slice(-10),known:fragment||b.recognized||'',task:acts[c.a],silent:acts[e.silent],
    bare:acts[c.bare],dropped:acts[c.noFragment],noForecast:acts[c.withoutPrediction]})
  }
  choose(b,scores,context,muted,seq,...rest){
   stats.decisions++
   fragment=seq?.fragment;novel=seq?.newTone
   offer=Number.isFinite(scores[7])
   const c=super.choose(b,scores,context,muted,seq,...rest)
   if(!b.food||!b.attention)return c
   const o=this.view.find(o=>o.id===b.attention)
   if((o.x-b.x)**2+(o.y-b.y)**2>=2)return c
   const free=!this.byId.get(o.id).food
   if(free)stats.available++
   if(offer)stats.eligible++
   if(offer&&free){stats.ready++;stats.expected+=scores[7]}
   const prev=past.get(key(b.id,o.id))
   if(prev&&free&&this.t>prev.meal){
    const event={seed,arm,being:b.id,tick:this.t,source:o.id,...prev,lag:this.t-prev.meal,
     frail:+o.frail,eligible:+offer,chance:scores[7],action:acts[c.a],sent:+(c.a===7),item:'',own:'',consumed:'',damage:''}
    events.push(event)
    if(c.a===7)confirmed.set(key(this.t,b.id),event)
   }
   return c
  }
 }
 const w=new Probe(seed,null,version),Plain=rules(World,arm),control=new Plain(seed,null,version)
 for(const run of [w,control])while(run.t<limit&&run.beings.length)run.tick()
 assert.equal(JSON.stringify(w.save())===JSON.stringify(control.save()),true,'Observer changed world')
 if(version===15)assert.equal([...sounds.values()].reduce((n,r)=>n+r.heard,0),w.voices.heard)
 for(const r of track.offers)for(const h of r.tries){
  const e=confirmed.get(key(h.tick,h.id))
  if(!e)continue
  assert.ok(h.sent&&e.source===h.to&&e.priorItem!==r.number)
  e.item=r.number;e.own=+(r.start.id===h.id)
 }
 assert.ok([...confirmed.values()].every(e=>e.item))
 const t=track.totals
 assert.equal(t.gathered,t.eaten+t.lost+t.carried)
 assert.equal(t.attempts,t.moved+t.failed)
 assert.equal(stats.external,t.delivered-t.original)
 return {world:{...stats,...t,ticks:w.t,born:w.serial-18,living:w.beings.length,deaths:w.deaths},
  events,sounds:[...sounds.values()],samples:[...samples.values()]}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [dir,seed,arm]=process.argv.slice(2)
 const data=measure(Number(seed),arm)
 writeFileSync(join(dir,seed+'-'+arm+'.json'),JSON.stringify(data),{flag:'wx'})
 console.log(seed,arm,data.world.living)
}
