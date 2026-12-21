import assert from 'node:assert/strict'

// A small first read. Keep the full denominator even when a numerator is zero.
export function review({id,results,timeline}){
  assert.ok(results,'Run has no measurements')
  const lines=['# '+id+' · v'+results.plan.version,'',results.plan.question,'']
  for(const w of results.worlds){
    const m=w.metrics,events=timeline?.filter(e=>e.seed===w.seed)
    const changed=events?.filter(e=>e.kind.endsWith('-changed'))??[]
    const sample=changed.slice(0,3).map(e=>'#'+e.being+' at '+e.tick)
    lines.push(
      '## Seed '+w.seed+' · '+w.stop+' at tick '+m.ticks+' · '+m.decisions+' decisions','',
      `- Lives · ${m.living} living, peak ${m.peak}, ${m.births} births, ${m.deaths} deaths, generation ${m.generation}, ${m.roots} founding lines left.`,
      `- Food · ${m.gather} gathers, ${m.eat} meals. ${m.shares} handoffs of ${m.items} items, ${m.returned} returned, ${m.consumed} eaten.`,
      `- Memory · ${m.arrived}/${m.places} routes arrived, ${m.distinct} missed by alternate step. ${m.reunions}/${m.searches} searches found target, ${m.absent} closed for already dead targets.`,
      `- Learning · ${m.demos} examples, ${m.changed} visible actions changed, ${m.delayed} delayed, ${m.relays} relays.`,
      `- Calls · ${m.calls} sent, ${m.heard} heard, ${m.echo} echoes. Fragment changed ${m.retained}/${m.partial} partial cases, including ${m.novelChanged}/${m.novel} new endings. ${m.forecast} changes from forecasts.`,
      `- Social · ${m.sightings} sightings, ${m.familiar} repeats, ${m.recognition} choices changed by recognition.`,
      `- Fire · ${m.strikes} strikes, ${m.lightning} lightning ignitions, ${m.carried} pickups, ${m.failed} failed carries, ${m.caught}/${m.placed} placements ignited fuel.`,'')
    if(events){
      lines.push(`[Timeline](timeline.jsonl) · ${events.length} events, including ${events.filter(e=>e.kind==='reunion').length} changed reunions.`+
        (sample.length?' Changed fragments at '+sample.join(', ')+(changed.length>3?' and '+(changed.length-3)+' others.':'.'):''),'')
    }else lines.push('Legacy run. Only first examples are indexed.','')
  }
  return lines.concat(['[Full counts](README.md) · [Notes](notes.md) · Matched unobserved replay. Check the evidence before drawing conclusions.','']).join('\n')
}

export function validateTimeline(book){
  const {timeline,results}=book
  if(!timeline)return
  const seeds=new Set(results.worlds.map(w=>w.seed))
  assert.ok(timeline.every(e=>seeds.has(e.seed)))
  for(const {seed,metrics:m} of results.worlds){
    const records=timeline.filter(e=>e.seed===seed)
    const counts=new Map()
    for(const e of records){
      assert.ok(Number.isInteger(e.tick)&&e.tick>0&&e.tick<=m.ticks&&e.being>0&&e.detail)
      counts.set(e.kind,(counts.get(e.kind)??0)+1)
    }
    const expected={birth:m.births,death:m.deaths,handoff:m.shares,consumed:m.consumed,
      delayed:m.delayed,arrival:m.distinct,forecast:m.forecast,ignition:m.caught,
      'novel-changed':m.novelChanged,'novel-same':m.novel-m.novelChanged,
      'known-changed':m.retained-m.novelChanged,'known-same':m.partial-m.novel-m.retained+m.novelChanged}
    for(const [key,n] of Object.entries(expected))assert.equal(counts.get(key)??0,n,'Event count mismatch for '+key)
    assert.ok((counts.get('reunion')??0)<=m.reunions)
  }
}
