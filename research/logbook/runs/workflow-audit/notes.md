# Can a compact review preserve the important events and counts of one ordinary v11 run?

[Run settings](plan.json) · [Research index](../../README.md)

## Before the run

**Prediction and what would change my mind**

I expect the existing totals to hold up. The first-example rule is likely to hide later events. Test the existing output first and use the same captured history to verify any change.

**Comparison, denominator, time windows and exclusions**

Use one fresh seed, 5011, through 1,600 ticks or extinction, including early call counts through tick 200. The ordinary unobserved replay is the consistency check for this same world. No seed selection, branch or treatment.

- Measure o200k_base tokens for a quick review, the ordinary Markdown summary, the original structured result and a detailed decision trace. Aim to halve the ordinary summary cost while keeping access to supporting evidence. Count review text separately from setup, code, execution and discussion.
- Check the final state and recount actions, transfers, calls, deaths, generation and other totals against the trace and engine records. Verify exact lookups including a later event of the same type. Check a missing event and an incorrect seed.
- Require tick and actor for every birth, death, food handoff and later consumption of a transferred item, delayed imitation, partial call, completed forecast that changed a decision, distinct place arrival, last-sighting step that changed a reunion and ignition from a placed ember. Keep the original speaker or counterpart where applicable. Compare both event identities and totals. These categories define pivotal for this test. Other events can still matter.

## Review

- [x] Before running, write down the question, predicted result and what would count against it.
- [x] Choose the comparison, eligible cases, denominator, stop rule and a second time horizon. Identify reused and fresh seeds.
- [x] Separate what was available to the being from what only the observer knew. Record failures, missing data and exceptions.
- [x] Compare individual cases with the population. Look for an opposite example and try to explain the result without the proposed mechanism.
- [x] State what held up, what changed and what remains open. Link the evidence and name the next test.

## Finding

The new brief took 314 tokens to read. Opening one later decision brought the total to 370, about 64% below the original 1,028-token summary. The original examples missed that decision. The separate timeline made all 938 events in the declared categories searchable.

## What happened

[Brief](brief.md) · [Original summary](README.md) · [Counts](results.json) · [Timeline](timeline.jsonl) · [Replay trace](trace.jsonl.gz)

One world reached tick 1,600 with 15 living beings after 43,434 individual decisions. The observer and ordinary replay produced identical final saves. The same run supplied both the original first-example output and the additional event records. No further world was simulated for the audit.

| Reading task | o200k_base tokens |
|---|---:|
| Original Markdown summary | 1,028 |
| Original structured output | 1,106 |
| Compact review | 314 |
| One targeted lookup | 56 |
| Compact review plus that lookup | 370 |
| All indexed event lines | 38,858 |
| Full uncompressed audit trace | 672,727 |

The tokenizer counted each command's response separately, including whitespace. Read the short review and request individual records when needed. These measurements describe the text sent for review. They exclude prompts, program code, reasoning, execution costs and messages about the work. Many broad searches can consume the savings.

### Accuracy and retrieval

The audit independently reconstructed 34 of 47 reported counters from the replay trace. All 34 agreed. The remaining 13 were copied from engine totals and were not independently recounted. The engine and observer checks covered population accounting, heat conservation, search closure, hearing windows and transfer counts.

The 13 counters without a second tally were `absent`, `arrived`, `carried`, `changed`, `demos`, `failed`, `lightning`, `placed`, `places`, `recognition`, `reunions`, `searches`, `strikes`.

The original summary had nine selected examples. Six matched the specified event categories. Totals were still available, but later cases could not generally be retrieved by their own tick and actor. The added timeline kept these records.

| Area | Events matched to the replay |
|---|---|
| Population | 92 births and 95 deaths |
| Food | 7 transferred items eaten |
| Social | 7 successful handoffs |
| Memory | 113 distinct arrivals and 4 changed reunions |
| Learning | 163 delayed imitations |
| Calls | 368 partial recognitions and 22 completed hearings with changed choices |
| Fire | 67 ignitions from placed embers |

The audit compared event type, tick, actor and counterpart as a multiset, preserving repeated events. It also verified the partial-call details. All 938 records were found by their indexed keys. A wrong seed and an out-of-range tick returned no results. Removing tick 1,454 from an in-memory copy triggered the missing-event check.

## Exceptions and unstructured notes

- @5011/83/994 The first changed partial case involved `ab8c` from #19. Retaining `b8` selected approaching sound. Removing it selected revisiting a place.
- @5011/101/1454 A second case involved `238f` from #34. Retaining `38` selected waiting by heat. Removing it selected revisiting a place. This row was missing from the original examples.
- Of 368 partial recognitions, only four involved a sound new to the listener. Neither changed choice belonged to those four. The first 200 ticks had 14 partial recognitions and no changed choice.

## Alternative explanations and limitations

The outcome of interest was retrieval and fidelity across seven areas. This was not a test of whether following a call, returning to a place or transferring food improved survival. Event identity does not establish intent. The observer can see alternate actions that the being cannot. Both records use the same engine and may share bugs. The list of important events was specified for this audit. Subtler changes such as a probability shift without a different action can still go unrecorded.

## Recheck the saved evidence

From the repository root, run the following. The token measurement uses Python with tiktoken 0.14.0 and the o200k_base vocabulary. The replay audit needs only Node. Neither command starts another world.

```sh
node research/logbook/audit.mjs workflow-audit research/logbook/runs/workflow-audit/trace.jsonl.gz
python research/logbook/runs/workflow-audit/tokens.py
```

## Next question

Which changes in action probability would be worth indexing even when the selected action stays the same?
