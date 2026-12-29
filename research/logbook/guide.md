# Using the logbook

Every intact baseline records all seven areas. Choose just the questions worth reading for the current investigation. A run stores settings, editable notes, measurements and a compact summary in its own folder. The research tools never open a browser world or a save.

## Before the first tick

Run from the repository root with Node 20 or newer. Pick a unique name, a comma-separated focus list or `all`, seeds, a tick limit and a question. Here is an example for a future run.

```sh
node research/log.mjs new call-order calls,learning 5011,5012,5013 1600 "What follows a familiar fragment and an unfamiliar ending?"
```

Write predictions, comparisons and exceptions in the new notes file. Use 20 ticks for one day and 1,600 for one year. Extinction ends a run early. Seeds refer to fresh v11 worlds. The same seed under another controller or version can describe different lives.

The [place learning study](../places/README.md) uses a separate v12 comparison. Its tables are indexed here. In those tables, `tick` is the turn. For the two illustrated paths, `at` is the sample tick and the arm is `actual` or `alternate`. For the fresh cohort each follow-up row includes both arms. A missing branch means that step was outside the sampling rule. The `inspect` command defaults to v11. Add a final argument of `12` for a fresh v12 world.

The [place and action study](../specificity/README.md) uses `--study specificity`. Start with `--arm primary` for action history with and without place, or `--arm allTargets` for arrivals at the intended memory. The indexed examples include both successful and unsuccessful forecasts. Reconstruct a particular re-entry with `node research/specificity/inspect.mjs 7101 19 50`. A missing indexed case can still be present in the simulation.

For [task motivations](../motives/README.md), run `node research/log.mjs find --study motives --seed 73421 --being 20 --tick 13 --arm trait`. A row in the examples table shows the first changed choice for a task and contribution in that world. Check the version. Only the two reference runs share a seed. Specify the version when replaying an example. The route examples are a separate sample.

For the [journey study](../journeys/README.md), use `--study journeys`. Departure examples are the first instance of each ending per evaluation world. The paired table includes all 1,248 sampled opportunities. Use `--text "natural=Revisit a place"` to locate the 33 decisions also shown in the offline replay. These studies use v12.

For [recognition after isolation](../reunions/README.md), use `node research/log.mjs find --study reunions --seed 10111 --being 4 --tick 187` and `node research/log.mjs inspect 10111 4 187 12`. The evidence table shows the state at decision time. The replay returns the end of that tick. In the table, `being` watched `source`. The search matches either ID.

The optional [read-only MCP tools](../tools/README.md) provide the same indexed search and life replay to a local client. The ordinary Node commands work independently.

For [selective attention](../attention/README.md), use `node research/log.mjs find --study attention --seed 73421 --being 13 --tick 97`. The sampled decision table indexes the watcher, actual target and equal-score target. Use `node research/log.mjs inspect 73421 13 97 13` for the actual options and probabilities. Zero means no one was selected. A null attention event means no candidate was visible on that decision, or the being had yet to act.

For the earlier meal, run `node research/log.mjs find --study attention --seed 11002 --being 12 --tick 94`. In `meal.csv`, the arm names the update suppressed at tick 73 and `source` identifies the neighbor watched at tick 94.

For [food memory](../provision/README.md), use `node research/log.mjs find --study provision --seed 13009 --being 21 --tick 113` and `node research/log.mjs inspect 13009 29 113 14`. The observer knows the sender. A v14 being has only its current acquisition and last meal record. Check the version in the clue table. Version 13 rows show a diagnostic reconstruction. In the offers table, tick means transfer attempt. In the items table it means consumption or death. In windows, `pair` identifies the transferred item used for matching.

For [open exchange and incomplete calls](../exchange/README.md), run `node research/log.mjs find --study exchange --seed 14205 --being 49 --tick 452` and `node research/log.mjs inspect 14205 49 452 15`. The previous and current speakers are searchable too. In a decision, each case gives the action selected with the same draw and its probability vector in the engine’s fixed action order. The first case gives the original distribution. The signed effect depends on which comparison you select. The voice draw is separate. No choice is recorded before a being acts.

For [energy and sharing](../energy/README.md), run `node research/log.mjs find --study energy --seed 18001 --being 5 --tick 436` and `node research/log.mjs inspect 18001 5 436 17`. At eligible v17 decisions, `decision.hunger` reports the choice, eating probability, sharing probability and the start of the sharing interval for three hunger settings. The recorded draw is in `decision.draw`. The original body state is preserved.

For [unknown ancestry](../kinship/README.md), try `node research/log.mjs find --study kinship --seed 17005 --being 19 --tick 67` and `node research/log.mjs inspect 17005 19 67 17`. The production versions are `both` (v16) and `neither` (v17). The other three arms are experimental. The kin field belongs to the observer. A hidden lineage keeps family information out of the decision.

To [follow a learned call](../consequences/README.md) run `node research/log.mjs follow 16003 43 889 16 pair` or `node research/log.mjs follow 14001 19 99 15 fragment 20`. The last argument selects 0 to 40 ticks after the call. The default is 40. Choose a learned pair or a familiar fragment that appears in the inspected decision. The comparison must fit in ticks 1 through 8,000. Use `node research/log.mjs find --study consequences --seed 16003 --being 43 --tick 889 --arm matched` to compare with the published study. Event times in the CSV are offsets from the call. The replay returns absolute ticks.

