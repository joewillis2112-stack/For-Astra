# What does a place tell a being?

**A remembered place carries a little extra information. Whether it helps a being pick a destination is still open.** Across 48 evaluation worlds, the being's own history of doing the same action anywhere beat its raw place estimate in every world. When an observer already knew the action and recent history, adding the local estimate reduced the remaining prediction error by **0.168%** in the first test and **0.165%** in a separate repeat.

The distinction matters. A being can cross a familiar spot while following a sound or walking to food. The original measure counted that crossing too. When we followed the precise memories that beings were steering toward, the small predictive gain did **not** repeat.

[Original plan](plan.md) · [Repeat decision](repeat.md) · [Destination audit](target-plan.md) · [All estimates](summary.csv) · [Research logbook](../logbook/README.md)

## What the observer was counting

![Three recorded locations of being 12, with the intended memory shown in gold and the scored memory as a green ring](destinations.svg)

On seed 7101, being **#12** illustrates three different outcomes. The circles show areas within 1.2 units of the destination. Each panel centers the target at the same scale. The dashed line points toward it. The panels sample separate ticks.

- At **tick 34** the being reached the exact spot. It had aimed at a meal remembered from tick 16. A gathering event from tick 17 had the same coordinates. The observer scored that event instead. Their values were +0.0278 and +0.0180.
- At **tick 44** the target was still 1.546 units away. The being had entered a different memory's area, 1.197 units from its center.
- At **tick 48** the observer and the being pointed to the same gathering event from tick 31.

The controller still used the event it selected. These differences concern how the observer interpreted an arrival. [Coordinates and examples](examples.csv)

## Design

We used the unchanged v12 simulation for 64 fresh worlds. All completed a year. The observers checked the complete saved state against an independent simulation in every world. The re-entry counts and sums of squared errors also matched the engine exactly. The forecasts described below never fed back into a being, its rewards or the random stream.

| Worlds | Role | Decisions | Scored re-entries |
|---|---|---:|---:|
| 7001–7016 | Fit the forecasts | 561,012 | 30,877 |
| 7101–7116 | First test | 563,834 | 33,891 |
| 7201–7232 | Repeat with the same weights | 1,122,958 | 64,307 |

The repeat was added after seeing the first test because the comparison against zero had changed direction since the [original v12 study](../places/README.md). The destination audit was exploratory and reused the 48 evaluation worlds.

On each re-entry the engine reads the nearest eligible memory before acting. A memory qualifies after at least one intervening tick outside its area. The immediate outcome is the being's own reward minus its running expectation, clipped to [−1, 1]. It includes changes in energy, health, cold and social condition, among other effects. A high value need not mean a meal.

For the main comparison the observer knew which action the being selected and predicted its outcome. Both forecasts use a separate intercept for each action, the being's running reward baseline and two private histories, one for that action anywhere and one for all actions anywhere. Each history starts at zero and uses the same learning rate and decay as v12. Both can include earlier visits here. The second forecast also uses the signed value of the scored memory. We fitted both on the first 16 worlds only. These are observer calculations. The simulation does not supply the fitted models or the two additional histories to the beings.

## What repeated

We used ridge regression with a diagonal penalty of 0.001. The condition check adds energy, health, cold, wetness, isolation, food and ember possession, precipitation, water, cave, elevation and proximity to food, others, shelter, heat and ore. Some of these are observer measurements. The pre-choice comparison uses the running baseline and general outcome history without the chosen action or its specific history.

Each percentage is a relative reduction in mean squared error against the comparison named in that row. Positive means lower error. We average within each world and give worlds equal weight. The percentage rows have different denominators and should not be added.

| Comparison | First test | Repeat |
|---|---:|---:|
| Action and history compared with a neutral prediction of zero | +47.78% | +48.02% |
| **Adding place to action and history** | **+0.168%** | **+0.165%** |
| Adding place before knowing the motor choice | +0.197% | +0.209% |
| Adding place after action, history, body and local cues | +0.083% | +0.072% |
| Adding place to predict the following 20 ticks | +0.096% | +0.108% |
| Using the real memory instead of a matched, disjoint one | +1.021% | +0.570% |
| Adding the intended memory on arrivals at its location | +0.163% | −0.119% |

For the primary test, error went from 0.00905751 to 0.00904234 in 12 wins across 16 seeds. The repeat went from 0.00867083 to 0.00865654 in 21 wins across 32 seeds. The absolute error reductions were 0.00001517 (approximate 95% interval 0.00000431 to 0.00002682) and 0.00001429 (0.00000673 to 0.00002238). Intervals resample whole paired worlds 20,000 times with fixed forecasts. They omit uncertainty from fitting and cannot turn these observational comparisons into causal estimates.

