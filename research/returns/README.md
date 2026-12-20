# What did the remembered step accomplish?

The [first study](../README.md) measured how often disconnecting parts of the controller changed a decision. That missed a distinction. Even if a being picks “revisit” by chance, its experience determines where that step goes. Did following that particular direction help it eat?

**The apparent feeding advantage disappeared in a fresh set of worlds.** A return step sometimes changed which being found food and when. The high rate of finding food after a return was a poor measure of the value of memory.

I used v11 offline. Each of the 48 original worlds started from scratch and ran for 1,600 ticks, with no live saves or changes to the simulator. All 48 lasted through the year. The study examines a single step toward a remembered place while empty-handed with no food visible. The remembered place can involve an act by the being or by someone it watched. The separate action for pursuing a last sighting is outside this test.

## 1. A return can look successful in isolation

In seeds 2001–2024, food came into view within one day of **7,400 of 8,871** tracked returns. Only 2,902 of those 8,871 windows included eating. I asked whether the remembered direction had even been the more promising way to start.

I projected each selected step from the same position in the same scene. The controls kept speed, momentum, collision handling and visibility. The seven other compass directions were spaced 45° apart relative to the actual heading. The last comparison uses the original random draw after excluding the return action. The new draw result can be a stationary act.

| Immediate sight of food | First 16,472 steps | Repeat 16,312 steps |
|---|---:|---:|
| Remembered direction | 369 | 333 |
| Opposite direction | 539 | 467 |
| Average across seven other directions | 484 | 423 |
| Original draw with return unavailable | 323 | 267 |

The opposite direction exposed food more often in 21 of the first 24 worlds and 19 of the second 24. A comparison against the choice with the option removed points the other way. That comparison includes the benefit of moving at all. Neither counts a meal.

## 2. A direction can change a life without being reliably better

I branched the whole world at 2,620 decisions. In each branch I changed the heading for that step, retained its cost and followed all beings for 20 more ticks. The first group seemed to favor the remembered heading against reversing. I wrote down the [repeat protocol](plan.md) before starting seeds 3001–3024 and added a control that simply headed toward the being's position one day earlier.

| Heading | First group ate within a day | Repeat group ate within a day | First energy / distance | Repeat energy / distance |
|---|---:|---:|---:|---:|
| Remembered event | 476 / 1,316 | 422 / 1,304 | 0.940 | 0.855 |
| Reverse | 433 / 1,316 | 439 / 1,304 | 0.837 | 0.890 |
| Continue straight | 464 / 1,316 | 446 / 1,304 | 0.886 | 0.909 |
| Retrace recent path | — | 433 / 1,304 | — | 0.845 |

The table pools decisions. The primary comparison below gives equal weight to each seed. Against reversing, the mean difference went from **+3.12 percentage points to −1.34**. Against going straight it went from +0.69 to −1.77. All five intervals include zero. These data allow small benefits and costs. They do not establish equivalence.

![Differences in meal rates and 95 percent bootstrap intervals across worlds](directions.svg)

The near-zero averages hide individual reversals. In the repeat, 145 decisions led to eating on the remembered path alone when compared with reversing. Another 162 led to eating only on the reversed path. A being can contribute multiple decisions. Those comparisons measure the downstream effects of a single turn, including later interactions and shifts in the random stream.

## 3. What appeared to be a successful return?

I put an invisible sensor at each starting position. It used the same sight range, weather and terrain checks as the being and looked out at the actual evolving world each tick the being lived. I also followed food objects back to the sites where they were gathered, including items passed between beings.

| Over the next day | First group | Repeat |
|---|---:|---:|
| Tracked windows | 8,871 | 8,457 |
| Remembered coordinates already within line of sight at the start | 8,147 | 7,712 |
| Being saw food | 7,400 | 6,889 |
| Fixed sensor saw food | 6,699 | 6,288 |
| Sensor saw food by the time the being first did | 5,401 | 5,062 |
| Being ate at least once | 2,902 | 2,617 |
| First meal came from a site empty at the start | 2,660 | 2,389 |

A stationary sensor saw food as early as the being or earlier in **73.2% of the windows where the being saw food**. The sensor could see a different item. It cannot gather or eat and does not simulate the world in which the being stayed still.

For 15,621 windows, the memory was specifically of eating or gathering. The stored location is where the actor stood. I independently tracked the actual gathering site of the old food. Only 16 of those sites were stocked at departure. Of 5,124 first meals in these windows, 105 came from that exact site and 635 came from within 1.2 units of the remembered actor position. A gathering site can replenish. Returning can still help reach a productive neighborhood. The label “returned to food” would conflate three different events.

### Was the network more likely to select a useful direction?

Across 1,929,221 decisions, there were 448,736 occasions when the return option existed, the being held no food and none was visible. I compared the chance of selecting it under the actual neural weights and under weights with normal decay but no reinforcement updates. Both versions keep the stored destinations, current inputs, prior trajectory and all other readouts.

| Only one projected direction revealed food | First intact | First without reinforcement | Repeat intact | Repeat without reinforcement |
|---|---:|---:|---:|---:|
| Only toward the memory | 7.334% | 7.352% | 7.370% | 7.371% |
| Only away from it | 7.255% | 7.245% | 7.351% | 7.369% |

There is little indication that reinforcement selectively favored the immediately useful returns. This diagnostic looks one step ahead from the observer's viewpoint. The being has no access to the hidden food. These averages leave longer plans, other objectives and individual exceptions open.

