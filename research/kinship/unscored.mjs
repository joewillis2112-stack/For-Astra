// Rebuild both handoffs of each completed reversal with the sharing
// starting score set to zero. These histories are not production v17.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {decisionReplay,exchangeTrail} from '../attention/engine.mjs'
const [header,...rows]=readFileSync(new URL('decisions.csv',import.meta.url),'utf8').trim().split('\n')
const fields=header.split(','),out=[]
const neutral=Base=>class extends Base{sharingBias(){return 0}}
for(const line of rows){
 const e=Object.fromEntries(line.split(',').map((v,j)=>[fields[j],v]))
 if(e.arm!=='neutral'||!e.eaten)continue
 const seed=+e.seed,trace=exchangeTrail(),world=new (neutral(trace.Model))(seed,null,17)
 while(world.t<+e.eaten){world.tick();trace.observe(world)}
 const m=trace.returns.find(r=>r.from===+e.being&&r.tick===+e.tick)
 assert.equal(m.number,+e.item)
 assert.equal(m.prior.number,+e.priorItem)
 for(const [phase,s] of [['first',m.prior],['second',m]]){
  const audit=decisionReplay(s.from,s.tick),w=new (neutral(audit.Model))(seed,null,17)
  while(w.t<+e.eaten)w.tick()
  assert.ok(JSON.stringify(world.save())===JSON.stringify(w.save()))
  const f=audit.frame,lookup=Object.fromEntries(f.cases.map(c=>[c.code,c]))
  assert.equal(f.target,s.to)
  assert.equal(f.transfer,true)
  assert.equal(lookup.actual.p[7],s.odds)
  assert.deepEqual(lookup.actual.p,lookup.offer.p)
  const row={seed,arm:e.arm,phase,being:s.from,tick:s.tick,source:s.to,item:s.number,
   eaten:s.eaten,harm:+s.bad,draw:f.draw}
  for(const k of ['actual','updates','neural','needs','traits','examples','recognition','silent']){
   const c=lookup[k]
   row[k]=c?.action||''
   row[k+'Chance']=c?+c.p[7].toFixed(8):''
  }
  out.push(row)
 }
}
const text=[Object.keys(out[0]).join(','),...out.map(v=>Object.values(v).join(',')),''].join('\n')
const path=new URL('unscored.csv',import.meta.url)
if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),text)
else writeFileSync(path,text)
console.log(out.length,'verified transfers in the experimental variant')
