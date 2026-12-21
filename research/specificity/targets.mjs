// The target of a movement and the nearest entered memory can be different.
import {World,YEAR,acts} from '../ablation.mjs'
import {nearest} from './observe.mjs'
import {predict,testSeeds,repeatSeeds} from './forecast.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

export function classify(p,b,t,scored){
  if((b.x-p.x)**2+(b.y-p.y)**2>1.44)return 'enRoute'
  if(!b.sites.includes(p))return 'replacedOrExpired'
  if(!p.local)return 'noPriorSample'
  assert.ok(t-p.local.last>=2)
  assert.ok(scored)
  return scored===p?'exact':'overlap'
}
export function audit(world,models){
  const {summary:{seed},entries}=world
  const records=new Map(entries.filter(r=>r.cameBy===15).map(r=>[r.tick+'/'+r.being,r]))
  const pending=new Map(),rows=[],cases=[]
  const counts={seed,steps:0,noNext:0,enRoute:0,replacedOrExpired:0,noPriorSample:0,exact:0,overlap:0,
    scoredEnRoute:0,scoredReplacedOrExpired:0,scoredNoPriorSample:0,overlapSamePoint:0,overlapEqualValue:0,otherSamePoint:0}
  class Tracker extends World{
    compareRecall(b,p,choice,scores,speed){
      super.compareRecall(b,p,choice,scores,speed)
      if(choice.a!==15)return
      assert.ok(!pending.has(b.id))
      pending.set(b.id,p.p)
      counts.steps++
    }
    placePrediction(b){
      const value=super.placePrediction(b)
      if(!pending.has(b.id))return value
      assert.equal(b.action,15)
      const p=pending.get(b.id),q=nearest(b,this.t)
      pending.delete(b.id)
      const group=classify(p,b,this.t,q)
      counts[group]++
      const key=this.t+'/'+b.id,r=records.get(key)
      assert.equal(!!r,!!q)
      if(!r)return value
      records.delete(key)
      assert.equal(r.local,value)
      assert.equal(r.direct,Number(group==='exact'))
      if(!r.direct&&group!=='overlap')counts['scored'+group[0].toUpperCase()+group.slice(1)]++
      const samePoint=p.x===q.x&&p.y===q.y
      if(group==='overlap'){
        if(samePoint)counts.overlapSamePoint++
        if(this.placeValue(b,p)===value)counts.overlapEqualValue++
      }else if(group!=='exact'&&samePoint)counts.otherSamePoint++
      const arm=group==='overlap'?(samePoint?'samePoint':'differentPoint'):group
      if(!cases.some(c=>c.arm===arm)){
        cases.push({seed,tick:this.t,being:b.id,arm,chosenAt:p.at,scoredAt:q.at,
          chosenKind:acts[p.act],scoredKind:acts[q.act],chosenValue:p.local?this.placeValue(b,p):'',scoredValue:value,
          x:b.x,y:b.y,chosenX:p.x,chosenY:p.y,scoredX:q.x,scoredY:q.y,
          chosenDistance:Math.hypot(b.x-p.x,b.y-p.y),scoredDistance:Math.hypot(b.x-q.x,b.y-q.y)})
      }
      if(group==='exact'||group==='overlap'){
        const loss=x=>(x-r.signal)**2
        const base=loss(predict(r,models.action)),usual=loss(predict(r,models.actionLocal))
        const target=loss(predict(r,models.actionLocal,this.placeValue(b,p)))
        if(group==='exact')assert.equal(usual,target)
        rows.push({group,base,usual,target})
      }
      return value
    }
  }
  const w=new Tracker(seed,null,12),clean=new World(seed,null,12)
  for(const s of [w,clean])while(s.t<YEAR&&s.beings.length)s.tick()
  assert.deepEqual(w.save(),clean.save(),'tracking changed the world')
  counts.noNext=pending.size
  assert.equal(records.size,0)
  assert.equal(counts.steps,w.experience.returns)
  assert.equal(counts.steps,counts.noNext+counts.enRoute+counts.replacedOrExpired+counts.noPriorSample+counts.exact+counts.overlap)
  const scores=[]
  for(const [arm,filter,key] of [['allTargets',()=>true,'base'],['overlapOnly',r=>r.group==='overlap','usual']]){
    const group=rows.filter(filter),n=group.length
    if(!n)continue
    const avg=k=>group.reduce((s,r)=>s+r[k],0)/n
    scores.push({seed,arm,n,referenceMSE:avg(key),alternativeMSE:avg('target'),gain:avg(key)-avg('target')})
  }
  return {counts,cases,scores}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const models=JSON.parse(readFileSync(new URL('coefficients.json',import.meta.url),'utf8'))
  const [folder,...ids]=process.argv.slice(2)
  assert.ok(folder&&ids.length)
  for(const seed of ids.map(Number)){
    assert.ok([...testSeeds,...repeatSeeds].includes(seed))
    const w=JSON.parse(readFileSync(join(folder,seed+'.json'),'utf8'))
    assert.equal(w.summary.seed,seed)
    const result=audit(w,models)
    writeFileSync(join(folder,'aim-'+seed+'.json'),JSON.stringify(result),{flag:'wx'})
    console.log(seed,result.counts.steps,'return steps verified')
  }
}
