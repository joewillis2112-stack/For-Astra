import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {World,census,absenceReplay,absenceFile,replay,DAY} from '../attention/engine.mjs'
import {summarize} from './observe.mjs'

export function reconstruct(seed,id,start,version,until){
 assert.ok(Number.isSafeInteger(seed)&&seed>=0&&seed<2**32,'Invalid seed')
 assert.ok(Number.isSafeInteger(id)&&id>0,'Invalid being')
 assert.ok([13,14,15,16,17].includes(version),'Choose v13 through v17')
 assert.ok(Number.isSafeInteger(start)&&start>0&&Number.isSafeInteger(until)&&until-start>=DAY-1,
  'Use a positive first unseen tick and at least one full day of observations')
 const trace=absenceReplay({check:true}),a=replay(seed,0,version,trace)
 const world=new World(seed,null,version),book=census(world)
 while(world.t<until&&world.beings.length){world.tick(book);a.step()}
 assert.ok(world.t===until,'The history ends before that tick')
 assert.ok(a.matches(JSON.stringify(world.save()),JSON.stringify(book)),'Independent world or archive mismatch')
 const episode=trace.episodes().find(g=>g.id===id&&g.start===start)
 assert.ok(episode,'No unseen episode with that start, being, version and horizon')
 return absenceFile(seed,version,until,episode)
}
export function verify(file){
 const {seed,version,until,episode}=file
 const reference=reconstruct(seed,episode.id,episode.start,version,until)
 assert.deepEqual(file,reference,'Export differs from the reconstructed history')
 return summarize(seed,reference.episode)
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 try{
  const [path]=process.argv.slice(2)
  assert.ok(path,'Specify a JSON trail exported from Out of sight')
  const result=verify(JSON.parse(readFileSync(path,'utf8')))
  console.log(JSON.stringify({verified:true,...result}))
 }catch(e){console.error(e.message.split('\n')[0]);process.exitCode=1}
}
