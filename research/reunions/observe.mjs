import {World,acts,YEAR,edit} from '../ablation.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

let code=readFileSync(new URL('../../index.html',import.meta.url),'utf8')
  .split('<script>')[1].split('const $=')[0]
function after(line,hook){code=edit(code,line,line+'\n  '+hook)}
after('  let scores=Array(M+10).fill(0)','watch.sight(this,b,o,known,d[1],input)')
after('  let withoutCompany=social?trial(adjusted.map((v,j)=>v-social[j])):a',
  'watch.choice(this,b,adjusted,draw,temp,a,scores[2],withoutCompany,social)')
after('  let vocal=this.pick(scores,M+8,M+10,.85,voiceDraw)',
  'watch.voice(vocal===M+9,social?vocalWithout===1:vocal===M+9)')
const instrument=new Function('watch',code+';return World')

// Rebuild the neural contribution while the previous activation still exists.
// The engine independently computes the joint comparison in its decision loop.
function contribution(b,input,skip,motors){
  const delta=Array(motors).fill(0)
  if(!b.contacts||!input[44]&&!input[45])return delta
  for(const n of b.net){
    let v=.27*n.v,u=v
    for(let j=0;j<input.length;j++){
      const term=n.w[j]*input[j]
      v+=term
      if(!skip.includes(j))u+=term
    }
    const diff=Math.tanh(v)-Math.tanh(u)
    for(let j=0;j<motors;j++)delta[j]+=diff*n.out[j]
  }
  return delta
}
export function observe(seed,limit=YEAR){
  const records=[],history=new Map()
  let current,deltas,decisions=0
  const watch={
    sight(w,b,o,known,d,input){
      decisions++
      let h=history.get(b.id)
      if(!h){h={start:w.t,parent:b.parent,gap:0,targets:[]};history.set(b.id,h)}
      const gap=h.gap
      h.targets.push(o?.id||0)
      h.gap=o?0:gap+1
      current=null
      if(!o||gap<20)return
      const m=b.contacts?.[o.id]
      assert.equal(!!known,!!m)
      current={seed,being:b.id,tick:w.t,source:o.id,arm:m?'return':'first',gap,
        prior:m?.n||0,last:m?.last||0,familiar:known?.familiar||0,outcome:known?.outcome||0,
        kin:+(b.root===o.root),distance:Math.sqrt(d),eligible:+(d>1),alone:b.alone,trait:b.g[5]}
      if(m)assert.ok(w.t-m.last>gap)
      // The observer can check farther individuals that cannot be targeted.
      const visible=w.view.filter(q=>q.id!==b.id&&
        (q.x-b.x)**2+(q.y-b.y)**2<=(w.precip?16:36)&&w.visible(b.x,b.y,q.x,q.y))
      assert.ok(visible.includes(o))
      current.visible=visible.length
      current.otherKnown=visible.filter(q=>q!==o&&b.contacts?.[q.id]).length
      records.push(current)
      deltas=[[44,45],[44],[45]].map(skip=>contribution(b,input,skip,w.motors))
    },
    choice(w,b,raw,draw,temp,a,p,without,social){
      const r=current
      if(!r)return
      const replay=s=>{const j=w.pick(s,0,w.motors,temp,draw);return [j,s[2]]}
      assert.deepEqual(replay(raw.slice()),[a,p])
      assert.equal(Number.isFinite(raw[2]),!!r.eligible)
      for(let i=0;i<raw.length;i++)assert.ok(Math.abs(deltas[0][i]-(social?.[i]||0))<1e-12)
      const [[blind,p0],[noFamiliar,p1],[noOutcome,p2]]=deltas.map(d=>replay(raw.map((s,i)=>s-d[i])))
      const deisolated=raw.slice()
      deisolated[2]-=2*b.alone
      const [noAlone,p3]=replay(deisolated)
      assert.equal(blind,without)
      if(!r.prior)assert.deepEqual([a,p],[blind,p0])
      const start=d=>{
        const s=raw.map((v,i)=>v-d[i])
        w.pick(s,0,w.motors,temp,draw)
        return s[0]+s[1]
      }
      const lo=start(raw.map(()=>0)),blindLo=start(deltas[0])
      assert.equal(a===2,draw>lo&&draw<=lo+p)
      assert.equal(blind===2,draw>blindLo&&draw<=blindLo+p0)
      Object.assign(r,{draw,lo,blindLo,action:acts[a],approach:+(a===2),blind:acts[blind],approachBlind:+(blind===2),
        p,pBlind:p0,pNoFamiliar:p1,pNoOutcome:p2,pNoAlone:p3,
        noFamiliar:acts[noFamiliar],noOutcome:acts[noOutcome],noAlone:acts[noAlone]})
    },
    voice(yes,blind){
      if(!current)return
      if(!current.prior)assert.equal(yes,blind)
      Object.assign(current,{call:+yes,callBlind:+blind})
    }
  }
  const w=new (instrument(watch))(seed,null,12),intact=new World(seed,null,12)
  while(w.t<limit&&w.beings.length){
    w.tick()
    intact.tick()
    for(const b of w.beings)if(b.age===0)assert.equal(history.has(b.id),false)
  }
  assert.deepEqual(w.save(),intact.save(),'observer changed history')
  const alive=new Set(w.beings.map(b=>b.id))
  const death=(h,id)=>alive.has(id)?Infinity:h.start+h.targets.length-1
  for(const r of records){
    const a=history.get(r.being),b=history.get(r.source)
    const i=r.tick-a.start,j=r.tick-b.start
    assert.equal(a.targets[i],r.source)
    assert.equal(b.targets[j]!==undefined,true)
    assert.ok(a.targets.slice(i-r.gap,i).every(x=>x===0))
    assert.equal(a.targets.slice(0,i).filter(id=>id===r.source).length,r.prior)
    r.newChild=+(b.parent===r.being&&b.start===r.tick)
    r.mutual=+(b.targets[j]===r.being)
    r.reversePrior=b.targets.slice(0,j).filter(id=>id===r.being).length
    for(const n of [20,40]){
      const ready=r.tick+n<=limit
      const seen=(h,start,id)=>h.targets.slice(start+1,start+n+1).filter(x=>x===id).length
      r['seen'+n]=ready?seen(a,i,r.source):''
      r['reverse'+n]=ready?seen(b,j,r.being):''
      r['lost'+n]=ready?+(death(a,r.being)<=r.tick+n||death(b,r.source)<=r.tick+n):''
    }
  }
  return {stats:{seed,decisions,ticks:w.t,living:w.beings.length,events:records.length,replay:1},records}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [dir,...seeds]=process.argv.slice(2)
  for(const seed of seeds.map(Number)){
    const result=observe(seed)
    writeFileSync(join(dir,seed+'.json'),JSON.stringify(result),{flag:'wx'})
    console.log(result.stats.seed,result.stats.events)
  }
}
