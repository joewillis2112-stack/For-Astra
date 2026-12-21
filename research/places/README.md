# Does experience help a being choose where to return?

**It changes where a being goes. A benefit is still uncertain.** On 16 fresh seeds, 1,525 return steps clearly changed direction. A learned estimate made slightly larger errors than a neutral estimate on average. The short-term reward differences were small enough to be consistent with a benefit or a cost. Place learning is an optional v12 world. The default remains v11.

[Plan](plan.md) · [Reference run](../logbook/runs/place-reference/notes.md) · [Logbook](../logbook/README.md) · [Model and viewer](../../index.html)

## Two views of a turn

![Being 5 ate one more meal after turning. Being 3 starved on its actual path and remained alive on the alternate path.](paths.svg)

Seed 73421 is a familiar example and is excluded from all estimates below. White marks the starting point. Gold traces the actual history. Dashed green traces a separate simulation with one movement redirected. Circles along each line mark meals. Each panel fits its own map area. [Inspect every tick](reference.csv).

- **Being 5, tick 38.** Two of its eight candidate memories came from its own meals at ticks 14 and 22. The later event led on distance, recency and initial strength. The local estimates were +0.024 and −0.097, reversing that order. The chance of choosing a return was 2.81% with the new ranking and 2.77% with the original ranking. Both selected a return on the same draw. The endpoints were only 0.068 units apart. After a day it had eaten four times in each world. After two days it had eaten seven times on the actual path and six on the alternative.
- **Being 3, tick 133.** Both local estimates were negative. The less negative one won. The actual path led to no meals and death by starvation at tick 165. The alternative led to three meals and a living being at tick 173. The worlds' random states first differed at the end of tick 138. Changing that step changed this history. We cannot attribute the death to the quality of the place alone.

In the viewer, open **Place learning**. Select a turn. **Compare paths** runs a seed replay, checks the entire saved world and life archive, and displays up to 40 elapsed ticks alongside the alternative. When paused exactly on a turn, choose **Advance two days to compare paths**, confirm **Advance**, then select **Compare paths** on the passage record. The simulation never inserts either alternative into a save.

## What the being can learn

V11 remembers events it performed or saw. A memory fades with age and competes with other remembered events according to distance and strength. V12 adds a private, signed value to each memory. The being has no access to distant resources or a neighbor's reward.

When a step starts within 1.2 units of a remembered event, the being updates the association from that step's existing reward minus its running expectation, clipped to [−1, 1]. One step can update multiple overlapping memories. The update moves the decayed estimate toward this sample by a fraction of 0.04 + 0.16 × trait 0. The estimate decays exponentially with a time constant of 3 + 12 × trait 1 days. A new event starts neutral, including when an event of the same kind nearby replaces the old one. Newborns start without these records.

For more distant memories, the original priority is multiplied by exp(2 × estimate). The top event supplies the usual neural inputs. No reward or action bonus is added for returning. The local value reflects all nearby experiences, including unsuccessful steps and the costs of movement. Its sign does not tell us whether a particular meal was good or bad.

## Results on 16 new seeds

For seeds 6001–6016, each pair started from the same founders and terrain and ran for 1,600 ticks or until extinction. All 16 pairs completed a year. [World totals](worlds.csv) · [Clear turns](turns.csv)

| What changed in the v12 decisions? | Count |
|---|---:|
| Two or more eligible memories competed | 581,824 |
| Different top memory after applying personal values | 79,293 |
| Different action under the same random draw | 1,533 |
| Both chose to return after the top memory changed | 2,413 |
| Their step endpoints differed by at least 0.05 units | 1,525 |

The 1,533 changed actions and the 2,413 decisions where both chose a return are separate subsets of the 79,293. Clear turns accounted for 7.85% of all 19,416 return steps. Each comparison changes just the current ranking, keeping the actual earlier history. This comparison does not reconstruct what the independently running v11 population did.

**Prediction.** At the start of a step back within range after at least one tick outside, take the estimate for the nearest qualifying event. Score it against the next clipped advantage, before updating the estimate. Over 36,734 re-entries the pooled mean squared error was 0.01604 with learning and 0.01591 with a prediction of zero. Learning had lower error in 5 of 16 seeds. This test includes every qualifying re-entry regardless of the action that brought the being there.

**One changed step.** For each world we sampled the first eligible clear turn, then waited through its 40-tick follow-up before taking the next. We excluded turns after tick 1,560 to allow both checkpoints. The 390 comparisons follow the focal being in two copies of the entire world. At the end of the turn, one copy takes the baseline position, velocity and heading. Its internal state and the random state are otherwise unchanged. Both continue under v12. These comparisons isolate a physical movement. They do not remove all learning.

| Elapsed ticks | Meals, actual / alternative | Deaths, actual / alternative | Mean reward difference per seed | Approx. 95% interval |
|---|---:|---:|---:|---:|
| 20 | 353 / 342 | 10 / 10 | +0.058 | −0.016 to +0.127 |
| 40 | 796 / 765 | 20 / 22 | +0.030 | −0.165 to +0.206 |

Meals and deaths are pooled. Reward sums the focal being's existing policy reward over subsequent ticks, ending at death. It includes more than food. Both horizons are cumulative. At seed 6001, being 3 turned on tick 44, trailed by a meal after 20 ticks and caught up after 40. [All paired observations](windows.csv)

**Whole populations.** V12 ended with 217 living and 1,317 births across the 16 worlds. V11 ended with 222 living and 1,378 births. Eight seeds ended with more living beings in v12 and eight with fewer. Survival beyond a year is untested.

[Paired estimates](contrasts.csv) give each seed equal weight. For follow-ups we first average within a seed. Differences are learned minus comparison. The comparison is v11 for population measures, zero for prediction and the other heading for movement. Intervals use percentiles of 20,000 deterministic bootstrap samples of 16 whole paired seeds. With only 16 seeds these are rough uncertainty estimates. The samples share lives, terrain and history within each seed. Treating every step as independent would overstate precision.

## Follow-up on action history

The [place and action study](../specificity/README.md) tested this question on new worlds. The place value added a small amount of predictive information across all crossings. A separate check of arrivals at the intended destination was inconclusive.

## Next question

Does a being learn something about the place, or mostly about the action it happened to perform there? Compare the same predictions against a memory of the being's own recent outcomes for that action without location. Separate arrival, gathering and eating, and test on fresh worlds before changing the default.

## Reproduction

Run with Node 20 or newer from the repository root. The reference script also checks the replay against the original saved state, including the observer archive. Run the comparison with the full seed list to regenerate the four cohort tables.

```sh
node research/places/test.mjs
node research/places/reference.mjs
node research/places/compare.mjs $(seq 6001 6016) > /tmp/inlet-place-study.jsonl
node research/places/report.mjs < /tmp/inlet-place-study.jsonl
node research/log.mjs check
node research/log.mjs find --study places --seed 6001 --being 3 --tick 44
```

To repeat the separate full-year illustration use `node research/places/compare.mjs 73421`. That output belongs outside the cohort file.
