# A familiar sound and a different meal

Two questions about a being’s history led to different answers. A listener sometimes reused an earlier sound pattern across speakers. A being offering a meal to a former giver often depended on an inherited family preference. Neither response establishes what the being intended.

## What a listener kept

![At tick 452 listener 49 reused a familiar pair across speakers. The same random draw changed from approaching another being to seeking cover.](call.svg)

Choose **World → Replay a call · #19 → Hear #49 encounter a new sound**. Each example runs independently on its named seed. The original world stays paused. The pitch display and playback use the same two coordinates per symbol. Lowercase letters and digits are observer notation. The beings have no supplied dictionary.

On seed 14205, listener #49 heard `c3` from #11 at ticks 448–449. #45 immediately began a new stream, `c3a`. The listener had never heard `a`. At tick 452, keeping the previous pair’s influence changed the selected action from approaching another being to seeking cover. The result persisted using just the pair weights from the end of tick 449. It was a small shift. The draw was 0.90612, just either side of a moving boundary. Seeking cover had only a 1.56% chance in the actual choice. Approaching food was much more likely at 80.39%. Calling this a warning would go beyond the evidence.

The first example, #19 on seed 14001, heard `56` from #2 at tick 33. #20 later produced `563`. At tick 99 keeping `56` changed resting to approaching a mineral. The final tone was familiar in a new pair. Silencing the whole incoming call gave a third choice, seeking cover.

**How often?** In the first 24 v15 worlds, 112,902 of 558,033 hearings changed the immediate task against silence. This includes raw neural responses, forecasts, learned sequences and the availability of approaching or avoiding sound. Of 151,125 hearings outside the visible area, 29,467 changed the task. Of 406,908 in view, 83,435 changed it. Removing only the last pair’s learned weights changed 473 decisions. Removing predictions changed 562. These effects overlap. A hearing counts one listener on one tick. A masked signal gives no usable call. In 2,487 decisions where the caller was the watched target and Share was on the menu, 250 selected Share and the same draws selected it 266 times under silence. These counts include blocked attempts.

For a new pair following a recognized fragment, compare the actual choice with dropping the fragment, then restore the weights from just before the current uninterrupted stream. Leave the other inputs intact. This separates current learning from older experience for this one decision. A single tone is familiar if heard before, even if it had no learned effect.

| v15 seeds | Partial cases | Changed by fragment | Same change using older weights | Genuinely new final tone | Changed with new tone |
|---|---:|---:|---:|---:|---:|
| 14001–14012 | 3,573 | 31 | 24 | 38 | 0 |
| 14101–14112 | 4,159 | 38 | 25 | 46 | 1 |
| 14201–14212, fresh check | 3,063 | 26 | 15 | 38 | 1 |

Of 95 changed decisions, 64 retained the change using older weights. Of those 64, 56 had at least one earlier exposure with a different speaker. The remaining 31 of 95 required learning within the current stream. In six other cases the older weights would have changed a choice, but subsequent updates erased that difference. Only two of 122 wholly unfamiliar endings changed a task through the fragment. These are dependent observations. Neither frequency nor playback establishes a shared meaning. The current model identifies a continuous speaker using the true source ID, including in poor visibility. That simplifies a hard perception problem.

See [hearing counts](hearing.csv), [selected comparisons](samples.csv), [all fragment groups](fragments.csv) and [selected episodes](episodes.csv). The examples retain the first case per world and category. In episodes, `other` means at least one earlier speaker differed. The last earlier speaker can still be the current one. A zero source means no earlier stream. An earlier encounter can be as close as one tick.

## Which rule opened sharing?

Each column of outcomes covers the same 24 starting seeds, 14001–14012 and 14101–14112, through 1,600 ticks. The four conditions keep the same starting island, inherited sharing preferences, attention and meal learning. The original rule required a watched neighbor below 35 energy. The original bonus added a reward after a successful transfer. All 96 runs matched the final saved state of independent runs without the observers.

| Rule | Attempts | Blocked | Successful | Meals eaten away from gatherer | Damaging among those | Reverse opportunities | Completed reverse meals |
|---|---:|---:|---:|---:|---:|---:|---:|
| v14 | 60 | 2 | 58 | 57 | 4 | 3 | 0 |
| Remove bonus | 80 | 2 | 78 | 76 | 7 | 10 | 0 |
| Remove cutoff | 1,025 | 102 | 923 | 751 | 115 | 784 | 108 |
| v15, remove both | 1,049 | 109 | 940 | 752 | 108 | 742 | 112 |

Opening the eligibility rule increased deliveries on all 24 islands with or without the reward compared with v14. Harm included spoiled food or undercooked toxic items. The population comparison changed direction. In the first group, 146 survived in v15 compared with 97 in v14. In the second, 133 survived compared with 171. No island went extinct in these four conditions. The trajectories and the population at risk diverged. There is no consistent survival advantage here.

