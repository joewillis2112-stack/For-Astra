import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'

const file=s=>new URL(s,import.meta.url)
const [header,...lines]=readFileSync(file('summary.csv'),'utf8').trim().split('\n')
const data=lines.map(l=>Object.fromEntries(l.split(',').map((v,j)=>[header.split(',')[j],v])))
const arms=[
 ['both','Both family signals'],['bonus','Sharing bonus only'],['cue','Neural cue only'],
 ['neither','Neither signal'],['neutral','No signals or +1']
]
const paper='#102329',white='#f8f3df',ice='#a8c3c5',mint='#85ddbf',gold='#ffd08b'
const text=(x,y,t,size=18,color=white,weight=400,align='start')=>
 `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${align}">${t}</text>`
const rect=(x,y,w,h,color,rx=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${rx}"/>`
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="820" height="520" viewBox="0 0 820 520" role="img" aria-labelledby="title desc">
<title id="title">Two-way meals under five sharing rules</title>
<desc id="desc">The same twelve island seeds ran for a year under each rule. Each row counts pairs of distinct meals consumed in opposite directions, split by batch.</desc>
<g font-family="DejaVu Sans, sans-serif">`
svg+=rect(0,0,820,520,paper,19)
svg+=text(36,44,'THE INLET    /    12 ISLANDS    /    1 YEAR EACH',15,mint,600)
svg+=text(34,92,'When food traveled both ways',34,white,700)
svg+=text(36,126,'Each exchange required two different items, both eaten.',20,ice)
svg+=rect(36,153,14,14,gold)+text(61,166,'First six islands',16)
svg+=rect(247,153,14,14,mint)+text(272,166,'Next six islands',16)
svg+=text(782,166,'Exchanges',16,ice,400,'end')
const unit=7.6
for(const [i,[arm,label]] of arms.entries()){
 const y=204+48*i
 const counts=['first','second'].map(batch=>+data.find(r=>r.arm===arm&&r.batch===batch&&r.line==='all').completed)
 const [a,b]=counts
 svg+=text(36,y+14,label,19)
 svg+=rect(271,y-4,417,21,'#233c40',2)
 if(a)svg+=rect(271,y-4,a*unit,21,gold,1)
 if(b)svg+=rect(271+a*unit,y-4,b*unit,21,mint,1)
 svg+=text(782,y+15,a+b,23,white,700,'end')
}
svg+=text(36,460,'The final row also removed the fixed +1 for sharing.',18,ice)
svg+=text(36,490,'All five rules allowed sharing. An exchange alone cannot show intent.',18,ice)
svg+='</g>\n</svg>\n'
if(process.argv.includes('--check'))assert.equal(readFileSync(file('meals.svg'),'utf8'),svg)
else writeFileSync(file('meals.svg'),svg)
