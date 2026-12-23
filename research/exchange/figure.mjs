import {decisionReplay,acts} from '../attention/engine.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const track=decisionReplay(49,452),world=new track.Model(14205,null,15),heard=[]
while(world.t<452){
 world.tick()
 if(world.t>=448){
  const b=world.beings.find(x=>x.id===49)
  heard.push([world.t,b.speaker,b.stream.at(-1)])
 }
}
const f=track.frame
assert.deepEqual(heard.map(x=>x[1]),[11,11,45,45,45])
assert.equal(heard.map(x=>x[2]).join(''),'c3c3a')
assert.ok(f.novel)
const gold='#ffce86',mint='#8bdfbc',white='#f0faf6',gray='#b2c9ca',ink='#10252d'
const t=(x,y,size,s,color=white,weight=400,align='start')=>
 '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'">'+s+'</text>'
const box=(x,y,w,h,fill,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>'
const cx=x=>265+(x-.895)*405/.020
const dec=x=>x.toFixed(5)
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 610" width="940" height="610" role="img" aria-labelledby="title desc" font-family="DejaVu Sans, sans-serif">'+
 '<title id="title">A familiar pair and a new ending</title><desc id="desc">On seed 14205, a listener heard c3 from one speaker, then c3a from another. A small shift in motor odds changed its sampled action from approaching a neighbor to seeking cover.</desc>'+
 box(0,0,940,610,ink,18)+t(34,41,15,'THE INLET     /     LISTENER #49                                          SEED 14205     ·     V15     ·     TICK 452',mint,700)+
 t(33,86,32,'A familiar pair and a new ending',white,700)+t(34,121,18,'#11 called first. Then #45 repeated the pair and added a sound new to #49.',gray)
for(const [i,[tick,speaker,code]] of heard.entries()){
 const x=34+i*171+(i>=2?22:0),color=i===4?gold:mint
 svg+=box(x,144,163,102,'#1b3540',9)+t(x+14,170,14,'#'+speaker+'   ·   '+tick,gray)+t(x+16,224,40,code,color,700)
 const n=parseInt(code,16)
 for(const [j,p] of [n>>2,n%4].entries()){
  const u=x+84+38*j
  for(let k=0;k<4;k++)svg+=box(u,222-k*12,25,6,p===k?color:'#395962',3)
 }
}
svg+=t(34,286,21,'The same draw in three replays',white,700)+t(34,315,15,'A close-up of the boundary between two adjacent actions. Each range scales with its odds.',gray)
const mark=cx(f.draw)
svg+=t(34,356,14,'FRAGMENT',gray,700)+t(700,356,14,'CHOICE',gray,700)+t(mark,356,15,'Draw '+dec(f.draw),white,700,'middle')
for(const [i,[code,label]] of [['actual','Kept'],['earlier','As of tick 449'],['fragment','Removed']].entries()){
 const row=f.cases.find(c=>c.code===code),lo=row.p[0]+row.p[1],end=lo+row.p[2]
 assert.ok(lo<.895&&end+row.p[3]>.915)
 assert.equal(row.action,acts[f.draw<end?2:3])
 const x=cx(end),y=377+i*46
 svg+=t(34,y+18,17,label)+box(265,y,x-265,22,mint)+box(x,y,670-x,22,gold)+
  t(700,y+18,17,row.action,row.action===acts[3]?gold:mint,700)
}
svg+='<path d="M'+mark+' 364v137" stroke="#071923" stroke-width="6"/><path d="M'+mark+' 364v137" stroke="white" stroke-width="2"/>'+
 box(265,524,12,12,mint,2)+t(285,535,15,'Approach another',gray)+box(498,524,12,12,gold,2)+t(519,535,15,'Seek cover',gray)+
 t(34,579,17,'Seeking cover went from 1.49% to 1.56%. This one change leaves the meaning of the call open.',white)+'</svg>\n'
const url=new URL('./call.svg',import.meta.url)
if(process.argv.includes('--check'))assert.ok(readFileSync(url,'utf8')===svg)
else writeFileSync(url,svg)
