# Second test with frozen forecasts

This extension was chosen **after** seeing the test on 7101–7116 and before simulating 7201–7232. The first test put raw place ahead of zero in 12 of 16 worlds. Earlier seeds 6001–6016 showed the opposite average direction. The extra information after action history was small (+0.168% relative error reduction). The specific memory did better than a matched substitute. The comparison of single earlier actions was inconclusive.

Run the [same planned comparisons](plan.md) separately in 32 more fresh worlds, seeds 7201–7232, with the original coefficients and unchanged observer. Report both cohorts. Keep the first estimates in view even if the direction reverses. The primary outcome is again error reduction relative to the action forecast. Use the same one-year stop, re-entry rule, comparisons and whole-seed resampling. No refitting on either test cohort.

One extra diagnostic checks how sensitive the same-action result is to recency. Where a seed has both temporal orders, take the two mean improvements (inside newer, outside newer) with equal weight. This balances order, without equating the exact time gaps. Treat this diagnostic as exploratory.

The frozen coefficients file has SHA-256 `4f34138b01f2d8a6f92cee317ce71162c0117c199d49c3a59d5719bc4af57c4a`. The observer has SHA-256 `7449981fb042bb9784987b4c78fece1f79de4d277df453dc0b52d2f01fae6fd4`.
