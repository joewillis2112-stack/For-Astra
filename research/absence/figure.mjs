// Draw directly from the exported steps. Coordinates use the island's y-down convention.
import {readFileSync,writeFileSync} from 'node:fs'
import {World} from '../attention/engine.mjs'
import {summarize} from './observe.mjs'
import assert from 'node:assert/strict'
const file=name=>new URL(name,import.meta.url)
const {episode:g,version,seed}=JSON.parse(readFileSync(file('being-31.json')))
const p=g.path,a=p[0],b=p.at(-1),r=summarize(seed,g),world=new World(seed,null,version)
const gold='#f8c881',mint='#82e1be',grey='#b3ceca',white='#f7f2df',ink='#102729'
const buf=[],add=s=>buf.push(s)
const txt=(x,y,label,size=18,color=grey,attr='')=>add(`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${attr}>${label}</text>`)
const line=(d,color,width=1,attr='')=>add(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${attr}/>`)
const point=(x,y,r,color)=>add(`<circle cx="${x}" cy="${y}" r="${r}" stroke="${ink}" stroke-width="1.7" fill="${color}"/>`)
const round=x=>Math.round(x*10)/10,x=v=>round(247+28*(v-11.5)),y=v=>round(327+28*(v-10))
const X=v=>round(546+503*(v-169)/247),Y=v=>round(357-v*1.43)
const end='text-anchor="end"',bold='font-weight="bold"'
add(`<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="634" viewBox="0 0 1100 634" font-family="DejaVu Sans, sans-serif" role="img" aria-labelledby="title desc">
<title id="title">247 ticks outside everyone's view</title>
<desc id="desc">Being 31 followed a winding route along the coast. Its energy climbed with repeated meals, then fell at birth. Only the newborn could see it at tick 417.</desc>
<rect width="1100" height="634" fill="#0c2126" rx="14"/>
<clipPath id="map"><rect x="36" y="128" width="422" height="404" rx="8"/></clipPath>`)
txt(36,40,`THE INLET   /   SEED ${seed}    ·    V${version}`,16,mint,bold+' letter-spacing="2"')
txt(1060,40,'BEING  #31',16,grey,end+' letter-spacing="2"')
txt(34,95,`${p.length} ticks beyond anyone’s sight`,38,white,'font-family="Georgia, DejaVu Serif, serif"')
add('<g clip-path="url(#map)"><rect x="36" y="128" width="422" height="404" fill="#213f39"/>')
// Height contours, sampled at four-pixel spacing with linear interpolation.
const cols=108,rows=104
const z=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>world.location(11.5+(36+4*i-247)/28,10+(128+4*j-327)/28).h))
for(const level of [-.15,-.08,0,.04,.1,.16,.22,.28,.34,.4,.46,.52]){
 let d=''
 for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
  const h=[z[j][i],z[j][i+1],z[j+1][i+1],z[j+1][i]],cell=[[0,0],[1,0],[1,1],[0,1]]
  let n=0
  for(let k=0;k<4;k++){
   const l=(k+1)%4
   if((h[k]<level)===(h[l]<level))continue
   const t=(level-h[k])/(h[l]-h[k])
   const v=cell[k].map((a,b)=>round([36,128][b]+4*([i,j][b]+a+(cell[l][b]-a)*t)))
   d+=(n++%2?'L':'M')+v.join(' ')
  }
 }
 if(d)line(d,level===0?'#8ec4c6':level<0?'#427885':'#426257',level===0?2:.95)
}
const route='M'+x(a.x0)+' '+y(a.y0)+p.map(t=>'L'+x(t.x)+' '+y(t.y)).join('')
for(const [color,w] of [[ink,7],[gold,3]])line(route,color,w,'stroke-linejoin="round"')
for(const t of p.filter(t=>t.action===5))point(x(t.x),y(t.y),5.4,mint)
point(x(a.x0),y(a.y0),6.5,white)
point(x(b.x),y(b.y),9,gold)
line(`M${x(a.x0)-9} ${y(a.y0)}h-34`,white,1.5)
txt(x(a.x0)-51,y(a.y0)+6,'Start',17,white,end)
line(`M${x(b.x)+12} ${y(b.y)}h32`,gold,1.5)
txt(x(b.x)+50,y(b.y)+6,'Birth',17,gold,bold)
line('M55 495v5h56v-5',white,2)
txt(55,487,'2 units',14,white)
add('</g>')
txt(498,149,'Energy',22,white,bold)
point(920,143,5.4,mint)
txt(937,149,r.meals+' meals',18,mint)
for(const e of [0,50,100]){
 txt(529,Y(e)+6,e,15,grey,end)
 line('M546 '+Y(e)+'H1050','#3d585b')
}
line('M'+X(a.tick-1)+' '+Y(a.e0)+p.map(t=>'L'+X(t.tick)+' '+Y(t.energy)).join(''),gold,2.8)
for(const t of p.filter(t=>t.action===5))point(X(t.tick),Y(t.energy),4.4,mint)
point(X(b.tick),Y(b.energy),5.4,gold)
txt(1033,270,b.energy.toFixed(1)+' at birth',16,gold,end)
for(const tick of [170,230,290,350,416])txt(X(tick),386,tick,15,grey,'text-anchor="middle"')
txt(498,436,'Calls heard',20,white,bold)
txt(1060,436,r.input+' ticks',18,mint,end)
line('M546 468H1049','#416063')
for(const t of p.filter(t=>t.heard))line('M'+X(t.tick)+' 455v26',mint,1.5)
txt(498,517,`${r.length.toFixed(2)} units traveled   ·   ${r.displacement.toFixed(2)} from the start`,18,grey)
line('M36 555H1064','#3b5658')
txt(36,599,`At tick ${g.after.tick}, the only witness was #${b.child}, born one tick earlier.`,22,white)
add('</svg>')
const out=buf.join('\n')+'\n'
if(process.argv.includes('--check'))assert.ok(readFileSync(file('journey.svg'),'utf8')===out)
else writeFileSync(file('journey.svg'),out)
