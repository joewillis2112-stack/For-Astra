// Offline only. No branch of this experiment is loaded by index.html.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const source=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 .split('<script>')[1].split('const $=')[0]
export const {World,acts,YEAR}=new Function(source+';return {World,acts,YEAR}')()
export const seeds=[73421,17,343,1001,1002,1003,1004,1005,1006,1007,1008,1009,1010,1011,1012,1013,1014,1015,1016,1017,1018,1019,1020,1021]
export const arms={
 intact:{}, frozen:{freeze:true}, noRecall:{noRecall:true},
 noNet:{noNet:true}, rules:{noNet:true,noRecall:true},
 noBias:{noBias:true}, flat:{noNet:true,noRecall:true,noBias:true},
 noFoodBias:{noFoodBias:true}, foodOnly:{noNet:true,noRecall:true,noBias:true,foodOnly:true},
 noEcho:{noEcho:true}
}
// Run the actual v11 controller with narrowly scoped changes in memory.
// Stop on source drift rather than silently missing a hook.
export function edit(s,needle,replacement){
 assert.equal(s.split(needle).length,2,'expected one occurrence of '+needle)
 return s.replace(needle,()=>replacement)
}
export function instrument(){
 let s=source
 const change=(...args)=>{s=edit(s,...args)}
 // Keep the same neurons, their creation draws, metabolic cost and growth.
 change('n.out[j]=clamp(n.out[j]*.9998','if(!arm.freeze&&!arm.noNet)n.out[j]=clamp(n.out[j]*.9998')
 change('   n.v=Math.tanh(v)','   n.v=arm.noNet?0:Math.tanh(v)')
 // Remove readout of explicit memory. Keep raw hearing, attention, the
 // recurrent state, the body and the previous tone. Inert logs can accumulate.
 change('let m=b.memory[j]','let m=arm.noRecall?null:b.memory[j]')
 change('let place=this.recallPlace(b),M=', 'let place=arm.noRecall?null:this.recallPlace(b),M=')
 change('let known=this.encounters&&o?', 'let known=!arm.noRecall&&this.encounters&&o?')
 change('let point=this.searches?', 'let point=!arm.noRecall&&this.searches?')
 change('forecast=this.forecast(b,seen)','forecast=this.forecast(b,seen);if(arm.noRecall)forecast.inputs.fill(0)')
 change('seq=this.listen(b,caller)','seq=this.listen(b,caller);if(arm.noRecall)seq=null')
 // Keep every physical/sensory gate, but remove the additive motor, pitch
 // and vocal preferences. The action sampler and temperature stay in place.
 change('  for(let j=0;j<M;j++)scores[j]=bias[j]',`  if(arm.noBias||arm.noFoodBias)bias=bias.map((v,j)=>{
   const food=j===1||j===4||j===5
   return v===null?null:(arm.noFoodBias?!food:arm.foodOnly&&food)?v:0
  })
  for(let j=0;j<M;j++)scores[j]=bias[j]`)
 change('if(tone>=0){scores[M+', 'if(!arm.noBias&&!arm.noEcho&&tone>=0){scores[M+')
 change('  scores[M+9]+=g[10]', '  if(!arm.noBias)scores[M+9]+=g[10]')
 change('  if(b.age%240===0',`  if(tally)tally(this,b,tone,food)
  if(b.age%240===0`)
 return s
}
const make=new Function('arm','tally',instrument()+';return World')
export function run(seed,name,ticks=YEAR,audit=null){
 const arm=arms[name]
 assert.ok(arm)
 let n=0,heard=0,echo=0,called=0,transfers=0,peak=18,first200=0,endpoint200=0
 let motors=Array(acts.length).fill(0)
 const W=make(arm,(w,b,tone,food)=>{
  if(audit)audit(w,b,food)
  n++;motors[b.action]++
  if(b.action===7&&food&&!b.food)transfers++
  if(b.tone>=0)called++
  if(tone>=0){heard++;if(b.tone===tone)echo++}
  if(w.t<=200)first200++
 })
 let w=new W(seed,null,11)
 while(w.t<ticks&&w.beings.length){
  w.tick()
  if(w.t===200)endpoint200=w.beings.length
  peak=Math.max(peak,w.beings.length)
 }
 assert.equal(w.serial-w.founders,motors[8])
 assert.equal(w.serial-w.deaths,w.beings.length)
 assert.equal(n,motors.reduce((a,b)=>a+b))
 assert.equal(transfers,w.encounters.shares)
 assert.equal(w.voices.heard,heard)
 if(arm.noRecall)assert.equal(motors[15]+motors[18],0)
 if(arm.noNet)assert.ok(w.beings.every(b=>b.net.every(x=>x.v===0)))
 return {seed,arm:name,ticks:w.t,living:w.beings.length,peak,births:motors[8],deaths:w.deaths,
  first200,endpoint200,decisions:n,called,heard,echo,transfers,motors}
}
export function verify(){
 for(const seed of [73421,1001]){
  const a=new World(seed,null,11),b=new (make(arms.intact,null))(seed,null,11)
  for(const arm of Object.values(arms)){
   const w=new (make(arm,null))(seed,null,11)
   assert.ok(JSON.stringify(a.save())===JSON.stringify(w.save()))
  }
  for(let t=1;t<=200;t++){a.tick();b.tick()}
  assert.ok(JSON.stringify(a.save())===JSON.stringify(b.save()),'instrumentation changed intact state')
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv[2]==='verify')verify()
 else{
  let requested=process.argv.slice(2).map(Number)
  for(let seed of requested.length?requested:seeds)
   for(let name of Object.keys(arms))console.log(JSON.stringify(run(seed,name)))
 }
}
