# Two days after a call

**A sound assembled from different speakers can change a route long enough to affect a meal.** That happened in both directions. Some apparent effects also came from the order in which other beings drew random numbers. In the [earlier hearing study](../hearing/README.md) the count stopped at the first task.

In [The Inlet](../../index.html) choose **Signals → Four voices, one pair · #24 → Follow both paths**. Compare shared and ordinary draws at day two. Below the routes choose **Follow #43 after resting**, open both paths and jump to the first difference in harm. Continue to #31 for a different outcome. Each example rebuilds its own island. In a live world **Why this action?** only offers the comparison for a learned final pair or a familiar fragment. It ends at the earlier of two days or the last recorded tick.

## Three histories worth inspecting

Each listener below had previously grouped that pair exactly once, across different speakers. Each time it heard the pair again, two more speakers contributed. These examples were chosen after looking at the results.

| Island, listener, tick | Heard | Recorded → omit once | What followed under shared draws |
|---|---|---|---|
| 15107, #24, 113 | `8a` | Wander → Approach food | Both ate twice. They finished 0.02 units apart. The recorded energy advantage fell from 10.13 with ordinary draws to 0.02 with shared draws. |
| 16003, #43, 889 | `5d` | Rest → Approach mineral | Both ate at 892. Only the recorded route took fire damage at 905–909 and 912. It gained a second meal at 925. Both took fire damage at 929. The recorded being finished with 13.72 more energy and 24 less health. |
| 16103, #31, 551 | `5f` | Approach another → Rest | The recorded being ate no meals. Its alternative ate once. They finished 5.14 units apart. |

On #43's ordinary branch the alternative died at tick 921. On the shared branch it lived through tick 929. Any claim that the sound saved this being would depend on how chance was handled. Meal counts alone also miss the earlier injuries. The replay tracks fire, cold, water, starvation, unsafe food and actual recovery after the health cap, using the terms charged by the model.

## How often did the difference persist?

We took every v16 choice that changed when omitting only the weights of the final pair assembled from two callers. We repeated the previous 16 seeds and collected the next 16 separately. Each island ran 1,600 ticks. The [plan](plan.md) predates the new results.

| Islands | Joined different voices | Pair familiar | Task changed | Prior hearings exclusively mixed |
|---|---:|---:|---:|---:|
| 15001–15008 and 15101–15108 | 24,404 | 5,453 | 95 | 24 |
| 16001–16008 and 16101–16108 | 34,825 | 8,818 | 173 | 35 |

Use the **same cases** for each pair of rows below. Each window starts with the decision itself, followed by 20 or 40 ticks. Other tasks count cases where at least one other identifiable being chose differently during the window while the listener was alive in both. More and fewer compare cumulative recorded meals to the alternative.

| Islands | Days | Cases | Draws | Other tasks | More meals | Fewer meals | Islands with meal differences |
|---|---:|---:|---|---:|---:|---:|---:|
| Previous | 1 | 92 | Ordinary | 75 | 16 | 11 | 13 |
| Previous | 1 | 92 | Shared | 51 | 8 | 7 | 11 |
| Previous | 2 | 74 | Ordinary | 65 | 20 | 18 | 14 |
| Previous | 2 | 74 | Shared | 55 | 12 | 12 | 13 |
| Fresh | 1 | 158 | Ordinary | 120 | 22 | 21 | 10 |
| Fresh | 1 | 158 | Shared | 89 | 9 | 15 | 12 |
| Fresh | 2 | 133 | Ordinary | 109 | 24 | 43 | 15 |
| Fresh | 2 | 133 | Shared | 94 | 15 | 22 | 13 |

**Incomplete windows matter.** The main shared comparison stopped early in 21 previous and 40 fresh cases by day two. Among the 40 fresh cases, the recorded listener alone survived in six at the stopping tick and the alternative alone survived in one. A different birth or death elsewhere can end matching while the listener survives. Cases where both listeners died remain in the counts, with no further actions or meals. The two-day fresh paired set includes 12 such cases under shared draws. It cannot estimate a survival benefit.

