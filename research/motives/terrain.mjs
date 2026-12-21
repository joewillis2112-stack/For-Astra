import {terrain,W,H,World} from './island.mjs'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export const seeds=[9001,9101].flatMap(n=>Array.from({length:16},(_,i)=>n+i))
export const types=['Inlet','Stream','Pool','Sand','Meadow','Grove','Dry grass','Ridge','Cave']
export function output(name,text){
  const url=new URL(name,import.meta.url)
  if(process.argv.includes('--check'))assert.ok(readFileSync(url,'utf8')===text,'stale '+name)
  else writeFileSync(url,text)
}
export function csv(name,rows){
  const fields=Object.keys(rows[0])
  const field=x=>{
    if(typeof x==='number'){assert.ok(Number.isFinite(x));return +x.toFixed(8)}
    assert.ok(typeof x==='string'&&!/[",\n\r]/.test(x),'bad field '+x)
    return x
  }
  output(name+'.csv',[fields.join(','),...rows.map(r=>fields.map(k=>field(r[k])).join(','))].join('\n')+'\n')
}
export function survey(seed){
  const m=terrain(seed,8),w=new World(seed),first=w.beings[0]
  const area=Object.fromEntries(types.map(t=>[t,m.area[t]||0]))
  const land=100-area.Inlet-area.Stream-area.Pool
  assert.equal(w.founders,18)
  assert.equal(m.points,2380)
  return {seed,width:W,height:H,land,...area,caves:m.caveSites,ore:m.oreSites,sites:m.points,
    founders:w.founders,firstX:first.x,firstY:first.y,firstSocial:first.g[5],firstCuriosity:first.g[2]}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const rows=seeds.map(survey)
  for(const key of ['land',...types,'caves','ore','firstSocial']){
    const a=rows.toSorted((a,b)=>a[key]-b[key])
    console.log(key,...[a[0],a.at(-1)].map(r=>r.seed+' '+r[key].toFixed(2)))
  }
  csv('terrain',[survey(73421),...rows])
}
