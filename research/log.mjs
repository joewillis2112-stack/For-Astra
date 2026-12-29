// Research logbook. Run with node research/log.mjs from the repository root.
import {mkdirSync,writeFileSync,openSync,closeSync} from 'node:fs'
import {join} from 'node:path'
import {parseArgs} from 'node:util'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {topics,names,checklist,notes} from './logbook/topics.mjs'
import {root,read,runs,tables,find,file,indexText} from './logbook/catalog.mjs'
import {review,validateTimeline} from './logbook/review.mjs'
import {reconstruct} from './absence/verify.mjs'
import {follow} from './consequences/follow.mjs'
import {observe,inspect} from './logbook/observe.mjs'

const fingerprint=()=>createHash('sha256').update(read('../index.html')).digest('hex')
const save=(path,body,flag='wx')=>writeFileSync(join(root,path),body,{flag})
const json=x=>JSON.stringify(x,null,2)+'\n'
const help=`node research/log.mjs
  new <name> <topics|all> <seeds> <ticks> "<question>"
  run <name> [--trace FILE]
  brief <name>
  find [--study ID] [--topic TOPIC] [--seed N] [--being N] [--tick N] [--arm NAME] [--text STRING] [--all]
  inspect <seed> <being> <tick> [11|12|13|14|15|16|17]
  absence <seed> <being> <first unseen tick> <version> <through tick>
  follow <seed> <being> <tick> <version> <pair|fragment> [ticks after call]
  index | check
Topics and seeds are comma-separated. Topics include ${names.join(', ')}.
See research/logbook/guide.md for the workflow.`

function integer(n,min=0,max=Number.MAX_SAFE_INTEGER){
  assert.ok(/^(0|[1-9]\d*)$/.test(String(n))&&Number(n)>=min&&Number(n)<=max,'Invalid integer '+n)
  return Number(n)
}
function validate(id,p){
  assert.ok(/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)&&!['controllers','returns','places','specificity','journeys','motives','reunions','attention','provision','exchange','hearing','consequences','kinship','energy','absence'].includes(id),'Invalid or reserved run name')
  assert.ok(p.question.trim()&&!/[\r\n]/.test(p.question),'One question required')
  assert.equal(p.version,11)
  for(const items of [p.seeds,p.topics])assert.ok(Array.isArray(items)&&items.length&&new Set(items).size===items.length,'Empty or duplicate seed or topic')
  assert.ok(p.topics.every(k=>names.includes(k)),'Unknown topic')
  for(const seed of p.seeds)assert.equal(integer(seed,0,4294967295),seed)
  assert.equal(integer(p.ticks,1),p.ticks)
}
function summary(p,r){
  const out=['# '+p.question,'','[Notes](notes.md) · [Plan](plan.json) · [Measurements](results.json) · [Index](../../README.md)','',
    `Intact v11 · Node ${r.node} · up to ${p.ticks} ticks per seed. A zero counts observed events. Unmeasured outcomes stay open.`,'',
    'The saved world matched the unobserved replay for each seed. Population, heat, hearing, search and handoff checks passed. These checks do not settle the interpretation.','']
  const columns=r.worlds.map(w=>String(w.seed))
  const table=rows=>{
    out.push('| Measure | '+columns.join(' | ')+' |','|---|'+columns.map(()=> '---:|').join(''))
    for(const [label,f] of rows)out.push('| '+label+' | '+r.worlds.map(f).join(' | ')+' |')
    out.push('')
  }
  table([['Stop',w=>w.stop]])
  for(const key of new Set(['population',...p.topics,...names])){
    const t=topics[key]
    out.push('## '+t.title,'')
    table(Object.entries(t.metrics).map(([k,label])=>[label,w=>w.metrics[k].toLocaleString('en-US')]))
  }
  out.push('## First examples by kind','','These are starting points for inspection. IDs are local to the seed.','',
    '| Seed | Being | Tick | Event | Observation |','|---:|---:|---:|---|---|')
  for(const w of r.worlds)for(const e of w.events)out.push(`| ${w.seed} | #${e.being} | ${e.tick} | ${e.kind} | ${e.detail} |`)
  return out.join('\n')+'\n'
}
function refresh(check=false){
  const books=runs(),sources=tables()
  const render=(path,body)=>check?assert.equal(read(path)===body,true,'Stale '+path):save(path,body,'w')
  for(const book of books){
    const {id,plan,results:r}=book
    validate(id,plan)
    if(!r)continue
    assert.deepEqual(plan,r.plan,'Plan changed after measurement')
    assert.deepEqual(r.worlds.map(x=>x.seed),plan.seeds)
    for(const w of r.worlds){
      const m=w.metrics
      assert.ok(m.ticks<=plan.ticks&&(m.living===0||m.ticks===plan.ticks))
      assert.equal(m.living,18+m.births-m.deaths)
      assert.equal(w.stop,m.living?'limit':'extinction')
      assert.ok(m.novelChanged<=Math.min(m.novel,m.retained)&&m.retained<=m.partial&&m.novel<=m.partial)
      assert.ok(m.consumed<=m.items&&m.items+m.returned<=m.shares)
      assert.ok(w.events.every(e=>e.tick>0&&e.tick<=m.ticks&&names.includes(e.topic)))
      for(const key of names)for(const k of Object.keys(topics[key].metrics))assert.ok(Number.isSafeInteger(m[k])&&m[k]>=0,k)
    }
    validateTimeline(book)
    if(book.timeline)render(file(id)+'/brief.md',review(book))
    render(file(id)+'/README.md',summary(plan,r))
  }
  render('logbook/checklist.md','# Review a run\n\nUse the common questions each time. Select relevant focus questions and leave room for exceptions.\n\n'+checklist(names)+'\n\n## Notes outside the checklist\n\nRecord the seed, being, tick, condition and what would make this observation worth revisiting.\n')
  render('logbook/README.md',indexText(books,sources))
  console.log(`${check?'Verified':'Indexed'} ${sources.length} study tables and ${books.length} logbook ${books.length===1?'run':'runs'}.`)
}