For [voice grouping](../hearing/README.md), run `node research/log.mjs inspect 15107 24 113 16`. Read `decision.boundary` for the two measured cues, real speakers and earlier examples. The `actionOrder` array labels all case probabilities. Search with `node research/log.mjs find --study hearing --seed 15107 --being 27 --tick 113` to find a contributor to the first pair by ID.

For [out of sight](../absence/README.md), use `node research/log.mjs find --study absence --seed 19102 --being 31 --tick 170`. The tick is the **start** of the interval. Matches include parents, children and witnesses. Rebuild a complete path with `node research/log.mjs absence 19102 31 170 17 417 > journey.json` and verify with `node research/absence/verify.mjs journey.json`. The final number is the last tick observed. Use 416 for an unresolved gap, 417 for the first sighting. The seed, version and horizon are part of the evidence.

## Collect and review

```sh
node research/log.mjs run call-order
node research/log.mjs brief call-order
node research/log.mjs check
```

The observer checks full saved-state equality against a second, unobserved simulation. It also checks population and heat accounting, searches, hearings and handoffs. These checks establish consistency. Only the reviewer marks interpretive questions complete. The recorder never rewrites notes or replaces collected evidence. For an exact repeat use a new run name. The plan records the engine file fingerprint. Use the corresponding repository revision to reproduce earlier runs.

After reviewing, edit the notes and run `node research/log.mjs index` to surface the first paragraphs of **Finding** and **Next question** on GitHub. Run `node research/log.mjs check` to detect stale summaries. Use `node --test research/logbook/test.mjs` for the regression checks. Register new historical tables in `research/logbook/catalog.mjs`. Keep experiments that alter behavior in their own harnesses and link them from notes. The baseline recorder runs the intact engine only.

## Retrieve evidence

```sh
node research/log.mjs find --seed 3018 --being 24 --tick 445
node research/log.mjs find --study specificity --seed 7101 --being 12 --tick 34
node research/log.mjs find --study places --seed 6001 --being 3 --tick 44
node research/log.mjs find --study places --seed 73421 --being 3 --tick 133 --arm actual --text at=165
node research/log.mjs find --study returns --seed 3018 --being 24 --tick 566 --arm straight
node research/log.mjs find --study controllers --seed 1012 --arm noFoodBias --text maxChain
node research/log.mjs find --topic calls --text fragment
node research/log.mjs inspect 73421 17 118
```

- Use `--study` with `controllers`, `returns`, `places`, `specificity`, `journeys`, `motives`, `reunions`, `attention`, `provision` or a run name. Filter on a topic, seed, being, tick, exact arm or a case-insensitive text fragment. Supply the seed with an ID. Results include the focal being and explicitly recorded sources or counterparts. Tick means the focal decision tick, even for a row naming an earlier source. Summary tables cannot answer a life-specific query.
- Results are grouped by file with a count and examples. Add `--all` for every matching row. For CSVs, line 1 is the header. The field `j=0` in futures denotes the original random stream. All other futures are experimental. Grouped hits across files can describe a single decision.
- Write one tagged observation per line in notes, for example `@73421/17/118` followed by the observation. Untagged text remains searchable. Search always reads the latest notes, even before the GitHub summary is rebuilt.
- The full summary shows first examples. For runs with a timeline, search also reads the individual events listed below. A first example can appear in both sources. Older runs have only the original examples. A missing example does not imply that nothing happened. Use `inspect` to replay any available intact v11–v17 life at a specific tick, including its final one. This command cannot recover an edited world or an alternate branch.

## What the short review preserves

Use `brief` first. It shows counts across all seven areas and up to three changed fragment choices per world. Use `find` to retrieve specific records. Each new run stores one line per selected event in `timeline.jsonl`. The same life can have many records.

- Birth and death, with parent and child where known
- Food handoff, previous-sender return and subsequent consumption of a transferred item
- Delayed imitation, including relays and lost sources
- Every partial call, whether or not the sampled choice changed, and completed hearings where the forecast changed the decision
- Arrival that the alternate step missed, and reunion with a different projected sighting
- Ignition by a placed ember

The evidence tick is the time of the recorded outcome. For forecast effects, the original decision tick is in the detail. For reunions, the preceding step tick is in the detail. Zero in the counterpart field means there was no recorded second being. Check the full counts and specify further events before running a new study when this list would miss its outcome.

## Audit without another simulation

The [workflow audit](runs/workflow-audit/notes.md) includes the compressed trace from the standard replay. This comparison reads stored files only.

```sh
node research/logbook/audit.mjs workflow-audit research/logbook/runs/workflow-audit/trace.jsonl.gz
```

For a future single-seed plan, add `--trace /path/to/new-file.jsonl` to the run command to record the ordinary replay. Use a new path. The verifier takes the run name and the plain or gzipped trace. It recounts 34 metrics, compares the sorted event keys and tests retrieval. The decision rows hold actor ID, action index, call or silence, incoming stream, speaker, attended neighbor and generation in execution order. Event lists are taken from the engine at tick boundaries. The trace omits private weights and many physical quantities. It cannot recover arbitrary unrecorded outcomes.
