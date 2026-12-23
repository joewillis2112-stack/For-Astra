import {foodReplay,focusReplay,replay,acts} from '../attention/engine.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const seed=13009,ledger=foodReplay(),run=replay(seed,0,14,ledger)
while(run.copy.t<153)run.step()
const item=ledger.offers.find(r=>r.number===308),e=item.end
const track=focusReplay(e),check=replay(seed,0,14,track)
while(check.copy.t<run.copy.t)check.step()
assert.ok(check.matches(JSON.stringify(run.copy.save()),JSON.stringify(run.book)))
const [a,b]=track.paths
const i=a.findIndex((p,k)=>p.attention!==b[k].attention||p.action!==b[k].action)
assert.deepEqual([e.id,item.fish,e.clue.who,item.last.id,e.watched,i,a[i].attention,b[i].attention,a[i].action,b[i].action],
 [29,true,21,21,17,5,21,17,6,2])
const dark='#0b202b',gold='#ffca83',mint='#7de0c4',white='#f2f5ec',dim='#afc5cc',line='#35525e'
const out=['<svg xmlns="http://www.w3.org/2000/svg" width="980" height="608" viewBox="0 0 980 608" font-family="DejaVu Sans, sans-serif">',
 '<title>Who gave #29 the fish?</title><desc>The eater watched #17 but only #21 was within transfer range. Five ticks later, #29 watched #21 and rested. Without the attention update it watched and approached #17.</desc>']
function rect(x,y,w,h,c,r=0){out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`)}
function text(x,y,s,size=18,color=white,bold=400,align='start'){
 out.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${bold}" text-anchor="${align}">${s}</text>`)
}
const path=(x,y,x1,y1,color,width=1,dash='none')=>out.push(`<path d="M${x} ${y} L${x1} ${y1}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round"/>`)
const circle=(x,y,r,fill,stroke=dark,dash='none')=>out.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="${dash}"/>`)
rect(0,0,980,608,dark,20)
text(36,42,'THE INLET    /    FOOD MEMORY     V14',15,mint,700)
text(944,42,'SEED '+seed+'    /    ITEM '+item.number,15,dim,700,'end')
text(34,94,'Who gave #29 the fish?',40,white,700)
text(36,132,'#'+e.id+' was watching #'+e.watched+' while eating. Only #'+e.clue.who+' was close enough to pass the fish.',20)
path(36,158,944,158,line)
path(473,182,473,520,line)
text(36,198,'TICK '+e.tick+'    /    THE MEAL',16,dim,700)
text(501,198,'TICK '+a[i].tick+'    /    FIVE TICKS LATER',16,dim,700)
const x=228,y=417,z=64,pos=q=>[Math.round(x+(q.x-e.x)*z),Math.round(y+(q.y-e.y)*z)]
circle(x,y,z*Math.SQRT2,'#12343b',line,'5 6')
for(const q of e.event.options.filter(q=>q.id)){
 const [u,v]=pos(q),watched=q.id===e.watched,sender=q.id===e.clue.who
 const color=watched?gold:sender?mint:dim
 if(watched)path(x,y,u,v,color,2.5,'4 7')
 if(sender)path(x,y,u,v,color,4)
 circle(u,v,watched||sender?9:6,color)
 const left=q.id===27||q.id===2
 text(u+(left?-15:15),v+6,'#'+q.id,18,color,700,left?'end':'start')
}
circle(x,y,9,white)
text(x-15,y+5,'#'+e.id,18,white,700,'end')
text(424,278,'Watched',16,gold,400,'end')
text(x+16,y+53,'Giver',16,mint)
text(36,302,'Transfer',16,dim)
text(36,322,'range',16,dim)
path(111,317,160,354,line,2)
for(const [index,p] of [a[i],b[i]].entries()){
 const color=index?mint:gold,top=225+145*index
 rect(500,top,444,127,'#112f3a',12)
 rect(500,top+11,4,105,color,2)
 text(523,top+32,index?'Meal update removed':'Recorded history',18,color,700)
 text(523,top+70,'Watched #'+p.attention+'  ·  '+(p.action===2?'Approached #'+p.attention:p.action===6?'Rested':acts[p.action]),22,white,700)
 text(523,top+103,index?'The same fish was eaten at tick '+e.tick+'.':'The giver was already within one unit.',17,dim)
}
path(36,541,944,541,line)
text(36,580,'The attention update changed which actions were available. Both copies kept learning.',18,white)
out.push('</svg>','')
const file=new URL('fish.svg',import.meta.url),svg=out.join('\n')
if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8'),svg)
else writeFileSync(file,svg)
