// The checklist, metric labels and evidence links share one vocabulary.
export const topics = {
  population: {
    title:'Lives and generations',
    ask:'Who survived, reproduced or disappeared? Include failed lineages, early extinction and everyone still alive when observation stopped.',
    read:'version-6--life-archive', metrics:{ticks:'Ticks observed',living:'Living at stop',peak:'Peak at tick boundaries',births:'Births',deaths:'Deaths',generation:'Deepest generation',roots:'Founding lines still alive',decisions:'Individual decisions'}
  },
  food: {
    title:'Food and ecology',
    ask:'Separate sighting, gathering and eating. Was the item already there? Compare a stationary sightline and a different heading. Count travel on failed attempts.',
    read:'ecology',metrics:{gather:'Gathered',eat:'Ate',returns:'Steps toward remembered places',arrived:'Return routes reaching the area'}
  },
  memory: {
    title:'Memory and movement',
    ask:'Which destination did the being actually know? Compare a wrong heading and a missing option separately. Check the next step and a later outcome.',
    read:'version-11--last-seen',metrics:{places:'Place routes started',distinct:'Arrivals missed by the alternate step',searches:'Last-sighting searches started',reunions:'Target seen again',absent:'Closed searches for already dead targets'}
  },
  learning: {
    title:'Learning and imitation',
    ask:'Separate inherited preferences, stored examples, neural activity and learned updates. Did removing one change the probability, the draw or a later outcome?',
    read:'what-is-learned',metrics:{demos:'Examples observed',changed:'Visible acts changed by examples',delayed:'Changed at least a day later',relays:'Delayed chains of three or more'}
  },
  calls: {
    title:'Calls and partial recognition',
    ask:'Track an uninterrupted speaker, the familiar fragment and the unfamiliar ending. Did retaining the fragment change the action? Compare with silence, an echo or a shuffled sequence before inferring meaning.',
    read:'when-part-of-a-call-is-unfamiliar',metrics:{calls:'Calls emitted',heard:'Calls heard',echo:'Exact immediate echoes',pairs:'Consecutive pairs heard',partial:'Familiar fragment then unfamiliar pair',novel:'Of those, a new final sound',retained:'Of partial cases, changed by fragment',novelChanged:'Of new endings, changed by fragment',forecast:'Completed hearings changed by forecast',earlyPartial:'Partial cases through tick 200',earlyNovel:'New endings through tick 200',earlyRetained:'Changed partial cases through tick 200',earlyNovelChanged:'Changed new endings through tick 200'}
  },
  social: {
    title:'Encounters and exchange',
    ask:'Who met whom and which way did the item move? Count distinct items, returns to sender and eventual consumption. Check repeat contact against proximity.',
    read:'version-10--encounters',metrics:{sightings:'Sightings',familiar:'Repeat sightings',recognition:'Choices changed by recognition',shares:'Successful handoffs',items:'Distinct items handed over',returned:'Returned to previous sender',consumed:'Transferred items later eaten'}
  },
  fire: {
    title:'Heat and material changes',
    ask:'Follow the source through pickup, transport, placement and ignition. Include failed attempts, natural ignition and energy remaining at the stop.',
    read:'version-8--embers',metrics:{lightning:'Lightning ignitions',strikes:'Successful strikes',carried:'Ember pickups',placed:'Placements',failed:'Failed carries',caught:'Placed embers that ignited fuel'}
  }
}
export const names = Object.keys(topics)
export const checks = [
  'Before running, write down the question, predicted result and what would count against it.',
  'Choose the comparison, eligible cases, denominator, stop rule and a second time horizon. Identify reused and fresh seeds.',
  'Separate what was available to the being from what only the observer knew. Record failures, missing data and exceptions.',
  'What might motivate this task? Check eligibility, immediate needs, inherited preferences, experience, competing options and chance. Separate the decision from its outcome and record evidence against your interpretation.',
  'Compare individual cases with the population. Look for an opposite example and try to explain the result without the proposed mechanism.',
  'State what held up, what changed and what remains open. Link the evidence and name the next test.'
]
const boxes = lines => lines.map(s=>'- [ ] '+s).join('\n')
export function checklist(keys) {
  return boxes(checks)+'\n\n## Focus questions\n\n'+boxes(keys.map(k=>'**'+topics[k].title+'** — '+topics[k].ask))
}
export function notes(plan) {
  return `# ${plan.question}

[Run settings](plan.json) · [Research index](../../README.md)

## Before the run

**Prediction and what would change my mind**

**Comparison, denominator, time windows and exclusions**

## Review

${checklist(plan.topics)}

## Finding

## What happened

Separate observations from interpretation. Tag a case with @seed/being/tick. The first paragraphs under Finding and Next question appear in the index.

## Exceptions and unstructured notes

## Alternative explanations and limitations

## Next question
`
}
