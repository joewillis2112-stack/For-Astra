# Can a being anticipate a journey?

**The beings show sensitivity to what they would give up right now. The evidence for anticipating a journey's later payoff is inconclusive.** Distance made arrival and energy use much easier for an outside observer to predict. Most of the consistent preference for nearby places came from the built-in memory ranking. We found no consistent extra preference for shorter trips in the learned motor weights.

[Download the interactive replay](https://github.com/joewillis2112-stack/For-Astra/raw/refs/heads/main/research/journeys/replay.html) · [Study plan](plan.md) · [Comparison tables](summary.csv) · [Logbook](../logbook/README.md)

Open the downloaded HTML file in a browser. It runs offline. Each of the 33 cases shows a return the being actually chose, alongside another possible first action. Scrub from the instant before the choice through the next two days. Select **Fit paths** for small movements. The displayed clock includes the first step.

![Two natural returns with opposite effects on meals over the first 20 ticks](comparison.svg)

Both beings reached the area they aimed for. The white dot marks the start. Gold follows the original world. Dashed green follows the same being after changing its first action to approaching a mineral. The circle marks the remembered area. The panels use independent scales.

- **Case 9, seed 8104.** At tick 1,381, #57 started toward a place remembered from a meal. Over the next day it ate once. The alternative led to three meals. The random states first differed at the end of tick 1,386.
- **Case 14, seed 8109.** At tick 1,061, #73 made the same kind of choice. This time the return led to one meal, and the alternative led to none. Both paths entered the target circle.
- **Case 1, seed 8101.** At tick 261, #4 began a return but went a day without another step toward that target. Both paths included four meals in the first day. In the second day the being died in the alternative world. The random states had diverged at tick 269. These histories cannot establish that the initial direction alone kept it alive.

## What happened to every trip?

The [previous study](../specificity/README.md) found that the nearest memory on arrival could differ from the one that motivated the step. Here each journey follows the selected event from its first step, including cases where the being never came close. The first 16 worlds supplied 12,597 journeys for fitting forecasts. The two independent evaluation groups supplied another 25,215.

| Trip outcome | First 16 test worlds | Next 16 worlds | Mean ticks per trip, combined | Mean energy charge, combined |
|---|---:|---:|---:|---:|
| Reached the intended area | 4,928 | 5,065 | 5.26 | 2.58 |
| Switched to another memory | 2,009 | 1,950 | 13.81 | 6.51 |
| Went a day without steering back | 5,087 | 5,107 | 23.93 | 11.64 |
| Died before arriving | 488 | 482 | 14.88 | 7.22 |
| Still open at year end | 47 | 52 | 11.05 so far | 6.51 so far |

Of 9,993 arrivals, only 4,209 ended with a return movement. Another action could carry a being across the boundary. Of the 9,926 arrivals with time for a full subsequent day, 5,117 were followed by at least one meal. A meal may have been carried in or gathered elsewhere.

The engine ends an attempt on entering a 1.2-unit radius, switching targets, death, or a day without steering back. The elapsed charge includes all motion and maintenance while the trip remained open. It excludes energy gained by eating and energy transferred into reproduction. It counts the model's requested drain even if energy reaches zero. A longer attempt naturally accumulates more maintenance. This charge cannot tell us how much energy the being would have saved by doing something else.

[World totals](worlds.csv) · [Charges, time, meals and deaths by ending](endings.csv) · [First example of each ending per evaluation world](examples.csv)

## Could the consequences be predicted before moving?

We fitted observer forecasts on seeds 8001–8016 only. Test seeds were 8101–8116, followed by 8201–8216 without refitting. All worlds used v12 for one year. The same observational forecasts were never supplied to the beings.

Each row below measures the reduction in mean squared error when adding the named information to the preceding forecast. The starting forecast used the being's first 15 body and sensory inputs. Proximity is one divided by one plus distance. The memory features add faded strength, event type and signed local experience. The last row adds the being's return probability and how much that probability changes when the current destination inputs are silenced.

| Information added | Arrival by 20 ticks | Trip cost through 20 ticks | Reward through 20 ticks | Reward through 40 ticks |
|---|---:|---:|---:|---:|
| Proximity and its square | 36.54% / 35.78% | 36.51% / 35.50% | 0.31% / 0.20% | 0.20% / 0.23% |
| Other memory features | 0.46% / 0.34% | 1.09% / 0.59% | 2.00% / 1.79% | 1.92% / 1.47% |
| Motor probabilities | 1.72% / 2.58% | 2.37% / 3.17% | 1.35% / 1.19% | 1.14% / 1.13% |

The first number is the test and the second the repeat. Each row has its own denominator. The estimates use 25,072 eligible departures for 20 ticks and 24,917 for 40 ticks. Late starts stay in the outcome counts. Death ends accrual. Reward is the existing learning signal, including energy, injury, cold and social effects. Reward windows follow the being even after the trip ends and may overlap. Arrival and charge refer only to that original attempt.

The being's current state helps predict what happens to it. Whether it picks better opportunities is a separate question. [Forecast errors by world](forecasts.csv) · [Fitted weights](models.json)

## Was starting a return more useful when the being favored it?

Every 40 ticks, beginning at tick 21, we selected the first being in the engine's normal shuffled order that had a destination and no open journey. Selection did not depend on its action. We replayed the complete world twice from immediately before that tick.

One copy started a return. The other used the same draw to choose among the remaining available actions. Both kept their original action probabilities for learning. We made no further changes. An alternative could later reach the same place. Of the 1,248 opportunities, **33 were actual return decisions**. The other 1,215 tested what would happen if a return began when the being had chosen something else.

We compared the top and bottom thirds of return probability within each seed. Each group contained 208 opportunities in each test. The mean return probabilities across both tests were 5.86% in the upper group and 0.53% in the lower group. Even in the upper group, a return was usually unlikely.

Positive differences below mean that starting a return was relatively more rewarding in the higher-probability group. The values are differences between two paired effects. They are not survival rates.

| Reward window | First test, approximate 95% interval | Repeat, approximate 95% interval |
|---|---:|---:|
| **First 20 ticks, primary test** | +0.161 [−0.120, +0.427] | +0.076 [−0.169, +0.305] |
| First action alone | +0.141 [+0.062, +0.217] | +0.234 [+0.137, +0.335] |
| Remaining 19 ticks | +0.020 [−0.275, +0.315] | −0.158 [−0.468, +0.130] |
| First 40 ticks | +0.300 [−0.184, +0.807] | +0.111 [−0.337, +0.531] |

The immediate difference has a concrete explanation. In the lower group the alternative was gathering or eating in 153 of 416 decisions. In the upper group it was only 13 of 416. In a follow-up breakdown excluding those two alternatives, the mean first-step reward differences were −0.0045 and −0.0052 respectively. This breakdown is descriptive because it conditions on the alternative action. The 238 opportunities without visible or carried food gave an inconclusive 20-tick result. One seed supplied too few such decisions to form thirds. Grouping by local value, full memory rank or the effect of destination inputs also showed no consistent 20-tick advantage.

Across all forced comparisons, the return paths entered the original area within one day **350 times versus 191**, but there were **1,381 meals versus 1,605**. Death counts were 59 versus 58. The first step can change later encounters and which random draws are consumed. In 1,154 pairs the random states diverged within 40 ticks. These are consequences of starting a return in the tested circumstances. They do not measure the effect of removing all memory.

[Every paired decision](paired.csv) · [Within-world comparisons](contrasts.csv) · [All estimates and intervals](summary.csv)

## Did learning create a preference for shorter trips?

A separate [distance check](distance-plan.md) followed 392,307 eligible decisions in 16 additional fresh worlds, seeds 8301–8316. Of these, 389,313 had multiple candidates.

1. **Which memory won?** Removing the built-in distance divisor while holding strength, age and local experience fixed changed the winner 108,361 times. Of 11,448 actual return starts without an open trip, 3,226 targeted a closer place because of this rule.
2. **Would the being start the trip?** We kept the winning memory, the other inputs and the draw fixed. Representing the destination to the network as 1.5 rather than 5 units away gave mean return probabilities of 2.9256% and 2.9271% respectively. The choice switched into return 199 times and out 165 times. A switch can reflect changes in the other actions' probabilities too.
3. **What did weight updates contribute?** We repeated that comparison with each neuron's original motor output weights. The learned change in the near-minus-far probability gap was −0.00030 percentage points, with a 95% interval from −0.00089 to +0.00028. The direction was positive in eight worlds and negative in eight. The earlier neural state, other memories and body were still those of the current being.

This isolates one input and one set of weights. It leaves open other ways of learning about effort. The controller has a location ranking and a learned action policy. We found no explicit estimate of future trip cost in its decision code.

[Distance checks by world](distance.csv) · [Cases where the same draw changed the choice](switches.csv) · [Sensitivity estimates](sensitivity.csv)

## Reproduce

All 64 original worlds matched independent, uninstrumented v12 replays, including the entire final saved state and random state. The 48 journey runs also matched the engine's counts for starts, steering steps, arrivals, failures and remaining trips. The 33 natural return trajectories matched the original beings at every recorded tick. The observers and replay page never access a browser save.

We used Node 24.24.0. Run from the repository root. The raw traces are temporary and reproducible. Each collector refuses to replace existing results. The report recreates the compact tables, diagram and embedded replay records. Omit `--check` to write those outputs.

```sh
run=$(mktemp -d)
node research/journeys/observe.mjs "$run" $(seq 8001 8016) $(seq 8101 8116) $(seq 8201 8216)
node research/journeys/distance.mjs "$run" $(seq 8301 8316)
node research/journeys/report.mjs "$run" --check
node --test research/journeys/test.mjs research/specificity/test.mjs research/logbook/test.mjs
node research/log.mjs find --study journeys --seed 8104 --being 57 --tick 1381
```

The [analysis](evaluate.mjs) uses linear forecasts with diagonal penalty 0.001, bounding arrival predictions to [0, 1]. Seed averages have equal weight. Approximate intervals use 20,000 deterministic paired bootstrap draws of whole seeds, conditional on fitted coefficients. The primary comparison was specified in advance. Secondary comparisons are diagnostic. In the summary, `n` counts observations for forecasts and the size of **each** tail for contrasts. `overall` uses all pairs against zero. In the paired table, `arm` indicates the within-seed probability group. `split` is the first tick ending with different random states.

**Next question.** Can a being learn to distinguish a costly destination from a cheap one when both are equally far away? A comparison at equal distance could separate terrain, bodily state and past experience from the built-in distance preference.
