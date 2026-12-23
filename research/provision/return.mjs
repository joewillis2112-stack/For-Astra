import {foodReplay,YEAR} from '../attention/engine.mjs'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

export function opportunities(seed,version,limit=YEAR){
 const cases=[],active=new Map()
 const tr=foodReplay(r=>{
  if(!r.last||r.start.id===r.owner)return
  const row={seed,version,item:r.number,tick:r.end.tick,being:r.owner,source:r.last.id,
   follow:0,both:0,holding:0,close:0,frail:0,empty:0,eligible:0,ready:0,attempts:0,sent:0,
   firstFrail:'',firstEligible:'',firstReady:'',firstTry:'',firstSent:''}
  cases.push(row)
  if(!active.has(r.owner))active.set(r.owner,[])
  active.get(r.owner).push(row)
 })
 class Monitor extends tr.Model{
  stepBeing(b,observer){
   const list=active.get(b.id),food=b.food
   if(!list)return super.stepBeing(b,observer)
   const empty=new Set()
   if(food)for(const r of list)if(this.byId.has(r.source)&&!this.byId.get(r.source).food)empty.add(r.source)
   super.stepBeing(b,observer)
   for(const r of list){
    const dt=this.t-r.tick
    if(dt<=0||!this.byId.has(r.source))continue
    r.both++
    if(!food)continue
    r.holding++
    const o=b.gaze.last?.options.find(p=>p.id===r.source)
    if(!o||o.d2>=2)continue
    r.close++
    if(!this.view.find(p=>p.id===r.source).frail)continue
    r.frail++
    if(!r.firstFrail)r.firstFrail=dt
    const free=empty.has(r.source)
    r.empty+=+free
    if(b.attention!==r.source)continue
    r.eligible++
    if(!r.firstEligible)r.firstEligible=dt
    if(free){r.ready++;if(!r.firstReady)r.firstReady=dt}
    if(b.action!==7)continue
    r.attempts++
    if(!r.firstTry)r.firstTry=dt
    assert.equal(!b.food,free)
    if(!b.food){r.sent++;if(!r.firstSent)r.firstSent=dt}
   }
  }
 }
 const w=new Monitor(seed,null,version)
 while(w.t<limit&&w.beings.length)w.tick()
 for(const r of cases){
  r.follow=w.t-r.tick
  assert.ok(r.follow>=r.both&&r.both>=r.holding&&r.holding>=r.close&&r.close>=r.frail&&
   r.frail>=r.eligible&&r.eligible>=r.ready&&r.frail>=r.empty&&r.empty>=r.ready&&r.ready>=r.sent)
 }
 return {seed,version,living:w.beings.length,meals:tr.totals.eaten,cases}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [dir,...seeds]=process.argv.slice(2)
 for(const seed of seeds.map(Number)){
  const data=opportunities(seed,seed<13000?13:14)
  writeFileSync(join(dir,'return-'+seed+'.json'),JSON.stringify(data),{flag:'wx'})
  console.log(seed,data.cases.length)
 }
}
