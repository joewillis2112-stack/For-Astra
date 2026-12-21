// Observer-only standard trip. Both rays start from this body at this tick.
// A fractional last stride stops at the edge of the remembered area.
export function travel(w,b,p,radius,heat){
  const dx=p.x-b.x,dy=p.y-b.y,len=Math.hypot(dx,dy)
  let covered=0,charge=0,wet=b.wet,cold=b.cold,time=0,water=0
  while(covered<radius-1.2-1e-10){
    const l=w.location(b.x+dx*covered/len,b.y+dy*covered/len)
    const speed=(l.water?.18:.46)*(1-.5*l.h)*(b.hp/200+.5)
    const fraction=Math.min(1,(radius-1.2-covered)/speed)
    const clamp=u=>Math.min(1,Math.max(0,u))
    wet=l.water?1:clamp(wet+(w.precip&&!l.cave?.12:heat?-.25:-.035))
    const exposure=clamp((16-w.temp+24*l.h)/30+wet*.55-(l.cave?.55:0)-(heat?1.2:0))
    cold=clamp(cold*.87+.13*exposure)
    charge+=fraction*(.14+.24+.34*cold+.004*b.net.length)
    if(l.water)water+=fraction
    time+=fraction
    covered+=fraction*speed
  }
  return {charge,time,water}
}
export function match(w,b,place,heat){
  const a=place.p,da=place.distance
  if(da<2||da>6||place.contenders<2)return
  const tau=20*(3+12*b.g[1])
  let c,dc,delta=Infinity
  for(const q of b.sites){
    if(q===a||!q.local&&!a.local)continue
    const db=Math.hypot(q.x-b.x,q.y-b.y),gap=Math.abs(db-da)
    if(db<2||db>6||gap>.1||gap>=delta)continue
    if((a.x-b.x)*(q.x-b.x)+(a.y-b.y)*(q.y-b.y)>.5*da*db)continue
    c=q;dc=db;delta=gap
  }
  if(!c)return
  const radius=(da+dc)/2,va=place.value,vb=w.placeValue(b,c)
  const sa=place.strength,sb=c.strength*Math.exp(-(w.t-c.at)/tau)
  const pref=Math.sign(sa*Math.exp(2*va)-sb*Math.exp(2*vb)),plain=Math.sign(sa-sb)
  const left=travel(w,b,a,radius,heat),right=travel(w,b,c,radius,heat)
  const native=travel(w,b,c,dc,heat).charge-travel(w,b,a,da,heat).charge
  const diff=right.charge-left.charge
  return {seed:w.seed,being:b.id,tick:w.t,x:b.x,y:b.y,
    ax:a.x,ay:a.y,bx:c.x,by:c.y,atA:a.at,atB:c.at,actA:a.act,actB:c.act,
    da,db:dc,va,vb,sa,sb,pref,plain,chargeA:left.charge,chargeB:right.charge,
    wetA:left.water,wetB:right.water,saving:diff*pref,neutral:diff*plain,native,
    gain:diff*(pref-plain),timeSaved:(right.time-left.time)*pref}
}
