# Does recognition draw a being closer?

**After at least a day without seeing anyone, accumulated isolation consistently raised the chance of approaching the nearest neighbor. Recognition of that particular individual had a much smaller and inconsistent effect.** The v12 world gives a being a choice of tasks. The approach task automatically targets the nearest visible neighbor. That distinction limits what we can infer about preference.

[Study plan](plan.md) · [First 16 worlds](initial.csv) · [Next 16 worlds](repeat.csv) · [Estimates by group](summary.csv) · [Look up a decision](../tools/README.md)

![Two successive approaches by #4 to different neighbors at the same scale](neighbors.svg)

On seed 10111, #4 went 24 steps without seeing another individual. At tick 187, two were in sight. #4 had watched its offspring #28 on 14 previous ticks, most recently at tick 41. It had never attended to #33. The stranger was 0.27 units closer. At tick 196 both were still in sight, but #28 was closer. Both times #4 selected the same task. The target followed the distance rule. There is no basis here for saying #4 rejected its offspring or changed its mind.

Across 1,747 eligible encounters, 185 had more than one individual in view. In 42 of these, the closest was new to the watcher and a farther individual was already known. The watcher selected the approach task three times in those 42 scenes. A being can still move toward other locations through its other actions.

## Who counted?

We ran 32 fresh v12 worlds for one year apiece. Across 1,242,318 individual decisions, 2,093 first sightings followed at least 20 consecutive decisions without a visible neighbor. Hearing a call was still possible. Every observed world finished with the same saved state as its independent, unmodified replay. A second pass checked birth records, other visible neighbors and random draws. All earlier measurements agreed after converting squared distance to distance for display.

- **346** sightings were too close for approaching. All were parents seeing their own newborns at their shared position. Counting these as choices against approaching would have distorted the comparison.
- **892** eligible sightings were of someone the watcher had never attended to. In 49 cases, the other being already had a record of the watcher.
- **855** involved a previously attended neighbor. In 741 of these, both had records of each other. In 355, both were attending to each other at that moment.

There were 131 approaches to newly attended neighbors and 110 to previously attended neighbors. These groups can differ in energy, kinship, terrain, inherited preferences and other circumstances. Comparing their raw rates cannot isolate the effect of recognition.

## Same individual, moment and draw

For each encounter, we recalculated the action probabilities without the two current recognition inputs. One represents fading familiarity. The other associates that individual with past changes in the watcher's own condition. The being kept the same distance, visibility, kinship, other memories, neural state, learned weights, available actions and random draw. We checked this comparison against the simulation's built-in calculation. We also removed each input alone and checked the direct isolation bonus separately.

The numbers below are **percentage points added to the chance of approaching** a previously seen neighbor. Each world gets equal weight. Brackets give approximate 95% intervals from 20,000 whole-world resamples.

| Influence | First 16 worlds, 431 encounters | Next 16 worlds, 424 encounters |
|---|---:|---:|
| Both recognition inputs | −0.064 [−0.115, −0.013] | −0.022 [−0.078, +0.029] |
| Familiarity alone, holding the other input fixed | −0.064 [−0.115, −0.013] | −0.019 [−0.075, +0.033] |
| Association with past outcomes, holding familiarity fixed | +0.00005 [−0.0034, +0.0031] | −0.0029 [−0.0071, +0.0008] |
| Direct isolation bonus | +7.32 [+5.58, +9.11] | +7.37 [+5.73, +9.02] |

The small negative recognition effect in the first group did not reliably repeat. The same qualification applies when restricting the comparison to three or more prior sightings, kin or other lineages. Recognition raised the probability 404 times and lowered it 451 times. The mean absolute change across individual events was 0.264 percentage points. In all 892 first contacts the recognition comparison left the probabilities and sampled actions unchanged, as expected.

Across the 855 returns, removing recognition changed 14 task choices. Five original approaches became other tasks, four other tasks became approaches and five switched between other tasks. Calling versus silence changed three times. The direct isolation bonus changed 56 of 110 approaches to familiar individuals and 75 of 131 to new ones. Overall, **131 of 241 approaches (54.4%)** switched when this bonus was removed, close to the [earlier result of 53.6%](../motives/README.md#when-an-average-hides-an-influence). These checks preserve the entire prior history. They cannot quantify every indirect effect of experience or establish a private intention.

## A changed action can mislead

At tick 399 on seed 10105, #8 saw #35 after 30 steps without a visible neighbor. The sampler allocates a segment of the range from zero to one to every available task. The segment's width is its probability. Its start depends on the other tasks.

| Same draw of 0.724172 | Start of approach range | End | Approach probability | Chosen action |
|---|---:|---:|---:|---|
| Recognition active | 0.722939 | 0.784361 | 6.142% | Approach #35 |
| Both inputs removed | 0.725681 | 0.788586 | 6.290% | Approach food |

Recognition lowered the chance of approaching, yet shifted the range over the draw. The opposite happened to #44 at tick 889 on seed 10012. Recognition increased the probability but #44 rested instead. These two of nine switches illustrate why the probability and the outcome deserve separate entries in the logbook.

## After the encounter

Each window starts on the following tick. The counts describe actual paths. They include deaths and interactions that lasted only briefly. The first and second parties can attend to different individuals.

| Eligible encounters | Complete calendar windows | Watcher saw same neighbor again | Neighbor watched the focal being | Either died by window end |
|---|---:|---:|---:|---:|
| Familiar, next 20 ticks | 841 | 794 | 542 | 64 |
| New, next 20 ticks | 882 | 852 | 515 | 58 |
| Familiar, next 40 ticks | 833 | 793 | 597 | 101 |
| New, next 40 ticks | 871 | 848 | 573 | 102 |

The year boundary excluded 24 one-day and 43 two-day windows. Windows can overlap. Continued proximity can account for repeated sightings. These figures alone cannot show a desire to meet again.

## Read or reproduce

[World totals](worlds.csv) · [Follow-up by world](attention.csv) · [Probability comparisons](comparisons.csv) · [Review checklist](../logbook/checklist.md)

In each event row, `being` is the watcher and `source` the nearest visible neighbor. The arm records prior attention, and `eligible` records whether the task was available. `p` is approach probability and `lo` the start of its sampling range. Fields marked blind zero both current recognition inputs. `seen` and `reverse` count attention ticks in each direction, `lost` flags either death and blanks mark incomplete calendar windows. Distances are in simulation units. Source values in the CSV are rounded to ten significant digits after computing the comparisons.

Run at the project root with Node 24. The first two commands inspect the illustrated case. The rest reproduce the full study in a new temporary directory.

```sh
node research/log.mjs find --study reunions --seed 10111 --being 4 --tick 187
node research/log.mjs inspect 10111 4 187 12
work=$(mktemp -d)
(seq 10001 10016; seq 10101 10116) | xargs -n 2 -P 5 node research/reunions/observe.mjs "$work"
node research/reunions/report.mjs "$work" --check
node research/reunions/figure.mjs --check
node --test research/*/test.mjs
node research/log.mjs check
```

The next design question is whether beings can learn whom to attend to when more than one individual is visible. A useful test would give several visible neighbors equal access to attention, preserve the option to ignore all of them and offer no reward simply for choosing a familiar being. Version 12 keeps its original behavior. [The v13 experiment](../attention/README.md) tests this question in a separate world.
