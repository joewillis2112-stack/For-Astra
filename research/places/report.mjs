// Rebuild the four tables from the individual JSON records. No simulation here.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const runs=readFileSync(0,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s)).sort((a,b)=>a.summary.seed-b.summary.seed)
const worlds=runs.map(r=>r.summary),turns=runs.flatMap(r=>r.events),windows=runs.flatMap(r=>r.windows)
assert.deepEqual(worlds.map(w=>w.seed),Array.from({length:16},(_,i)=>6001+i))
for(const {summary:s,events,windows:rows} of runs){
  assert.equal(events.length,s.redirects)
  assert.ok(s.predictions>0&&rows.length>0)
  // Recover the first eligible turn after each 40 tick follow-up.
  let end=0,i=0
  for(const e of events){
    assert.equal(e.seed,s.seed)
    assert.ok(e.gap>=.05&&e.selectedAt<=e.tick&&e.originalAt<=e.tick)
    if(e.tick<=end||e.tick+40>1600)continue
    for(const follow of [20,40]){
      const r=rows[i++]
      assert.deepEqual([r.seed,r.tick,r.id,r.follow],[s.seed,e.tick,e.being,follow])
      for(const arm of ['learned','prior']){
        const steps=r[arm+'Steps']
        assert.ok(steps<=follow&&r[arm+'Meals']<=steps)
        assert.ok(r[arm+'Died']===1||steps===follow)
      }
    }
    end=e.tick+40
  }
  assert.equal(rows.length,i)
}
function csv(name,list){
  const keys=Object.keys(list[0])
  const body=list.map(r=>{
    assert.deepEqual(Object.keys(r),keys)
    return keys.map(k=>{
      const x=r[k]
      if(typeof x==='string'){assert.match(x,/^[a-zA-Z0-9]+$/);return x}
      assert.ok(Number.isFinite(x))
      return Number(x.toPrecision(12))
    }).join(',')
  })
  writeFileSync(new URL(name+'.csv',import.meta.url),[keys.join(','),...body,''].join('\n'))
}
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const mean=xs=>sum(xs)/xs.length
const contrasts=[]
function contrast(metric,arm){
  const a=runs.map(r=>arm(r,true)),b=runs.map(r=>arm(r,false))
  const d=a.map((x,i)=>x-b[i])
  // Percentile intervals resample whole paired seeds, never individual steps.
  let state=71024
  const boot=Array.from({length:20000},()=>mean(d.map(()=>{
    state=(Math.imul(1664525,state)+1013904223)>>>0
    return d[Math.floor(d.length*state/2**32)]
  }))).sort((a,b)=>a-b)
  contrasts.push({metric,seeds:d.length,learned:mean(a),comparison:mean(b),difference:mean(d),
    lower:boot[500],upper:boot[19499],positive:d.filter(x=>x>0).length,negative:d.filter(x=>x<0).length})
}
for(const key of ['Living','Births'])contrast(key,({summary:s},on)=>s[(on?'v12':'v11')+key])
contrast('MSE',({summary:s},on)=>(on?s.sumSquaredError:s.zeroError)/s.predictions)
for(const t of [20,40])for(const key of ['Reward','Meals','Died']){
  contrast(key+t,({windows},on)=>mean(windows.filter(w=>w.follow===t).map(w=>w[(on?'learned':'prior')+key])))
}
for(const [name,rows] of Object.entries({worlds,turns,windows,contrasts}))csv(name,rows)
const totals=rows=>Object.fromEntries(Object.keys(rows[0]).map(k=>[k,sum(rows.map(x=>x[k]))]))
console.log('Totals',totals(worlds))
for(const t of [20,40])console.log(t,totals(windows.filter(w=>w.follow===t)))
