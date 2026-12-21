# Before setting out

Plan recorded before running these seeds. Use [the unchanged v12 engine](https://github.com/joewillis2112-stack/For-Astra/commit/9e873fc4b4819404ddbf029da0412519a05479dc). All work is offline. The browser, saves, seed generator and learning rules stay unchanged.

**Question.** Do beings anticipate a journey's costs or consequences? A destination can be easy to reach without being worthwhile. An observer might predict a result from the being's inputs even if its decisions do not use that information well.

**Expectation.** Distance should predict arrival and expenditure. I expect the return probability to be low when food is immediately available and the apparent advantage of a high probability to shrink away from food. A repeatable advantage over the alternative on high-probability decisions, especially beyond the first action and without visible food, would be evidence of useful selectivity. Check whether the destination cues themselves carry that pattern.

## Every natural attempt

Run fresh seeds 8001–8016 for calibration, 8101–8116 for testing, and 8201–8216 for a separately reported repeat. Simulate 1,600 ticks or until extinction. Compare the complete observed history at the end of each world with an intact v12 replay. Check starts, arrivals, closed failures and open journeys against the engine.

Use v12's recorded trip, starting on the first return movement. Keep the exact event, actor, coordinates and distance from the original decision. Arrival is within 1.2 units. The trip can also end on redirection, a day without steering or death. A different movement can finish a trip. No later success erases a failure. Report unresolved cases at the year boundary separately.

Capture the being's own body and sensory inputs, strength, distance, remembered act, private local estimate, return probability and the contribution of the destination inputs to that probability. Use no future observations as predictors. The cue comparison zeros the current strength, proximity and event channels, holding prior neural activity, access to the action, other inputs and preferences fixed. The local estimate affects the ranking and is not itself an input to the motor network.

For all starts with time for 20 ticks including departure, measure arrival during that attempt, required movement and maintenance energy through the first 20 ticks of the trip, and cumulative policy reward across the 20 ticks even if it ended early. Count death as ending accrual. Report reward at 40 ticks too. Separate movement charges, elapsed time, food gathering, eating and death. Inspect the day after arrival as a conditional follow-up only. Include interrupted and failed journeys in the main analysis.

Fit linear forecasts on the calibration worlds only, with diagonal penalty 0.001. Compare starting body and sensory inputs alone, adding proximity and its square, then the other event cues and local value, then the actual return probability and its change from the cue comparison. Use squared error, bounding arrival probabilities to [0,1]. These forecasts belong to an external observer.

## What would the alternative have done?

At ticks 21, 61, …, 1,541 in the two evaluation groups, take the first being in normal decision order with an available place and no active trip, regardless of the sampled action. Skip ticks lacking a candidate. Replay the full world twice from before this tick. Change only that being's initial motor choice. One copy starts a return, the other samples from the remaining permitted actions using the same draw. Both retain the original policy probabilities for learning. No further intervention. Include all costs, unsuccessful trips, later returns in either copy and deaths. Record the first end-of-tick random-state difference.

The main decision test is whether the 20-tick reward difference (return minus alternative) is larger in the top third of return probabilities than in the bottom third within each seed. Use equal-sized tails, breaking ties by tick. Check 40 ticks, immediate reward, the remaining 19 ticks and the subgroup with no food in hand or in view. Also group by the signed contribution of destination cues and by the learned local estimate. Compare arrival at the intended coordinates in either copy, food and mortality. The first-step test does not force completion.

Average comparisons within seeds first. Use 20,000 deterministic whole-seed bootstrap resamples for approximate 95% intervals. Report eligibility counts and both groups, including contrary examples. Intervals spanning zero are inconclusive. A policy preference alone cannot demonstrate conscious planning or a calculation of expected future value.
