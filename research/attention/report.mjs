import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {summary,sum} from '../journeys/evaluate.mjs'
const path=process.argv[2]
function csv(name,rows){
 const fields=Object.keys(rows[0]),url=new URL(name+'.csv',import.meta.url)
 const lines=rows.map(r=>{
  assert.deepEqual(Object.keys(r),fields)
  return Object.values(r).map(x=>{
   if(typeof x==='string'){assert.doesNotMatch(x,/["\r\n,]/);return x}
   assert.ok(Number.isFinite(x))
   return +x.toPrecision(10)
  }).join(',')
 })
 const text=[fields.join(','),...lines,''].join('\n')
 if(process.argv.includes('--check'))assert.ok(readFileSync(url,'utf8')===text,'Stale '+name)
 else writeFileSync(url,text)
}
const worlds=[],cases=[],results=[]
for(const [cohort,start] of [['initial',11001],['repeat',11101],['followUp',11201],['reference',73421]]){
 const paired=[]
 for(let i=0;i<(start===73421?1:start===11201?16:8);i++){
  const seed=start+i
  const {rows,pairs}=JSON.parse(readFileSync(join(path,seed+'.json')))
  const [a,b]=rows
  assert.deepEqual(rows.map(r=>[r.seed,r.arm]),[[seed,'learned'],[seed,'equal']])
  assert.equal(b.changed,0)
  assert.ok(rows.every(r=>r.living===18+r.births-r.deaths&&r.ignored+r.watched===r.scenes))
  assert.ok(pairs.every(r=>r.seed===seed&&r.source!==r.without&&r.follow<=40))
  worlds.push(...rows.map(r=>({cohort,...r})))
  cases.push(...pairs.map(r=>({cohort,...r})))
  for(const target of ['living','lines','births','deaths','demos','imitations','calls','gifts','approaches','fartherApproaches']){
   paired.push({seed,arm:'year',target,n:1,low:b[target],high:a[target],gain:a[target]-b[target]})
  }
 }
 if(start!==73421)results.push(...summary(paired,'contrast',cohort))
}
csv('worlds',worlds)
csv('steps',cases)
csv('summary',results)
const turns=cases.filter(r=>r.cohort!=='reference'&&r.arm==='approach')
console.log('Sampled approaches',turns.length,'redirects',turns.filter(r=>r.alternative==='Approach another').length)
for(const n of [20,40]){
 const complete=turns.filter(r=>r.follow>=n)
 console.log(n,complete.length,'split',complete.filter(r=>r.split!==''&&r.split<=r.tick+n).length)
 for(const side of ['actual','alternative'])console.log(side,'meals',sum(complete,r=>r[side+'Meals'+n]),'deaths',sum(complete,r=>r[side+'Died'+n]))
}
