import {World,DAY,YEAR,absenceReplay,census,replay} from '../attention/engine.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
export const seeds=[19000,19100].flatMap(base=>Array.from({length:6},(_,i)=>base+i+1))
export const extended=[19201,19202,19203,19204]
const round=n=>+n.toFixed(5)
const count=(a,f)=>a.filter(f).length
export function summarize(seed,g){
 const {before,after,path:p}=g,a=p[0],b=p.at(-1)
 const common=after&&before?after.people.filter(i=>before.people.includes(i)):[]
 assert.equal(g.start,a.tick)
 assert.equal(p.length,b.tick-a.tick+1)
 assert.ok(p.every(v=>!v.seenBy.length&&!v.watchedBy.length))
 if(after){
  assert.equal(after.tick,b.tick+1)
  assert.equal(after.x,b.x)
  assert.equal(after.y,b.y)
 }
 const row={seed,being:g.id,parent:g.parent,tick:g.start,last:b.tick,duration:p.length,
  end:g.reason,cause:b.death||'',previous:before?.people.join('|')||'',next:after?.people.join('|')||'',
  common:common.join('|'),attention:after?.watching.join('|')||'',
  rainChange:after?+(after.rain!==b.rain):'',newChild:after?+!!(b.child&&after.people.includes(b.child)):'',
  near:count(p,v=>v.sees.length),input:count(p,v=>v.heard),calls:count(p,v=>v.tone>=0),
  received:count(p,v=>v.heardBy.length),alone:count(p,v=>v.solo),
  moved:count(p,v=>v.x!==v.x0||v.y!==v.y0),meals:count(p,v=>v.action===5),gathered:count(p,v=>v.action===4),
  births:count(p,v=>v.child),children:p.filter(v=>v.child).map(v=>v.child).join('|'),
  length:round(p.reduce((s,v)=>s+Math.hypot(v.x-v.x0,v.y-v.y0),0)),
  displacement:round(Math.hypot(b.x-a.x0,b.y-a.y0)),energyIn:round(a.e0),energyOut:round(b.energy),
  healthIn:round(a.hp0),healthOut:round(Math.max(0,b.health))}
 return row
}
export function observe(seed,limit=YEAR){
 const t=absenceReplay({check:true}),a=replay(seed,0,17,t),control=new World(seed,null,17),book=census(control)
 const w=a.copy
 while(w.beings.length&&w.t<limit)a.step()
 while(control.beings.length&&control.t<limit)control.tick(book)
 assert.ok(a.matches(JSON.stringify(control.save()),JSON.stringify(book)),'World or life archive changed')
 const s=t.totals
 assert.equal(s.deaths,w.deaths)
 assert.equal(s.actions,s.visible+s.unseen)
 const rows=t.episodes().map(g=>summarize(seed,g))
 assert.equal(s.unseen,s.short+t.pending+rows.reduce((n,r)=>n+r.duration,0))
 const world={seed,ticks:w.t,living:w.beings.length,dead:w.deaths,highest:book.high,retained:Object.keys(book.lives).length,actions:s.actions,visible:s.visible,
  unseen:s.unseen,short:s.short+t.pending,episodes:rows.length}
 for(const key of ['return','first','death','open'])world[key]=count(rows,r=>r.end===key)
 assert.equal(rows.length,world.return+world.first+world.death+world.open)
 return {world,rows}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [dir,seed]=process.argv.slice(2),r=observe(+seed,extended.includes(+seed)?5*YEAR:YEAR)
 writeFileSync(join(dir,seed+'.json'),JSON.stringify(r),{flag:'wx'})
 console.log(seed,r.world.episodes)
}
