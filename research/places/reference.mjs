// Illustrations on the familiar seed. Keep these out of the fresh cohort.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0]
const {replay,turnReplay,acts}=new Function(source+';return {replay,turnReplay,acts}')()
const seed=73421,base=replay(seed,0,12)
while(base.copy.t<173)base.step()
const rows=['seed,tick,being,arm,elapsed,at,x,y,action,energy,health,meals,death,randomSplit']
const examples=[[5,38,42,7,6],[3,133,138,0,3]]
const panels=examples.map(([id,tick,split,actual,alternative],j)=>{
  const event=base.copy.experience.recent.find(e=>e.tick===tick&&e.id===id)
  const track=turnReplay(event),trial=replay(seed,0,12,track)
  while(trial.copy.t<base.copy.t)trial.step()
  assert.ok(trial.matches(JSON.stringify(base.copy.save()),JSON.stringify(base.book)))
  assert.equal(track.split,split)
  const {paths}=track
  assert.deepEqual(paths.map(p=>p.length),[41,41])
  assert.deepEqual(paths.map(p=>p.at(-1).meals),[actual,alternative])
  assert.equal(paths[0].at(-1).death,id===3?'starvation':null)
  assert.equal(paths[1].at(-1).death,null)
  if(id===3)assert.equal(paths[0].at(-1).tick,165)
  const ends=paths.map(p=>p.at(-1))
  const all=[event,...paths.flat()]
  const limits=k=>[Math.min(...all.map(p=>p[k])),Math.max(...all.map(p=>p[k]))]
  const [x0,x1]=limits('x'),[y0,y1]=limits('y')
  const z=Math.min(276/(x1-x0),180/(y1-y0))
  const xy=p=>[Math.round(204+(p.x-(x0+x1)/2)*z),Math.round(178+(p.y-(y0+y1)/2)*z)]
  const dot=(p,r,fill)=>{const [x,y]=xy(p);return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="#13282b" stroke-width="1.7"/>'}
  const text=(x,y,s,c='#ebf4ed',size=16)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'">'+s+'</text>'
  const body=[text(25,36,'Being #'+id+'  ·  Tick '+tick,'#fff6e4',21),text(25,60,'Random states diverged at tick '+split,'#b8ccc7',15)]
  for(const [k,path] of paths.entries()){
    const color=k?'#85e3c4':'#ffcd81',end=ends[k],label=k?'B':'A'
    const route=path.slice(0,end.tick-tick+1)
    body.push('<polyline points="'+[event,...route].map(p=>xy(p).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="3.5"'+(k?' stroke-dasharray="7 5"':'')+'/>')
    for(const [elapsed,p] of route.entries()){
      rows.push([seed,tick,id,k?'alternate':'actual',elapsed,p.tick,p.x,p.y,acts[p.action],p.energy,p.hp,p.meals,p.death||'',split].join(','))
      if(p.action===5)body.push(dot(p,4.5,color))
    }
    const [x,y]=xy(end)
    body.push(dot(end,6,color),text(x+(x<xy(ends[1-k])[0]?-23:12),y+6,label,color,18))
    if(end.death)body.push(text(x-8,y+7,'×','#a12a2b',20))
    const status=end.death?'died at '+end.tick:'alive at '+end.tick
    body.push(text(25,310+27*k,label+(k?'  Alternative':'  Actual'),color),text(153,310+27*k,end.meals+' meals, '+status))
  }
  body.push(dot(event,5,'white'))
  return '<g transform="translate('+(j*410)+' 0)">'+body.join('\n')+'</g>'
})
writeFileSync(new URL('reference.csv',import.meta.url),rows.join('\n')+'\n')
writeFileSync(new URL('paths.svg',import.meta.url),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 370" font-family="system-ui, sans-serif" role="img" aria-labelledby="title desc">
<title id="title">Two turns on seed 73421</title>
<desc id="desc">In the next forty ticks, being 5 ate seven meals on the actual path and six on the alternative. Being 3 starved on its actual path and survived on the alternative. White marks each starting point. The panels use different map scales.</desc>
<rect width="820" height="370" rx="18" fill="#12282b"/>
<path d="M410 24V346" stroke="#345254"/>
${panels.join('\n')}
</svg>\n`)
