import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {mean,sum,summary} from '../journeys/evaluate.mjs'
const folder=process.argv[2]
function csv(name,rows){
  const fields=Object.keys(rows[0]),url=new URL(name+'.csv',import.meta.url)
  const out=[fields.join(',')]
  for(const row of rows){
    assert.deepEqual(Object.keys(row),fields)
    out.push(Object.values(row).map(v=>{
      if(typeof v==='string'){assert.doesNotMatch(v,/[,\n\r"]/);return v}
      assert.ok(Number.isFinite(v))
      return +v.toPrecision(10)
    }).join(','))
  }
  const text=out.join('\n')+'\n'
  if(process.argv.includes('--check'))assert.ok(readFileSync(url,'utf8')===text,'Stale '+name)
  else writeFileSync(url,text)
}
function load(seed){
  const {stats:s,records:r}=JSON.parse(readFileSync(join(folder,seed+'.json')))
  assert.deepEqual([s.seed,s.replay,s.events],[seed,1,r.length])
  assert.ok(s.ticks===1600||!s.living)
  for(const e of r){
    assert.ok(e.seed===seed&&e.gap>=20&&e.distance<=6&&e.eligible===+(e.distance>1))
    assert.equal(e.arm,e.prior?'return':'first')
    assert.equal(e.approach,+(e.action==='Approach another'))
    assert.equal(e.approachBlind,+(e.blind==='Approach another'))
    if(!e.prior)assert.deepEqual([e.p,e.action,e.call],[e.pBlind,e.blind,e.callBlind])
    for(const n of [20,40]){
      assert.equal(e['seen'+n]==='',e.tick+n>1600)
      assert.equal(e['reverse'+n]==='',e.tick+n>1600)
    }
  }
  return {stats:s,records:r}
}
const count=(a,p)=>a.filter(p).length
function totals(arm,list){
  const r={arm,n:list.length,approach:sum(list,e=>e.approach),without:sum(list,e=>e.approachBlind),
    into:count(list,e=>e.approach>e.approachBlind),out:count(list,e=>e.approach<e.approachBlind),
    motor:count(list,e=>e.action!==e.blind),voice:count(list,e=>e.call!==e.callBlind),
    isolation:count(list,e=>e.approach&&e.noAlone!==e.action),
    child:sum(list,e=>e.newChild),mutual:sum(list,e=>e.mutual),knownToOther:count(list,e=>e.reversePrior),
    multiple:count(list,e=>e.visible>1),otherKnown:count(list,e=>e.otherKnown),
    higher:count(list,e=>e.p>e.pBlind),lower:count(list,e=>e.p<e.pBlind)}
  for(const n of [20,40]){
    const a=list.filter(e=>e['seen'+n]!=='')
    r['observed'+n]=a.length
    r['seen'+n]=count(a,e=>e['seen'+n])
    r['reverse'+n]=count(a,e=>e['reverse'+n])
    r['lost'+n]=sum(a,e=>e['lost'+n])
  }
  return r
}
const seeds=[],comparisons=[],intervals=[],groups=[]
const changes={recognition:'pBlind',familiarity:'pNoFamiliar',outcome:'pNoOutcome',isolation:'pNoAlone'}
for(const [cohort,base] of [['initial',10001],['repeat',10101]]){
  const batch=Array.from({length:16},(_,i)=>load(base+i))
  const all=batch.flatMap(w=>w.records)
  csv(cohort,all)
  for(const {stats,records} of batch){
    const {seed}=stats
    const familiar=records.filter(e=>e.eligible&&e.prior)
    const first=records.filter(e=>e.eligible&&!e.prior)
    const close=records.filter(e=>!e.eligible)
    seeds.push({...stats,first:first.length,returns:familiar.length,close:close.length})
    for(const [arm,list] of Object.entries({first,return:familiar,close})){
      groups.push({seed,...totals(arm,list)})
    }
    const arms={return:familiar,three:familiar.filter(e=>e.prior>=3),
      kin:familiar.filter(e=>e.kin),unrelated:familiar.filter(e=>!e.kin),first}
    for(const [arm,list] of Object.entries(arms)){
      if(!list.length)continue
      for(const [target,k] of Object.entries(changes)){
        const low=100*mean(list,e=>e[k]),high=100*mean(list,e=>e.p)
        comparisons.push({cohort,seed,arm,target,n:list.length,low,high,gain:high-low})
      }
    }
  }
  intervals.push(...summary(comparisons.filter(r=>r.cohort===cohort),'contrast',cohort))
  console.log(cohort,totals('return',all.filter(e=>e.prior&&e.eligible)))
}
csv('worlds',seeds)
csv('attention',groups)
csv('comparisons',comparisons)
csv('summary',intervals)
