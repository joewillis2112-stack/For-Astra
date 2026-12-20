// Take the prior experiment's one-step probe back to the two selected events.
import {compare} from '../probes.mjs'
import {acts} from '../ablation.mjs'
import assert from 'node:assert/strict'
const ticks=[445,566]
const {example}=compare(3018,566,true,{id:24,ticks,motor:15})
console.log('seed,id,tick,controller,selected,returnProbability')
for(const tick of ticks){
 assert.equal(example[tick].intact[0],acts[15])
 for(const [key,[name,p]] of Object.entries(example[tick])){
  console.log([3018,24,tick,key,name,p].join(','))
 }
}