**Follow the item.** A meal begins a record only after it is eaten by someone other than its gatherer. Match the last successful sender with its eater. Count a later decision once against the most recent matching meal. The eater must hold a different item and select that former sender in reach. Check the sender’s empty hand in actual execution order. Apply the version’s energy rule. A completed reverse meal requires that former sender to eat the new item directly from that return handoff, excluding a gatherer eating their own item. A later handoff can supersede an earlier one.

Of 742 eligible v15 decisions, 187 sent food back. In 141 the returner gathered the food. In 112 the previous giver actually ate it, including 18 damaging meals. The completed meals spanned 77 distinct unordered pairs in 23 worlds. Of the 112, 52 had a return handoff within 20 ticks and 79 within 40. Separately, 116 of the 940 transfers handed the very same item back to its last sender. Those returns alone cannot complete the test. Windows refer to the handoff, with consumption checked through the year. Late observations have shorter follow-up.

## What changed the handoff?

On seed 14001, #54 ate an item from #3 at tick 602. #54 subsequently passed #3 other food at ticks 639 and 648, neither of which completed the meal test. At tick 678, #54 gave #3 item 1091. #3 ate it that tick. At tick 685, #3 handed back a different item, 1104, which #54 ate at tick 690. On the first completed return, removing the direct family preference reduced the chance from 52.44% to 14.78%. This particular draw still landed on sharing.

The sum of policy probabilities was 184.75 for 187 observed handoffs. That checks the sampler. The policy already includes preferences and history. Recompute all 742 eligible choices using the original draw, removing one influence at a time.

| Immediate change | Existing handoffs lost | Other decisions turned into handoffs | Lost handoffs that led to completed meals |
|---|---:|---:|---:|
| Remove same-line bonus to Share | 111 | 0 | 63 |
| Restore original neural output weights | 4 | 9 | 3 |
| Remove watched-neighbor recognition inputs | 2 | 4 | 1 |
| Remove current demonstration bonuses | 20 | 29 | 11 |

Of the 187 returns, 176 were within the same founder line. Dropping the sharing preference lost 49 of 80 in group one and 62 of 107 in group two. Removing all personal attention scores would have changed the selected target for nine of the 187, including four completed meals. This mixes meal memory with other experience. The sample omits unwatched past givers. Removing recognition leaves kin input and history intact. Restoring weights also undoes decay. Each removal tests a separate path into the current choice, with no sum across rows. A lost handoff does not imply that food would never reach the same individual another way.

**Run a whole year with that preference removed.** The extra 24 paired runs kept kin recognition intact. Completed reverse meals fell from 46 to 13 in the first group and from 66 to 17 in the second. Twenty islands had fewer, three had more and one tied. Across both groups there were 340 eligible chances, 36 reverse handoffs, 30 completed reverse meals and 345 total meals away from the gatherer, of which 54 caused damage. Year-end population changed from 146 to 141 in the first group and from 133 to 157 in the second. None went extinct. Removing this preference changed how often later opportunities arose as well as the decision itself. The remaining 30 cases still include physical proximity, chance, inherited tendencies and other learning.

See [worlds](worlds.csv), [paired differences](paired.csv), [time windows](windows.csv), [every reverse opportunity](reverse.csv), [decision comparisons](influences.csv) and [year-long family comparison](family.csv). In the world table, available counts focused, close, empty hands before checking energy. Eligible counts the action on the menu including occupied hands. Ready requires both. In the reverse table, occupied hands have already been excluded. Empty consumption fields mean the reverse meal test was incomplete. All seed and item IDs are local to a condition.

## Reproduce

Read the [questions and follow-ups](plan.md). Run from the repository root with Node 24. The working directory must be new. The collectors refuse to replace existing output. The report checks row consistency, trial groups, event links and overlap between two independent measurements of calls. Omit its final flag only to regenerate the nine main tables and the family follow-up. Published decimals use up to nine places.

```bash
out=$(mktemp -d)
for seed in {14001..14012} {14101..14112}; do
  for arm in v14 noBonus noCutoff v15; do
    node research/exchange/observe.mjs "$out" "$seed" "$arm"
  done
  node research/exchange/influences.mjs "$out" "$seed"
  node research/exchange/family.mjs "$out" "$seed"
done
for seed in {14001..14012} {14101..14112} {14201..14212}; do
  node research/exchange/fragments.mjs "$out" "$seed"
done
node research/exchange/report.mjs "$out" --check
node research/exchange/figure.mjs --check
node --test research/exchange/test.mjs
node research/log.mjs inspect 14205 49 452 15
```
