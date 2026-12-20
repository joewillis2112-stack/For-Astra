// Read the three intermediate JSON-lines files in any seed order.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {add,seeds} from './scene.mjs'
const base=process.argv[2]
const read=file=>readFileSync(base+'/'+file+'.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s)).sort((a,b)=>a.seed-b.seed)
const [scene,trace,branch]=['scene','trace','branch'].map(read)
const expected=[...seeds,...seeds.map(i=>i+1000)]
for(const list of [scene,trace,branch])assert.deepEqual(list.map(d=>d.seed),expected)
function csv(name,rows){
 const cols=Object.keys(rows[0])
 const cell=x=>{
  if(typeof x==='number'){assert.ok(Number.isFinite(x));return Number(x.toFixed(7))}
  assert.ok(typeof x==='string'&&!/[,\n\r"]/.test(x))
  return x
 }
 const lines=rows.map(r=>cols.map(k=>cell(r[k])).join(','))
 writeFileSync(new URL(name+'.csv',import.meta.url),[cols.join(','),...lines].join('\n')+'\n')
}
const sum=(xs,f)=>xs.reduce((s,x)=>s+f(x),0)
const total=xs=>xs.reduce((a,b)=>add(a,b),{})
const mean=xs=>sum(xs,x=>x)/xs.length
const pct=x=>+(100*x).toFixed(3)
const boot=xs=>{
 // Resample whole seeds together, never individual decisions.
 let state=87463
 const a=Array.from({length:20000},()=>{
  let n=0
  for(let i=0;i<xs.length;i++){
   state=(Math.imul(state,1664525)+1013904223)>>>0
   n+=xs[Math.floor(state*xs.length/4294967296)]
  }
  return n/xs.length
 }).sort((a,b)=>a-b)
 return [pct(a[499]),pct(a[19499])]
}
const scenes=[],probabilities=[],forks=[],stats=[]
for(let i=0;i<expected.length;i++){
 const seed=expected[i],a=scene[i],b=trace[i],c=branch[i]
 for(const key of ['count','ticks','living']){
  assert.equal(a[key],b[key]);assert.equal(a[key],c[key])
 }
 for(const [group,r] of Object.entries(a.rows)){
  const u=b.rows[group]
  if(!u){assert.equal(r.days,0);continue}
  for(const k of ['days','seen','gathered','ate','died'])assert.equal(r[k],u[k])
  assert.ok(u.fixedByFirst<=u.seen&&u.fixedByFirst<=u.fixed&&u.mealSame<=u.ate)
 }
 assert.deepEqual(Object.values(b.decisions).reduce((z,x)=>z+x.n,0),a.rows.all.n)
 assert.equal(sum(Object.values(b.decisions),x=>x.selected),a.rows.all.selected)
 for(const [group,r] of Object.entries(a.rows)){
  const blank=Object.fromEntries(Object.keys(b.rows.all).map(k=>[k,0]))
  scenes.push({seed,group,...r,...(b.rows[group]??blank)})
 }
 for(const [view,r] of Object.entries(b.decisions))probabilities.push({seed,view,...r})
 const names=seed>3000?['toward','away','straight','back']:['toward','away','straight']
 let previous=-20
 for(let j=0;j<c.records.length;j+=names.length){
  const set=c.records.slice(j,j+names.length),ref=set[0]
  assert.deepEqual(set.map(r=>r.name),names)
  assert.ok(ref.tick>previous+20&&ref.tick<=1580)
  previous=ref.tick
  const {id,tick,type,own,age,distance}=ref
  const e={seed,id,tick,type,own,age,distance}
  for(const r of set){
   assert.equal(r.id,id);assert.equal(r.tick,tick)
   assert.equal(r.seen,Number(r.first<=20));assert.ok(r.died||r.steps===20)
   for(const k of ['first','gather','ate','energy','travel','died','steps'])e[r.name+'_'+k]=r[k]
  }
  forks.push(e)
 }
 for(const name of names){
  const list=c.records.filter(r=>r.name===name)
  assert.ok(list.length>0)
  const r={seed,name,n:list.length}
  for(const k of ['seen','gather','ate','energy','travel','died','steps'])r[k]=sum(list,x=>x[k])
  const ref=c.records.filter(x=>x.name==='toward')
  r.towardOnly=0
  r.otherOnly=0
  for(let j=0;j<list.length;j++){
   if(ref[j].ate&&!list[j].ate)r.towardOnly++
   if(!ref[j].ate&&list[j].ate)r.otherOnly++
  }
  stats.push(r)
 }
}
csv('observations',scenes)
csv('choices',probabilities)
csv('outcomes',stats)
const contrasts=[]
for(const first of [2001,3001]){
 const cohort=r=>r.seed>=first&&r.seed<first+24
 const subset=forks.filter(cohort)
 csv('steps-'+first,subset)
 const here=scene.filter(cohort)
 console.log('cohort',first,'decisions',sum(here,r=>r.count),'years survived',here.filter(r=>r.living).length)
 console.log('static reversals ahead',here.filter(r=>r.rows.all.opposite>r.rows.all.actual).length)
 for(const group of ['all','eat-own','eat-social','gather-own','gather-social']){
  const a=total(here.map(r=>r.rows[group]??{})),b=total(trace.filter(cohort).map(r=>r.rows[group]??{}))
  if(group==='all')console.log(group,{...a,...b})
  else console.log(group,a.selected,b.days,b.ate,b.mealSame,b.mealNear,b.stocked)
 }
 for(const view of ['toward','away','both','neither']){
  const r=total(trace.filter(cohort).map(x=>x.decisions[view]??{}))
  console.log(view,r.n,r.selected,pct(r.intact/r.n),pct(r.passive/r.n))
 }
 const group=name=>stats.filter(r=>cohort(r)&&r.name===name)
 const ctrl=group('toward')
 for(const name of ['toward','away','straight','back']){
  const g=group(name)
  if(!g.length)continue
  const totals={}
  for(const k of ['n','seen','gather','ate','energy','travel','died','towardOnly','otherOnly'])totals[k]=sum(g,r=>r[k])
  const rates=g.map(r=>r.ate/r.n)
  const diff=rates.map((p,i)=>ctrl[i].ate/ctrl[i].n-p)
  const [low,high]=boot(diff)
  const result={first,name,...totals,efficiency:totals.energy/totals.travel,
   meanSeedPct:pct(mean(rates)),towardGainPP:pct(mean(diff)),low,high,
   positive:diff.filter(x=>x>0).length,negative:diff.filter(x=>x<0).length}
  contrasts.push(result)
  console.log(JSON.stringify(result))
 }
}
csv('contrasts',contrasts)

// Forest plot of paired world-level contrasts.
const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="910" height="462" viewBox="0 0 910 462" role="img">',
 '<title>Meal rate difference between a remembered heading and each comparison</title>',
 '<rect width="910" height="462" fill="#f9f8f4"/>','<g font-family="DejaVu Sans, sans-serif" fill="#1b3440">']
const label=(x,y,t,size=15,color='#1b3440',weight=400,anchor='start')=>svg.push(
 '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+t+'</text>')
const line=(a,b,c,d,col,w=1)=>svg.push('<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+col+'" stroke-width="'+w+'"/>')
const axis=n=>510+31*n,sign=n=>(n>0?'+':'')+n.toFixed(1).replace('-','−')
label(24,36,'Does the remembered direction help a being eat?',24,'#1b3440',700)
label(24,66,'Difference in meal rates within one day, in percentage points. Each world has equal weight.',16)
label(24,110,'Comparison',15,'#485a66',600)
label(290,110,'Other direction better',14,'#485a66')
label(730,110,'Memory better',14,'#485a66',400,'end')
label(878,110,'Difference',15,'#485a66',600,'end')
for(let x=-6;x<=6;x+=2){
 line(axis(x),125,axis(x),366,x===0?'#68818b':'#d7dedd',x===0?2:1)
 label(axis(x),389,(x>0?'+':'')+x,14,'#485a66',400,'middle')
}
const labels={away:'Reverse',straight:'Continue straight',back:'Retrace path'}
for(const r of contrasts){
 if(r.name==='toward')continue
 const start=r.first===2001,col=start?'#94511e':'#086968'
 const y=({away:151,straight:248,back:318})[r.name]+(start?0:34)
 label(24,y+5,labels[r.name],15)
 label(260,y+5,start?'First':'Repeat',15,col,600,'end')
 label(878,y+5,sign(r.towardGainPP),17,col,600,'end')
 line(axis(r.low),y,axis(r.high),y,col,3)
 for(const v of [r.low,r.high])line(axis(v),y-6,axis(v),y+6,col,2)
 svg.push('<circle cx="'+axis(r.towardGainPP)+'" cy="'+y+'" r="7" fill="'+col+'"/>')
}
line(24,416,878,416,'#bacbcb')
label(24,444,'Ranges show 95% bootstrap intervals across 24 seeds per group. Path retracing was added for the repeat.',14)
writeFileSync(new URL('directions.svg',import.meta.url),[...svg,'</g></svg>'].join('\n')+'\n')

const cases=read('cases').sort((a,b)=>a.tick-b.tick||a.j-b.j||a.name.localeCompare(b.name))
assert.equal(cases.length,193*2*4)
const within=(k,n)=>Number(k>0&&k<=n)
for(const t of [445,566]){
 const record=subset=>subset.filter(x=>x.tick===t&&x.seed===3018&&x.id===24)
 const ref=record(forks)[0]
 const entries=record(cases)
 const states=new Set()
 for(let i=0;i<=192;i++){
  const g=entries.filter(x=>x.j===i)
  assert.deepEqual(g.map(x=>x.name),['away','back','straight','toward'])
  assert.equal(new Set(g.map(x=>x.rng)).size,1)
  states.add(g[0].rng)
  if(i===0)for(const r of g){
   assert.equal(within(r.meal,20),ref[r.name+'_ate'])
   assert.equal(within(r.died,20),ref[r.name+'_died'])
   assert.equal(within(r.first,20)?r.first:21,ref[r.name+'_first'])
  }
 }
 assert.equal(states.size,193)
 const alt=entries.filter(x=>x.j)
 for(const name of ['toward','away','straight','back']){
  const g=alt.filter(x=>x.name===name)
  console.log(t,name,...[20,40].map(k=>sum(g,r=>within(r.meal,k))),sum(g,r=>within(r.died,40)))
 }
 for(const k of [20,40]){
  let sole=0,onlyFail=0
  for(let i=1;i<=192;i++){
   const g=alt.filter(x=>x.j===i)
   const a=within(g.find(x=>x.name==='toward').meal,k)
   const n=sum(g,x=>within(x.meal,k))
   if(a&&n===1)sole++
   if(!a&&n===3)onlyFail++
  }
  console.log(t,k,'only success',sole,'only miss',onlyFail)
 }
}
csv('futures',cases)
