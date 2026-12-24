// Follow-up after looking at the aggregate results. Replay every completed
// v17 reversal and test the second handoff against single-choice removals.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {decisionReplay,exchangeTrail,acts} from '../attention/engine.mjs'
const read=name=>readFileSync(new URL(name+'.csv',import.meta.url),'utf8')
const [header,...data]=read('decisions').trim().split('\n')
const fields=header.split(',')
const rows=data.map(s=>Object.fromEntries(s.split(',').map((v,i)=>[fields[i],v])))
const out=[]
for(const e of rows.filter(r=>r.arm==='neither'&&r.eaten)){
 const seed=+e.seed,id=+e.being,at=+e.tick
 const audit=decisionReplay(id,at),trail=exchangeTrail()
 const replay=new audit.Model(seed,null,17),check=new trail.Model(seed,null,17)
 while(replay.t<+e.eaten){replay.tick();check.tick();trail.observe(check)}
 assert.ok(JSON.stringify(replay.save())===JSON.stringify(check.save()))
 const m=trail.returns.find(m=>m.tick===at&&m.from===id)
 assert.ok(m&&m.to===+e.source&&m.number===+e.item&&m.prior.number===+e.priorItem)
 const f=audit.frame,c=Object.fromEntries(f.cases.map(k=>[k.code,k]))
 assert.ok(f.transfer&&f.hiddenLineage&&!c.family&&f.target===m.to)
 assert.equal(c.actual.action,'Share')
 assert.equal(c.offer.action,acts[m.withoutBase])
 assert.equal(c.offer.p[7],m.baseChance)
 assert.equal(+(c.actual.p[7]).toFixed(8),+e.chance)
 assert.equal(c.examples?.action||'Share',e.noExamples)
 assert.equal(c.recognition?.action||'Share',e.noRecognition)
 const row={seed,being:id,tick:at,source:m.to,firstHand:m.prior.tick,firstItem:m.prior.number,
  item:m.number,firstNoExamples:acts[m.prior.solo],firstNoRecognition:acts[m.prior.without],
  priorHurt:+m.prior.bad,energy:+f.energy.toFixed(4),hp:+f.health.toFixed(4),draw:f.draw,
  demonstration:m.demo?.id||'',observed:m.demo?.at||''}
 for(const key of ['actual','needs','traits','bias','offer','neural','updates','examples','recognition','silent']){
  row[key]=c[key]?.action||''
  row[key+'Chance']=c[key]?+c[key].p[7].toFixed(8):''
 }
 out.push(row)
}
const csv=[Object.keys(out[0]).join(','),...out.map(r=>Object.values(r).join(',')),''].join('\n')
if(process.argv.includes('--check'))assert.equal(read('motors'),csv)
else writeFileSync(new URL('motors.csv',import.meta.url),csv)
console.log(out.length,'two-way meal decisions verified')
