# Who gave them the food?

**The eater can watch one neighbor and learn from a meal supplied by another.** In the experimental v14 world, it does so using what was nearby when it noticed the food. I supplied the rule for narrowing down candidates. The beings learn how strongly an individual’s presence is associated with their own outcomes. This experiment cannot establish gratitude, blame or knowledge of someone’s intent.

[Open the replay](../../README.md#version-14--food-memory) · [Study plan and follow-ups](plan.md) · [Item histories](items.csv) · [Candidate checks](clues.csv) · [Model comparisons](estimates.csv)

## The fish

![Item 308 and the first different decision after the meal](fish.svg)

On seed 13009, #21 gathered a fish at tick 112. At tick 113 it passed the fish to #29, who ate it that same tick while watching #17. Both at tick 112 and tick 113, #21 was the only neighbor within transfer range. #29 had watched #21 on 16 previous occasions. The meal raised #21’s individual attention score by 0.1724. The watched neighbor received no direct increase from the meal.

A second copy ate the same fish, gained the same energy and learned normally except for that one attention update. The two copies of #29 took the same actions and watched the same individuals through tick 117.

| Tick 118 | Watched | Distance | Task |
|---|---|---:|---|
| With the update | #21 | 0.36 | Rest |
| Without the update | #17 | 3.38 | Approach #17 |

An approach requires more than one unit of separation. When #29 watched the giver, approaching was unavailable. The movement difference followed from a change in attention and which actions the simulation permitted. It would be easy to mistake the rest for a social judgment. The random states first separated at the end of tick 126. By tick 153 the two copies had eaten four and five meals respectively, including the fish.

**Another outcome.** On seed 13105, #2 noticed an item a tick after #32 gave it food. It ate while watching #20. Removing the meal update changed whom #2 watched at tick 52. Both copies still approached food at that tick. On seed 13010 a harmful meal lowered #13’s score for #27. At tick 125 the full model watched nobody while the copy without giver updates watched #27.

## What the observer could verify

The [observer](../../index.html) reconstructs every item from its creation, follows the same object when it changes hands, and reconciles gathering with meals, loss at death and remaining possessions at every tick. Handoffs between two beings can occur before or after the recipient acts. A sharing demonstration can only enter memory on the next tick if the watcher attended continuously. Cases where the food was already consumed still count as meals. Item numbers are local to the seed and version. The viewer checks the entire replay, including the minds, random state and life archive, before showing a trail.

The first two groups used v13 seeds 12001–12016 and 12101–12116, up to one year each. All 32 completed 1,600 ticks and each observed run matched an ordinary independent replay.

| Item accounting | First 16 | Repeat 16 | Combined |
|---|---:|---:|---:|
| Gathered | 35,335 | 37,143 | 72,478 |
| Eaten | 35,257 | 37,040 | 72,297 |
| Lost at death | 71 | 88 | 159 |
| Still carried | 7 | 15 | 22 |
| Successful handoffs | 38 | 32 | 70 |
| Blocked attempts | 2 | 4 | 6 |
| Consumed on transfer tick | 23 | 14 | 37 |
| Matching sharing demonstration recorded by consumption | 2 | 3 | 5 |

Every successful handoff in these groups involved a distinct item that the recipient ate. One item had two blocked attempts. The tests also exercise a chain in which the same item returns to its gatherer. In 30 worlds at least one meal changed hands. The sender was visible at all 70 meals.

Of 67 transferred meals with positive learning signals, **24 raised the sender's personal score, 42 lowered it and one left it unchanged**. The other three caused damage and raised the sender's score because the eater had looked elsewhere. In v13 a positive outcome can reinforce a bystander while lowering a known alternative's score. On 72,227 meals without a transfer the eater watched someone 34,139 times. That individual’s score rose 29,963 times and fell 4,176 times.

On seed 12006 at tick 1069, #91 passed fruit to #85. The eater watched #64. Its score for #64 rose by 0.1361 and its score for #91 fell by 0.0157. Twelve ticks later it approached #64. The same world with just the attention update at that meal withheld selected a remembered place.

### Removing a single update

[All windows](windows.csv) include the 70 transferred meals and 64 matches to the same eater's most recent earlier meal without a transfer. Six had no match. One earlier meal served twice. Cases can overlap. One pair lacked full follow-up before the year ended.

| Complete windows | First 20 ticks | First 40 ticks |
|---|---:|---:|
| Different watched ID after a transferred meal | 31 / 69 | 40 / 69 |
| Different task after a transferred meal | 7 / 69 | 9 / 69 |
| Different watched ID after an earlier meal | 25 / 63 | 35 / 63 |
| Different task after an earlier meal | 2 / 63 | 9 / 63 |

By 40 ticks the 69 transferred-meal windows contained 159 subsequent meals in the recorded histories and 160 in the alternatives. Nine deaths occurred on each side. Random states had diverged in nine comparisons. The earlier meals have different circumstances. These counts show that an individual update can matter even when no one gave the eater anything.

## The v14 rule and its limits

A being remembers whether it held food after its own last action. Gathering records a self-acquired item. When the being next acts with an unexpected item, it combines two local views because the handoff could have happened on either side of its previous turn. It considers visible individuals at squared distance below two in either view, counting each once.

Only one possible neighbor, already known or now being watched, can receive the meal's direct attention update. An unfamiliar face still counts when deciding whether a scene was crowded. Eating uses the signed difference from the eater's usual outcome, limited to the range −1 to +1, scaled by its learning trait and faded with delay. Passing the item on clears the association. The next holder has to form its own. No scorer reads the observer's chain. The ordinary meal update to general attention weights and competing personal scores is suppressed. Other mechanisms, including action learning and ordinary encounter memory, still operate.

Applied as a diagnostic to the earlier v13 histories, this rule resolved 39 of 70 transferred meals. Thirty were crowded and one had a sole unfamiliar candidate. All 39 matched the last sender. **Transfer distance itself strongly constrains the answer.** A sole possible neighbor in a complete view will usually be the sender by construction. A crowded scene, a missing view or a longer chain limits the inference. This identifies the last handoff and says nothing about who gathered the food originally.

### Fresh worlds

We ran v14 in two new groups, seeds 13001–13016 and 13101–13116. Each seed also ran with only the candidate update disabled. Every tracked v14 history matched a second intact simulation.

| Outcomes | First 16 | Repeat 16 |
|---|---:|---:|
| Meals received from another being | 37 | 52 |
| Sole candidate matched the last sender | 23 | 29 |
| Crowded, source unresolved | 14 | 23 |
| Positive / negative updates | 19 / 4 | 26 / 3 |
| Worlds with a candidate update | 10 | 13 |
| Worlds where attention diverged | 10 | 12 |
| Worlds where a task diverged by the first random-state split | 5 | 6 |

Across 27 worlds with transfers, 89 distinct items changed hands and were eaten. There were five blocked attempts. Of 52 identified givers, **36 were someone other than the individual watched at the meal**, including times when the eater watched nobody. Seven harmful meals lowered an identified giver’s score. One harmful meal had multiple candidates. The first different attention choice included an earlier candidate in 21 of 22 affected worlds. One different choice involved two other options or looking away. The first changed choice and the first different task can belong to different beings.

## The population check

V14 ended with 366 living beings across 32 worlds versus 367 when candidate updates were disabled. The first group's mean difference was −0.38 [−1.44, +0.38] and the second's was +0.31 [−0.94, +1.31]. Separate [three-way replays](exposure.csv) compared v13, the v14 control and v14 on the same seeds. Removing the ordinary attention update at meals shifted the share of visible scenes with someone watched by +0.65 and +0.24 percentage points in the two groups. Adding candidate updates shifted it by −0.26 and −0.09 points. The intervals for both changes, approach rates and observed demonstrations per thousand decisions all included zero. These runs give no clear population-wide advantage.

**One extinction matters.** On [seed 13003](exception.csv), the only transferred meal was ambiguous. The complete v14 world and its control finished with identical saved states. Their last being, #44, died from exposure or injury at tick 1202. V13 still had 18 living at that tick and six at year end. At tick 15 the versions first differed in whom #24 watched and what #17 did. Their random states separated at tick 18. The candidate update never fired on this island. Attributing this extinction to a giver association would be wrong.

### Rechecking the earlier birth gap

The [original 32 pairs](../attention/README.md) reproduced their counts. A being must be older than 260 ticks, more than 185 ticks past its most recent birth, above 65 health and above 68 energy to reproduce. Each eligible decision is counted once.

| v13 worlds | Eligible decisions | Births | Births per eligible decision |
|---|---:|---:|---:|
| Earlier 32, learned attention | 15,744 | 2,690 | 17.09% |
| Earlier 32, equal chances | 17,336 | 2,747 | 15.85% |
| Fresh 32, learned attention | 16,160 | 2,695 | 16.68% |
| Fresh 32, equal chances | 16,007 | 2,669 | 16.67% |

The earlier difference in opportunities did not replicate. The fresh learned worlds ended with 382 living versus 400, with 26 more births and 44 more deaths. The pooled rates above weight individual decisions. The [estimates](estimates.csv) weight worlds equally and use 20,000 resamples of whole seed pairs within each group for approximate 95% intervals. The earlier group was revisited after seeing its outcomes. These comparisons cannot isolate a change in an individual’s desire to reproduce.

## Did food ever go back?

Across the 70 delivered meals in v13 and the 89 in v14, three pairs later passed another item in the same direction. There were no transfers of another item in the reverse direction. Counting those 159 meals as 159 decisions against reciprocity would be misleading.

I followed both lives from the tick after each meal until one died or the year ended. The [opportunity check](chances.csv) preserved each being's actual turn order and access to food.

| Later opportunity | Meals with at least one such moment | Decision ticks across windows |
|---|---:|---:|
| Both individuals still active | 159 | 30,335 |
| Eater held another item | 144 | 1,853 |
| Original giver also visible and in reach | 112 | 404 |
| Giver also below 35 energy | 23 | 52 |
| Giver also had empty hands | 22 | 49 |
| Eater also watching the giver | 12 | 17 |

Only three meals had a fully available reverse offer within 20 ticks, and five within 40. The year boundary cut one window short. Both individuals were still acting through 20 ticks in 151 windows and through 40 ticks in 135.

I reconstructed [all 17 decisions](choices.csv) independently from the seeds. **Fifteen chose eating, one wandered and one revisited a remembered place.** Sharing probabilities ranged from 0.38% to 16.57%. Their sum was 0.815 expected attempts along the observed histories. That small total makes zero attempts quite plausible. The windows include repeated opportunities for some individuals. The sum cannot predict how many gifts a different history would contain.

On seed 13101, #27 received a harmful item from #61 at tick 665. It could give food to #61 on ticks 685, 689 and 693. It ate twice and then revisited a place despite only a 0.65% chance of that task. I [replayed that meal](harm.csv) with its injury intact and removed only the individual attention update. The eater still watched #61 and made the same decision on all three occasions. The third chance of sharing shifted from 13.77% to 13.87%. This weakens the case for explaining those choices as a response to harm.

## Evidence and reproduction

[Plan](plan.md) · [Item balances](worlds.csv) · [Transfer attempts](offers.csv) · [Items offered](items.csv) · [Meal windows](windows.csv) · [Births](births.csv) · [Local clues](clues.csv) · [Paired runs](pairs.csv) · [Three-way runs](exposure.csv) · [Logbook](../logbook/guide.md)

In `items`, `source` means the last successful sender. In `offers` it means the person making the attempt. A zero ID means nobody. `seen` records a matching demonstration before the holder relinquished the item or the run ended. `change` in the clue table is the v14 candidate update. On v13 rows `senderChange` is the actual sender's score change under the old rule. In `windows`, blank follow-up fields mean incomplete windows and blank divergence times mean no observed difference. In `pairs`, `linked` is a previous update tick for one of the differing targets. We compare tasks through the first random-state split. Further differences could reflect different draws.

Run from the project root with Node 24. Each batch writes new files to the temporary directory.

```sh
work=$(mktemp -d)
(seq 11001 11008; seq 11101 11108; seq 11201 11216; seq 12001 12016; seq 12101 12116) | xargs -n 2 -P 4 node research/provision/births.mjs "$work"
(seq 12001 12016; seq 12101 12116) | xargs -n 2 -P 4 node research/provision/observe.mjs "$work"
(seq 12001 12016; seq 12101 12116; seq 13001 13016; seq 13101 13116) | xargs -n 2 -P 4 node research/provision/links.mjs "$work"
(seq 13001 13016; seq 13101 13116) | xargs -n 2 -P 4 node research/provision/exposure.mjs "$work"
(seq 12001 12016; seq 12101 12116; seq 13001 13016; seq 13101 13116) | xargs -n 2 -P 4 node research/provision/return.mjs "$work"
node research/provision/report.mjs "$work" --check
node research/provision/choices.mjs --seeds | xargs -n 1 -P 4 node research/provision/choices.mjs "$work"
node research/provision/choices.mjs "$work" --collect --check
node research/provision/harm.mjs --check
node research/provision/exception.mjs --check
node research/provision/figure.mjs --check
node --test research/*/test.mjs
node test.mjs
node research/log.mjs check
```
