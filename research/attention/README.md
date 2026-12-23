# Can experience change whom a being watches?

**Yes, in the optional v13 world.** In one replay a being approached a farther neighbor because of an earlier meal. The being had gathered the food itself. That makes this a useful example of both learning and misattribution.

[Open the viewer guide](../../README.md#version-13--attention) · [Study plan and follow-up](plan.md) · [World pairs](worlds.csv) · [Matched decisions](steps.csv) · [Group estimates](summary.csv)

## One meal

Seed 11002, being #12. This was the first approach switch in this world. I selected it for further investigation after seeing the results.

- **Tick 71.** #12 gathers a piece of food.
- **Tick 73.** #12 eats that very item while watching #23. The food raises #12's energy. #23 is wandering. #27 is also visible.
- **Tick 94.** #12 approaches #23, 3.39 units away. The other candidate, #27, is 1.72 units away. Equal attention scores would have selected #27.

Was the meal relevant? I replayed the world five more times. Each replay removed one part of the attention update at tick 73. #12 still ate, received the energy, formed memories and learned from the action. The simulation checked the identity of the food item at consumption. All other saved state matched at each tick from 73 through 93, excluding #12's attention scores and the attention diagnostics. The behavior, including whom #12 watched, matched until tick 94.

| Contribution removed at the meal | Chance of #23 at tick 94 | Chance of #27 | Approached |
|---|---:|---:|---|
| None | 35.03% | 32.44% | #23 |
| All attention learning for this decision | 31.99% | 33.19% | #27 |
| General scores alone | 34.17% | 31.49% | #23 |
| Both individual scores | 32.80% | 34.20% | #27 |
| Only the increase for #23 | 33.24% | 33.32% | #27 |
| Only the decrease for #27 | 34.58% | 33.31% | #27 |

The remaining probability belongs to watching nobody. We reused each option's random draw. The last row shows why the largest chance can still lose. Either personal update was enough to tip this particular draw back to #27 when removed. The opportunity for a mistake is built into the learning rule. When something good happens, the watcher can increase its score for a bystander and lower the score for a familiar individual it passed over. This case establishes no generosity, affection or reliable judgment of who helped.

[Six outcomes](meal.csv) · [Replay this intervention](meal.mjs) · [Inspect the original decision](../logbook/guide.md)

## Two ways a switch can matter

![The two first steps of being 13 in a replay from seed 73421](decision.svg)

On the reference island, #13 had watched #21 more than twice as often as #8. Removing the individual scores alone changed the winner from #8 to #21. Replaying with all attention scores equal changed the first step by 0.416 units. Both histories included two meals by tick 137. The worlds' random states first differed at the end of tick 130.

Earlier, at tick 57, #6 watched #26 and approached. With equal scores #6 watched #30 and sought cover. The nearest was #19. The viewer pauses on an attention switch followed by an actual approach. The second task only becomes known after replay.

## What changed in the model?

In [v12](../reunions/README.md) the watched individual was always the nearest visible one. In v13 the candidate list contains every other individual within sight of the watcher and one option to watch nobody. The ridge blocks sight and precipitation reduces the range from six units to four. Every candidate starts with equal probability, so the combined chance of watching someone rises with crowd size. Hearing still works separately.

Each watcher starts with four zero weights. They can change the general tendency to watch someone and the influence of proximity, familiarity and outcomes previously associated with that individual. Known contacts can also acquire their own fading scores. Newborns inherit learning and retention traits and start with no contact history. There is no kinship input to the attention calculation. The existing task policy still has inherited biases and kin cues.

The engine adds a deterministic Gumbel sample to each score and selects the maximum. The key uses the world seed, tick, watcher and option. The comparison reuses the same samples without advancing the main random stream. The displayed probabilities come from a softmax of the scores. The watcher learns from its usual outcome relative to its running baseline. The update scales with the difference between the selected indicator and each option's probability. Only individuals already recorded or just watched can receive a personal update. This allows chance associations like the meal above.

Company still reduces isolation and removes the calling penalty for being alone, even if the watcher selects nobody. A sighting, an approach, a possible gift and the opportunity to observe a demonstration depend on the attended individual. The viewer stores the first group sighting and first approach switch plus up to 24 recent examples in each of three categories. Its counts cover the full run.

## How often did learning make the difference?

Across 32 fresh worlds there were 1,022,189 individual decisions with at least one neighbor visible. In 318,916 the being watched nobody. Resetting all scores for the current draw changed 64,550 choices. Most involved watching nobody on one side.

| Group | Several visible | Switched between individuals | Share |
|---|---:|---:|---:|
| 11001–11008 | 190,589 | 3,353 | 1.76% |
| 11101–11108 | 191,209 | 3,502 | 1.83% |
| 11201–11216 | 359,422 | 6,325 | 1.76% |
| All fresh seeds | 741,220 | 13,180 | 1.78% |

Removing only individual scores switched neighbors 10,533 times. That is a separate comparison and can overlap with the 13,180 cases. Of 40,508 approaches, 26,313 targeted someone farther than the nearest. Sampling alone produced 26,918 such approaches out of 41,237 in the equal-score controls. Distance alone is poor evidence of a learned preference.

### Replaying the decision

In 756 of the 13,180 switches the actual task was an approach. We took the first four such cases per world and the first four switches followed by other tasks. These are early examples. The starter island is separate from all reported totals. Every sampled natural branch matched an independent simulation. A second copy began at the start of the decision tick and used equal attention scores and probabilities for just that watcher and tick. Both worlds continued learning normally.

- In **102 of 128** sampled approaches, both versions approached but targeted different neighbors. In 32 the equal-score choice was the nearest neighbor and the learned choice was farther away. In 89 of the 102, the first steps ended at least 0.05 units apart. Momentum and crowding can make a target change hard to see.
- In **26 of 128**, the alternative chose a different task. Of the 128 other cases, 125 kept the same task and only one alternative became an approach.
- By 20 ticks after the decision, the 128 approach windows contained 148 meals and three deaths on the actual side, versus 145 and three in the alternative. By 40 ticks the totals were 304 and six versus 291 and seven. All windows reached both horizons. Counts include the decision tick. Multiple windows may cover the same individual or meal.
- The random states had diverged in 93 windows by 20 ticks and 111 by 40 ticks. Later outcomes include the effects of different subsequent draws. The windows cannot establish that a target was beneficial.

## Population and learning

Separate whole-world controls used the same seeds and the same access to every visible neighbor, with attention learning disabled throughout. Each version developed its own history. All 64 runs completed 1,600 ticks. Intervals approximate 95% uncertainty by resampling whole seed pairs 20,000 times within a group.

| Group | Mean living with equal chances | With learning | Difference and interval | Fewer / tied / more |
|---|---:|---:|---:|---:|
| First 8 | 13.38 | 13.63 | +0.25 [−4.00, +4.00] | 3 / 1 / 4 |
| Repeat 8 | 14.00 | 9.13 | −4.88 [−7.25, −2.88] | 8 / 0 / 0 |
| Follow-up 16 | 13.63 | 11.56 | −2.06 [−5.75, +1.00] | 10 / 1 / 5 |

I added the follow-up after seeing the second group. It points in the same direction with a wide interval that includes zero. Across all 32 pairs, the learned worlds ended with 367 living beings versus 437. **57 fewer births and 13 additional deaths** account for that gap. The results leave open whether an individual faces greater risk.

There were 22,592 observed demonstrations with learning versus 22,949 with equal chances. Observed examples changed 6,394 visible actions versus 6,130. The early increase in that count weakened to just 1.13 additional actions per world in the follow-up. Gifts totaled 85 versus 89 and calls 272,126 versus 284,859. These raw counts also reflect different populations and exposure. They provide no clear reason to promote this version to the default.

**Next question.** How often does a change in attention trace to an outcome the other being helped produce? Identify the item and its transfer history before comparing self-gathered meals with gifts. Retain failed exchanges and harmful meals. Separately check whether the birth gap persists after accounting for how much time beings spend eligible to reproduce.

## Reproduce

Run from the repository root using Node 24. Use an empty temporary directory for the per-seed files. The analysis reads the simulation from the viewer itself.

```sh
work=$(mktemp -d)
(seq 11001 11008; seq 11101 11108; seq 11201 11216; echo 73421) | xargs -n 1 -P 4 node research/attention/observe.mjs "$work"
node research/attention/report.mjs "$work" --check
node research/attention/meal.mjs --check
node research/attention/figure.mjs --check
node --test research/*/test.mjs
node test.mjs
node research/log.mjs check
node research/log.mjs inspect 11002 12 94 13
```

In the step table, `source` is the actual target, `without` the equal-score target and `shared` the target with only general scores. Zero means nobody. `gap` is the distance between step endpoints. A blank `split` means the random states matched at every observed tick boundary. In the group summaries `baseline` denotes equal chances and `augmented` denotes learning. Differences always subtract the former from the latter.
