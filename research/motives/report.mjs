import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {seeds,csv} from './terrain.mjs'
import {labels,channels} from './observe.mjs'
import {sum,mean,summary} from '../journeys/evaluate.mjs'

function load(seed,version=12){
  const w=JSON.parse(readFileSync(join(process.argv[2],seed+'-'+version+'.json'),'utf8'))
  const s=w.stats
  assert.equal(s.seed,seed)
  assert.equal(s.version,version)
  assert.equal(s.replay,1)
  assert.equal(s.living,18+s.births-s.deaths)
  assert.equal(s.matched,w.pairs.length)
  assert.ok(s.ticks===1600||!s.living)
  const last=new Map()
  for(const r of w.pairs){
    assert.ok(r.tick>=(last.get(r.being)??-20)+20)
    last.set(r.being,r.tick)
    assert.ok(Math.abs(r.da-r.db)<=.1)
    assert.ok(r.sa*Math.exp(2*r.va)/(1+r.da**2/36)>=r.sb*Math.exp(2*r.vb)/(1+r.db**2/36)-1e-12)
    assert.ok(Math.abs(r.saving-r.neutral-r.gain)<1e-9)
    for(const n of [20,40])assert.equal(Object.hasOwn(r,'hitA'+n),r.tick+n-1<=1600)
  }
  return w
}
const data=seeds.map(s=>load(s)),refs=[load(73421,11),load(73421)]
const worlds=[...refs,...data]
csv('worlds',worlds.map(w=>w.stats))
csv('social',data.flatMap(w=>{
  const task=w.tasks[2]
  for(const k of ['eligible','chosen'])assert.equal(sum(w.social,r=>r[k]),task[k])
  for(const k of ['trait','need'])assert.equal(sum(w.social,r=>r[k+'Changes']),task.alternative[k].changed)
  return w.social
}))
csv('examples',worlds.flatMap(w=>w.examples))
const groups={first:data.slice(0,16),repeat:data.slice(16),pooled:data,v11:[refs[0]],v12:[refs[1]]}
function actions(cohort,runs){
  return labels.map((task,i)=>{
    const list=runs.map(w=>w.tasks[i])
    const eligible=sum(list,r=>r.eligible),chosen=sum(list,r=>r.chosen)
    const results={cohort,task,eligible,chosen,
      completed:[7,9,10,11].includes(i)?sum(list,r=>r.success):'',
      meanProbability:chosen?sum(list,r=>r.prob)/chosen:''}
    for(const k of channels){
      const count=sum(list,r=>r.alternative[k].tested)
      assert.ok(count===0||count===chosen)
      results[k]=count?sum(list,r=>r.alternative[k].changed):''
    }
    return results
  })
}
csv('actions',Object.entries(groups).flatMap(([k,g])=>actions(k,g)))
csv('effects',worlds.flatMap(({stats:s,tasks})=>tasks.flatMap(t=>channels.flatMap(arm=>{
  const r=t.alternative[arm]
  return r.tested?[{seed:s.seed,version:s.version,task:t.task,arm,eligible:t.eligible,
    ...r}]:[]
}))))
const routes=[],contrasts=[],intervals=[],cases=[]
const count=(list,p)=>list.filter(p).length
for(const cohort of ['first','repeat']){
  for(const {stats:{seed},pairs} of groups[cohort]){
    for(const [arm,list] of Object.entries({
      all:pairs,sameEvent:pairs.filter(r=>r.actA===r.actB),return:pairs.filter(r=>r.motor===15),
      opposite:pairs.filter(r=>r.plain*r.pref===-1)
    })){
      if(!list.length)continue
      const row={seed,arm,n:list.length,beings:new Set(list.map(r=>r.being)).size,
        originalB:count(list,r=>r.pref<0),ties:count(list,r=>r.pref===0),plainTies:count(list,r=>r.plain===0),
        reversed:count(list,r=>r.pref*r.plain<0),cheaper:count(list,r=>r.saving>1e-9),
        costTie:count(list,r=>Math.abs(r.saving)<=1e-9),water:count(list,r=>r.wetA+r.wetB>0)}
      for(const n of [20,40]){
        const follow=list.filter(r=>Object.hasOwn(r,'hitA'+n))
        row['observed'+n]=follow.length
        for(const k of ['hitA','hitB','meals','died'])row[k+n]=sum(follow,r=>r[k+n])
        row['both'+n]=count(follow,r=>r['hitA'+n]&&r['hitB'+n])
      }
      routes.push(row)
      for(const [target,key] of Object.entries({saving:'saving',neutral:'neutral',extra:'gain',native:'native',time:'timeSaved'})){
        const gain=mean(list,r=>r[key])
        const low=target==='extra'?mean(list,r=>r.neutral):0
        contrasts.push({cohort,seed,arm,target,n:list.length,low,high:low+gain,gain})
      }
      if(arm==='return'){
        for(const sign of [1,-1]){
          const r=list.find(r=>sign*r.saving>1e-9)
          if(r)cases.push({...r,motor:labels[r.motor],actA:labels[r.actA],actB:labels[r.actB],
            ...Object.fromEntries([20,40].flatMap(n=>['hitA','hitB','meals','died'].map(k=>[k+n,r[k+n]??''])))})
        }
      }
    }
  }
  intervals.push(...summary(contrasts.filter(r=>r.cohort===cohort),'contrast',cohort))
}
csv('routes',routes)
csv('contrasts',contrasts)
csv('summary',intervals)
csv('turns',cases)
console.log(data.length,'fresh worlds,',sum(data,w=>w.stats.decisions),'decisions,',sum(data,w=>w.stats.matched),'matches')
