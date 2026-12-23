import {World} from '../ablation.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'

const w=new World(10111,null,12)
const ids=[4,33,28],frames=[]
while(w.t<186)w.tick()
for(let t=187;t<=196;t++){
  const actors=ids.map(id=>w.beings.find(b=>b.id===id))
  const [b,s,c]=actors
  assert.equal(c.parent,b.id)
  if(t===187){assert.equal(b.contacts?.[s.id],undefined);assert.equal(b.contacts[c.id].n,14)}
  const points=actors.map(o=>({x:(o.x-30)*42,y:(o.y-11.6)*42,
    distance:Math.hypot(o.x-b.x,o.y-b.y),id:o.id}))
  w.tick()
  const target=b.attention
  if(t===187||t===196){
    assert.equal(b.action,2)
    assert.equal(target,t===187?33:28)
    for(const o of points.slice(1)){
      assert.ok(o.distance<=(w.precip?4:6))
      assert.ok(w.visible(b.px,b.py,30+o.x/42,11.6+o.y/42))
    }
  }
  frames.push({t,points,target})
}
const muted='#b7ced2',ink='#f4f4e9',gold='#ffc277',aqua='#7fe0ce',bg='#0d2029'
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="637" viewBox="0 0 1120 637" font-family="DejaVu Sans,sans-serif">
<title>Who could being 4 approach?</title>
<desc>At tick 187 the nearest visible individual was stranger 33. At tick 196 it was offspring 28. Both were in range at both moments. The task targets the nearest individual automatically.</desc>
<rect width="1120" height="637" fill="${bg}"/>`]
function label(x,y,msg,size,fill=ink,weight=400,anchor='start'){
  svg.push(`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${msg}</text>`)
}
const pt=o=>o.x.toFixed(2)+' '+o.y.toFixed(2)
label(36,38,'THE INLET     /     SEED 10111     /     V12',15,aqua,700)
label(36,80,'Who could #4 approach?',33,ink,700)
label(36,110,'Both neighbors were in sight. The approach action always targeted the nearest one.',19,muted)
for(const [n,x] of [[0,36],[9,580]]){
  const {t,points,target}=frames[n]
  svg.push(`<g transform="translate(${x},134)">`)
  label(0,19,'Tick '+t,20,ink,700)
  label(504,19,'Target   #'+target,18,gold,700,'end')
  svg.push('<g transform="translate(0,38)"><rect width="504" height="357" rx="8" fill="#153540"/>')
  for(const o of points.slice(1)){
    const active=target===o.id
    svg.push(`<path d="M${pt(points[0])}L${pt(o)}" fill="none" stroke="${active?gold:muted}" stroke-width="${active?3.5:1.6}" ${active?'':'stroke-dasharray="6 6"'}/>`)
  }
  for(const [i,o] of points.entries()){
    const fill=i===0?aqua:target===o.id?gold:muted
    if(n){
      const trail=frames.map(f=>pt(f.points[i])).join('L')
      svg.push(`<path d="M${trail}" stroke="${fill}" stroke-width="2" opacity=".42" fill="none"/>`)
      for(const f of frames.slice(0,-1)){
        const v=f.points[i]
        svg.push(`<circle cx="${v.x.toFixed(2)}" cy="${v.y.toFixed(2)}" r="3" fill="${fill}" opacity=".65"/>`)
      }
    }
    const caption=i===0?'#4':i===1?'#33':'#28'
    svg.push(`<circle cx="${o.x}" cy="${o.y}" r="21" fill="${fill}" stroke="${bg}" stroke-width="3"/>`)
    label(o.x,o.y+5,caption,15,bg,700,'middle')
  }
  svg.push('<path d="M20 322v7h42v-7" stroke="#b7ced2" fill="none" stroke-width="2"/>')
  label(73,334,'1 unit',14,muted)
  svg.push('</g>')
  for(const [i,word] of [[1,'#33   ·   Stranger at first sight'],[2,'#28   ·   Offspring of #4']]){
    const o=points[i],y=395+i*31,ink=o.id===target?gold:muted
    label(0,y,word,17,ink)
    label(504,y,o.distance.toFixed(2)+' units',17,ink,700,'end')
  }
  svg.push('</g>')
}
label(36,624,'The gold line shows the selected neighbor. Dots trace the preceding nine steps at the same scale.',16,muted)
svg.push('</svg>')
const out=svg.join('\n')+'\n',file=new URL('neighbors.svg',import.meta.url)
if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8'),out)
else writeFileSync(file,out)
