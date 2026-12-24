# Who gives food when ancestry is hidden?

In [The Inlet](../../index.html), choose **World → Two-way meals · #53** from the starter island. The selector contains every completed two-way exchange in the twelve v17 study islands. Open **Why give?** under either handoff. To watch your own island, use **World & saves → Open Unknown ancestry · v17**. Start paused on the current seed. Advance time, then open **World → Two-way meals**. The live view ends at the last observed tick and requires a matching reconstruction of both the saved world and the life archive.

A giver and a recipient can still recognize each other. They have no information about a shared founder in their sensory inputs or task scores. Lineage labels and scarf colors are for the observer. The inherited kin-care value stays in the save so that random draws and the other traits keep their original order. Its direct effect is inactive. This is a separate world with its own clock.

![Twelve islands under five rules yielded 53, 47, 4, 8 and 2 two-way meals.](meals.svg)

## What the earlier comparison left open

The [previous experiment](../exchange/README.md) removed the inherited family sharing preference. It left a second route for family information. A neuron could receive a true match on founding ancestor. We separated the routes on fresh seeds 17001–17006 and 17101–17106. The same twelve islands ran for one year under each rule. A fifth variant followed the original four after a review of the choices. See the [plan and extension](plan.md).

| Rule | Network sees shared founder | Extra score for family | Starting score for sharing | Opportunities | Handoffs | External meals | Two-way meals by batch |
|---|---|---|---:|---:|---:|---:|---:|
| v16 · both | Yes | Yes | 1 | 4,823 | 436 | 364 | 26 + 27 |
| Bonus only | No | Yes | 1 | 4,690 | 391 | 334 | 28 + 19 |
| Cue only | Yes | No | 1 | 4,547 | 172 | 162 | 3 + 1 |
| v17 · neither | No | No | 1 | 4,658 | 190 | 172 | 4 + 4 |
| Experimental · neutral | No | No | 0 | 5,030 | 72 | 72 | 2 + 0 |

The direct bonus had the clearer association. With the network cue still present, removing the bonus reduced completed exchanges on ten islands and left two tied. With the cue absent, removing the bonus reduced them on ten, left one tied and increased them on one. The cue alone had no consistent direction across comparisons. These counts come from different developing histories. Births, meetings, deaths, resource access and random draws can diverge. Counts do not measure independent replications of a single choice.

A **handoff** requires an attended neighbor within reach with empty hands. An **external meal** is eaten after a transfer by someone other than its gatherer. A **two-way meal** requires the first eater to supply a different item on a later tick, and the prior giver to eat it. Neither item can be one the final eater gathered. We use the last successful giver of each item, even after a chain of transfers. A later offer, a handoff back to full hands or the same item passed back cannot complete a pair. A first meal can qualify more than one later transfer. The observer reconstructs physical identities. The eater can be mistaken or uncertain.

## What the eight cases tell us

In v17 the previous giver was reachable with empty hands on 132 subsequent decisions. Ten transfers followed, compared with 10.55 expected by summing the model’s current sharing probabilities at those opportunities. Eight ended in qualifying meals on six islands. All eight first eaters associated the first item with its actual giver. Two first meals caused injury. Seven pairs shared a founding line. They also had 98 of the 132 opportunities. Birth puts relatives together and they may remain nearby.

- On seed 17001, #38 gave item 1024 to #53. The sharing probability was 1.93%. Without observed examples the same draw chose to approach a mineral. At tick 522, #53 passed item 1072 to #38. Removing the starting score for sharing changed that choice to eating.
- On seed 17005, #19 ate a harmful item from #16. Eight ticks later #19 gave #16 a different item. That second decision survived removal of the starting score. Omitting observed examples changed it to revisiting a place.
- On seed 17103, #44 had 109.01 energy and 4.32 health. At tick 747, restoring initial motor output weights changed the return action to revisiting a place. Removing the network's entire current motor output left the share intact. These tests answer different questions.
- On seed 17105, #35 and #16 were from different lines. The second choice, by #16 at tick 322, became resting when the incoming sound was silenced. Earlier hearing and contact history stayed in place. This does not identify a request.

Keeping the same draw and removing only recognition inputs left all eight second handoffs intact. Removing observed example scores changed three. Removing the starting score changed five. Seven givers had at least 100 of 110 energy at that moment, but #65 on seed 17103 had only 20.18. These are selected outcomes. To assess the role of energy, the relevant denominator is all opportunities to give, including cases in which the being ate or went elsewhere.

## Why two exchanges survived a zero starting score

Setting one action score to zero still allows it to win. A finite score competes with all other eligible actions. Of 72 subsequent opportunities after eating another being’s food, two completed reversals remained across 12 year-long reruns. Both paired beings from different lines. The second meal on seed 17006 injured the recipient.

Restoring the original motor output weights at each of these four individual handoffs left every share intact. At all four, this change slightly **raised** the chance of sharing. Removing the network's entire current output changed both first offers to resting. Neither second offer changed. That establishes a local role for the network in two decisions. It does not isolate how learning shaped earlier movements, attention, familiarity, opportunities or memory. It also leaves the sensory reservoir and its current activations in the weight-restoration test. No inference of generosity or repayment follows from a two-way meal.

## Audit

- [Worlds](worlds.csv), [opportunities](opportunities.csv), [paired signs](paired.csv) and [group summaries](summary.csv) retain both batches. Each world matched an uninstrumented run of that variant. Food identity, failed transfers, eaten, held and lost items balance on each tick. The first four variants share the same open eligibility rule and no transfer reward. The fifth also removes the fixed sharing point.
- [Decisions](decisions.csv) contains all 968 eligible return opportunities, including declined opportunities, across five variants. IDs belong to one seed and variant. `source` is the prior giver and current potential recipient. `suspected` records the eater’s attribution. Zero means no specific individual. `bad` describes the prior meal. `damage` describes the second meal. Blank means that endpoint did not occur within the observation window.
- [Motor comparisons](motors.csv) reproduce the eight v17 second decisions and [unscored choices](unscored.csv) cover both directions of the two experimental pairs. Each check verifies the item and replays the full state. The `Chance` columns always give the probability of sharing. Empty comparison fields mean the channel was unavailable. `updates` includes reversing weight decay. A change in choice with a fixed draw can reflect shifts in other actions' probability ranges.
- [Viewer](../../index.html) and [study](observe.mjs) independently track the handoffs. The viewer can include completed pairs only through the example's ending tick. The year-long study covers later events as well.

To reproduce from the repository root in Bash with Node, use a fresh scratch directory. The last four commands check the published tables and figure.

```sh
dir=$(mktemp -d)
for seed in {17001..17006} {17101..17106}
do
  for arm in both cue bonus neither neutral
  do
    echo "$seed $arm"
  done
done | xargs -P 4 -n 2 node research/kinship/observe.mjs "$dir"
node research/kinship/report.mjs "$dir" --check
node research/kinship/motors.mjs --check
node research/kinship/unscored.mjs --check
node research/kinship/figure.mjs --check
```
