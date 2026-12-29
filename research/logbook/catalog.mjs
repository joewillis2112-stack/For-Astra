import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {topics,names} from './topics.mjs'

export const root=fileURLToPath(new URL('../',import.meta.url))
export const read=path=>readFileSync(join(root,path),'utf8')
export const file=id=>'logbook/runs/'+id
export function runs(){
  return readdirSync(join(root,'logbook/runs'),{withFileTypes:true})
    .filter(e=>e.isDirectory()).map(e=>{
      const base=file(e.name)
      const plan=JSON.parse(read(base+'/plan.json'))
      const results=existsSync(join(root,base,'results.json'))?JSON.parse(read(base+'/results.json')):null
      let records
      return {id:e.name,plan,results,notes:read(base+'/notes.md'),
        get timeline(){
          const path=base+'/timeline.jsonl'
          if(records===undefined)records=existsSync(join(root,path))?
            read(path).split('\n').filter(Boolean).map(s=>JSON.parse(s)):null
          if(records===null&&existsSync(join(root,base,'brief.md')))throw Error('Missing timeline for '+e.name)
          return records
        }}
    }).sort((a,b)=>a.id.localeCompare(b.id))
}

// One entry per source. Keep cohort summaries out of single-seed lookups.
const sources=[
 ['worlds','Whole histories',names],
 ['decisions','Matched decisions',['calls','learning','memory','food']],
 ['actions','Action probabilities across all seeds',['learning','memory','food','fire','social']],
 ['demonstrations','Demonstrations',['learning','fire','food']],
 ['reinforcement','Reinforcement',['learning','food','calls','memory']],
 ['examples','Last sightings',['memory','social']],
 ['transfers','Tracked meals',['food','social']],
 ['returns/observations','Food origins and stationary sensor'],
 ['returns/choices','Visibility and selection',['learning','food','memory']],
 ['returns/steps-2001','First branches'],
 ['returns/steps-3001','Repeat branches'],
 ['returns/outcomes','Directional outcomes'],
 ['returns/contrasts','Cohort contrasts'],
 ['returns/futures','Alternate futures'],
 ['returns/attribution','One-step attribution',['learning','memory']],
 ['places/worlds','Place learning by world',['memory','learning','population']],
 ['places/turns','Redirected steps',['memory','learning']],
 ['places/windows','Paired 20 and 40 tick outcomes',['memory','learning','food']],
 ['places/contrasts','Paired differences across seeds',['memory','learning','food','population']],
 ['places/reference','Two example paths',['memory','learning','food']],
 ['specificity/worlds','Forecast coverage',['memory','learning','population','food']],
 ['specificity/summary','Action and place forecasts',['memory','learning','food']],
 ['specificity/scores','Errors by world',['memory','learning','food']],
 ['specificity/cases','Forecast examples',['memory','learning','food']],
 ['specificity/targets','Intended arrivals',['memory','learning']],
 ['specificity/examples','Scored and intended events',['memory','learning']],
 ['journeys/worlds','Journey accounting',['population','memory']],
 ['journeys/endings','Journey costs and outcomes',['food','memory','population']],
 ['journeys/examples','Departures by ending',['memory','food']],
 ['journeys/forecasts','Departure forecasts',['learning','memory']],
 ['journeys/paired','Alternative first actions',['memory','learning','food']],
 ['journeys/contrasts','Journey comparisons',['memory','learning','food']],
 ['journeys/summary','Journey estimates',['learning','memory','food']],
 ['journeys/distance','Distance ranking',['learning','memory']],
 ['journeys/switches','Same-draw changes',['learning','memory']],
 ['journeys/sensitivity','Distance and learning',['learning','memory']],
 ['motives/terrain','Island diversity',['population','food']],
 ['motives/worlds','Motivation study populations',['population','calls']],
 ['motives/actions','Task choices and removals',names],
 ['motives/effects','Score contributions by world',names],
 ['motives/examples','Changed choices',names],
 ['motives/social','Social opportunities after isolation',['social','learning']],
 ['motives/routes','Matched memories and outcomes',['memory','food']],
 ['motives/contrasts','Travel cost by world',['memory','learning']],
 ['motives/summary','Route cost estimates',['memory','learning']],
 ['motives/turns','Opposite route examples',['memory','food']],
 ['reunions/worlds','First sightings after isolation',['population','social']],
 ['reunions/initial','First 16 worlds after isolation',['social','memory','calls']],
 ['reunions/repeat','Repeat 16 worlds after isolation',['social','memory','calls']],
 ['reunions/attention','Follow-up sightings and deaths',['social','population']],
 ['reunions/comparisons','Recognition effects by world',['social','memory']],
 ['reunions/summary','Recognition estimates',['social','memory']],
 ['provision/worlds','Item balance by world',['food','population']],
 ['provision/offers','Attempted food transfers',['food','social']],
 ['provision/items','Outcomes of offered items',['food','social']],
 ['provision/windows','Removing one meal update',['food','memory','learning','social']],
 ['provision/births','Birth eligibility and outcomes',['population']],
 ['provision/clues','Perceived sources and actual senders',['food','social','memory']],
 ['provision/harm','A harmful meal and three later choices',['social','food','learning']],
 ['provision/choices','Tasks when food could go back',['social','food','learning']],
 ['provision/chances','Later opportunities to give food back',['social','food','learning']],
 ['provision/exception','Extinction on seed 13003',['population','social','food']],
 ['provision/exposure','Attention and demonstrations across three models',['social','learning','population']],
 ['provision/pairs','Food memory compared with a disabled update',['food','learning','population']],
 ['provision/estimates','Birth and food memory comparisons',['population','learning']],
 ['absence/worlds','Whole life and visibility accounting',['population','social']],
 ['absence/episodes','Unseen intervals of a day or more',['population','social','calls','food']],
 ['absence/extended','Unseen intervals on five-year islands',['population','social','calls','food']],
 ['absence/boundary','Whose movement, weather or birth mattered at the first sighting',['population','social']],
 ['absence/summary','Returns to sight and deaths out of sight',['population','social','calls','food']],
 ['energy/worlds','Sharing at all energy levels',['food','social','population']],
 ...[170,171,180,181].map(group=>['energy/choices-'+group,'Food choices on seeds '+group+'01–'+group+'06',['food','social']]),
 ['energy/within','Same individuals on both sides of 100 energy',['food','social']],
 ['energy/summary','Hunger scores at 30 and 100 energy',['food','social']],
 ['kinship/worlds','Food exchanges with and without ancestry cues',['social','food','population']],
 ['kinship/opportunities','Reachable recipients with empty hands by line',['social','food']],
 ['kinship/decisions','Chances to give to a previous giver',['social','learning','food']],
 ['kinship/motors','Second transfers with ancestry hidden',['social','learning','memory','food']],
 ['kinship/unscored','Transfers with the sharing score set to zero',['social','learning','food']],
 ['kinship/summary','Completed two-way meals by founding line',['social','food']],
 ['kinship/paired','Differences within islands after changing a sharing rule',['social','food']],
 ['consequences/worlds','Decisions eligible for follow-up',['calls','population']],
 ['consequences/events','Mixed pairs and their first exposures',['calls','learning','memory']],
 ['consequences/outcomes','Ordinary and shared draws after one choice',['calls','food','social','population']],
 ['consequences/summary','Follow-up by cohort and observation window',['calls','food','social','population']],
 ['hearing/worlds','Streams with and without exact caller identity',['calls','population']],
 ['hearing/errors','Voice grouping by visibility',['calls','learning']],
 ['hearing/episodes','Joined and separated voices',['calls','social']],
 ['hearing/origins','Which speakers taught the pair',['calls','learning','memory']],
 ['exchange/worlds','Sharing rules and item balances',['food','population','social']],
 ['exchange/family','One year without the direct family preference',['social','learning','food','population']],
 ['exchange/paired','Paired world outcomes',['food','population','social']],
 ['exchange/windows','Reverse transfers over time',['food','social']],
 ['exchange/reverse','Opportunities after a delivered meal',['food','social']],
 ['exchange/influences','Repeating an earlier handoff in reverse',['learning','food','social']],
 ['exchange/hearing','Calls and silence',['calls','social']],
 ['exchange/samples','Examples of hearing effects',['calls','learning','social']],
 ['exchange/fragments','Earlier and immediate sound learning',['calls','learning','memory']],
 ['exchange/episodes','Incomplete recognition across speakers',['calls','learning','memory']],
 ['attention/worlds','Attention and equal scores',['social','population','learning','calls']],
 ['attention/meal','Attention after a self-gathered meal',['social','food','learning']],
 ['attention/steps','Paired attention replays',['social','memory','learning','food']],
 ['attention/summary','Attention outcomes by cohort',['social','population','learning','calls']]
]
export function tables(){
  return sources.map(([path,title,keys=['memory','food']])=>{
    path+='.csv'
    const [header,...rows]=read(path).trimEnd().split(/\r?\n/)
    const fields=header.split(',')
    // Study exporters use plain fields without quotes, commas or newlines.
    const data=rows.map((line,i)=>{
      const cells=line.split(',')
      if(cells.length!==fields.length||line.includes('"'))throw Error('Unsupported CSV at '+path+':'+(i+2))
      return Object.fromEntries(fields.map((k,j)=>[k,cells[j]]))
    })
    return {path,title,keys,study:path.includes('/')?path.split('/')[0]:'controllers',data}
  })
}
const link=(text,path)=>'['+text+']('+path+')'
export function indexText(books,tables){
  const out=['# The Inlet · Research logbook','',
    'Start with the [checklist](checklist.md) or [run and search instructions](guide.md). Review [controller experiments](../README.md), [remembered journeys](../returns/README.md), [place learning](../places/README.md), [place versus action history](../specificity/README.md), [journey decisions](../journeys/README.md), [task motivations](../motives/README.md), [recognition after isolation](../reunions/README.md), [attention choices](../attention/README.md), [food memory](../provision/README.md), [open exchange and partial calls](../exchange/README.md), [voice grouping](../hearing/README.md), [two days after a call](../consequences/README.md), [unknown ancestry](../kinship/README.md), [energy and sharing](../energy/README.md) and [unseen journeys](../absence/README.md).','',
    '## Runs','',
    '| Question | Focus | Seeds | Tick limit | Evidence | Notes |','|---|---|---|---:|---|---|']
  for(const {id,plan:p,results:r,timeline} of books){
    const result=r?(timeline?link('Brief','runs/'+id+'/brief.md')+' · ':'')+link('Results','runs/'+id+'/README.md'):'Planned'
    out.push('| '+[p.question.replaceAll('|','&#124;'),p.topics.join(', '),p.seeds.join(', '),p.ticks,result,link(id,'runs/'+id+'/notes.md')].join(' | ')+' |')
  }
  out.push('','## Findings and open questions')
  for(const {id,notes} of books){
    const section=title=>{
      const lines=notes.split('## '+title+'\n')[1]?.split('\n## ')[0].trim()
      return lines?.split('\n\n')[0]
    }
    const finding=section('Finding'),next=section('Next question')
    if(finding||next)out.push('','### '+link(id,'runs/'+id+'/notes.md'),'',finding||'Awaiting review.','',...(next?['**Next question**','',next]:[]))
  }
  out.push('','## By topic','','The model links explain the corresponding mechanism. Older sections describe the version where it was introduced. Each logbook run records all seven groups.','',
    '| Area | Earlier evidence |','|---|---|')
  for(const key of names){
    const t=topics[key],refs=tables.filter(x=>x.keys.includes(key)).map(x=>link(x.title,'../'+x.path))
    out.push('| '+link(t.title,'../../README.md#'+t.read)+' | '+refs.join(' · ')+' |')
  }
  out.push('','## Source inventory','',
    'The indexed studies contain '+tables.reduce((n,t)=>n+t.data.length,0).toLocaleString('en-US')+' table rows. Rows include aggregates, overlapping comparisons and simulated alternatives. Count independent worlds separately.','',
    '| Study | Table | Rows | Distinct seeds in rows |','|---|---|---:|---:|')
  for(const t of tables){
    const seeds=new Set(t.data.map(r=>r.seed).filter(Boolean))
    out.push(`| ${t.study} | ${link(t.title,'../'+t.path)} | ${t.data.length} | ${seeds.size||'Aggregate'} |`)
  }
  out.push('','## Cases to revisit','',
    '- [Seed 19102, being 31, tick 170](../absence/README.md) · 247 ticks unseen, then a newborn witness.',
    '- [Seed 18001, being 5, tick 436](../energy/README.md) · sharing became more probable while the draw moved outside its interval.',
    '- [Seed 17005, being 19, tick 67](../kinship/README.md) · a second meal after the first caused harm, with family lines hidden.',
    '- [Seed 16003, being 43, tick 889](../consequences/README.md) · an extra meal and lower health two days after a mixed call.',
    '- [Seed 15107, being 24, tick 113](../hearing/README.md) · four speakers and two hearings of the same pair.',
    '- [Seed 14205, being 49, tick 452](../exchange/README.md#what-a-listener-kept) · a familiar pair and a genuinely new sound.',
    '- [Seed 14001, being 54, tick 678](../exchange/README.md#what-changed-the-handoff) · a new item sent to a past giver.',
    '- [Seed 13009, being 29, tick 113](../provision/README.md#the-fish) · the giver, the watched neighbor and a task change five ticks later.',
    '- [Seed 11002, being 12, tick 94](../attention/README.md#one-meal) · a meal at tick 73 changed whom this being later approached.',
    '- [Seed 73421, being 13, tick 97](../attention/README.md) · replaying one attention decision changed whom the being approached.',
    '- [Seed 10111, being 4, tick 187](../reunions/README.md) · a previously seen neighbor was in view when a closer stranger received attention.',
    '- [Seed 10105, being 8, tick 399](../reunions/README.md) · a sampled approach despite a drop in its probability.',
    '- [Seed 73421, being 20, tick 13](../motives/README.md) · a gift to its parent, with two independent removals that each switched the choice to eating.',
    '- [Seed 8104, being 57, tick 1381](../journeys/README.md) · an arrival followed by fewer meals than the alternative.',
    '- [Seed 7101, being 12, ticks 34, 44 and 48](../specificity/README.md#what-the-observer-was-counting) · one location can hold distinct memories.',
    '- [Seed 73421, beings 5 and 3](../places/README.md#two-views-of-a-turn) · two different outcomes in v12 and a replay of the other direction.',
    '- [Seed 73421, being 17, tick 118](../README.md#how-much-of-a-remembered-journey-came-from-memory) · a remembered location after a death.',
    '- [Seed 1001, being 8, tick 93](../demonstrations.csv) · the effect of observing another being eat.',
    '- [Seed 1012, noFoodBias](../transfers.csv) · one item changed hands 94 times.',
    '- [Seed 3018, being 24, ticks 445 and 566](../returns/README.md#4-how-much-of-a-compelling-individual-story-survives-a-replay) · one-day and two-day outcomes.')
  return out.join('\n')+'\n'
}

