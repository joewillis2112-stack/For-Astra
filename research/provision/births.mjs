import {World,YEAR} from '../attention/engine.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

export function counts(seed,arm,limit=YEAR){
 const r={seed,arm,ticks:0,living:0,births:0,deaths:0,decisions:0,mature:0,recovered:0,healthy:0,eligible:0,parents:0}
 const parents=new Set()
 class Count extends World{
  learnFocus(...args){if(arm==='learned')super.learnFocus(...args)}
  stepBeing(b,observer){
   r.decisions++
   const mature=b.age>260,recovered=mature&&b.age-b.lastBirth>185,healthy=recovered&&b.hp>65,ready=healthy&&b.e>68
   r.mature+=+mature;r.recovered+=+recovered;r.healthy+=+healthy;r.eligible+=+ready
   super.stepBeing(b,observer)
   if(b.action===8){assert.ok(ready);r.births++;parents.add(b.id)}
  }
 }
 const w=new Count(seed,null,13)
 while(w.t<limit&&w.beings.length)w.tick()
 r.ticks=w.t;r.living=w.beings.length;r.deaths=w.deaths;r.parents=parents.size
 assert.equal(w.serial-w.founders,r.births)
 assert.equal(w.founders+r.births-r.deaths,r.living)
 return r
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [dir,...seeds]=process.argv.slice(2)
 const [header,...lines]=readFileSync(new URL('../attention/worlds.csv',import.meta.url),'utf8').trim().split('\n')
 for(const seed of seeds.map(Number)){
  const pair=['learned','equal'].map(arm=>counts(seed,arm))
  if(seed<12000)for(const r of pair){
   const row=lines.map(line=>line.split(',')).find(x=>+x[1]===seed&&x[2]===r.arm)
   for(const k of ['ticks','living','births','deaths'])assert.equal(r[k],+row[header.split(',').indexOf(k)])
  }
  writeFileSync(join(dir,'births-'+seed+'.json'),JSON.stringify(pair),{flag:'wx'})
  console.log(seed,...pair.map(r=>r.births+'/'+r.eligible))
 }
}
