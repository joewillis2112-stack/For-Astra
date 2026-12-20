// For each unmodified v11 decision, compare alternate readouts immediately
// before sampling. No alternate receives its own history or changes this run.
import { arms, edit, instrument, World, YEAR, acts, seeds } from './ablation.mjs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

let s=instrument()
const change=(...args)=>{s=edit(s,...args)}
change('  b.net.push(n)','  probe.birth(n);b.net.push(n)')
change('  let scores=Array(M+10).fill(0)','  probe.begin(b,input,M);let scores=Array(M+10).fill(0)')
change('  if(seq)this.applySound(b,seq,scores)','  probe.capture(scores,bias);if(seq)this.applySound(b,seq,scores)')
change('  let adjusted=scores.slice(0,this.motors),a=trial(scores)',
       '  probe.motor(scores,boost,draw,temp);let adjusted=scores.slice(0,this.motors),a=trial(scores)')
change('  let vocal=this.pick(scores,M+8,M+10,.85,voiceDraw)',
       '  probe.compare(this,b,scores,o,tone,a,voiceDraw);let vocal=this.pick(scores,M+8,M+10,.85,voiceDraw)')
const make=new Function('probe','arm','tally',s+';return World')
const variants={...arms,decayOnly:{decay:true},untrained:{noRecall:true,freeze:true,reset:true},
 untrainedMenu:{noRecall:true,freeze:true,reset:true,sameMenu:true},
 rulesMenu:{noNet:true,noRecall:true,sameMenu:true},
 noDemonstration:{noDemo:true},noSequence:{noSequence:true},noDestinations:{noGoals:true}}
const names=Object.keys(variants)
const zeros=()=>({flip:0,tv:0,voiceFlip:0,voiceTV:0,callProbability:0,echoProbability:0,
                  foodMass:0,shareMass:0,birthMass:0})
