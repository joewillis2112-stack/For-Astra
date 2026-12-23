// Use a separate observer-side controller to omit only the direct sharing
// preference. Keeping the kin input allows learned associations to persist.
import {measure} from './observe.mjs'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
export function family(seed,limit){
 const r=measure(seed,'noFamily',limit)
 const w=r.world,ready=r.events.filter(e=>e.eligible)
 assert.equal(ready.length,r.events.length)
 return {...w,reverseReady:ready.length,reverseSent:ready.filter(e=>e.sent).length,
  reverseExpected:ready.reduce((n,e)=>n+e.chance,0)}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [dir,seed]=process.argv.slice(2)
 writeFileSync(join(dir,seed+'-family.json'),JSON.stringify(family(Number(seed))),{flag:'wx'})
 console.log(seed)
}
