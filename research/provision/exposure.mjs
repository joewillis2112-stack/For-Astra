import {World,YEAR} from '../attention/engine.mjs'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

export function exposure(seed,arm,limit=YEAR){
 class Control extends World{learnMeal(b){super.learnMeal(b,0)}}
 const w=arm==='off'?new Control(seed,null,14):new World(seed,null,arm==='original'?13:14)
 let decisions=0
 while(w.t<limit&&w.beings.length){decisions+=w.beings.length;w.tick()}
 const {scenes,ignored,approaches}=w.attending
 assert.equal(scenes,ignored+w.encounters.sightings)
 return {seed,arm,ticks:w.t,decisions,scenes,watched:scenes-ignored,approaches,demos:w.study.seen,
  transfers:w.encounters.shares,births:w.serial-w.founders,deaths:w.deaths,living:w.beings.length}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [dir,...seeds]=process.argv.slice(2)
 for(const seed of seeds.map(Number)){
  const rows=['original','off','candidate'].map(arm=>exposure(seed,arm))
  writeFileSync(join(dir,'exposure-'+seed+'.json'),JSON.stringify(rows),{flag:'wx'})
  console.log(seed,rows.map(r=>r.watched/r.scenes))
 }
}
