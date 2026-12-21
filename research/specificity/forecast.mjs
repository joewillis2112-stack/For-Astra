// Read-only statistical comparisons. These weights never enter a world.
import {acts} from '../ablation.mjs'
import assert from 'node:assert/strict'
export const seeds=start=>Array.from({length:16},(_,i)=>start+i)
export const fitSeeds=seeds(7001),testSeeds=seeds(7101),repeatSeeds=[...seeds(7201),...seeds(7217)]
const body=['energy','hp','cold','wet','alone','food','ember','rain','water','cave','height']
const motors=acts.map((_,i)=>'motor'+i)
const variables={
  before:['intercept','base','any'],
  action:[...motors,'base','any','same'],
  state:[...motors,'base','any','same',...body,...Array.from({length:5},(_,i)=>'cue'+i)]
}
function features(r,model){
  if(model==='before')return [1,r.base,r.any]
  const x=acts.map((_,i)=>Number(i===r.action))
  x.push(r.base,r.any,r.same)
  if(model==='state')x.push(...body.map(k=>r[k]),...r.cues)
  return x
}

// Solve the small, positive definite ridge system via Cholesky factorization.
export function fit(rows,model,local,target){
  const fields=variables[model].concat(local?['local']:[]),n=fields.length
  const g=fields.map(()=>new Float64Array(n)),v=new Float64Array(n)
  let count=0
  for(const r of rows){
    if(r[target]===undefined)continue
    const x=features(r,model)
    if(local)x.push(r.local)
    assert.equal(x.length,n)
    for(let i=0;i<n;i++)if(x[i]!==0){
      v[i]+=x[i]*r[target]
      for(let j=0;j<=i;j++)g[i][j]+=x[i]*x[j]
    }
    count++
  }
  assert.ok(count>0)
  for(let i=0;i<n;i++){
    g[i][i]+=.001
    for(let j=0;j<=i;j++){
      let z=g[i][j]
      for(let k=0;k<j;k++)z-=g[i][k]*g[j][k]
      g[i][j]=i===j?Math.sqrt(z):z/g[j][j]
    }
    for(let j=0;j<i;j++)v[i]-=g[i][j]*v[j]
    v[i]/=g[i][i]
  }
  for(let i=n-1;i>=0;i--){
    for(let j=i+1;j<n;j++)v[i]-=g[j][i]*v[j]
    v[i]/=g[i][i]
    assert.ok(Number.isFinite(v[i]))
  }
  return {fields,weights:[...v],count,model,local,target}
}
export function train(worlds){
  assert.deepEqual(worlds.map(w=>w.summary.seed),fitSeeds)
  const rows=worlds.flatMap(w=>w.entries)
  const models={}
  for(const name of ['before','action','state','future']){
    for(const on of [false,true]){
      models[name+(on?'Local':'')]=fit(rows,name==='future'?'action':name,on,name==='future'?'future':'signal')
    }
  }
  return models
}
export function predict(r,m,value=r.local){
  const x=features(r,m.model)
  if(m.local)x.push(value)
  return x.reduce((s,a,i)=>s+a*m.weights[i],0)
}
export function score(r,models){
  const y=r.signal
  const out={}
  function pair(key,without,withPlace,truth=y){
    const ref=(truth-without)**2,local=(truth-withPlace)**2
    out[key]={ref,local,gain:ref-local}
  }
  pair('zeroVsPlace',0,r.local)
  pair('sameVsPlace',r.same,r.local)
  const a=predict(r,models.action),b=predict(r,models.actionLocal)
  pair('zeroVsAction',0,a)
  pair('primary',a,b)
  pair('before',predict(r,models.before),predict(r,models.beforeLocal))
  pair('state',predict(r,models.state),predict(r,models.stateLocal))
  if(r.future!==undefined)pair('future',predict(r,models.future),predict(r,models.futureLocal),r.future)
  pair(r.gap===1?'oneTick':r.gap<20?'shorterDay':'dayAway',a,b)
  pair(r.direct?'direct':'incidental',a,b)
  if(r.action===4||r.action===5)pair(r.action===4?'gather':'eat',a,b)
  if(r.decoy!==null){
    pair('swap',predict(r,models.actionLocal,r.decoy),b)
    pair('swapRaw',r.decoy,r.local)
  }
  if(r.match){
    const {outside,inside,insideTick,outsideTick}=r.match
    pair('sameMotor',outside,inside)
    pair(insideTick>outsideTick?'insideNewer':'outsideNewer',outside,inside)
  }
  return out
}

export function aggregate(world,models){
  const {summary,entries}=world
  assert.ok(testSeeds.includes(summary.seed)||repeatSeeds.includes(summary.seed))
  const groups=new Map()
  for(const r of entries){
    const scores=score(r,models)
    for(const [arm,{ref,local,gain}] of Object.entries(scores)){
      if(!groups.has(arm))groups.set(arm,{seed:summary.seed,arm,n:0,ref:0,local:0,gain:0})
      const a=groups.get(arm)
      a.n++;a.ref+=ref;a.local+=local;a.gain+=gain
    }
  }
  const count=arm=>groups.get(arm)?.n||0
  assert.equal(count('primary'),summary.reentries)
  assert.equal(count('direct')+count('incidental'),entries.length)
  assert.equal(count('oneTick')+count('shorterDay')+count('dayAway'),entries.length)
  assert.equal(count('insideNewer')+count('outsideNewer'),count('sameMotor'))
  const rows=[...groups.values()].map(({seed,arm,n,ref,local,gain})=>({seed,arm,n,referenceMSE:ref/n,alternativeMSE:local/n,gain:gain/n}))
  const near=rows.find(r=>r.arm==='insideNewer'),far=rows.find(r=>r.arm==='outsideNewer')
  if(near&&far)rows.push({seed:summary.seed,arm:'balanced',n:near.n+far.n,
    referenceMSE:(near.referenceMSE+far.referenceMSE)/2,alternativeMSE:(near.alternativeMSE+far.alternativeMSE)/2,
    gain:(near.gain+far.gain)/2})
  return rows
}

const mean=a=>a.reduce((s,x)=>s+x,0)/a.length
export function summarize(rows){
  const arms=[...new Set(rows.map(a=>a.arm))]
  return arms.map(arm=>{
    const block=rows.filter(r=>r.arm===arm),n=block.length
    assert.equal(n,new Set(block.map(r=>r.seed)).size)
    let state=777031
    const boot=Array.from({length:20000},()=>{
      let sum=0
      for(let i=0;i<n;i++){
        state=(Math.imul(1664525,state)+1013904223)>>>0
        sum+=block[Math.floor(state/4294967296*n)].gain
      }
      return sum/n
    }).sort((a,b)=>a-b)
    const avg=key=>mean(block.map(r=>r[key]))
    return {arm,worlds:n,events:block.reduce((a,r)=>a+r.n,0),referenceMSE:avg('referenceMSE'),
      alternativeMSE:avg('alternativeMSE'),gain:avg('gain'),relativePct:100*avg('gain')/avg('referenceMSE'),
      lower:boot[500],upper:boot[19499],wins:block.filter(r=>r.gain>0).length,losses:block.filter(r=>r.gain<0).length}
  })
}
