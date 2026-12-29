// One request over stdin. No shell commands, caller-provided paths or saved worlds.
import {readFileSync} from 'node:fs'
import {runs,tables,find} from '../logbook/catalog.mjs'
import {reconstruct} from '../absence/verify.mjs'
import {summarize} from '../absence/observe.mjs'
import {acts} from '../attention/engine.mjs'
import {follow} from '../consequences/follow.mjs'
import {inspect} from '../logbook/observe.mjs'
import {names} from '../logbook/topics.mjs'
import assert from 'node:assert/strict'
const bounded=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max
function execute({tool,filters={}}){
  const {seed,being,tick,version,offset=0,limit=5,...fields}=filters
  if(seed!==undefined)assert.ok(bounded(seed,0,4294967295),'Invalid seed')
  if(being!==undefined)assert.ok(bounded(being,1,1e9)&&seed!==undefined,'Give a seed with each being')
  if(tick!==undefined)assert.ok(bounded(tick,0,1e9),'Invalid tick')
  if(tool==='absence'){
    assert.ok(seed!==undefined&&being!==undefined&&bounded(tick,1,8000)&&bounded(fields.until,tick,8000)&&
      bounded(offset,0,8000)&&bounded(limit,1,20)&&Object.keys(fields).length===1,'Invalid journey or page')
    const {episode:g}=reconstruct(seed,being,tick,version,fields.until)
    const steps=g.path.slice(offset,offset+limit).map(p=>({...p,task:acts[p.action]}))
    return {version,until:fields.until,verified:true,summary:summarize(seed,g),before:g.before,after:g.after,
      offset,steps,next:offset+steps.length<g.path.length?offset+steps.length:null}
  }
  if(tool==='follow'){
    assert.ok(seed!==undefined&&being!==undefined&&Object.keys(fields).every(k=>['omit','horizon'].includes(k)),'Invalid comparison')
    return follow(seed,being,tick,version,fields.omit,fields.horizon)
  }
  if(tool==='life'){
    assert.ok([11,12,13,14,15,16,17].includes(version)&&seed!==undefined&&being!==undefined&&tick<=8000,'Supply a seed, being, v11, v12, v13, v14, v15, v16 or v17, and tick from 0 to 8000')
    return {version,...inspect(seed,being,tick,version)}
  }
  const books=runs(),sources=tables()
  const studies=[...new Set(sources.map(t=>t.study))]
  if(tool==='index')return {studies,topics:names,runs:books.map(b=>b.id),
    coverage:'Tables include selected cases and aggregates. An empty search cannot rule out an event.'}
  assert.equal(tool,'find','Unknown request')
  assert.ok(bounded(offset,0,1e9)&&bounded(limit,1,20),'Invalid page')
  assert.ok(Object.keys(fields).every(k=>['study','arm','topic','text'].includes(k))&&version===undefined,'Unknown filter')
  if(fields.topic)assert.ok(names.includes(fields.topic),'Unknown topic')
  if(fields.study)assert.ok(studies.includes(fields.study)||books.some(b=>b.id===fields.study),'Unknown study')
  const q={...fields}
  for(const [k,v] of Object.entries({seed,being,tick}))if(v!==undefined)q[k]=String(v)
  const hits=find(q,books,sources)
  const rows=hits.slice(offset,offset+limit).map(h=>({...h,path:'research/'+h.path}))
  return {matches:hits.length,offset,next:offset+rows.length<hits.length?offset+rows.length:null,rows,
    ...(!hits.length?{coverage:'No indexed matches. Coverage is selective.'}:{})}
}
try{console.log(JSON.stringify(execute(JSON.parse(readFileSync(0,'utf8')))))}
catch(e){console.log(JSON.stringify({error:e.message}));process.exitCode=1}
