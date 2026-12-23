# Four voices, one pair

Choose **Signals → Four voices, one pair · #24**. This reconstructs two independent copies of seed 15107 in v16 through tick 113, checks their saved states and life archives and opens the decision. Your island remains paused.

| Listener #24 | First tone | Second tone | Estimated bearing change | Level ratio |
|---|---|---|---:|---:|
| Ticks 39–40 | #27 made `8` | #9 made `a` | 0° | 1.22× |
| Ticks 112–113 | #33 made `8` | #1 made `a` | 0° | 1.11× |

On both occasions the two sounds reached the listener from the same estimated direction, at similar levels. The listener grouped each pair. On its second hearing of `8a`, **#24 had never previously grouped this pair from one speaker**. All four callers were different. The earlier pair occurred at the end of a longer stream. This record concerns what #24 grouped and learned. Other speakers may have made the sequence elsewhere.

At tick 113 the learned pair weights raised the chance of wandering from 18.795% to 19.490%. The original draw of 0.188064 just crossed the boundary. Removing those weights alone led to approaching food. Silencing the entire incoming call still gave wandering. The full mute would have missed a measurable role for the learned association. This is one decision, selected for inspection after reviewing all 95 changed choices. It does not establish that anyone used a word for food.

## What the listener gets

Through v15 the simulator separated speakers using true identity. In the separate **Listening by ear · v16** slot a listener gets the last audible bearing and level. On two successive hearings the listener joins them if the smaller angle is at most 45° and the larger level is at most 1.5 times the smaller. Bearings wrap around. The level already includes distance and occlusion. Silence, competing calls strong enough to mask one another, or going out of range breaks the stream. The thresholds are engineering choices fixed before running the comparison. They have no learned or linguistic significance.

This estimate drives the sequence used for learning, recognition and predictions. The real source still determines physical emission and exclusion of the listener’s own voice. Its ID remains in encounter statistics, maps, hearing records and life histories. The grouping comparison sees only two measured bearings and levels. In a test on seed 15107 replacing the received source ID with a different ID on every tick changed the observer’s counts. Every motor action, position, attended neighbor, tone, stream, recognized fragment and random state still matched through 120 ticks. The final learned sound weights, forecasts and networks also matched.

In a live v16 world use **Signals → Who called?** to compare true and inferred boundaries. The two dots are directions, with a separate bar for level. Tabs keep the last 16 cases of each type. Changed contains mistaken joins where dropping just the final pair’s weights changed the task. Joined contains the other mistaken joins. Split contains calls from one speaker heard as two. Use **Why this action?** to recover the prior history of that pair. The life archive’s speaker counts continue to use true sources. Listening room counts the listener’s groups.

## Checks on new islands

Each group has eight seeds. Runs continued to one year or extinction. The same cue rule was first evaluated on v15 histories without influencing the beings. It then governed actual v16 grouping. Each of the 32 monitored histories matched an independent run without the additional research collector. A comparison is one listener with two adjacent, usable hearings. Histories overlap within lives and diverge between versions.

| History | Same source | New source | Split one voice | Joined two voices | Error rate |
|---|---:|---:|---:|---:|---:|
| v15 shadow, 15001–15008 | 38,519 | 49,549 | 533 | 11,326 | 13.47% |
| v15 shadow, 15101–15108 | 49,214 | 70,526 | 750 | 15,699 | 13.74% |
| v16 active, 15001–15008 | 36,586 | 49,491 | 560 | 11,651 | 14.19% |
| v16 active, 15101–15108 | 43,945 | 57,905 | 615 | 12,753 | 13.13% |

On unchanged v15 histories the rule made 28,308 errors in 207,808 comparisons (13.62%). Always joining would miss 120,075 changes. Always separating would break 87,733 continuations. V16 produced 25,579 errors in 187,927 comparisons (13.61%). The two types were asymmetric. Of 107,396 changes of speaker, 24,404 were joined. Only 1,175 of 80,531 same-source sequences were split.

With both emissions in view, 14,045 of 53,730 changes were joined. With at least one outside sight, 10,359 of 53,666 were joined. All but one false split had both emissions in view. This division measures visibility of emission locations. It does not control for distance, occlusion, changes of bearing or which caller won the competition for audibility.

**Did errors enter learning?** Of the 24,404 mistaken joins in v16, 5,453 activated a previously heard pair. In 95 decisions across 15 islands, removing only its learned weights changed the action. By prior source history, 60 had only single-speaker examples, 11 had both kinds and 24 had only mixed examples. Those 24 were spread over 14 islands. The changed cases in the first and second groups numbered 45 and 50, with 10 and 14 learned from mixed examples only. Only the pair contribution is tested here. Longer fragments and forecasts can also carry mistakes. False splits can withhold a possible association. This test does not estimate their combined cost.

**What else changed?** V15 produced 304,928 hearings in 217,195 streams. V16 produced 281,402 in 177,642 streams. Longest runs were 18 and 20 calls respectively. Partial recognition rose from 3,668 to 5,940 events, with 29 and 48 changed decisions. The groups finished with 73 and 95 survivors in v15 and 83 and 108 in v16. No population died out. These totals cover different lives and downstream choices. More apparent patterns can come from blending unrelated voices. The counts alone cannot show better language or long-term survival.

## Reproduce or search

Read the [plan](plan.md), [worlds](worlds.csv), [error counts](errors.csv), [episodes](episodes.csv) and [all 95 learning histories](origins.csv). Episodes include every changed case plus the first ordinary join and split error per view and seed when present. The v15 shadow has no active mixed-pair weights. Its known and shifted columns are zero by construction. A first tick in origins is the second tone’s receipt. The prior counts stop before the present decision.

```bash
out=$(mktemp -d)
for seed in {15001..15008} {15101..15108}; do
  node research/hearing/observe.mjs "$out" "$seed" 15
  node research/hearing/observe.mjs "$out" "$seed" 16
  node research/hearing/origin.mjs "$out" "$seed"
done
node research/hearing/report.mjs "$out" --check
node research/log.mjs find --study hearing --seed 15107 --being 27 --tick 113
node research/log.mjs inspect 15107 24 113 16
node --test research/hearing/test.mjs
```
