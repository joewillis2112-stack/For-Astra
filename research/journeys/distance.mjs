// One-decision probes. The recorded action and the rest of the life are intact.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {World,YEAR,edit} from '../ablation.mjs'

const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8')
  .split('<script>')[1].split('const $=')[0]
let code=edit(source,'  let placeDelta,otherInput',`  before(b,place,input)
  let placeDelta,otherInput`)
code=edit(code,'  let adjusted=scores.slice(0,this.motors),a=trial(scores)',
  `  let adjusted=scores.slice(0,this.motors),a=trial(scores)
  check(this,b,adjusted,draw,temp,a,scores[15])`)
const make=new Function('before','check',code+';return World')

export function undivided(w,b,p){
  let best=null,score=0
  const tau=20*(3+12*b.g[1])
  for(let i=b.sites.length-1;i>=0;i--){
    const q=b.sites[i]
    if((b.x-q.x)**2+(b.y-q.y)**2<=1.44)continue
    const value=q.strength*Math.exp(-(w.t-q.at)/tau)*Math.exp(2*w.placeValue(b,q))
    if(value>score){score=value;best=q}
  }
  assert.ok(best)
  if(best!==p.p)assert.ok(Math.hypot(best.x-b.x,best.y-b.y)+1e-10>=p.distance)
  return best
}

export function measure(seed,limit=YEAR){
  const initial=new WeakMap()
  const out={seed,choices:0,competed:0,reranked:0,actualReturns:0,closerOnReturn:0,
    near:0,far:0,nearOnly:0,farOnly:0,initialNear:0,initialFar:0,initialNearOnly:0,initialFarOnly:0}
  const examples=[]
  let current
  function before(b,place,input){
    current=place&&!b.trip?{place,input,prior:b.net.map(n=>n.v)}:null
  }
  function check(w,b,adjusted,draw,temp,a,prob){
    if(!current)return
    const {input,prior,place}=current
    assert.equal(input[21],1/(1+place.distance))
    const other=undivided(w,b,place)
    out.choices++
    out.competed+=+(place.contenders>1)
    out.reranked+=+(other!==place.p)
    out.actualReturns+=+(a===15)
    out.closerOnReturn+=+(a===15&&other!==place.p)
    function read(distance,reset){
      const scores=adjusted.slice()
      for(const [i,n] of b.net.entries()){
        let v=.27*prior[i]
        for(let j=0;j<input.length;j++)v+=n.w[j]*(j===21?1/(1+distance):input[j])
        v=Math.tanh(v)
        const weights=reset?initial.get(n):n.out
        for(let j=0;j<scores.length;j++)scores[j]+=weights[j]*v-n.out[j]*n.v
      }
      const act=w.pick(scores,0,w.motors,temp,draw)
      return {act,p:scores[15]}
    }
    const actual=read(place.distance,false)
    assert.equal(actual.act,a)
    assert.equal(actual.p,prob)
    for(const reset of [false,true]){
      const near=read(1.5,reset),far=read(5,reset)
      out[reset?'initialNear':'near']+=near.p
      out[reset?'initialFar':'far']+=far.p
      if((near.act===15)===(far.act===15))continue
      const arm=near.act===15?(reset?'initialNearOnly':'nearOnly'):(reset?'initialFarOnly':'farOnly')
      out[arm]++
      if(!examples.some(r=>r.arm===arm))examples.push({seed,being:b.id,tick:w.t,arm,
        anchor:place.p.at,source:place.p.source,actualDistance:place.distance,actual:a,
        near:near.p,far:far.p,nearAct:near.act,farAct:far.act})
    }
  }
  class Probe extends make(before,check){
    neuron(b){
      super.neuron(b)
      const n=b.net.at(-1)
      initial.set(n,n.out.slice(0,this.motors))
    }
  }
  const w=new Probe(seed,null,12),plain=new World(seed,null,12)
  for(const s of [w,plain])while(s.t<limit&&s.beings.length)s.tick()
  assert.deepEqual(w.save(),plain.save())
  for(const k of ['near','far','initialNear','initialFar'])out[k]/=out.choices
  out.currentGap=out.near-out.far
  out.initialGap=out.initialNear-out.initialFar
  out.change=out.currentGap-out.initialGap
  out.matched=1
  return {out,examples}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [folder,...seeds]=process.argv.slice(2)
  assert.ok(folder&&seeds.length)
  for(const seed of seeds.map(Number)){
    assert.ok(seed>=8301&&seed<=8316)
    const r=measure(seed)
    writeFileSync(join(folder,seed+'.json'),JSON.stringify(r),{flag:'wx'})
    console.log(seed,r.out.choices,'choices matched')
  }
}
