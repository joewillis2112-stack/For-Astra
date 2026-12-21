import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const source=readFileSync(new URL('../../index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0]
export const {W,H,World,traits,ground}=new Function(source+';return {W,H,World,traits,ground}')()
export function terrain(seed=73421,res=16){
  const w=new World(seed),area={},sites={}
  for(let j=0;j<H*res;j++)for(let i=0;i<W*res;i++){
    const p=w.location((i+.5)/res,(j+.5)/res)
    area[p.biome]=(area[p.biome]||0)+1
  }
  const cells=W*H*res**2
  for(const key in area)area[key]=+(area[key]/cells*100).toFixed(4)
  for(const p of w.land)sites[p.biome]=(sites[p.biome]||0)+1
  return {seed,width:W,height:H,res,area,sites,points:w.land.length,
    caveSites:w.land.filter(p=>p.cave).length,oreSites:w.land.filter(p=>p.ore).length}
}
export function population(version,seed=73421){
  const w=new World(seed,null,version)
  const snapshots=[],tones=new Set(),speakers=new Set(),pairs=new Set()
  let calls=0,peak=w.beings.length,peakTick=0,deepest=0
  const census=()=>{
    const living=w.beings.length
    const roots=[...new Set(w.beings.map(b=>b.root))]
    const counts=roots.map(id=>w.beings.filter(b=>b.root===id).length)
    const ranges=traits.map((trait,k)=>{
      const g=w.beings.map(b=>b.g[k])
      return {trait,min:Math.min(...g),max:Math.max(...g),mean:g.reduce((a,b)=>a+b,0)/living}
    })
    snapshots.push({tick:w.t,living,roots:roots.length,largest:Math.max(...counts),deepest,births:w.serial-w.founders,
      deaths:w.deaths,calls,tones:tones.size,pairs:pairs.size,speakers:speakers.size,ranges})
  }
  census()
  while(w.t<1600&&w.beings.length){
    const before=w.beings.slice()
    const old=new Map(before.map(b=>[b.id,b.tone]))
    w.tick()
    if(w.beings.length>peak){peak=w.beings.length;peakTick=w.t}
    for(const b of before)if(b.tone>=0){
      calls++;tones.add(b.tone);speakers.add(b.id)
      if(old.get(b.id)>=0)pairs.add(old.get(b.id)*16+b.tone)
    }
    for(const b of w.beings)deepest=Math.max(deepest,b.gen)
    assert.equal(w.beings.length,w.serial-w.deaths)
    if(w.t%200===0||!w.beings.length)census()
  }
  return {version,seed,peak,peakTick,snapshots}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const map=terrain(),check=terrain(73421,8)
  console.log(map,check.area)
  for(const k in map.area)assert.ok(Math.abs(map.area[k]-check.area[k])<.1)
  const runs=[population(11),population(12)]
  for(const r of runs){
    const {ranges,...end}=r.snapshots.at(-1)
    console.log(r.version,r.peak,r.peakTick,end)
  }
  const text=JSON.stringify({map,runs},null,2)+'\n',url=new URL('island.json',import.meta.url)
  if(process.argv.includes('--check'))assert.ok(readFileSync(url,'utf8')===text)
  else writeFileSync(url,text)
}
