import {World,census,focusReplay,replay,acts} from './engine.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const w=new World(73421,null,13),book=census(w)
while(w.t<137)w.tick(book)
const e=w.attending.turnsLog.find(q=>q.tick===97&&q.id===13)
const track=focusReplay(e),trial=replay(w.seed,0,13,track)
while(trial.copy.t<w.t)trial.step()
assert.ok(trial.matches(JSON.stringify(w.save()),JSON.stringify(book)))
const [a,b]=track.paths.map(path=>path[0])
const [actual,alternative,none]=[e.selected,e.neutral,0].map(id=>e.options.find(q=>q.id===id))
assert.deepEqual([actual.id,alternative.id,e.shared,e.options.length],[8,21,21,3])
assert.ok([a,b].every(q=>acts[q.action]==='Approach another'))
const gold='#ffca83',mint='#7de0c4',white='#f2f5ec',muted='#afc5cc',rule='#35525e',dark='#0b202b'
const parts=['<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="570" viewBox="0 0 1024 570" font-family="DejaVu Sans, sans-serif">',
 '<title>Being #13 approaches #8 with learned attention and #21 with equal chances</title>',
 '<desc>Map of the same choice replayed twice. Rings show the neighbors. Solid dots show where each first step ended. The bars show the chances under learned attention.</desc>']
const r=n=>+n.toFixed(2)
const rect=(x,y,width,height,fill,rx=0)=>parts.push(`<rect x="${x}" y="${y}" width="${r(width)}" height="${height}" rx="${rx}" fill="${fill}"/>`)
const label=(x,y,s,size=18,fill=white,weight=400,anchor='start')=>parts.push(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${s}</text>`)
const line=(x,y,X,Y,stroke,width=1,dash='none')=>parts.push(`<path d="M${x},${y} L${X},${Y}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round"/>`)
const circle=(x,y,rad,fill,stroke=fill)=>parts.push(`<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`)
rect(0,0,1024,570,dark,18)
label(40,44,'THE INLET    /    ATTENTION     +     V13',15,mint,700)
label(984,44,`SEED ${w.seed}     /     TICK ${e.tick}`,15,muted,700,'end')
label(38,96,'One approach, two directions',39,white,700)
line(40,122,984,122,rule)
line(492,149,492,488,rule)
const z=79,x=109,y=362,pos=q=>[r(x+(q.x-e.x)*z),r(y+(q.y-e.y)*z)]
for(const [target,step,color] of [[actual,a,gold],[alternative,b,mint]]){
 const [u,v]=pos(target)
 line(x,y,u,v,color,2,'2 7')
 line(x,y,...pos(step),color,5)
 circle(...pos(step),4,color)
 circle(u,v,10,dark,color)
 label(u+20,v+7,'#'+target.id,21,color,700)
}
circle(x,y,7,white)
label(x-17,y+6,'#'+e.id,19,white,700,'end')
label(40,165,'First step of #'+e.id,21,white,700)
label(40,194,'The rings mark neighbors.',16,muted)
label(40,218,'The dots mark step endings.',16,muted)
line(359,474,359+z,474,muted,2)
label(399,460,'1 unit',15,muted,400,'middle')
label(528,165,'Chance of watching',21,white,700)
const left=622,length=272,scale=length/.5
for(const [i,o] of [actual,alternative,none].entries()){
 const top=202+49*i,color=i===2?muted:i?mint:gold
 label(529,top+15,o.id?'#'+o.id:'Nobody',17,color,700)
 rect(left,top,length,16,'#203d48',5)
 rect(left,top,scale*o.p,16,color,5)
 label(984,top+15,(o.p*100).toFixed(1)+'%',17,color,700,'end')
}
const baseline=r(left+scale/e.options.length)
line(baseline,189,baseline,332,white,2,'3 5')
label(baseline,356,'Equal chances · '+(100/e.options.length).toFixed(1)+'%',16,muted,400,'middle')
line(528,379,984,379,rule)
label(528,416,'Learned scores',18,gold,700)
label(984,416,'Approach #'+a.attention,19,gold,700,'end')
label(528,451,'Equal scores',18,mint,700)
label(984,451,'Approach #'+b.attention,19,mint,700,'end')
label(528,483,'The same random draws were used in both cases.',16,muted)
line(40,509,984,509,rule)
label(40,546,`#${e.id} had watched #${actual.id} ${actual.prior} times and #${alternative.id} ${alternative.prior} times. Removing only the individual scores also picked #${e.shared}.`,17,white)
parts.push('</svg>','')
const file=new URL('decision.svg',import.meta.url),svg=parts.join('\n')
if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8'),svg)
else writeFileSync(file,svg)
