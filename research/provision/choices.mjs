// Inspect the actual motor probabilities on each fully available reverse
// transfer. Reconstruct each involved seed once, independently of the ledger.
import {World,acts,YEAR} from '../attention/engine.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const [header,...lines]=readFileSync(new URL('chances.csv',import.meta.url),'utf8').trimEnd().split('\n')
const cols=header.split(',')
const eligible=lines.map(line=>Object.fromEntries(line.split(',').map((x,i)=>[cols[i],+x]))).filter(r=>r.ready)
const [dir,...seeds]=process.argv.slice(2)
const selected=[...new Set(eligible.map(r=>r.seed))]
if(dir==='--seeds')console.log(selected.join('\n'))
else if(seeds.includes('--collect')){
 const rows=selected.flatMap(seed=>JSON.parse(readFileSync(join(dir,'choices-'+seed+'.json'))))
 assert.equal(rows.length,eligible.reduce((s,r)=>s+r.ready,0))
 const csv=[Object.keys(rows[0]),...rows.map(r=>Object.values(r).map(x=>typeof x==='number'?+x.toPrecision(10):x))]
  .map(row=>row.join(',')+'\n').join('')
 const file=new URL('choices.csv',import.meta.url)
 if(seeds.includes('--check'))assert.equal(readFileSync(file,'utf8'),csv)
 else writeFileSync(file,csv)
 console.log('Expected attempts from observed probabilities',rows.reduce((s,r)=>s+r.share,0))
}else for(const seed of seeds.map(Number)){
 const cases=eligible.filter(r=>r.seed===seed),rows=[]
 class Inspect extends World{
  choose(b,scores,...rest){
   const result=super.choose(b,scores,...rest)
   if(!b.food||scores[7]<=0||this.byId.get(b.attention).food)return result
   for(const r of cases)if(this.t>r.tick&&b.id===r.being&&b.attention===r.source){
    assert.ok(Math.abs(scores.slice(0,this.motors).reduce((s,x)=>s+x,0)-1)<1e-9)
    rows.push({seed,version:r.version,item:r.item,meal:r.tick,tick:this.t,being:b.id,source:r.source,
     action:acts[result.a],share:scores[7],eat:scores[5],chosen:scores[result.a],energy:b.e})
   }
   return result
  }
 }
 assert.ok(cases.length)
 const w=new Inspect(seed,null,cases[0].version)
 while(w.t<YEAR&&w.beings.length)w.tick()
 for(const r of cases)assert.equal(rows.filter(q=>q.item===r.item).length,r.ready)
 writeFileSync(join(dir,'choices-'+seed+'.json'),JSON.stringify(rows),{flag:'wx'})
 console.log(seed,rows.length)
}
