// Rebuild a single decision from a fresh seed without reading any live save.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {acts,YEAR} from '../ablation.mjs'
import {observe} from './observe.mjs'
import {predict,score,testSeeds,repeatSeeds} from './forecast.mjs'
const [seed,id,tick]=process.argv.slice(2).map(Number)
assert.ok([...testSeeds,...repeatSeeds].includes(seed)&&Number.isSafeInteger(id)&&id>0&&Number.isSafeInteger(tick)&&tick>0&&tick<=YEAR,
  'Supply an evaluation seed, being ID and tick')
const world=observe(seed,Math.min(tick+20,YEAR))
const r=world.entries.find(r=>r.tick===tick&&r.being===id)
if(!r){
  console.log('No scored re-entry for this being at this tick.')
}else{
  const models=JSON.parse(readFileSync(new URL('coefficients.json',import.meta.url),'utf8'))
  const f=x=>Math.round(x*1e6)/1e6
  console.log('Seed',seed,'· being',id,'· tick',tick,'· exact replay')
  console.log(acts[r.cameBy],'→',acts[r.action],'· full ticks away',r.gap,'· steered to this event',!!r.direct)
  console.log('Memory',acts[r.kind],'from #'+r.source,'at',r.anchor,'· samples',r.samples,'· last',r.previous)
  console.log('Signed value',f(r.local),'· same action anywhere',f(r.same))
  console.log('Action forecast',f(predict(r,models.action)),'· adding place',f(predict(r,models.actionLocal)),'· outcome',f(r.signal))
  console.log('Reduction in squared error',f(score(r,models).primary.gain))
  if(r.decoy!==null)console.log('Substitute from',r.otherAnchor,'· centers',f(r.separation),'apart · forecast',f(predict(r,models.actionLocal,r.decoy)))
  if(r.match)console.log('Same motor here at',r.match.insideTick,f(r.match.inside),'· elsewhere at',r.match.outsideTick,f(r.match.outside))
  if(r.future!==undefined)console.log('Following 20 ticks · gathers',r.gathers,'· meals',r.meals,'· died',!!r.died)
}
