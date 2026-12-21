# What does the intact default world do before adding personal outcomes to place recall?

[Notes](notes.md) · [Plan](plan.json) · [Measurements](results.json) · [Index](../../README.md)

Intact v11 · Node v24.24.0 · up to 1600 ticks per seed. A zero counts observed events. Unmeasured outcomes stay open.

The saved world matched the unobserved replay for each seed. Population, heat, hearing, search and handoff checks passed. These checks do not settle the interpretation.

| Measure | 73421 |
|---|---:|
| Stop | limit |

## Lives and generations

| Measure | 73421 |
|---|---:|
| Ticks observed | 1,600 |
| Living at stop | 9 |
| Peak at tick boundaries | 60 |
| Births | 101 |
| Deaths | 110 |
| Deepest generation | 4 |
| Founding lines still alive | 6 |
| Individual decisions | 47,882 |

## Memory and movement

| Measure | 73421 |
|---|---:|
| Place routes started | 1,086 |
| Arrivals missed by the alternate step | 173 |
| Last-sighting searches started | 854 |
| Target seen again | 58 |
| Closed searches for already dead targets | 123 |

## Learning and imitation

| Measure | 73421 |
|---|---:|
| Examples observed | 3,607 |
| Visible acts changed by examples | 422 |
| Changed at least a day later | 171 |
| Delayed chains of three or more | 1 |

## Food and ecology

| Measure | 73421 |
|---|---:|
| Gathered | 2,726 |
| Ate | 2,721 |
| Steps toward remembered places | 1,462 |
| Return routes reaching the area | 477 |

## Calls and partial recognition

| Measure | 73421 |
|---|---:|
| Calls emitted | 10,310 |
| Calls heard | 27,906 |
| Exact immediate echoes | 1,195 |
| Consecutive pairs heard | 7,537 |
| Familiar fragment then unfamiliar pair | 317 |
| Of those, a new final sound | 4 |
| Of partial cases, changed by fragment | 2 |
| Of new endings, changed by fragment | 0 |
| Completed hearings changed by forecast | 29 |
| Partial cases through tick 200 | 25 |
| New endings through tick 200 | 3 |
| Changed partial cases through tick 200 | 0 |
| Changed new endings through tick 200 | 0 |

## Encounters and exchange

| Measure | 73421 |
|---|---:|
| Sightings | 41,360 |
| Repeat sightings | 40,289 |
| Choices changed by recognition | 586 |
| Successful handoffs | 11 |
| Distinct items handed over | 11 |
| Returned to previous sender | 0 |
| Transferred items later eaten | 11 |

## Heat and material changes

| Measure | 73421 |
|---|---:|
| Lightning ignitions | 6 |
| Successful strikes | 14 |
| Ember pickups | 40 |
| Placements | 11 |
| Failed carries | 29 |
| Placed embers that ignited fuel | 6 |

## First examples by kind

These are starting points for inspection. IDs are local to the seed.

| Seed | Being | Tick | Event | Observation |
|---:|---:|---:|---|---|
| 73421 | #4 | 1 | Birth | Parent of #19 in generation 1. |
| 73421 | #13 | 2 | Meal | Ate gathered food. |
| 73421 | #12 | 10 | New final sound, same action | Heard 6a6a8 from #3. Retained 6a. Chose Gather. Without it, Gather. |
| 73421 | #20 | 13 | Handoff | Transferred an item to #15. |
| 73421 | #18 | 14 | Last sighting | Stepped toward the last sighting of #15. |
| 73421 | #3 | 35 | Delayed imitation | Chose Gather after witnessing #16 33 ticks earlier. |
| 73421 | #11 | 38 | Known final sound, same action | Heard 471585b from #21. Retained 85. Chose Eat. Without it, Eat. |
| 73421 | #25 | 268 | Ember pickup | Lifted an ember. |
| 73421 | #48 | 329 | Known final sound, action changed | Heard dc1 from #25. Retained dc. Chose Rest. Without it, Seek cover. |