**Why the older result looked different.** The raw place value lost to zero by a small amount in the original 16 worlds. It beat zero by 1.39% and 1.29% in the two new tests. This comparison varies across groups. The same-action history alone beat the raw place value in all 48 new evaluation seeds. Fitting a small correction to an action forecast tests a different question from using the place value directly as a forecast.

**A different memory from the same being.** In 10,357 cases a disjoint memory of the same event type had similar sample count and update time. The actual memory beat this substitute in both tests. The other 87,841 crossings had no eligible substitute. This evidence supports some specificity to the event or location, even though the experience attached to it can still reflect the being's condition or activity there.

**One earlier action here versus elsewhere.** We found 19,254 comparisons out of 98,198 crossings. The other 78,944 had no qualifying pair. The earlier local instance was a slightly worse predictor in the first test and better in the repeat. Both intervals included zero, including after balancing which instance was newer. A single nearby action did not reliably outperform the same action elsewhere. At seed 7101, #19, tick 50, the real memory beat a substitute, yet a past approach to food elsewhere predicted the outcome better than the earlier approach here. [Inspect examples in both directions](cases.csv)

**Timing and food.** For the next 20 ticks, the target was the sum of future clipped advantages divided by 20, starting after the scored decision. Accrual stopped at death. Of 98,198 crossings, 611 were too close to the time limit. The 97,587 remaining windows included 88,606 gathers and 87,779 meals. A death occurred in 2,204 windows. Overlapping windows can count the same event repeatedly. An arrival after a full day away showed a positive average in both groups, with the first interval spanning zero. The separate gather and eat checks were also inconclusive across groups. See [every subgroup](summary.csv) and [the per-world counts](worlds.csv).

## Did the being reach the place it was aiming for?

The exploratory audit followed all **53,225 return steps** in the evaluation worlds. A step is one movement. Many movements can belong to one journey. Exactly 95 steps lacked a subsequent decision, 46,581 ended outside the intended area at the next decision and 6,549 reached it. Of those arrivals, 192 target memories had no earlier personal outcome and 17 were no longer present. That left 6,340 eligible target arrivals.

| What the observer scored immediately after a return step | Count |
|---|---:|
| The exact intended memory | 2,029 |
| Another event at identical coordinates while both memories qualified | 4,126 |
| Another event at a different point while both memories qualified | 185 |
| Another event while the intended area was still out of reach | 2,419 |
| Another event while the target lacked samples or had disappeared | 25 |
| **All scored crossings after return steps** | **8,784** |

The other 89,414 scored crossings followed other actions. When both memories qualified but differed, 4,126 of 4,311 pairs shared a location. Distinct events at that one spot can have different values. Substituting the intended event on those overlaps made no consistent difference. On all eligible arrivals, using the intended memory reduced error in the first test and increased it in the repeat. Both intervals spanned zero. These were tests of the next outcome on arrival. They do not settle the value of the original travel decision or explain the being's intent.

[Destination counts](targets.csv) · [All paired scores by seed](scores.csv) · [Fitted coefficients](coefficients.json)

## Next question

When a being is still some distance away and has a genuine choice, does its ranking predict the cost of getting there and what happens after arrival? Score the proposed destination at the moment of choice. Include interrupted trips and failed attempts, and distinguish staying at one spot from returning to it. Keep v12 optional while that remains open.

The [journey follow-up](../journeys/README.md) now tracks that original choice and the attempts that never reached their target.

## Reproduce or inspect

Run from the repository root with Node 24.24.0, the version used here. The first command rebuilds one case only. The logbook indexes the first improvement and miss per comparison in each evaluation world and the first example in each destination category where available. Missing examples can be reconstructed by seed, being and tick.

```sh
node research/specificity/inspect.mjs 7101 19 50
node research/log.mjs find --study specificity --seed 7101 --being 12 --tick 34
node --test research/specificity/test.mjs
```

For the full comparison, use an empty temporary directory. The collector refuses to replace existing raw results. The report checks the frozen coefficients and all tables, examples and the figure. Omit `--check` to regenerate study files.

```sh
run=$(mktemp -d)
node research/specificity/observe.mjs "$run" $(seq 7001 7016) $(seq 7101 7116) $(seq 7201 7232)
node research/specificity/targets.mjs "$run" $(seq 7101 7116) $(seq 7201 7232)
node research/specificity/report.mjs "$run" --check
node research/log.mjs check
```

Table keys are defined in [forecast.mjs](forecast.mjs) and [targets.mjs](targets.mjs). In the tables, `incidental` means every crossing outside the strict exact-event definition, including other memories at the same coordinates. `gain` is reference error minus alternative error. In `cases.csv`, `direct` and `dayAway` select subsets of the primary comparison. In `examples.csv`, `tick` is the tick after the return movement. Only the observer sees these comparisons.
