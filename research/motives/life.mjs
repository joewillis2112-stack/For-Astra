// Build a read-only account from the same decision probes used for the tables.
import {observe,labels} from './observe.mjs'
import {output} from './terrain.mjs'
import {readFileSync} from 'node:fs'
import {World} from '../ablation.mjs'
import assert from 'node:assert/strict'
const {trace}=observe(73421,11,100,20)
assert.equal(trace.length,97)
assert.ok(trace.at(-1).health<=0)
const w=new World(73421)
while(w.t<12)w.tick()
const child=w.beings.find(b=>b.id===20),parent=w.beings.find(b=>b.id===child.parent)
assert.equal(parent.id,15)
assert.equal(child.action,4)
const item=child.food
assert.ok(item)
w.tick()
assert.equal(child.action,7)
assert.equal(parent.food,item)
assert.equal(child.food,null)
w.tick()
assert.equal(parent.action,5)
assert.equal(parent.food,null)
const data=JSON.stringify({labels,trace},(_,value)=>typeof value==='number'?+value.toFixed(9):value)
const page=readFileSync(new URL('reader.html.in',import.meta.url),'utf8')
output('life.html',page.replace('RECORDS_GO_HERE',()=>data))
