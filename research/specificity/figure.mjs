// Three recorded decisions of #12. The point positions and radius use the
// same spatial scale in all three panels. Do not interpolate between ticks.
import assert from 'node:assert/strict'
export function draw(cases){
  const gold='#ffcf82',mint='#8ae4c6',ivory='#f8f7ee',dim='#bbd0cd'
  const text=(x,y,s,color=ivory,size=17,weight=400)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'">'+s+'</text>'
  const dot=(x,y,r,fill,stroke,width=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
  const panels=['Same spot, two events','Still on the way','The exact event'].map((title,i)=>{
    const tick=[34,44,48][i]
    const r=cases.find(v=>v.seed===7101&&v.being===12&&v.tick===tick)
    assert.equal(r.arm,['samePoint','enRoute','exact'][i])
    const x=161,y=198,z=76,px=x+z*(r.x-r.chosenX),py=y+z*(r.y-r.chosenY)
    const qx=x+z*(r.scoredX-r.chosenX),qy=y+z*(r.scoredY-r.chosenY)
    return '<g transform="translate('+(12+i*324)+' 0)">'+[
      '<rect x="5" y="14" width="312" height="386" rx="16" fill="#17383c"/>',
      text(24,45,'Tick '+tick,dim,16),text(24,75,title,ivory,21,600),
      dot(x,y,z*1.2,'#243f40','#b29865',1.5),
      '<path d="M'+px+' '+py+'L'+x+' '+y+'" stroke="'+gold+'" stroke-width="2" stroke-dasharray="4 4"/>',
      dot(px,py,7,ivory,'#0a2025'),dot(qx,qy,12,'none',mint,3),dot(x,y,6,gold,'#0b2328'),
      text(24,334,'Aimed for',gold),text(131,334,r.chosenKind+' · tick '+r.chosenAt),
      text(24,368,'Scored',mint),text(131,368,r.scoredKind+' · tick '+r.scoredAt)
    ].join('\n')+'</g>'
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="996" height="466" viewBox="0 0 996 466" font-family="DejaVu Sans, sans-serif" role="img" aria-labelledby="title desc">
<title id="title">Seed 7101 · Being 12 at three different re-entries</title>
<desc id="desc">At tick 34, the observer and being selected different memories at the same location. At 44 the intended location was still out of reach. At 48 both selected the same memory.</desc>
<rect width="996" height="466" rx="18" fill="#0c242a"/>
${panels.join('\n')}
${dot(44,433,7,ivory,'#0a2025')}${text(63,439,'Being #12')}
${dot(232,433,6,gold,gold)}${text(253,439,'Intended memory')}
${dot(481,433,10,'none',mint,3)}${text(503,439,'Scored memory')}
${dot(718,433,12,'#243f40','#b29865',1.5)}${text(741,439,'1.2-unit target area')}
</svg>\n`
}
