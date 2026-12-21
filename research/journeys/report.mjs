import {figure} from "./figure.mjs"
// Inputs are temporary full-precision traces. The compact tables preserve
// the seed-level comparisons, the paired decisions and example lookups.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {acts} from '../ablation.mjs'
import {sets,sum,train,forecast,errors,contrasts,summary,tails} from './evaluate.mjs'
const folder=process.argv[2],check=process.argv.includes('--check')
assert.ok(folder,'Supply the observer output directory')
function load(seed){
  const w=JSON.parse(readFileSync(join(folder,seed+'.json'),'utf8'))
  const s=w.totals
  assert.deepEqual([s.seed,s.matched,s.started,s.pairs],[seed,1,w.trips.length,w.pairs.length])
  assert.equal(s.started,s.arrived+s.faded+s.redirected+s.died+s.open)
  assert.equal(s.living,18+s.births-s.deaths)
  assert.ok(w.trips.every(r=>r.seed===seed&&r.distance>1.2&&r.anchor<=r.tick&&r.end>=r.tick))
  assert.ok(w.pairs.every(r=>r.seed===seed&&r.other!==15&&r.tick%40===21&&r.tick+39<=1600))
  return w
}
function save(name,text){
  const url=new URL(name,import.meta.url)
  if(check)assert.ok(readFileSync(url,'utf8')===text,'Stale '+name)
  else writeFileSync(url,text)
}
function csv(name,rows){
  const fields=Object.keys(rows[0])
  const body=rows.map(r=>{
    assert.deepEqual(Object.keys(r),fields)
    return Object.values(r).map(x=>{
      if(typeof x==='string'){assert.doesNotMatch(x,/[,\n"]/);return x}
      assert.ok(Number.isFinite(x))
      return Number(x.toPrecision(10))
    }).join(',')
  })
  save(name+'.csv',[fields.join(','),...body,''].join('\n'))
}
const fit=sets.fit.map(load),models=train(fit)
save('models.json',JSON.stringify(models)+'\n')
const worlds=[],endings=[],examples=[],paired=[],forecasts=[],effects=[],results=[]
for(const [cohort,seeds] of Object.entries(sets)){
  const group=cohort==='fit'?fit:seeds.map(load)
  for(const {totals:s,trips} of group){
    worlds.push({cohort,...s})
    for(const reason of ['arrived','redirected','faded','died','open']){
      const a=trips.filter(r=>r.reason===reason)
      const full=a.filter(r=>r.arrive20!==undefined),after=a.filter(r=>r.afterMeals!==undefined)
      const total=k=>sum(a,r=>r[k])
      endings.push({seed:s.seed,reason,n:a.length,ticks:total('duration'),returnSteps:total('steers'),
        traveled:total('walk'),charge:total('cost'),movement:total('motion'),steeredArrivals:sum(a,r=>r.steered||0),
        complete20:full.length,arrive20:sum(full,r=>r.arrive20),charge20:sum(full,r=>r.cost20),
        gather20:sum(full,r=>r.gather20),meals20:sum(full,r=>r.meals20),death20:sum(full,r=>r.death20),
        complete40:a.filter(r=>r.reward40!==undefined).length,after:after.length,
        afterGather:sum(after,r=>r.afterGather),afterMeals:sum(after,r=>r.afterMeals),
        afterAte:sum(after,r=>+(r.afterMeals>0)),afterDied:sum(after,r=>r.afterDeath)})
      const r=a[0]
      if(r&&cohort!=='fit'){
        const prediction=target=>forecast(r,models.find(m=>m.target===target&&m.arm==='policy'))
        examples.push({seed:s.seed,being:r.being,tick:r.tick,arm:reason,source:r.source,anchor:r.anchor,event:acts[r.kind],
          distance:r.distance,prob:r.prob,value:r.value,steers:r.steers,end:r.end,cost:r.cost,
          predictedCost20:prediction('cost20'),cost20:r.cost20??'',predictedArrival20:prediction('arrive20'),
          arrive20:r.arrive20??'',predictedReward20:prediction('reward20'),reward20:r.reward20??'',
          reward40:r.reward40??'',afterMeals:r.afterMeals??''})
      }
    }
  }
  if(cohort==='fit')continue
  const e=group.flatMap(w=>errors(w,models)),c=group.flatMap(contrasts)
  forecasts.push(...e)
  effects.push(...c)
  results.push(...summary(e,'error',cohort),...summary(c,'contrast',cohort))
  for(const w of group){
    const {lo,hi}=tails(w.pairs,'prob')
    for(const r of w.pairs){
      const row={seed:r.seed,tick:r.tick,being:r.being,arm:lo.includes(r)?'low':hi.includes(r)?'high':'middle',
        anchor:r.anchor,source:r.source,event:acts[r.kind],distance:r.distance,value:r.value,rank:r.rank,prob:r.prob,
        cue:r.cue,carrying:r.carrying,visibleFood:r.visibleFood,natural:acts[r.actual],other:acts[r.other],
        split:r.split??'',first:r.first}
      for(const field of ['return20','other20','return40','other40'])
        for(const [key,x] of Object.entries(r[field]))row[field+'_'+key]=x
      paired.push(row)
    }
  }
}
csv('worlds',worlds)
csv('endings',endings)
csv('examples',examples)
csv('paired',paired)
csv('forecasts',forecasts)
csv('contrasts',effects)
csv('summary',results)
console.log('Verified',worlds.length,'worlds,',sum(worlds,s=>s.started),'journeys,',paired.length,'paired opportunities.')

const probes=Array.from({length:16},(_,i)=>{
  const x=JSON.parse(readFileSync(join(folder,(8301+i)+'.json'),'utf8'))
  assert.equal(x.out.seed,8301+i)
  assert.equal(x.out.matched,1)
  return x
})
csv('distance',probes.map(r=>r.out))
csv('switches',probes.flatMap(r=>r.examples))
const gaps=probes.flatMap(({out:r})=>[
  {seed:r.seed,arm:'current',target:'probability',n:r.choices,low:r.far,high:r.near,gain:r.currentGap},
  {seed:r.seed,arm:'initial',target:'probability',n:r.choices,low:r.initialFar,high:r.initialNear,gain:r.initialGap},
  {seed:r.seed,arm:'learning',target:'difference',n:r.choices,low:r.initialGap,high:r.currentGap,gain:r.change}
])
csv('sensitivity',summary(gaps,'contrast','distance'))

// Package all of the sampled returns actually chosen by the original being.
// Rounding is for display only. Analysis uses the unrounded traces.
const round=x=>Number(x.toFixed(6))
function display(line){
  let cost=0,reward=0
  return line.map(p=>{
    cost+=p.motion+p.maintenance
    reward+=p.reward
    return [round(p.x),round(p.y),p.a,round(cost),round(reward),p.dead]
  })
}
const cases=[]
for(const seed of [...sets.test,...sets.repeat]){
  const w=load(seed)
  for(const r of w.pairs.filter(r=>r.actual===15)){
    const e=w.trips.find(t=>t.tick===r.tick&&t.being===r.being)
    assert.ok(e&&e.x===r.x&&e.y===r.y)
    assert.equal(e.reward40,r.return40.reward)
    cases.push({seed,tick:r.tick,being:r.being,prob:r.prob,kind:r.kind,anchor:r.anchor,reason:e.reason,end:e.end,
      split:r.split,start:[r.fromX,r.fromY],target:[r.x,r.y],paths:[display(r.pathA),display(r.pathB)]})
  }
}
const template=readFileSync(new URL('replay.html',import.meta.url),'utf8')
const marker=/<script id="records" type="application\/json">.*?<\/script>/
assert.ok(marker.test(template))
save('replay.html',template.replace(marker,()=>'<script id="records" type="application/json">'+JSON.stringify({cases,acts,total:paired.length})+'</script>'))
console.log(cases.length,'natural returns in the replay.')
save('comparison.svg',figure(cases,acts))
