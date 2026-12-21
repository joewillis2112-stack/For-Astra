import {ridge} from '../ridge.mjs'
import assert from 'node:assert/strict'

export const sets=Object.fromEntries(['fit','test','repeat'].map((key,i)=>
  [key,Array.from({length:16},(_,j)=>8001+i*100+j)]))
export const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0)
export const mean=(a,f)=>sum(a,f)/a.length
const stages=['body','distance','event','policy']
const outcomes=['arrive20','cost20','reward20','reward40']
const inputs=['bias','hunger','cold','wet','alone','health','food','ember','toFood','toBeing','toCave','toFire','toOre','kin','rain']
const fields=[...inputs,'near','nearSquared','strength','value','gather','eat','share','strike','lift','put','prob','cue']
const width=[15,17,25,27]
export function features(r,stage){
  const u=1/(1+r.distance)
  return [...r.body,u,u*u,r.strength,r.value,...[4,5,7,9,10,11].map(a=>+(a===r.kind)),r.prob,r.cue]
    .slice(0,width[stage])
}
export function train(worlds){
  assert.deepEqual(worlds.map(w=>w.totals.seed),sets.fit)
  const list=worlds.flatMap(w=>w.trips)
  return outcomes.flatMap(target=>stages.map((arm,i)=>({
    target,arm,...ridge(list,target,fields.slice(0,width[i]),r=>features(r,i))
  })))
}
export function forecast(r,m){
  const x=features(r,stages.indexOf(m.arm))
  const y=sum(m.weights.map((v,i)=>v*x[i]),z=>z)
  return m.target==='arrive20'?Math.max(0,Math.min(1,y)):y
}
export function errors(w,models){
  const seed=w.totals.seed
  assert.ok(!sets.fit.includes(seed))
  return outcomes.flatMap(target=>{
    const trips=w.trips.filter(r=>Object.hasOwn(r,target))
    const mses=models.filter(m=>m.target===target).map(m=>mean(trips,r=>(forecast(r,m)-r[target])**2))
    return stages.slice(1).map((arm,k)=>({seed,arm,target,n:trips.length,
      baseline:mses[k],augmented:mses[k+1],gain:mses[k]-mses[k+1]}))
  })
}
export function tails(list,key){
  const sorted=list.slice().sort((a,b)=>a[key]-b[key]||a.tick-b.tick)
  const n=Math.floor(sorted.length/3)
  return n?{lo:sorted.slice(0,n),hi:sorted.slice(-n)}:null
}
export const change=(r,k,n=20)=>r['return'+n][k]-r['other'+n][k]
const benefits={
  reward20:r=>change(r,'reward'),reward40:r=>change(r,'reward',40),
  first:r=>r.first,rest19:r=>change(r,'reward')-r.first,
  meals20:r=>change(r,'meals'),death20:r=>change(r,'death'),
  reach20:r=>change(r,'reach'),charge20:r=>change(r,'charge')
}
export function contrasts(w){
  const seed=w.totals.seed,rows=[]
  for(const arm of ['prob','noFood','cue','value','rank']){
    const key=arm==='noFood'?'prob':arm
    const list=arm==='noFood'?w.pairs.filter(r=>!r.carrying&&!r.visibleFood):w.pairs
    const groups=tails(list,key)
    if(!groups)continue
    const {lo,hi}=groups
    for(const [target,fx] of Object.entries(benefits)){
      const low=mean(lo,fx),high=mean(hi,fx)
      rows.push({seed,arm,target,eligible:list.length,n:lo.length,low,high,gain:high-low})
    }
  }
  for(const [target,fx] of Object.entries(benefits)){
    if(!w.pairs.length)continue
    const high=mean(w.pairs,fx)
    rows.push({seed,arm:'overall',target,eligible:w.pairs.length,n:w.pairs.length,low:0,high,gain:high})
  }
  return rows
}

export function summary(rows,kind,cohort){
  const byGroup=new Map()
  for(const r of rows){
    const key=r.arm+'/'+r.target
    if(!byGroup.has(key))byGroup.set(key,[])
    byGroup.get(key).push(r)
  }
  return Array.from(byGroup.values(),block=>{
    const {arm,target}=block[0],worlds=block.length
    assert.equal(worlds,new Set(block.map(r=>r.seed)).size)
    let state=10681
    const boot=Array.from({length:20000},()=>{
      let s=0
      for(let j=0;j<worlds;j++){
        state=(Math.imul(state,1664525)+1013904223)>>>0
        s+=block[Math.floor(state*worlds/4294967296)].gain
      }
      return s/worlds
    }).sort((a,b)=>a-b)
    const baseline=mean(block,r=>kind==='error'?r.baseline:r.low)
    const augmented=mean(block,r=>kind==='error'?r.augmented:r.high)
    const gain=mean(block,r=>r.gain)
    return {cohort,kind,arm,target,worlds,n:sum(block,r=>r.n),baseline,augmented,gain,
      relativePct:kind==='error'?100*gain/baseline:'',lower:boot[500],upper:boot[19499],
      positive:block.filter(r=>r.gain>0).length,negative:block.filter(r=>r.gain<0).length}
  })
}
