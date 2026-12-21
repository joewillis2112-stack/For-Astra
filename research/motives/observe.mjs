import {World,YEAR,acts,edit} from '../ablation.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {match} from './routes.mjs'

let src=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0]
const change=(a,b)=>{src=edit(src,a,b)}
change('  b.net.push(n)','  watch.initial(n);b.net.push(n)')
change('  if(seq)this.applySound(b,seq,scores)','  watch.before(this,b,bias,scores,place,heat,kin,o);if(seq)this.applySound(b,seq,scores)')
change('  let adjusted=scores.slice(0,this.motors),a=trial(scores)',`  let adjusted=scores.slice(0,this.motors),a=trial(scores)
  watch.motor(this,b,adjusted,boost,a,scores,draw,temp)`)
change('  let vocal=this.pick(scores,M+8,M+10,.85,voiceDraw)',`  watch.voice(this,b,scores,o,voiceDraw)
  let vocal=this.pick(scores,M+8,M+10,.85,voiceDraw)`)
change('  if(this.experience)this.learnPlaces(b,advantage,reward,test)',`  watch.after(this,b,reward,advantage)
  if(this.experience)this.learnPlaces(b,advantage,reward,test)`)
const create=new Function('watch',src+';return World')
export const labels=[...acts,'Call']
const blank=()=>({tested:0,positive:0,negative:0,changed:0,loss:0,raise:0})
export const channels=['fixed','trait','need','imitation','reinforcement','sequence','audience','continuation']
const counters=()=>Object.fromEntries(channels.map(key=>[key,blank()]))
function terms(b,kin){
  const g=b.g,h=1-b.e/110,c=b.cold
  // The interaction of cold and inherited heat seeking is tested both ways.
  return {
    fixed:[.6,1,0,0,3,1,.1,1,.65,.8,1,.8,0,0,b.food?1:0],
    trait:[g[2],2*g[7],g[5]*1.3,0,2*g[7],1.8*g[8],0,kin?2*g[4]:0,2*g[9],0,0,0,4*c*g[11],2*c*g[11],0],
    need:[0,2*h,2*b.alone,3*c,0,4*h,1.7*(1-b.hp/100),0,0,3*c,0,0,4*c*g[11],2*c*g[11],3*c]
  }
}
export function observe(seed,version=12,limit=YEAR,focus=null){
  const social=['afterDay','positive','zero'].map(arm=>({seed,arm,eligible:0,chosen:0,isolation:0,
    traitChanges:0,needChanges:0}))
  const trace=[],weights=new WeakMap(),history=new Map(),examples=[],seen=new Set(),pairs=[]
  const tasks=labels.map((task,index)=>({task,index,eligible:0,chosen:0,success:0,prob:0,alternative:counters()}))
  const stats={seed,version,decisions:0,peak:18,deepest:0,spoken:0,
    callsWith:0,callsWithout:0,withAudience:0,withoutAudience:0}
  let primary,base,near,current,speaker,kin,route,choice,frame,group
  function test(w,b,i,key,delta,scores,draw,temp,prob){
    if(!Number.isFinite(delta))throw Error('bad input')
    const row=tasks[i].alternative[key]
    row.tested++
    if(Math.abs(delta)<1e-12)return
    const copy=scores.slice(),j=i===19?1:i
    copy[j]-=delta
    const a=w.pick(copy,0,copy.length,temp,draw)
    const p=copy[j]
    if(frame&&i!==19)frame.effects[key]={probability:p,action:a}
    if(p<prob){row.positive++;row.loss+=prob-p}
    if(p>prob){row.negative++;row.raise+=p-prob}
    if(a===j)return
    row.changed++
    if(i===2&&(key==='trait'||key==='need'))group[key+'Changes']++
    const label=i+'-'+key
    if(!seen.has(label)){
      seen.add(label)
      examples.push({seed,version,being:b.id,tick:w.t,task:labels[i],arm:key,
        probability:prob,without:p,instead:i===19?'Silence':acts[a],
        energy:b.e,hp:b.hp,cold:b.cold,alone:b.alone,carrying:+!!b.food,kin:+kin,
        neighbor:near?.id||0,source:key==='imitation'?b.memory[i].source:0})
    }
  }
  const watch={
    initial(n){weights.set(n,n.out.slice())},
    before(w,b,bias,scores,place,heat,related,o){
      stats.decisions++
      kin=!!related;near=o
      frame=b.id===focus?{tick:w.t,parent:b.parent,energy:b.e,hp:b.hp,cold:b.cold,alone:b.alone,
        carrying:!!b.food,kin,neighbor:o?.id||0,frail:!!o?.frail,effects:{}}:null
      current=history.get(b.id)
      if(!current){current={next:1,steps:[],unseen:0};history.set(b.id,current)}
      group=null
      if(bias[2]!==null){
        group=social[current.unseen>=20?0:b.alone>0?1:2]
        group.eligible++
        group.isolation+=b.alone
      }
      current.unseen=o?0:current.unseen+1
      route=null
      if(w.experience&&!b.trip&&place&&w.t>=current.next){
        route=match(w,b,place,!!heat)
        if(route){current.next=w.t+20;pairs.push(route)}
      }
      base=scores.slice(0,w.motors)
      primary=terms(b,kin)
      for(let j=0;j<w.motors;j++){
        if(bias[j]===null)continue
        tasks[j].eligible++
        const total=(primary.fixed[j]||0)+(primary.trait[j]||0)+(j===12||j===13?0:primary.need[j]||0)
        if(Math.abs(bias[j]-total)>1e-10)throw Error('score mismatch for '+acts[j])
      }
    },
    motor(w,b,scores,boost,a,prob,draw,temp){
      choice=a
      if(a===2)group.chosen++
      if(frame)Object.assign(frame,{action:a,prob:prob.slice(0,w.motors),draw,example:boost[a]?b.memory[a].source:0})
      if(route)route.motor=a
      const t=tasks[a]
      t.chosen++;t.prob+=prob[a]
      for(const key of ['fixed','trait','need'])
        test(w,b,a,key,primary[key][a]||0,scores,draw,temp,prob[a])
      test(w,b,a,'imitation',boost[a]||0,scores,draw,temp,prob[a])
      test(w,b,a,'sequence',scores[a]-base[a]-(boost[a]||0),scores,draw,temp,prob[a])
      let delta=0
      for(const n of b.net)delta+=n.v*(n.out[a]-weights.get(n)[a])
      test(w,b,a,'reinforcement',delta,scores,draw,temp,prob[a])
    },
    voice(w,b,scores,o,draw){
      const j=w.motors+9,raw=scores.slice(j-1,j+1),q=raw.slice()
      const called=w.pick(q,0,2,.85,draw)===1
      speaker=called
      const t=tasks[19]
      t.eligible++
      if(o)stats.withAudience++;else stats.withoutAudience++
      if(called){
        stats.spoken++
        if(o)stats.callsWith++;else stats.callsWithout++
        t.chosen++;t.prob+=q[1]
        const variables={trait:b.g[10]*1.6,audience:o?1.5:0,continuation:b.tone<0?0:.7,
          reinforcement:b.net.reduce((d,n)=>d+n.v*(n.out[j]-weights.get(n)[j]-n.out[j-1]+weights.get(n)[j-1]),0)}
        for(const [k,v] of Object.entries(variables))test(w,b,19,k,v,raw,draw,.85,q[1])
      }
      for(const n of b.net){
        const v=weights.get(n)
        for(let k=0;k<v.length;k++)v[k]*=.9998
      }
    },
    after(w,b,reward,advantage){
      if(frame)trace.push({...frame,shown:b.shown,called:b.tone>=0,reward,advantage,after:b.e,health:b.hp})
      assert.equal(speaker,b.tone>=0)
      assert.equal(choice,b.action)
      if(b.tone>=0)tasks[19].success++
      if(![7,9,10,11].includes(b.action)||b.shown)tasks[b.action].success++
      current.steps.push({t:w.t,x:b.x,y:b.y,a:b.action,dead:b.hp<=0||b.age>=b.life})
    }
  }
  const w=new (create(watch))(seed,null,version)
  const clean=new World(seed,null,version)
  while(w.t<limit&&w.beings.length){
    w.tick();clean.tick()
    stats.peak=Math.max(stats.peak,w.beings.length)
    for(const b of w.beings)stats.deepest=Math.max(stats.deepest,b.gen)
  }
  assert.deepEqual(w.save(),clean.save(),'observer changed history')
  assert.equal(stats.decisions,tasks.slice(0,19).reduce((s,t)=>s+t.chosen,0))
  for(const r of pairs){
    const a=history.get(r.being).steps,start=r.tick-a[0].t
    assert.equal(a[start].a,r.motor)
    for(const t of [20,40]){
      if(r.tick+t-1>limit)continue
      const line=a.slice(start,start+t)
      assert.ok(line.length===t||line.at(-1).dead)
      r['hitA'+t]=+line.some(p=>(p.x-r.ax)**2+(p.y-r.ay)**2<=1.44)
      r['hitB'+t]=+line.some(p=>(p.x-r.bx)**2+(p.y-r.by)**2<=1.44)
      r['meals'+t]=line.filter(p=>p.a===5).length
      r['died'+t]=+line.at(-1).dead
    }
  }
  Object.assign(stats,{ticks:w.t,living:w.beings.length,births:w.serial-w.founders,deaths:w.deaths,
    roots:new Set(w.beings.map(b=>b.root)).size,matched:pairs.length,replay:1})
  const result={stats,tasks,pairs,examples,social}
  if(focus!==null)result.trace=trace
  return result
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [folder,...seeds]=process.argv.slice(2)
  for(const seed of seeds.map(Number)){
    for(const version of seed===73421?[11,12]:[12]){
      const data=observe(seed,version)
      writeFileSync(join(folder,seed+'-'+version+'.json'),JSON.stringify(data),{flag:'wx'})
      console.log(JSON.stringify(data.stats))
    }
  }
}
