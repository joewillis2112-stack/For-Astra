// Follow the exact food object. A handoff can move the same meal repeatedly.
import { run, seeds, YEAR } from './ablation.mjs'
import assert from 'node:assert/strict'
const args=process.argv.slice(2).map(Number)
for(const seed of args.length?args:seeds){
 for(const arm of ['noFoodBias','intact','rules']){
  const items=new WeakMap()
  let unique=0,returned=0,deliveredMeals=0,meals=0,transfers=0,maxChain=0
  const row=run(seed,arm,YEAR,(w,b,food)=>{
   if(b.action===7&&food&&!b.food){
    assert.equal(w.byId.get(b.attention).food,food)
    const last=items.get(food)
    if(!last)unique++
    else if(last.sender===b.attention)returned++
    const chain=1+(last?.chain??0)
    items.set(food,{sender:b.id,chain})
    maxChain=Math.max(maxChain,chain)
    transfers++
   }else if(b.action===5){
    meals++
    if(items.has(food))deliveredMeals++
   }
  })
  assert.equal(row.transfers,transfers)
  assert.equal(row.motors[5],meals)
  assert.ok(deliveredMeals<=unique&&returned<=transfers-unique)
  console.log(JSON.stringify({seed,arm,decisions:row.decisions,transfers,unique,returned,deliveredMeals,meals,maxChain}))
 }
}
