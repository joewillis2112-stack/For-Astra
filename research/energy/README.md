# When keeping food becomes less attractive

Open **World → Two-way meals · #53 → Eat or share?** on the starter island. In your v17 island, **Two-way meals** offers the same control as soon as a being holding food has watched someone in reach with empty hands. The viewer includes opportunities where no food moved.

At tick 522 on seed 17001, #53 was carrying food, had 105.28 energy out of 110 and was watching #38. #53 gave the food to #38. Keep the same draw and change only how strongly hunger favors eating. At the value for 30 energy, #53 eats. At 100, #53 rests. **Actual** returns to the original handoff. These are three samples of the same decision with one score varied. The real history stays unchanged.

## The missing denominator

In [the previous study](../kinship/README.md), seven of eight completed return transfers began at 100 energy or higher. We chose the threshold after seeing those eight examples, then kept it fixed on twelve new v17 islands. [The plan](plan.md) records which measurements came first. Each island ran for one year or until extinction. Opportunity counts include related beings, unrelated beings, first meetings and repeated encounters.

| Sample | Energy at the decision | Shared / opportunities | Sharing rate | Returned a meal to a previous giver and they ate it |
|---|---|---:|---:|---:|
| Original | 100 or higher | 96 / 938 | 10.23% | 7 |
| Original | Under 100 | 94 / 3,720 | 2.53% | 1 |
| Fresh | 100 or higher | 90 / 986 | 9.13% | 10 |
| Fresh | Under 100 | 88 / 3,690 | 2.38% | 4 |

**The difference persisted on new islands.** Within the fresh cohort 306 individuals had opportunities in both ranges. Comparing each individual's rate with itself, 59 shared more often in the high range, 25 less often and 222 tied. Of the ties, 220 never shared. The mean within-individual difference was +5.62 percentage points, weighting each qualifying individual equally. On the original islands these counts were 68, 35 and 199 out of 302, with a mean difference of +7.53 points. Sparse histories and repeated meetings limit what those differences can tell us.

Among high-energy opportunities on fresh islands, 14 of 106 involved giving to a previous giver, compared with 76 of 880 when the target had no such recorded history. Among lower-energy opportunities the corresponding numbers were 4 of 85 and 84 of 3,605. Target selection, physical proximity and learning history were free to differ. We cannot infer a motive to repay someone. A previously received meal may itself contribute to how full a potential giver is.

## The score for eating

When food is already in hand the direct hunger contribution to eating is `4 × (1 − energy / 110)`. The direct hunger term for moving toward food is unavailable. We held body state, memories, neural activation, eligibility, the neighbor, every other score and the draw fixed. We computed four distributions at every opportunity. These were recorded hunger, the values for 30 and 100 energy and zero hunger contribution at 110. These probes do not feed the next tick. Removing this term leaves neural sensitivity to hunger intact.

| Same opportunities | Mean sharing probability at 30 | At 100 | No direct hunger term | Chose sharing at 30 | At 100 | Switched into sharing | Switched out |
|---|---:|---:|---:|---:|---:|---:|---:|
| Original 4,658 | 0.72% | 8.76% | 11.19% | 38 | 410 | 410 | 38 |
| Fresh 4,676 | 0.71% | 8.76% | 11.20% | 24 | 407 | 406 | 23 |

Sharing became more probable at **every** opportunity when we lowered the eating score from its value at 30 to its value at 100. The model normalizes all eligible tasks together. It therefore takes no direct increase in the sharing score to raise its probability. Other eligible tasks also become more probable.

**Why did 23 fresh choices still switch away from sharing?** Choose **See the interval move · #5**. In seed 18001 at tick 436 the recorded action was to move away from sound. The independent comparison reuses the draw 0.993021. Each action receives an interval as wide as its probability, placed in fixed motor order. Reducing the width allocated to eating also moves the start of the sharing interval.

| Eating score at | Share interval | Probability | Action at that draw |
|---|---|---:|---|
| 30 energy | 0.991712 to 0.995481 | 0.38% | Share |
| 100 energy | 0.786256 to 0.883471 | 9.72% | Last seen |

The interval grew but no longer included the draw. The recorded action and both comparison actions differ. An isolated action change does not tell us the direction of a probability change.

## Evidence and reproduction

- [World totals](worlds.csv) and [summary](summary.csv) separate original and fresh seeds. The prior subset means the target had previously handed the focal being an external meal that it ate. A qualifying return meal requires a different item, handed over on a later tick and eaten by that previous giver.
- Every eligible choice is in [17001–17006](choices-170.csv), [17101–17106](choices-171.csv), [18001–18006](choices-180.csv) or [18101–18106](choices-181.csv). `prior` gives the previous meal tick and `eaten` the tick of a qualifying external meal following this handoff. Empty means no qualifying event was observed. `p`, `p30`, `p100` and `pOff` always describe sharing. `low`, `high` and `off` give the three comparison actions. In the summary `gain` and `loss` compare recorded and zero direct hunger. `enter` and `exit` instead compare 30 and 100.
- [Within individuals](within.csv) gives both denominators for every being observed on both sides. The difference is high minus low as a fraction. An island's IDs are local.
- The independent collector checked each recorded action, food balances, and final save equality with an unobserved run. It also checked the twelve original islands against the earlier study, including the full list of opportunities to return a meal. The interactive viewer uses the production sampler separately. Its test compares all choices in a short replay against the collector.

In Bash with Node, create a fresh scratch directory and run these commands from the repository root.

```sh
dir=$(mktemp -d)
printf '%s\n' {17001..17006} {17101..17106} {18001..18006} {18101..18106} |
  xargs -n 1 -P 4 node research/energy/observe.mjs "$dir"
node research/energy/report.mjs "$dir" --check
node --test research/energy/test.mjs
node research/log.mjs find --study energy --seed 18001 --being 5 --tick 436
node research/log.mjs inspect 18001 5 436 17
```
