# What drives a being in The Inlet?

[Research logbook](logbook/README.md) · [Review checklist](logbook/checklist.md)

**In v11 the built-in feeding preferences dominate survival through the first year.** A being's history matters for particular choices and supplies information that direct perception cannot. The strongest example of this distinction is a remembered location. Experience supplies the destination. Once available, even a controller with no neural output can select it.

I tested this in offline copies of [v11](https://github.com/joewillis2112-stack/For-Astra/blob/1b000d8aa9ff7a13003540941d6161e56267b376/index.html). The experiment made no changes to the simulation or to any saved lives.

**Follow-up.** [What did the remembered step accomplish?](returns/README.md) follows individual steps through alternate futures and checks meal origins across 48 fresh worlds.

## Two tests answer different questions

1. **What sustains a population?** Start each condition with the same founders and seed. Run every tick until extinction or one year (1,600 ticks). Count a world as surviving if anyone is still alive at year end. Different choices change later encounters and can change the use of random numbers, including later weather. These are whole histories.
2. **What influenced this particular decision?** Replay all 814,119 decisions from the 24 intact histories. Recompute the distribution and action with the same body, sensory scene, history up to that moment and random draw. Disconnect only the specified signals. Discard each alternative immediately. This isolates a direct influence and leaves later consequences open.

I counted innate preferences, physical needs and the learned parts of the controller separately. Hunger, inherited traits and active sensing are themselves internal mechanisms. No experiment here removed the body, the cost of its brain, the world rules or the constraints on what can be done. A uniform controller still has a lot supplied by its designer, including a motor that steers toward visible food.

## The year-long runs

| Controller | Worlds surviving out of 24 | Mean living at year end, including zeros |
|---|---:|---:|
| Intact | 23 | 10.33 |
| Freeze output weights at creation | 24 | 10.67 |
| Disconnect explicit memories | 24 | 11.17 |
| Silence the neural network | 24 | 10.33 |
| Silence the network and disconnect explicit memories | 24 | 11.46 |
| Remove all additive preferences, keep learning | 3 | 0.25 |
| Uniform among legal actions | 1 | 0.04 |
| Remove only the three feeding preferences, keep learning | 0 | 0 |
| Uniform controller with only the three feeding preferences restored | 24 | 10.63 |
| Remove only the pitch matching bonus | 24 | 10.63 |

The feeding preferences add weight to approaching visible food, gathering it and eating it. Removing them left the actions available and kept hunger, energy consequences, demonstration memory and neural updates. All 24 populations produced offspring. The median extinction tick was 566 and the last was 1,281. Restoring only these preferences to the uniform controller produced 1,645 births and at least one survivor in every world.

This supports a narrow sufficiency claim under the existing ecology and eligibility rules. It does not establish that each of the three preferences is individually necessary, that a simpler controller is better, or that learning has no long-term value. The intact population on seed 17 went extinct at tick 441. With neural output and explicit recall disconnected, 17 were alive at tick 1,600. A single such reversal says little about relative fitness.

## The same decision replayed

| Change for one decision | Same draw picked a different action | Mean change in the action distribution |
|---|---:|---:|
| Remove three feeding preferences | 59.14% | 48.53% |
| Remove all additive preferences | 72.82% | 52.22% |
| Disconnect explicit memories | 17.52% | 6.85% |
| Remove only the two remembered destinations | 16.44% | 5.65% |
| Silence network and disconnect explicit memories | 18.84% | 8.23% |
| Same, but still offer the two destinations when available | 9.45% | 4.93% |
| Silence network alone | 8.48% | 4.27% |
| Reset output weights to creation values | 3.46% | 1.71% |
| Keep weight decay, omit reinforcement updates | 3.37% | 1.66% |
| Remove boosts from observed examples | 1.44% | 0.89% |
| Remove learned sequence weights | 0.051% | 0.021% |

The last column is mean total variation distance, half the sum of absolute differences in probabilities at each decision. It avoids counting a shifted sampling boundary as a large change of preference. Effects overlap and cannot be added. Across seeds, removing the feeding preferences changed 51.9–73.0% of choices. Resetting output weights changed 1.6–5.7%. The average probability of a feeding action fell from 55.45% to 6.92% without the three bonuses.

### How much of a remembered journey came from memory?

There were 25,869 steps toward remembered places and 19,971 toward last sightings. Blocking those two actions can also change which of the other actions gets selected. Keeping the destinations available while silencing learned scores is an artificial diagnostic. It lends the alternative controller the original being's information.

On seed 73421, #17 last watched #1 at tick 39. #1 died at tick 102. At tick 118, #17 stepped toward the old location. The chance of that action was 3.15% intact and 3.91% with the network silent. The same draw chose it both times. With the two remembered destinations unavailable, #17 rested. Resetting the neural weights alone selected a different remembered place. At tick 799, #61's step toward the last sighting of #74 also survived silencing the network. These records establish a role for remembered coordinates. They cannot establish attachment, intent or knowledge of a death.

### Where an individual experience did make a difference

On seed 1001, #8 registered #26 eating at tick 77. At tick 93, #8 ate. Removing only that example's influence reduced the probability of eating from 50.8% to 22.5% and changed the sampled action to setting down an ember. On the same seed, #4 observed #31 carrying an ember at tick 61. At tick 78, removing that example dropped the probability of carrying one from 46.8% to 12.7%. The alternate action was approaching food.

I looked for decisions where removing a pathway **both** changed the action and cut the original action's probability by more than half. This threshold is a descriptive way to find strong local effects. Removing all demonstration boosts met it for 342 of 2,432 ember pickups (14.1%), 87 of 883 set-downs (9.9%), 112 of 49,247 meals (0.23%) and 17 stone strikes. The simulation supplies a bonus for copying a witnessed act in a similar context. The source and timing of each example depend on an individual's actual encounters.

Neural reinforcement changed 27,443 actions. In 42 cases it also passed the stricter threshold above. On seed 1010 at tick 919, #48 approached food with a probability of 72.8%. Substituting weights that had undergone normal decay without reinforcement dropped that to 33.9% and yielded rest. On seed 1020 at tick 1,197, #12 moved away from sound. Without reinforcement the probability of moving away dropped from 24.9% to 12.1% and it approached the sound. Both comparisons preserve the original being's prior trajectory, inputs and activations. They demonstrate an effect on a decision without measuring whether it helped.

### Two observations that could mislead us

**An echo can arise from a built-in preference.** There were 17,296 exact echoes in 445,368 hearings (3.88%). In the independent histories with the neural network and explicit recall disconnected, the rate was 3.79%. On the original hearings, removing just the built-in pitch matching bonus reduced the expected echo rate from 3.88% to 1.50%. Removing learned sequence weights changed 415 motor choices, leaving raw hearing, forecasts and other pathways intact. Neither an echo nor a changed step establishes shared meaning.

**A transfer counter can count the same meal repeatedly.** With feeding preferences removed, the beings made 4,891 handoffs involving only 685 distinct items. Of those handoffs, 3,974 went back to the previous sender of that item. One item changed hands 94 times on seed 1012. Only 628 distinct transferred items were eventually eaten by anyone. In the intact runs all 124 handoffs involved distinct items, all later eaten. Counting transfers alone would give an especially misleading impression of generosity in the failing populations.

## Scope and interpretation

This was exploratory. I began with 12 seeds and seven conditions, then expanded to 24 seeds and added the two feeding tests and the pitch test after examining early runs. I retained all outcomes. The seeds include the default 73421, previously examined 17 and 343, and consecutive seeds 1001 through 1021. Decision averages weight each decision equally. The 814,119 decisions are clustered within beings and worlds. The unit for survival is a world.

The clearest dependence on individual history is **what can be remembered** and, occasionally, **which action is chosen**. I found no evidence here that neural learning is the main driver of any frequent action across the whole sample. The simulation already rewards specific outcomes and provides capable movement routines. Disabling all internal state would remove the conditions that make action possible and obscure the distinction between learned behavior and a built-in response.

The next informative test would keep identical feeding instincts and compare learned and fixed controllers on fresh seeds where prior experience could distinguish otherwise similar choices. Specify the measure before running it, for example energy gained per unit of travel to a previously encountered resource. Track survival and the costs of unsuccessful visits alongside it. There is no reason to weaken the live population to make learning look useful.

## Reproduction

Use the version of the repository containing this report and the original v11 index.html (Git blob ed4fa5d05ba8ffb6852b0634bc0468b5cc222cbd). I used Node v24.24.0 without dependencies. From the repository root, run the following. Intermediate JSON lines can be stored outside the checkout.

```sh
node research/ablation.mjs verify
node research/probes.mjs verify
node research/ablation.mjs > runs.jsonl
node research/probes.mjs > probes.jsonl
node research/transfers.mjs > meals.jsonl
node research/report.mjs runs.jsonl probes.jsonl meals.jsonl
```

The first three generators also accept one or more numeric seeds. Merge all 24 seeds for each generator before running the report. The programs read the engine into memory and check for unique instrumentation sites. Verification compares starting states and intact serialized saves against unmodified runs. Each replay checks the intact choice and normalized motor scores. The report checks agreement across the independent runs, replays, transfer logs and per-action totals.

### Controller key

- `intact` runs the original controller. `frozen` keeps output weights at their creation values, disabling reinforcement and decay. The network still responds to inputs and can grow. The one-step `decayOnly` control tracks a second set of output weights, applying the usual decay once per use without reinforcement.
- `noRecall` disconnects observed examples, learned sound sequence weights, forecasts, recognition and the two remembered destinations. Current hearing, the previous tone, bodily state and neural recurrence remain. Records may still accumulate. `noNet` silences neural output. `rules` combines those two changes.
- `noBias` removes the additive motor, vocal and pitch preferences. `flat` combines this with `rules`, sampling uniformly among eligible motors, calling half the time and sampling pitches uniformly. `foodOnly` restores only the three feeding preferences to that controller. `noFoodBias` removes just those three from the intact controller. `noEcho` removes only the pitch matching bonus.
- Other one-step controls isolate the two destination options (`noDestinations`), demonstration boosts (`noDemonstration`) or sequence weights (`noSequence`). `untrained` blanks explicit recall, resets recurrent activity and restores creation weights for that choice. `untrainedMenu` and `rulesMenu` preserve eligibility for the original remembered destinations while blanking memory signals.

### Evidence

- [worlds.csv](worlds.csv) records every year-long run, extinction or endpoint tick, births, deaths, actions, calls and echoes.
- [decisions.csv](decisions.csv) records one-step comparisons by seed and intervention. Motor flips and call-versus-silence flips use identical draws. Sound distance includes silence and all 16 pitch outcomes. Echo probabilities include the chance of silence in the denominator of hearings. Early and late refer to world ticks through 200 and after 200.
- [actions.csv](actions.csv) gives counts chosen, retained, cut below half probability and both cut below half and changed. Expected and alternative counts sum action probabilities over intact states. Lost and gained probability are accumulated separately. The loss fraction divides the lost amount by the original expected count.
- [examples.csv](examples.csv) gives the two previously documented steps. [demonstrations.csv](demonstrations.csv) and [reinforcement.csv](reinforcement.csv) give the first qualifying example per seed and action under the stricter threshold. Demonstrations must be from an earlier tick and pass the test both for that single example and for all demonstration boosts together. These are selected illustrations.
- [transfers.csv](transfers.csv) follows food object identity through handoffs in three conditions. A return means the next transfer of that item went back to its preceding sender, regardless of elapsed time.