// IDs repeat. Match fields, including actors and identified counterparts,
// instead of searching bare numbers or treating summary rows as individual lives.
export function find(q,books,sources){
  const hits=[]
  function match(path,line,study,keys,row,detail){
    const seed=row.seed,who=[row.being,row.watcher,row.id,row.source,study==='attention'?row.without:undefined,
      ...(['hearing','consequences'].includes(study)?[row.previous,row.firstA,row.firstB]:[]),...(study==='absence'?[row.parent,...[row.previous,row.next,row.children,row.actual].flatMap(v=>v?v.split('|'):[])]:[]),
      ...(study==='kinship'?[row.suspected,row.demonstration]:[]),...(study==='exchange'?[row.lastSource]:[]),...(study==='provision'?[row.gatherer,row.inferred,row.actor]:[])].filter(x=>Number(x)>0)
    const arm=row.arm??row.controller??row.name
    if(q.study&&q.study!==study||q.topic&&!keys.includes(q.topic))return
    if(q.seed!==undefined&&String(seed)!==q.seed)return
    if(q.being!==undefined&&!who.some(x=>String(x)===q.being))return
    if(q.tick!==undefined&&String(row.tick)!==q.tick)return
    if(q.arm&&arm!==q.arm)return
    if(q.text&&!detail.toLowerCase().includes(q.text.toLowerCase()))return
    hits.push({path,line,study,detail})
  }
  for(const t of sources)t.data.forEach((row,i)=>{
    if(q.arm&&t.path.includes('/steps-')&&Object.hasOwn(row,q.arm+'_ate')){
      const selected=Object.entries(row).filter(([k])=>!k.includes('_')||k.startsWith(q.arm+'_'))
      row={...Object.fromEntries(selected),arm:q.arm}
    }
    const desc=Object.entries(row).map(([k,v])=>k+'='+v).join(' ')
    match(t.path,i+2,t.study,t.keys,row,desc)
  })
  for(const book of books){
    const {id,plan,results,notes}=book
    if(q.study&&id!==q.study)continue
    const base=file(id)
    book.timeline?.forEach((e,i)=>{
      if(q.seed!==undefined&&q.seed!==String(e.seed)||q.tick!==undefined&&q.tick!==String(e.tick))return
      match(base+'/timeline.jsonl',i+1,id,[e.topic],{...e,arm:'intact'},
        `seed=${e.seed} intact being=${e.being} tick=${e.tick} ${e.kind} counterpart=${e.source} ${e.detail}`)
    })
    for(const r of results?.worlds??[]){
      for(const key of names){
        const detail=Object.keys(topics[key].metrics).map(k=>k+'='+r.metrics[k]).join(' ')
        match(base+'/results.json',null,id,[key],{seed:r.seed,arm:'intact'},'seed='+r.seed+' intact '+key+' '+detail)
      }
      for(const e of r.events){
        match(base+'/results.json',null,id,[e.topic],{seed:r.seed,arm:'intact',...e},
          `seed=${r.seed} intact being=${e.being} tick=${e.tick} ${e.kind} — ${e.detail}`)
      }
    }
    notes.split('\n').forEach((s,i)=>{
      if(!s.trim())return
      const tag=s.match(/@(\d+)\/(\d+)\/(\d+)\b/)
      match(base+'/notes.md',i+1,id,plan.topics,{seed:tag?.[1],being:tag?.[2],tick:tag?.[3]},s)
    })
  }
  return hits
}
