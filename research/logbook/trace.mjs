// Optional independent audit of the ordinary replay. Only read completed
// ticks, including actors removed from the living population on this tick.
import assert from 'node:assert/strict'
import {writeSync} from 'node:fs'

export function auditTick(w,fd){
  const order=w.beings,n=order.length,{places:p,searches:s,voices:v,listening:l,thermal:h}=w
  const prev=[l.partial,v.changed,p.distinct,s.changed,h.caught]
  const last=p.recent[0]
  w.tick()
  const before=order.slice(0,n) // original array was shuffled in place before the survival filter
  const take=(list,n)=>{
    assert.ok(n<=list.length,'A bounded engine record overflowed within a tick')
    return list.slice(0,n)
  }
  const place=[]
  for(const r of p.recent){
    if(r===last)break
    if(r.distinct)place.push([r.id,r.source,r.at])
  }
  assert.equal(place.length,p.distinct-prev[2])
  const heat=h.caught===prev[4]?[]:Object.values(h.nodes)
    .filter(n=>n.kind==='carried'&&n.ignited===w.t).map(n=>[n.who,n.id,n.placed])
  assert.equal(heat.length,h.caught-prev[4])
  const tick={tick:w.t,living:w.beings.length,
    born:w.beings.filter(b=>b.age===0).map(b=>[b.parent,b.id,b.gen]),
    dead:before.filter(b=>b.hp<=0||b.age>=b.life).map(b=>[b.id,b.parent]),
    partial:take(l.mixed,l.partial-prev[0]).map(e=>[e.id,e.speaker,e.stream,e.fragment,e.newTone,e.a,e.alone]),
    forecast:take(v.effects,v.changed-prev[1]).map(e=>[e.id,e.speaker,e.at,e.a,e.without]),
    reunion:take(s.probes,s.changed-prev[3]).map(e=>[e.id,e.other,e.step]),
    delayed:before.flatMap(b=>b.lastRecall?.t===w.t?[[b.id,b.lastRecall.source,b.lastRecall.delay,b.lastRecall.chain]]:[]),
    place,heat,
    // Compact rows keep the audit baseline small. No private weights or save dumps.
    decisions:before.map(b=>[b.id,b.action,b.tone,b.stream||'',b.speaker||0,b.attention||0,b.gen])}
  writeSync(fd,JSON.stringify(tick)+'\n')
}
