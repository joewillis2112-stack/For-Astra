// Build the study from fresh observer exports. No live saves are read.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {fitSeeds,testSeeds,repeatSeeds,train,aggregate,summarize,predict} from './forecast.mjs'
import {draw} from './figure.mjs'
import {acts} from '../ablation.mjs'

const input=process.argv[2]
assert.ok(input,'Pass the output directory used with observe.mjs')
function load(seed){
  const w=JSON.parse(readFileSync(join(input,seed+'.json'),'utf8')),s=w.summary
  assert.deepEqual([s.seed,s.matched,s.reentries],[seed,1,w.entries.length])
  assert.equal(s.living,18+s.births-s.deaths)
  assert.ok(w.entries.every(r=>r.seed===seed&&r.tick<=s.ticks&&r.previous<r.tick-1&&
    r.gap===r.tick-r.previous-1&&r.anchor<=r.previous&&r.signal>=-1&&r.signal<=1))
  return w
}
function save(name,text){
  const url=new URL(name,import.meta.url)
  if(process.argv.includes('--check'))assert.equal(readFileSync(url,'utf8')===text,true,'Stale study file '+name)
  else writeFileSync(url,text)
}
function csv(name,rows){
  const fields=Object.keys(rows[0])
  const body=rows.map(r=>{
    assert.deepEqual(Object.keys(r),fields)
    return fields.map(k=>{
      const x=r[k]
      if(typeof x==='string'){assert.doesNotMatch(x,/[,\n"]/);return x}
      assert.ok(Number.isFinite(x))
      return Number(x.toPrecision(12))
    }).join(',')
  })
  save(name+'.csv',[fields.join(','),...body,''].join('\n'))
}

const development=fitSeeds.map(load)
const models=train(development)
const coefficients=JSON.stringify(models,null,2)+'\n'
assert.equal(createHash('sha256').update(coefficients).digest('hex'),'4f34138b01f2d8a6f92cee317ce71162c0117c199d49c3a59d5719bc4af57c4a')
save('coefficients.json',coefficients)
const held=[...testSeeds,...repeatSeeds].map(load)
const cohort=seed=>fitSeeds.includes(seed)?'fit':testSeeds.includes(seed)?'test':'repeat'
const audit=held.map(w=>{
  const s=w.summary.seed
  const a=JSON.parse(readFileSync(join(input,'aim-'+s+'.json'),'utf8'))
  const c=a.counts
  assert.equal(c.seed,s)
  assert.equal(c.steps,w.summary.returns)
  assert.equal(c.exact,w.entries.filter(r=>r.direct).length)
  assert.equal(c.exact+c.overlap+c.scoredEnRoute+c.scoredReplacedOrExpired+c.scoredNoPriorSample,
    w.entries.filter(r=>r.cameBy===15).length)
  assert.ok(c.overlapSamePoint<=c.overlap&&c.overlapEqualValue<=c.overlap)
  return a
})
csv('targets',audit.map(t=>t.counts))
const paths=audit.flatMap(t=>t.cases)
csv('examples',paths)
save('destinations.svg',draw(paths))
const bySeed=held.flatMap((w,i)=>[...aggregate(w,models),...audit[i].scores])
const report=['test','repeat'].flatMap(group=>summarize(bySeed.filter(r=>cohort(r.seed)===group)).map(r=>({cohort:group,...r})))
csv('scores',bySeed)
csv('summary',report)
csv('worlds',[...development,...held].map(({summary:s,entries})=>{
  const windows=entries.filter(r=>r.future!==undefined)
  const sum=k=>windows.reduce((v,r)=>v+r[k],0)
  return {...s,cohort:cohort(s.seed),windows:windows.length,
    gathers:sum('gathers'),meals:sum('meals'),deathsInWindows:sum('died')}
}))

// Keep a deterministic first improvement and first miss for each kind
// of comparison in each world. These examples are for lookup, never inference.
const cases=[]
for(const {entries} of held){
  const seen=new Set()
  for(const r of entries){
    const reference=predict(r,models.action),location=predict(r,models.actionLocal)
    for(const arm of ['primary','direct','dayAway','swap','sameMotor']){
      if(arm==='direct'&&!r.direct||arm==='dayAway'&&r.gap<20||arm==='swap'&&r.decoy===null||arm==='sameMotor'&&!r.match)continue
      const a=arm==='swap'?predict(r,models.actionLocal,r.decoy):arm==='sameMotor'?r.match.outside:reference
      const b=arm==='sameMotor'?r.match.inside:location
      const gain=(a-r.signal)**2-(b-r.signal)**2
      if(gain===0)continue
      const key=arm+Math.sign(gain)
      if(seen.has(key))continue
      seen.add(key)
      cases.push({seed:r.seed,being:r.being,tick:r.tick,arm,act:acts[r.action],anchor:r.anchor,kind:acts[r.kind],
        source:r.source,awayTicks:r.gap,direct:r.direct,priorAction:acts[r.cameBy],value:r.local,
        reference:a,alternative:b,observed:r.signal,gain,insideTick:r.match?.insideTick??'',
        outsideTick:r.match?.outsideTick??'',decoyAnchor:r.otherAnchor??'',futureMeals:r.meals??'',futureGathers:r.gathers??'',died:r.died??''})
    }
  }
}
csv('cases',cases)
console.log('Training and test entries',models.action.count,held.flatMap(w=>w.entries).length)
for(const k of ['before','action','state','future'])console.log(k,'coefficient',models[k+'Local'].weights.at(-1))
for(const r of report)console.log(r.cohort,r.arm,r.events,r.worlds,r.wins,r.relativePct.toFixed(4)+'%',...[r.gain,r.lower,r.upper].map(x=>x.toExponential(3)))
