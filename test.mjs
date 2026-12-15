// Run with Node 20+ in the repository directory. The exact same engine powers index.html.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const source = readFileSync(new URL('index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
new Function(source)
const {World,YEAR} = new Function(source.split('const $=')[0]+'; return {World,YEAR}')()
const advance=(w,n)=>{for(let i=0;i<n;i++)w.tick()}
const copy=w=>JSON.parse(JSON.stringify(w.save()))
if(process.argv.includes('--survey')){
 for(let seed of [17,343,1234,6891,52780,73421]){
  let w=new World(seed),pop=[],peak=0
  for(let i=1;i<=5*YEAR;i++){
   w.tick()
   peak=Math.max(peak,w.beings.length)
   if(i%YEAR===0)pop.push(w.beings.length)
  }
  console.log({seed,peak,pop,births:w.serial-w.founders})
 }
}else{
 const a=new World(73421)
 let b=new World(a.seed)
 const weights=JSON.stringify(b.beings[0].net[0].out)
 advance(a,YEAR+17)
 advance(b,1)
 assert.notEqual(JSON.stringify(b.beings.find(o=>o.id===1).net[0].out),weights)
 advance(b,256)
 b=new World(b.seed,copy(b))
 for(let n=YEAR+17-257;n>0;n-=64)advance(b,Math.min(n,64))
 assert.deepEqual(copy(a),copy(b),'batch and JSON restore must reproduce all state')
 assert.equal(a.beings.length,a.serial-a.deaths)
 assert.ok(a.serial>a.founders)
 for(let o of a.beings){
  assert.ok(o.g.every(g=>g>=0&&g<=1))
  assert.ok(o.net.every(n=>n.out.every(Number.isFinite)))
 }
 const z=new World(17)
 z.beings=[]
 for(let c of z.cells){c.fire=c.fish=0}
 z.weather='Clear'
 advance(z,30)
 assert.equal(z.beings.length,0)
 assert.ok(z.cells.every(c=>!c.fish&&!c.fire))
 const pupil={x:12.5,y:11.5}
 z.view=[{id:44,x:14.5,y:11.5}]
 z.land[11*112+13].cave=true
 assert.equal(z.sense(pupil).other,null)
 z.land[11*112+13].cave=false
 z.land[11*112+13].h=.1
 z.land[11*112+12].cave=false
 z.land[11*112+12].h=.1
 z.land[11*112+14].cave=false
 z.land[11*112+14].h=.1
 assert.equal(z.sense(pupil).other.id,44)
 console.log('Passed: learning, visibility, replay, population accounting, extinction, finite weights, fish and fire.')
}
