import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {summary} from '../journeys/evaluate.mjs'

const dir=process.argv[2]
function csv(name,rows){
 const fields=Object.keys(rows[0]),file=new URL(name+'.csv',import.meta.url)
 const lines=rows.map(r=>{
  assert.deepEqual(Object.keys(r),fields)
  return Object.values(r).map(x=>{
   if(typeof x==='string'){assert.doesNotMatch(x,/["\r\n,]/);return x}
   assert.ok(Number.isFinite(x))
   return +x.toPrecision(10)
  }).join(',')
 })
 const text=[fields.join(','),...lines,''].join('\n')
 if(process.argv.includes('--check'))assert.ok(readFileSync(file,'utf8')===text,'Stale '+name)
 else writeFileSync(file,text)
}
const data=(kind,seed)=>JSON.parse(readFileSync(join(dir,kind+'-'+seed+'.json')))
const exposure=[],births=[],estimates=[],worlds=[],offers=[],items=[],windows=[],clues=[],pairs=[]
const range=(min,n=16)=>Array.from({length:n},(_,i)=>i+min)
for(const [cohort,seeds] of [
 ['previous',[...range(11001,8),...range(11101,8),...range(11201)]],
 ['first',range(12001)],['repeat',range(12101)]
]){
 const comparisons=[]
 for(const seed of seeds){
  const rows=data('births',seed),[a,b]=rows
  assert.deepEqual(rows.map(r=>[r.seed,r.arm]),[[seed,'learned'],[seed,'equal']])
  for(const r of rows){
   assert.ok(r.decisions>=r.mature&&r.mature>=r.recovered&&r.recovered>=r.healthy&&
    r.healthy>=r.eligible&&r.eligible>=r.births&&r.eligible>0)
   births.push({cohort,...r,rate:r.births/r.eligible})
  }
  for(const target of ['living','births','deaths','eligible','rate']){
   const metric=r=>target==='rate'?r.births/r.eligible:r[target]
   comparisons.push({seed,arm:'attention',target,n:1,low:metric(b),high:metric(a),gain:metric(a)-metric(b)})
  }
  if(cohort==='previous')continue
  const v=data('food',seed),s=v.totals,d=data('links',seed)
  assert.equal(s.living,a.living)
  for(const [key,value] of Object.entries(d.totals))assert.equal(s[key],value)
  assert.equal(s.gathered,s.eaten+s.carried+s.lost)
  assert.equal(s.attempts,v.attempts.length)
  assert.equal(s.delivered,d.rows.length)
  for(const q of d.rows){
   const r=v.items.find(r=>r.item===q.item)
   for(const key of ['seed','tick','being','source','watched','senderChange','advantage'])assert.equal(r[key],q[key])
  }
  for(const p of v.windows)assert.equal(p.follow,Math.min(40,s.ticks-p.tick))
  worlds.push({cohort,...s})
  for(const [target,source] of [[offers,v.attempts],[items,v.items],[windows,v.windows],[clues,d.rows]])
   target.push(...source.map(r=>({cohort,...r})))
 }
 estimates.push(...summary(comparisons,'contrast',cohort))
}
for(const [cohort,start] of [['first',13001],['repeat',13101]]){
 const comparisons=[],rates=[]
 for(const seed of range(start)){
  const {rows,result:r}=data('links',seed)
  assert.equal(r.seed,seed)
  const arms=data('exposure',seed)
  assert.deepEqual(arms.map(v=>[v.seed,v.arm]),['original','off','candidate'].map(a=>[seed,a]))
  const [v13,off,candidate]=arms
  assert.deepEqual([candidate.living,off.living,candidate.births,off.births,candidate.transfers],
   [r.living,r.muteLiving,r.births,r.muteBirths,r.moved])
  exposure.push(...arms.map(v=>({cohort,...v})))
  for(const [arm,a,b] of [['suppress',v13,off],['assign',off,candidate]]){
   for(const [target,metric] of [['watchedPct',v=>100*v.watched/v.scenes],['approachPct',v=>100*v.approaches/v.scenes],
      ['demonstrationsPer1000',v=>1000*v.demos/v.decisions],['living',v=>v.living]]){
    rates.push({seed,arm,target,n:1,low:metric(a),high:metric(b),gain:metric(b)-metric(a)})
   }
  }
  assert.equal(r.single,r.up+r.down+rows.filter(q=>q.kind==='single'&&!q.change).length)
  assert.equal(r.delivered,r.single+r.crowded+r.unknown+r.unseen)
  assert.equal(r.eaten+r.carried+r.lost,r.gathered)
  assert.equal(rows.length,r.delivered)
  assert.ok(!r.linked||r.linked<r.firstWatch)
  for(const q of rows){
   if(q.kind!=='single')assert.equal(q.change,0)
   if(q.change)assert.equal(Math.sign(q.change),Math.sign(q.advantage))
   assert.equal(q.correct,+(q.inferred===q.source))
  }
  clues.push(...rows.map(q=>({cohort,...q})))
  pairs.push({cohort,...r})
  for(const [target,low,high] of [['living',r.muteLiving,r.living],['births',r.muteBirths,r.births]]){
   comparisons.push({seed,arm:'candidate',target,n:1,low,high,gain:high-low})
  }
 }
 estimates.push(...summary(comparisons,'contrast',cohort),...summary(rates,'contrast',cohort))
}
const chances=[]
for(const r of [...worlds,...pairs]){
 const d=data('return',r.seed)
 assert.equal(d.living,r.living)
 assert.equal(d.meals,r.eaten)
 assert.equal(d.cases.length,r.delivered-r.original)
 for(const c of d.cases){
  const meal=clues.find(v=>v.seed===r.seed&&v.item===c.item)
  for(const k of ['version','being','tick','source'])assert.equal(c[k],meal[k])
  assert.equal(c.follow,r.ticks-c.tick)
  chances.push({cohort:r.cohort,...c})
 }
}
for(const [key,rows] of Object.entries({births,estimates,worlds,offers,items,windows,clues,pairs,exposure,chances})){
 csv(key,rows)
 console.log(key,rows.length)
}
