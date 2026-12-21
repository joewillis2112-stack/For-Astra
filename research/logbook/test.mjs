import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cpSync,readFileSync,appendFileSync,mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {root,runs,tables,find} from './catalog.mjs'
import {inspect} from './observe.mjs'

const books=runs(),sources=tables(),lookup=q=>find(q,books,sources)
const pilot=books.find(r=>r.id==='partial-calls')
test('prior study tallies agree with the three replayed worlds',()=>{
  const source=path=>sources.find(t=>t.path===path).data
  for(const {seed,metrics:m} of pilot.results.worlds){
    const original=path=>source(path).find(r=>r.seed===String(seed)&&r.arm==='intact')
    const w=original('worlds.csv'),food=original('transfers.csv')
    for(const k of ['ticks','living','births','deaths','peak','decisions','heard','echo'])assert.equal(m[k],+w[k])
    for(const [k,col] of Object.entries({calls:'called',gather:'Gather',eat:'Eat',returns:'Revisit a place'}))assert.equal(m[k],+w[col])
    assert.deepEqual([m.shares,m.items,m.returned,m.consumed],
      [+food.transfers,+food.unique,+food.returned,+food.deliveredMeals])
  }
})
test('exact keys, aggregate boundaries, counterpart IDs and direction filters',()=>{
  const q={study:'returns',seed:'3018',being:'24',tick:'445'}
  assert.equal(lookup(q).length,1+772+17)
  const straight=lookup({...q,arm:'straight'})
  assert.equal(straight.length,194)
  assert.ok(straight.some(h=>h.detail.includes('straight_ate=')&&!h.detail.includes('away_ate=')))
  assert.equal(lookup({...q,seed:'2001'}).length,0)
  assert.equal(lookup({study:'controllers',seed:'1012',arm:'noFoodBias',text:'maxChain=94'}).length,1)
  assert.equal(lookup({study:'partial-calls',seed:'343',tick:'92',being:'10',topic:'calls'}).length,2)
  assert.ok(lookup({study:'partial-calls',seed:'343',tick:'92',being:'17'}).some(h=>h.path.endsWith('notes.md')))
})
test('place comparisons keep both time horizons and separate the example paths',()=>{
  const fresh=lookup({study:'places',seed:'6001',being:'3',tick:'44'})
  assert.equal(fresh.length,3)
  assert.ok(fresh.some(r=>r.detail.includes('follow=40')))
  const q={study:'places',seed:'73421',being:'3',tick:'133'}
  assert.equal(lookup({...q,arm:'actual',text:'death=starvation'}).length,1)
  assert.equal(lookup({...q,arm:'actual',text:'at=166 '}).length,0)
  assert.equal(lookup({...q,arm:'alternate',text:'at=166 '}).length,1)
})
test('the intended memory and scored event can differ at the same coordinates',()=>{
  const q={study:'specificity',seed:'7101',being:'12'}
  const [event]=lookup({...q,tick:'34',arm:'samePoint'})
  assert.match(event.detail,/chosenKind=Eat scoredKind=Gather/)
  assert.equal(lookup({...q,tick:'44',arm:'enRoute'}).length,1)
  assert.equal(lookup({...q,tick:'48',arm:'exact'}).length,1)
  assert.equal(lookup({study:q.study,seed:'7201',arm:'allTargets'}).length,1)
  assert.equal(lookup({study:q.study,seed:'7001',arm:'primary'}).length,0)
})
test('motivation lookups preserve versions, alternative tasks and individual influences',()=>{
  const gift={study:'motives',seed:'73421',being:'20',tick:'13',arm:'trait'}
  const cases=lookup(gift)
  assert.equal(cases.length,2)
  for(const version of [11,12]){
    const [c]=lookup({...gift,text:'version='+version})
    assert.match(c.detail,/task=Share .*without=0.02927395 instead=Eat/)
  }
  assert.equal(lookup({...gift,arm:'reinforcement'}).length,0)
  assert.equal(lookup({study:'motives',arm:'afterDay'}).length,32)
})
test('journey lookups distinguish selected returns from forced opportunities',()=>{
  const q={study:'journeys',text:'natural=Revisit a place'}
  assert.equal(lookup(q).length,33)
  const [r]=lookup({...q,seed:'8104',being:'57',tick:'1381'})
  assert.match(r.detail,/return20_meals=1 /)
  assert.match(r.detail,/other20_meals=3 /)
  assert.equal(lookup({study:'journeys',seed:'8001',arm:'high'}).length,0)
})
test('matching a speaker and checking how often each listener heard the ending',()=>{
  const p=inspect(343,17,92),c=inspect(343,23,92),s=inspect(343,10,91)
  assert.equal(c.parent,p.id)
  assert.equal(s.emitted,'c')
  for(const b of [p,c])assert.deepEqual([b.stream,b.speaker],['b3c',s.id])
  assert.deepEqual([p.previousHearingsOfLastSound,c.previousHearingsOfLastSound],[0,2])
  assert.equal(inspect(73421,17,129).alive,false)
  assert.throws(()=>inspect(73421,17,130),/absent/)
})
test('plan, log, index, search, stale checks and protection of free notes',t=>{
  const tmp=mkdtempSync(join(tmpdir(),'inlet-log-'))
  t.after(()=>rmSync(tmp,{recursive:true,force:true}))
  cpSync(root,join(tmp,'research'),{recursive:true})
  cpSync(join(root,'../index.html'),join(tmp,'index.html'))
  const command=(...args)=>spawnSync(process.execPath,['research/log.mjs',...args],{cwd:tmp,encoding:'utf8'})
  const ok=(...args)=>{
    const r=command(...args)
    assert.equal(r.status,0,r.stderr)
    return r.stdout
  }
  const plan=['new','test-brief','food,calls','0,17','8','Do these worlds differ?']
  ok(...plan)
  const path=join(tmp,'research/logbook/runs/test-brief/notes.md')
  appendFileSync(path,'\n@17/1/2 A free-form exception for testing.\n')
  const original=readFileSync(path,'utf8')
  assert.ok(original.includes('Food and ecology')&&!original.includes('Heat and material changes'))
  assert.notEqual(command(...plan).status,0)
  assert.notEqual(command('new','../escape','all','0','1','Invalid path?').status,0)
  assert.notEqual(command('new','repeat','all','17,17','1','Repeated seed?').status,0)
  assert.notEqual(command('find','--being','17').status,0)
  ok('run','test-brief')
  assert.notEqual(command('run','test-brief').status,0)
  ok('check')
  assert.match(ok('find','--seed','17','--being','1','--tick','2','--text','exception'),/free-form/)
  appendFileSync(join(tmp,'research/logbook/README.md'),'out of date')
  assert.notEqual(command('check').status,0)
  ok('index')
  ok('check')
  assert.equal(readFileSync(path,'utf8'),original)
  ok('new','drift','all','17','1','Did the engine change?')
  appendFileSync(join(tmp,'index.html'),'\n')
  assert.match(command('run','drift').stderr,/Engine changed/)
})

test('saved audit catches missing later events and supports a compact lookup without replay',async()=>{
  const {validateTimeline,review}=await import('./review.mjs')
  const b=books.find(x=>x.id==='workflow-audit')
  validateTimeline(b)
  assert.match(review(b),/#101 at 1454/)
  const q={study:b.id,seed:'5011',being:'101',tick:'1454',text:'known-changed'}
  assert.equal(lookup(q).filter(h=>h.path.endsWith('timeline.jsonl')).length,1)
  assert.throws(()=>validateTimeline({...b,timeline:b.timeline.filter(e=>e.tick!==1454)}),/count mismatch/)
  const result=spawnSync(process.execPath,[join(root,'logbook/audit.mjs'),b.id,
    join(root,'logbook/runs/workflow-audit/trace.jsonl.gz')],{encoding:'utf8'})
  assert.equal(result.status,0,result.stderr)
  const totals=JSON.parse(result.stdout)
  assert.equal(totals.exactLookups,938)
  assert.equal(totals.metricsRecounted,34)
})
