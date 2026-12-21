// Two of the 33 natural decisions, illustrated at the first checkpoint.
export function figure(cases,acts){
  const cream='#f1f6ed',gold='#ffd28a',green='#89e3c3',dim='#bbd1cd'
  const label=(x,y,msg,color=cream,size=17)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'">'+msg+'</text>'
  const dot=([x,y],radius,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+radius+'" fill="'+color+'" stroke="#112a31" stroke-width="2"/>'
  const panel=(r,index)=>{
    const lines=r.paths.map(path=>path.slice(0,20))
    const pts=[r.start,...lines.flat()]
    const bounds=[0,1].map(i=>[Math.min(r.target[i]-1.2,...pts.map(p=>p[i])),Math.max(r.target[i]+1.2,...pts.map(p=>p[i]))])
    const z=Math.min(350/(bounds[0][1]-bounds[0][0]),200/(bounds[1][1]-bounds[1][0]))
    const map=p=>bounds.map(([a,b],i)=>Math.round((i?184:220)+(p[i]-(a+b)/2)*z))
    const [tx,ty]=map(r.target)
    const parts=[label(24,32,'Seed '+r.seed+'  /  Tick '+r.tick,dim,16),
      label(24,63,'Being #'+r.being+' reached the target',cream,21),
      '<circle cx="'+tx+'" cy="'+ty+'" r="'+1.2*z+'" fill="#30474a" stroke="#95acac"/>',dot([tx,ty],4,dim)]
    for(const [i,line] of lines.entries()){
      const color=i?green:gold,meals=line.filter(p=>p[2]===5).length
      parts.push('<polyline points="'+[r.start,...line].map(p=>map(p).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" '+(i?'stroke-dasharray="7 7"':'')+'/>',
        dot(map(line.at(-1)),7,color),label(24,321+i*30,acts[line[0][2]],color),label(255,321+i*30,meals+(meals===1?' meal':' meals'),color))
    }
    parts.push(dot(map(r.start),5,'white'))
    return '<g transform="translate('+index*425+' 0)">'+parts.join('\n')+'</g>'
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="865" height="378" viewBox="0 0 865 378" font-family="DejaVu Sans, sans-serif" role="img" aria-labelledby="title desc">
<title id="title">Same choice, different outcomes after twenty ticks</title>
<desc id="desc">Being 57 ate once after starting a return and three times after approaching mineral. Being 73 ate once after returning and zero times after approaching mineral. The white point marks the start and the circle marks the destination.</desc>
<rect width="865" height="378" rx="18" fill="#112a31"/>
<path d="M425 24V354" stroke="#3a5559"/>
${panel(cases.find(r=>r.seed===8104&&r.tick===1381),0)}
${panel(cases.find(r=>r.seed===8109&&r.tick===1061),1)}
</svg>\n`
}