## 4. How much of a compelling individual story survives a replay?

I deliberately looked for a being where the remembered heading alone succeeded once and alone failed another time. Of the repeat group's 1,304 decisions, 50 had either extreme pattern, spread across 49 beings identified by seed and ID. **#24 on seed 3018** supplied both examples.

| Moment | Remembered event | Ticks until first meal toward it | Reverse | Straight | Retrace |
|---|---|---:|---:|---:|---:|
| Tick 445 | Its own meal at 415 | 12 | >40 | 21 | 22 |
| Tick 566 | Observed #33 eating at 549 | >40 | 19 | 14 | 14 |

At tick 445 a 20-tick cutoff turned a lead of nine ticks over continuing straight into an apparent success versus failure. At tick 566, the apparent disadvantage lasted through 40 ticks in that particular history.

I then replayed each moment on 192 alternative future random streams, pairing the four headings within a stream. The original continuation was checked separately. Only the future stream and test heading varied. The history that produced #24 and its memories stayed fixed.

| Moment and horizon | Remembered | Reverse | Straight | Retrace |
|---|---:|---:|---:|---:|
| 445 · one day | 109 | 74 | 108 | 88 |
| 445 · two days | 170 | 154 | 176 | 161 |
| 566 · one day | 133 | 178 | 176 | 176 |
| 566 · two days | 183 | 187 | 186 | 189 |

At 445, memory was the only success in 16 of 192 one-day replays. At 566, memory was the only miss in 44 of 192. The second moment carries a reproducible short-term cost in these continuations. Both moments illustrate why the time horizon matters. These selected cases cannot establish a general difference between remembering one's own actions and watching others.

Finally, I went back to the decisions themselves. Removing reinforcement alone kept both choices. Silencing the full network at 445 changed the draw to approaching sound, even though the return probability shifted only from 9.37% to 8.96%. At 566 the neural-silenced being still chose to return. Removing explicit recall made both draws select approaching mineral. The coordinates mattered. A story about deliberate learned foraging would go further than the evidence.

## Methods and limits

- **Two sampling schemes.** The camera and provenance study tracks the first eligible return per being after its previous window closes. Different beings can overlap. Branches use the first eligible step in each world after the preceding 20-tick follow-up closes. Neither scheme starts windows after tick 1,580. Both include deaths and unsuccessful attempts. Membership in the two samples differs.
- **Branch fidelity.** The fork copies the full state at the end of the selected tick. The changed position, velocity and heading come from the original movement routine run on the pre-step body. The model takes neighbor snapshots before movement. Other actors on that tick perceive the original snapshot. Observer-only route records for that tick describe the original step. No decisions read those records. The alternate futures then run normal ticks. They start with the same random state, which can diverge when a choice consumes different draws.
- **Energy.** Gross meal energy is measured after the energy cap and before ordinary costs. Distance includes the initiating step and every subsequent movement through the horizon or death. The ratio pools all energy and distance, including failures. It is neither net energy nor lifetime fitness.
- **Uncertainty.** Within each group, resample the 24 paired seed differences with replacement 20,000 times. Show the middle 95% of means for each comparison separately. This is a descriptive measure of sensitivity to the sampled worlds. Seeds are consecutive and these comparisons share a reference. The 192 future streams per case use deterministic offsets to the starting random state. These are sensitivity checks for two fixed situations.
- **Scope.** This test keeps the decision to revisit fixed when changing its direction. It cannot determine the lifetime value of having place memory, why a being made a choice, or the value of the direction for shelter, warmth or contact. The v11 world was unchanged.

## Reproduce

Use the version of the project that contains this report with Node 24.24.0. The code requires no external dependencies. Run from the repository root. The commands use a temporary directory for the full logs. The runs can also be split by seed and the JSON lines concatenated in any order.

```sh
set -e
work=$(mktemp -d)
seeds="$(seq 2001 2024) $(seq 3001 3024)"
for test in scene trace branch
do
  node research/returns/"$test".mjs $seeds > "$work/$test.jsonl"
done
node research/returns/cases.mjs > "$work/cases.jsonl"
node research/returns/inspect.mjs > research/returns/attribution.csv
node research/returns/report.mjs "$work"
```

- [observations.csv](observations.csv) contains the immediate projections and the one-day per-being windows by memory type. Use the all rows for totals. The six subgroups partition them. The stock and exact-site fields apply to food memories only. The field mealViaShare counts first meals preceding any gathering in the window.
- [choices.csv](choices.csv) sums intact and decay-only return probabilities by projected visibility. Divide by n for rates.
- [steps-2001.csv](steps-2001.csv) and [steps-3001.csv](steps-3001.csv) preserve every paired decision. Age is memory age. First is the delay until food was visible, with 21 meaning no detection in 20 ticks. The back fields mean retracing.
- [outcomes.csv](outcomes.csv) and [contrasts.csv](contrasts.csv) aggregate branches by seed and group. Positive differences favor the remembered direction.
- [futures.csv](futures.csv) contains both selected cases. The original stream is j = 0. Zero in the first, meal or died columns means the event did not occur within 40 ticks. [attribution.csv](attribution.csv) reuses the [original removal tests](../README.md) for those choices.

The report checks agreement between the three intact histories on their populations, tick counts and decision totals, and between independent tallies of the tracked windows. Selected full saves are checked against the original engine. The two 40-tick examples must reproduce the original 20-tick branch outcomes on their original streams.