const [cmd,...args]=process.argv.slice(2)
try{
  if(cmd==='new'){
    assert.equal(args.length,5,help)
    const [id,focus,seeds,ticks,question]=args
    const p={version:11,engineSha256:fingerprint(),question,topics:focus==='all'?names:focus.split(','),
      seeds:seeds.split(',').map(s=>integer(s,0,4294967295)),ticks:integer(ticks,1)}
    validate(id,p)
    mkdirSync(join(root,'logbook/runs'),{recursive:true})
    mkdirSync(join(root,file(id)))
    save(file(id)+'/plan.json',json(p))
    save(file(id)+'/notes.md',notes(p))
    refresh()
    console.log('Review research/'+file(id)+'/notes.md before running.')
  }else if(cmd==='run'){
    assert.ok(args.length===1||args.length===3&&args[1]==='--trace',help)
    const run=runs().find(b=>b.id===args[0])
    assert.ok(run,'Create the plan first')
    const {id,plan}=run
    validate(id,plan)
    assert.ok(!run.results,'Already collected. Choose a fresh run name.')
    assert.equal(plan.engineSha256,fingerprint(),'Engine changed since planning')
    const ledger=[]
    if(args[2])assert.equal(plan.seeds.length,1,'Audit one seed at a time')
    const trace=args[2]?openSync(args[2],'wx'):null
    let worlds
    try{
      worlds=plan.seeds.map(s=>{
        const r=observe(s,plan.ticks,ledger,trace)
        console.log(`Seed ${s} · tick ${r.metrics.ticks} · ${r.stop} · ${r.metrics.living} living`)
        return r
      })
    }finally{if(trace!==null)closeSync(trace)}
    save(file(id)+'/timeline.jsonl',ledger.map(e=>JSON.stringify(e)+'\n').join(''))
    save(file(id)+'/results.json',json({node:process.version,plan,worlds}))
    refresh()
  }else if(cmd==='check'||cmd==='index'){
    refresh(cmd==='check')
  }else if(cmd==='brief'){
    assert.equal(args.length,1,help)
    const book=runs().find(b=>b.id===args[0])
    assert.ok(book,'Unknown run')
    process.stdout.write(review(book))
  }else if(cmd==='absence'){
    assert.equal(args.length,5,help)
    const [seed,id,start,version,until]=args
    process.stdout.write(json(reconstruct(integer(seed,0,4294967295),integer(id,1),integer(start,1),
      integer(version,13,17),integer(until,1))))
  }else if(cmd==='follow'){
    assert.ok(args.length===5||args.length===6,help)
    const [seed,being,tick,version,omit,horizon=40]=args
    console.log(json(follow(integer(seed,0,4294967295),integer(being,1),integer(tick,1),
      integer(version,11,17),omit,integer(horizon,0,40))))
  }else if(cmd==='inspect'){
    assert.ok(args.length===3||args.length===4,help)
    const version=integer(args[3]??11,11,17)
    const life=inspect(integer(args[0],0,4294967295),integer(args[1],1),integer(args[2]),version)
    console.log(json(args.length===4?{version,...life}:life))
  }else if(cmd==='find'){
    const options=Object.fromEntries(['topic','seed','being','tick','arm','text','study'].map(k=>[k,{type:'string'}]))
    const {values:q}=parseArgs({args,options:{...options,all:{type:'boolean'}}})
    if(q.topic)assert.ok(names.includes(q.topic),'Unknown topic')
    if(q.being!==undefined)assert.ok(q.seed!==undefined,'Include --seed with --being to separate lives.')
    for(const k of ['seed','being','tick'])if(q[k]!==undefined)integer(q[k],Number(k==='being'))
    const hits=find(q,runs(),tables())
    const byFile=new Map()
    for(const h of hits){
      if(!byFile.has(h.path))byFile.set(h.path,[])
      byFile.get(h.path).push(h)
    }
    for(const [path,list] of byFile){
      console.log('research/'+path+' · '+list.length+' matches')
      for(const h of q.all?list:list.slice(0,2))console.log('  '+(h.line?'L'+h.line+'  ':'')+h.detail)
      if(!q.all&&list.length>2)console.log('  … '+(list.length-2)+' more. Use --all.')
    }
    if(!hits.length)console.log('No indexed matches. Coverage is selective.')
  }else{
    console.log(help)
    if(cmd)process.exitCode=1
  }
}catch(err){console.error(err.message);process.exitCode=1}
