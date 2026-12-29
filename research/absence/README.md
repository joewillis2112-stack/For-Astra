# Out of sight

**Being #283 was resting when the longest absence ended.** On island 19201, #275 had been able to see #283 at tick 6130. No other being could see #283 for the next 429 ticks. In that time #283 traveled 89.40 units, ate 19 times and ended up just 4.12 units from its starting point. At 6560, #292 could see #283. Keep the previous precipitation in the visibility calculation and the sighting disappears. Hold either side at its earlier position and the sighting remains. #292 did not actually turn its attention to #283.

That is a poor basis for claiming #283 chose to come back. We can say where the body was and what it did.

## Three paths to try

Open **World → Out of sight · #5** on the starter island. In a v13–17 island, **World → Out of sight** opens that island’s history first. Both examples run separately from the active save.

- **#5 on 19001.** #19 could see #5 at tick 39. After 76 unseen actions, including 12 meals, #25 could see #5 at 116. Choose **What made sight possible?** Holding either side still removes the sighting. The last recorded task was *Approach mineral*. With the same draw and the direct inherited preferences removed, the choice changes to *Revisit a place*.
- **Died → #23 on 19001.** At tick 96, eating unsafe food cost 14 health and immersion cost another 1.2. The body had 102.33 energy left when it died. The record ends there. [All 57 steps](being-23.json).
- **See #31 and the newborn → Last → Why this action?** on 19102. At tick 416, #31 heard #7 and bore #46. At 417 only #46 could see #31. This child was the new witness. #31 remained the same individual throughout. [All 247 steps and the two sightings](being-31.json).

![Route, energy and heard calls for being 31 on island 19102](journey.svg)

At 416 the recorded chance of bearing young was **25.89%**. In the single-decision replay, silencing the call actually raises it to **28.15%**. Yet the same draw, 0.560746, now selects *Approach food*. The other actions' probabilities moved the birth interval. Comparing only the chosen tasks would suggest a different story from comparing only their probabilities. This test removes current audio, predictions and sound-directed actions together. It cannot tell us what the call meant or what would have happened the next day.

## All qualifying intervals

A gap starts on the first pre-action snapshot where no other being can see the subject. Every gap lasting at least a day (20 ticks) is included. A return requires an earlier sighting and a later one. A first sighting has no earlier witness. Death and the end of observation close separate categories. The [plan](plan.md) distinguishes the two first-year groups from the four longer runs chosen after reviewing those results.

| v17 islands | All gaps | Returned to view | First sighting | Died unseen | Still unseen | Median return gap | Longest return gap |
|---|---:|---:|---:|---:|---:|---:|---:|
| 12 × one year | 1,278 | 1,004 | 14 | 228 | 32 | 37 ticks | 247 ticks |
| 4 × five years | 1,481 | 1,320 | 1 | 155 | 5 | 38 ticks | 429 ticks |

All four longer runs finished tick 8,000 with 8–17 living beings. The deepest generations reached indices 18–19 with founders at zero. The recent life archive keeps all living bodies and the latest 128 deaths. Earlier actions can be regenerated from the seed. Both the observed and independent runs had to match on the complete saved world and retained archive, including generation totals. These are repeated observations of some individuals in a small set of worlds, with different durations. They are not independent population estimates.

| What happened on a return? | One year | Five years |
|---|---:|---:|
| At least one witness in common with the earlier sighting | 216 | 336 |
| Someone actually watched the subject on return | 396 | 509 |
| The subject's newborn was among the witnesses | 139 | 196 |
| Subject heard a caller while unseen | 975 | 1,270 |
| Another being heard the subject during the gap | 659 | 805 |
| Neither side saw or heard the other during the gap | 10 | 22 |

Calls arrive one tick after emission. Receipts are counted at the time of hearing, including those from just before the gap. A masked signal does not count as hearing a caller. The subject may still have memories of earlier contact. No return in this sample included a tick as the sole living being.

## Why did a sight line open?

A separate replay uses two consecutive snapshots to check the first visible tick of every return. Compare actual visibility with one change at a time, holding the other inputs fixed. Include **every** possible witness, even if absent from the original sighting. The table counts cases with no witness left under that change. Counts can overlap.

| Change at the sighting | One year, 1,004 | Five years, 1,320 | Combined, 2,324 | Gaps ≥ 5 days, 159 |
|---|---:|---:|---:|---:|
| Hold subject at its previous position | 359 | 510 | 869 | 44 |
| Hold all surviving older observers at their previous positions | 439 | 533 | 972 | 74 |
| Use previous weather | 97 | 117 | 214 | 3 |
| Exclude newborns | 137 | 192 | 329 | 41 |

Of 1,629 subjects that moved on the last unseen step, **760 would still have been visible had they stayed put**. In 419 returns, both sides' movement mattered. In 377 returns no single change eliminated every witness. Moving an observer leaves newborns at their birth sites. These checks test geometry only. Earlier movements, actions, and other people's reactions are held fixed.

## Read or reproduce the evidence

- [World totals](worlds.csv) reconcile every action with visibility, including short gaps. [Year-one episodes](episodes.csv), [longer runs](extended.csv) and [summaries](summary.csv) separate the outcomes. In each episode, `tick` and `last` are inclusive unseen ticks. `next` lists the witnesses at `last + 1`. `input` and `received` count ticks, not listeners.
- [Sighting comparisons](boundary.csv) list IDs separated by a vertical bar. A blank comparison means nobody could see the subject under that change. `action` is the subject's last unseen task. The [figure](figure.mjs) uses the island's elevation contours and exported coordinates.
- **Export all steps** saves the selected journey, including the seed, rules version and observation horizon. The verifier reconstructs it and checks the entire file. It checks consistency with the simulation. Someone could regenerate a different valid run with different settings. Use the same revision and numerical runtime for strict floating-point comparisons.

From the repository root, using Node 24 and Bash, check the examples or a new export.

```sh
node research/absence/verify.mjs research/absence/being-31.json
node research/absence/verify.mjs research/absence/being-23.json
node research/log.mjs absence 19102 31 170 17 417 > journey.json
node research/absence/verify.mjs journey.json
node research/log.mjs find --study absence --seed 19201 --being 283 --tick 6131
node research/log.mjs inspect 19102 31 416 17
```

For a complete reproduction, run the independent simulations and then compare their tables with this checkout.

```sh
dir=$(mktemp -d)
printf '%s\n' {19001..19006} {19101..19106} {19201..19204} | xargs -n1 -P4 node research/absence/observe.mjs "$dir"
node research/absence/report.mjs "$dir" --check
printf '%s\n' {19001..19006} {19101..19106} {19201..19204} | xargs -n1 -P4 node research/absence/boundary.mjs "$dir"
node research/absence/boundary.mjs "$dir" --check
node research/absence/figure.mjs --check
node --test research/absence/test.mjs
```
