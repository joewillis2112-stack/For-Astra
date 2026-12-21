# Does a familiar fragment affect a choice when the next sound is entirely new to the listener?

[Run settings](plan.json) · [Research index](../../README.md)

## Before the run

**Prediction and what would change my mind**

I expect at least one changed action after a familiar fragment and a completely new final sound. Zero changes across all eligible hearings would challenge that prediction. A change would establish influence on a single choice. Shared meaning would require separate evidence.

**Comparison, denominator, time windows and exclusions**

Use the engine's same-draw comparison with only the retained fragment's contribution removed. Count changed actions per eligible partial recognition, separately for previously unheard and previously heard endings. Check the first 200 ticks and the full 1,600 ticks or extinction. Keep the short world and zero-event groups. All three seeds are reused to check bookkeeping against existing records. No holdout inference.

## Review

- [x] Before running, write down the question, predicted result and what would count against it.
- [x] Choose the comparison, eligible cases, denominator, stop rule and a second time horizon. Identify reused and fresh seeds.
- [x] Separate what was available to the being from what only the observer knew. Record failures, missing data and exceptions.
- [x] Compare individual cases with the population. Look for an opposite example and try to explain the result without the proposed mechanism.
- [x] State what held up, what changed and what remains open. Link the evidence and name the next test.

## Focus questions

- [x] **Calls and partial recognition** — Track an uninterrupted speaker, the familiar fragment and the unfamiliar ending. Did retaining the fragment change the action? Compare with silence, an echo or a shuffled sequence before inferring meaning.
- [x] **Learning and imitation** — Separate inherited preferences, stored examples, neural activity and learned updates. Did removing one change the probability, the draw or a later outcome?
- [x] **Encounters and exchange** — Who met whom and which way did the item move? Count distinct items, returns to sender and eventual consumption. Check repeat contact against proximity.

## Finding

Across 486 partial recognitions, the fragment changed three actions. All three involved previously heard final sounds. Only eight endings were entirely new to the listener, too few to settle how often that case matters.

## What happened

[Seed-level observations and first examples](README.md) · [Machine-readable counters](results.json)

| Observation window | New sound, changed / eligible | Known sound in unfamiliar pair, changed / eligible |
|---|---:|---:|
| Through tick 200 | 0 / 7 | 0 / 50 |
| Through tick 1,600 or extinction | 0 / 8 | 3 / 478 |

These windows overlap. The prediction of at least one changed action in the new-sound group failed. Seed 17 went extinct at tick 441 and remains in both counts. A changed action is a same-draw comparison against omitting the retained fragment. The other neural, sensory and inherited influences remain.

- @343/41/921 Heard `350` from #34 and retained `35`. Approached sound. Removing just the fragment selected a return to a remembered place.
- @73421/48/329 Heard `dc1` from #25 and retained `dc`. Rested. Without the fragment the draw selected seeking cover.

## Exceptions and unstructured notes

An unexpected pair of listeners shared a speaker, time and heard sequence. They were parent and child. The sound codes are observer labels.

- @343/10/91 Emitted `c` on the tick before both listeners heard it.
- @343/17/92 Heard `b3c` from #10. The final sound was new to #17. Chose to approach another being.
- @343/23/92 Heard the same sequence from #10. This child of #17 had already heard `c` twice. Chose to move away from sound.

Both listeners recognized `b3` and encountered an unfamiliar final pair. Removing the fragment left each choice unchanged. Their positions, energy, experience and random draws differed. The example establishes different hearing histories. It cannot establish a reason for the different responses.

## Alternative explanations and limitations

The observer sees both histories. Each being has access to its own hearing history. These are immediate comparisons of sampled actions. They do not test whether the probability shifted, whether the listener benefited or whether the sequence had a shared meaning. We did not run a silence or shuffled-sequence control here. Check those before making a language claim.

Across the three worlds all 16 transferred items were distinct and later eaten. This side check agrees with the [earlier handoff records](../../../transfers.csv). Nothing here links the transfers to particular calls.

## Next question

When two listeners hear the same speaker at the same tick, how often does only one recognize the ending? Compare action probabilities with and without the retained fragment for each listener separately.