const block=()=>({n:0,heard:0,heardPair:0,rows:Object.fromEntries(names.map(k=>[k,zeros()]))})
const close=(a,b)=>{if(!(Math.abs(a-b)<1e-11))throw Error('score mismatch '+a+' / '+b)}
export function compare(seed,ticks=YEAR,verify=false,watch=null){
 // For each motor, keep probability lost and gained separately. This
 // remains meaningful even where the same random draw changes label only
 // because another action earlier in the sampling order lost probability.
 const perAction=Object.fromEntries(names.map(k=>[k,acts.map(()=>({mass:0,lost:0,gained:0,retained:0,halved:0,halvedAndChanged:0}))]))
 const local={},reinforced={}
 const decayed=new WeakMap(),startWeights=new WeakMap(),all=block(),early=block(),mature=block()
 let baseScores,direct,extra,draw,temperature,neural,initial,passive,plain,naive,zero,M,example={}
 const probe={
  birth(n){startWeights.set(n,n.out.slice());decayed.set(n,n.out.slice())},
  begin(b,input,count){
   M=count
   zero=Array(M+10).fill(0);initial=zero.slice();passive=zero.slice();neural=zero.slice();plain=zero.slice();naive=zero.slice()
   // Re-evaluate current input with explicit memories blanked. Core body,
   // direct sensory data, prior tone and incoming bearing/volume remain.
   for(let n of b.net){
    let w=startWeights.get(n),d=decayed.get(n),withHistory=.27*n.v,raw=0,full=withHistory
    for(let j=0;j<input.length;j++){
     let term=n.w[j]*input[j]
     full+=term
     if(j<20||(j>=37&&j<40)){withHistory+=term;raw+=term}
    }
    full=Math.tanh(full);withHistory=Math.tanh(withHistory);raw=Math.tanh(raw)
    for(let j=0;j<M+10;j++){
     neural[j]+=n.out[j]*full
     initial[j]+=w[j]*full
     // Advance the shadow weight once per use, keeping ordinary decay.
     passive[j]+=d[j]*full
     d[j]*=.9998
     plain[j]+=n.out[j]*withHistory
     naive[j]+=w[j]*raw
    }
   }
  },
  capture(scores,bias){baseScores=scores.slice();direct=bias},
  motor(scores,boost,u,temp){
   draw=u;temperature=temp
   extra=direct.map((x,j)=>x===null?0:scores[j]-baseScores[j]-(boost[j]||0))
   this.boost=boost
  },
  compare(w,b,scores,o,tone,actual,vdraw){
   const bins=[all,w.t>200?mature:early]
   for(const h of bins){h.n++;h.heard+=Number(tone>=0);h.heardPair+=Number(b.stream.length>=2)}
   let p0,sound0,voice0
   const record=watch?b.id===watch.id&&watch.ticks.includes(w.t):seed===73421&&((w.t===118&&b.id===17)||(w.t===799&&b.id===61))
   for(let key of names){
    let mode=variants[key]
    const net=mode.noNet?zero:mode.reset?naive:mode.noRecall?plain:mode.freeze?initial:mode.decay?passive:neural
    let q=net.slice()
    for(let j=0;j<M;j++){
     let x=direct[j],food=j===1||j===4||j===5
     if(x===null||((mode.noRecall||mode.noGoals)&&!mode.sameMenu&&(j===15||j===18))){q[j]=-Infinity;continue}
     if(mode.noFoodBias?!food:!mode.noBias||(mode.foodOnly&&food))q[j]+=x
     if(!mode.noRecall&&!mode.noSequence)q[j]+=extra[j]
     if(!mode.noRecall&&!mode.noDemo)q[j]+=this.boost[j]||0
    }
    if(!mode.noBias){
     if(tone>=0&&!mode.noEcho){q[M+(tone>>2)]+=b.g[3];q[M+4+tone%4]+=b.g[3]}
     q[M+9]+=b.g[10]*1.6+(o?0:-1.5)+(b.tone<0?0:.7)-2
    }
    // v11 pick normalizes its argument in place. Supply all draws explicitly.
    let move=w.pick(q,0,M,temperature,draw)
    if(key==='intact'){
     assert.equal(move,actual)
     for(let j=0;j<M+10;j++)close(q[j],scores[j])
    }
    let voice=w.pick(q,M+8,M+10,.85,vdraw)
    w.pick(q,M,M+4,.72,0);w.pick(q,M+4,M+8,.72,0)
    let sound=[q[M+8]]
    for(let i=0;i<16;i++)sound.push(q[M+9]*q[M+(i>>2)]*q[M+4+i%4])
    if(key==='intact'){p0=q;sound0=sound;voice0=voice}
    let distance=0,vDistance=0
    for(let i=0;i<M;i++){
     distance+=Math.abs(p0[i]-q[i])
     let m=perAction[key][i]
     m.mass+=q[i]
     if(q[i]<p0[i])m.lost+=p0[i]-q[i]
     else m.gained+=q[i]-p0[i]
    }
    if(move===actual)perAction[key][actual].retained++
    // A large local effect can be hidden in a small population mean.
    // Keep the first delayed demonstration with a separate single-memory test.
    if(2*q[actual]<p0[actual]){
     const m=perAction[key][actual]
     m.halved++
     if(move!==actual){
      m.halvedAndChanged++
      if(key==='decayOnly'&&!reinforced[actual]){
       reinforced[actual]={seed,tick:w.t,being:b.id,action:acts[actual],probability:p0[actual],
        withoutReinforcement:q[actual],instead:acts[move]}
      }
      if(key==='noDemonstration'&&!local[actual]&&this.boost[actual]&&b.memory[actual].at<w.t){
       const one=baseScores.map((value,j)=>value+extra[j]+(j===actual?0:this.boost[j]||0))
       const other=w.pick(one,0,M,temperature,draw)
       if(other!==actual&&2*one[actual]<p0[actual]){
        const {source,at}=b.memory[actual]
        local[actual]={seed,tick:w.t,being:b.id,action:acts[actual],source,observed:at,
         probability:p0[actual],withoutExample:one[actual],instead:acts[other],withoutAll:q[actual],insteadAll:acts[move]}
       }
      }
     }
    }
    for(let i=0;i<17;i++)vDistance+=Math.abs(sound0[i]-sound[i])
    for(let bin of bins){
     let row=bin.rows[key]
     row.flip+=Number(move!==actual);row.tv+=distance/2
     row.voiceFlip+=Number(voice!==voice0);row.voiceTV+=vDistance/2
     row.callProbability+=q[M+9]
     if(tone>=0)row.echoProbability+=sound[1+tone]
     row.foodMass+=q[1]+q[4]+q[5];row.shareMass+=q[7];row.birthMass+=q[8]
    }
    if(record)(example[w.t]??={})[key]=[acts[move],q[watch?.motor??18]]
   }
  }
 }
 let w=new (make(probe,{},null))(seed,null,11)
 let twin=verify?new World(seed,null,11):null
 while(w.t<ticks&&w.beings.length){
  w.tick();if(twin)twin.tick()
 }
 if(twin)assert.ok(JSON.stringify(w.save())===JSON.stringify(twin.save()))
 return {seed,ticks:w.t,living:w.beings.length,all,early,mature,example,perAction,local,reinforced}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv[2]==='verify')compare(73421,150,true)
 else for(let seed of process.argv.length>2?process.argv.slice(2).map(Number):seeds)
  console.log(JSON.stringify(compare(seed)))
}