**Sensitivity to new events.** Both versions of shared draws and the ordinary alternative reached day two in 71 previous and 125 fresh cases. The two shared variants agreed on a nonzero direction of meal difference in 18 previous and 27 fresh cases. Restricting to pairs previously heard exclusively across speakers leaves 17 and 26 cases, with agreement on a difference in 4 and 5. These are overlapping histories of the same islands. One observation may contribute to another. None demonstrates a shared vocabulary or an intention to influence anyone.

## What the comparison changes

1. Start immediately before the decision. Keep hearing, the longer stream, previous learning, movement options, demonstrations and the original sampling draw. For this listener and tick only, withhold the final pair’s learned task scores. The interactive viewer also supports withholding the carryover of a familiar fragment. The counts here concern pairs only.
2. Rebuild the recorded path without an intervention and check the saved world against the unmodified simulation. Verify both altered choices against the single-step comparison. Let all subsequent decisions, rewards and learning run in full.
3. In the ordinary alternative, one random sequence feeds all actions. A wandering turn, a food pickup or a vocalization can move the next draw. A match at tick boundaries can miss changes that cancel within a tick. Of 39 decisions involving wandering, the random states diverged on that first tick in 24.
4. For the diagnostic alternative reuse recorded draws at the same tick for the same purpose. Match environmental events by site, group ordering by shuffle index, individual decisions and physical actions by actor, offspring by parent, and new neurons by being and position. A deterministic fallback supplies draws for events unique to the alternative. A second run changes the fallback seed. End each diagnostic on the first tick whose living IDs or parentage differ. The original world and ordinary alternative keep running. There is no privileged way to assign chance after paths separate.
5. A control omitting nothing checks the complete worlds, including random state and movement projections. A second control compares serialized saves and observer records against the previous build. The diagnostic never changes a production save.

## Evidence and reproduction

- [Worlds](worlds.csv) includes islands with no changed choices. [Events](events.csv) records the listener, both sources, prior single and mixed counts, first pair and alternatives. A tone is a hexadecimal symbol. Treat the column as text to retain leading zeroes.
- [Outcomes](outcomes.csv) has one row per event, arm and horizon. The key is seed, being and tick. `stop` and event times are offsets, with zero meaning the initial decision. An empty event field means none observed through the stop. `split` always refers to the ordinary stream. `additional` counts unmatched draws through the last observed listener state. `task` and `voice` start one tick later, while `neighbor` includes the initial tick. In ordinary runs the observer compares other survivors by ID, parent and age. This is a comparison of tasks anywhere on the island. Spatial proximity and social transmission are separate questions. Energy and health are recorded minus alternative. Distance and those differences are withheld after death.
- [Summary](summary.csv) retains every window in `full`, complete ordinary and primary shared windows in `paired`, all three complete in `robust` and the exclusively mixed subset of that intersection in `mixed`. `matched` and `alternate` use different fallbacks. `sameSign` compares nonzero meal directions to the second fallback, or to the primary match on the alternate row. `close` means less than 0.1 unit, `far` at least one unit. Energy and health gaps are absolute differences of at least five among surviving pairs.

From the repository root with Node and Bash, use a fresh scratch directory. The first command after the run validates all four published tables without replacing them.

```sh
dir=$(mktemp -d)
printf '%s\n' {15001..15008} {15101..15108} {16001..16008} {16101..16108} |
  xargs -P 4 -n 1 node research/consequences/observe.mjs "$dir"
node research/consequences/report.mjs "$dir" --check
node --test research/consequences/test.mjs
node research/log.mjs follow 16003 43 889 16 pair
node research/log.mjs follow 14001 19 99 15 fragment 20
node research/log.mjs find --study consequences --seed 15107 --being 27 --tick 113
```
