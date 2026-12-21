import {World,W,H} from './island.mjs'
import {output,survey,types} from './terrain.mjs'
import {readFileSync} from 'node:fs'

const ocean='#15384c',ink='#f7f1d9',muted='#aec5c6',accent='#ffbc79'
const palette=[ocean,'#56bbcd','#448bb0','#ead7a6','#9fbd72','#367862','#d49f63','#918580','#423a4b']
const colors=Object.fromEntries(types.map((k,i)=>[k,palette[i]]))
const svg=[]
const text=(x,y,s,size,color=ink,weight=400)=>svg.push(`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}">${s}</text>`)
const dot=(x,y)=>svg.push(`<circle cx="${x}" cy="${y}" r="4.2" stroke="#182632" stroke-width="1.8" fill="#fff"/>`)
function panel(seed,i,title){
  const w=new World(seed),res=7,width=W*res,height=H*res,info=survey(seed)
  svg.push(`<g transform="translate(${28+i*388},0)">`)
  text(0,113,title,19,ink,600)
  text(0,137,'Seed '+seed,15,muted)
  svg.push(`<g transform="translate(0,154)"><rect width="${width}" height="${height}" fill="${ocean}"/>`)
  const d=Object.fromEntries(types.map(k=>[k,[]]))
  for(let y=0;y<height;y++){
    let start=0,last='Inlet'
    for(let x=0;x<=width;x++){
      const k=x===width?'Inlet':w.location((x+.5)/res,(y+.5)/res).biome
      if(k===last)continue
      if(last!=='Inlet')d[last].push('M'+start+' '+y+'H'+x)
      start=x;last=k
    }
  }
  svg.push('<g transform="translate(0,.5)" shape-rendering="crispEdges">')
  for(const k of types)if(d[k].length)svg.push(`<path stroke="${colors[k]}" d="${d[k].join('')}"/>`)
  svg.push('</g>')
  for(const b of w.beings)dot((b.x*res).toFixed(2),(b.y*res).toFixed(2))
  svg.push('</g>')
  text(0,452,info.Grove.toFixed(1)+'% grove',21,accent,600)
  text(0,479,info.land.toFixed(1)+'% land    ·    '+info.caves+' caves    ·    '+info.ore+' mineral sites',15,muted)
  svg.push('</g>')
}
const rows=readFileSync(new URL('terrain.csv',import.meta.url),'utf8').trim().split('\n')
const k=rows[0].split(',').indexOf('Grove')
const order=rows.slice(2).map(s=>s.split(',')).sort((a,b)=>+a[k]-b[k])
svg.push(`<svg xmlns="http://www.w3.org/2000/svg" width="1196" height="586" viewBox="0 0 1196 586" font-family="DejaVu Sans,sans-serif">
<title>Three islands at the same scale</title>
<desc>Starting locations of 18 founders on the reference island and the least and most wooded of 32 fresh worlds. All maps measure 52 by 38 simulation units.</desc>
<rect width="1196" height="586" fill="#0e202b"/>`)
text(28,42,'The Inlet',30,ink,700)
text(28,71,'Each map spans 52 × 38 units. The outer maps show the extremes of grove coverage in 32 fresh worlds.',17,muted)
panel(+order[0][0],0,'Least wooded')
panel(73421,1,'Starter island')
panel(+order.at(-1)[0],2,'Most wooded')
svg.push('<path d="M28 502H1168" stroke="#345360"/>')
dot(36,530);text(51,535,'Founder',15)
let x=153
for(const t of types){
  svg.push(`<rect x="${x}" y="522" width="15" height="15" rx="2" fill="${colors[t]}" stroke="#799191" stroke-width=".6"/>`)
  text(x+23,535,t,15)
  x+=t.length*9+59
}
text(28,566,'White dots mark the 18 starting positions. Nearby dots can overlap. Percentages use the whole map, including water.',14,muted)
svg.push('</svg>')
output('islands.svg',svg.join('\n')+'\n')
