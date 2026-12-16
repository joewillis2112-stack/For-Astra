# Astra · Living atlas

A browser-based experiment in artificial life. Follow one being through a winter, compare signals across regions, or leave the world alone. Extinction is permanent in that run.

## Version 4 · Regional atlas

Open **Signals → Regional atlas**. Select a quadrant, browse current or completed years, and play a pair to hear its two calls. The atlas counts each emission once even if nobody heard it. The listening room counts each listener separately. The two views answer different questions.

**After turnover** compares years 1 and 4, then 2 and 5, and so on. Two complete intervening years span 3,200 ticks, longer than the maximum natural lifespan of 2,999 ticks. Original callers cannot appear in the later sample. The archive never feeds any information to a being.

### Counting a recurring pattern

- A pair consists of two calls from the same speaker on consecutive ticks in one year. The second call determines its region. Longer runs produce overlapping pairs.
- For a pair to qualify locally, at least three different beings must emit it at least five times in total. Its share of local pairs must be at least 1.5 times its share elsewhere. Both local and outside counts must reach 250 total pairs. These are exploratory thresholds chosen for the observer.
- At least two regions must each have 250 pairs in both years. We count the same pair qualifying in the same eligible region twice. A pair can qualify in multiple regions.
- For each pair, multiply the number of eligible regions where it qualified earlier by the number where it qualified later, then divide by the number of eligible regions. The result is the average overlap under every permutation of the later region labels. Sum over pairs to get the baseline. This is a descriptive comparison. It does not account for terrain, ancestry, repeated observations or unequal regional activity.

**Export observations** saves a standalone JSON dataset with an incomplete year, up to four complete years, up to twelve comparisons and cumulative totals. Each two-character hexadecimal key encodes a pair of calls. Divide each digit's value by four to get the first pitch as the integer quotient and the second pitch as the remainder. Region arrays follow northwest, northeast, southwest, southeast. Each entry in a yearly pair array contains the number of emissions and number of distinct speakers. Use **World & saves** for a resumable checkpoint.

The current build imports save versions 1–4. Back up older saves first. Earlier versions cannot open version 4 exports. Importing an older save partway through a year excludes that incomplete year from comparisons.

### Five-year survey

Run the following commands with Node 20 or newer to reproduce both groups.

```sh
node test.mjs --survey
node test.mjs --survey 106 207 308 409 510 611
```

| Seeds | Eligible year comparisons | Earlier patterns | Repeated | Shuffled baseline |
| --- | ---: | ---: | ---: | ---: |
| Original six | 11 of 12 | 1,564 | 212 | 209.00 |
| Additional six | 12 of 12 | 1,636 | 231 | 234.75 |
| Combined | 23 of 24 | 3,200 | 443 | 443.75 |

All twelve populations survived this window. Recurrence was close to the shuffled baseline. These results give no clear evidence of persistent regional dialects. They leave open shorter-lived conventions and patterns that do not follow these geographic boundaries.

## Listening room

Open **Signals → Listening room**. Choose **Runs** for stretches of calls from one visible speaker. **Changes** shows examples where a listener chose differently in a comparison. **Both familiar** narrows this to cases where the listener had previously heard both orders and removing the learned pair also changed the choice. Refresh updates the snapshot. Each column is a call, with the green note followed by the gold note. Audio is an optional rendering for observers. It never enters the simulation.

The nearest visible neighbor must remain the speaker on consecutive ticks. Silence or losing the speaker ends the run. Each being starts with no sound associations. When it hears a pair it can store an action weight, updated from its own immediate and delayed rewards. Repeated suffixes allow longer associations. There is no assigned meaning, fixed phrase length or inherited vocabulary.

The order comparison substitutes the reversed pair's learned weights for the last pair's weights in a single decision. A second comparison removes those weights. Both preserve the sensory input, recurrent state, longer associations, action availability, demonstrations and random draw. The audible swap is for inspection only. The experiment does not replay a lifetime with the sounds reversed. Counts represent listener decisions, so one speaker may reach multiple listeners and consecutive pairs may overlap.

In five years per seed across the six default seeds, 468 of 179,655 unequal-pair trials changed the sampled decision after substitution. Of 6,928 trials with both orders familiar, 62 also met the removal criterion and changed under substitution. This is a test of memory influence. It cannot show whether a speaker intended to communicate or two listeners agreed on meaning.

Version 1 and 2 saves start with empty sound memories. With sound weight updates disabled, the six default seeds yielded zero changed choices in 180,755 swap trials. The population benchmark tables at the end describe version 2.

## Learning journal

Choose **World → Learning journal** to inspect a snapshot of decisions. Expand an action to see a recorded example. **View place** marks the location in the present world. Select the label to clear the marker. **Beings** shows each individual's current memories. Nothing in these views changes a being's decisions.

In seed 73421, being #166 saw #156 set down an ember. At tick 1396, 333 ticks after the observation, #166 set one down. By then #156 had died. Repeating that choice without the example selected Rest. Both actions were already possible. The experiment measures whether an observation influenced the choice.

Version 1 saves load with empty observation records.

## Open the world

Open **index.html** in a current browser with JavaScript enabled. Everything is inside the file. No build, network requests, API keys, subscriptions or account sign-in are required. GitHub's file viewer shows the source. Download the file first.

For a consistent browser storage origin, serve the repository locally with `python3 -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080. Keep using the same address and browser profile. File viewers on phones may disable JavaScript or storage.

- **Map** — drag to pan, pinch or scroll to zoom. Use the framing button to see the entire world. Cycle Terrain for food and fish or caves and pyrite.
- **World** — living population, surviving founder lines, births, deaths and recent events. The curve samples daily for up to four years.
- **Beings** — select a scarfed figure or choose an ID. Follow a life, inspect body condition, parent, genes and current neural size. Five scarf colors repeat across families.
- **Signals** — compare two-pitch calls by quadrant. The most elevated of five contexts appears after 20 calls if it exceeds the regional average by six percentage points. These are exploratory associations. Repeated calls and echoes can happen by chance.
- **Time** — 20 ticks per day, 80 days per year. One second advances four ticks at 1×. The speed buttons resume time. Pause and press 1 day for a single day. On slow hardware, a backlog can accumulate.
- **World settings** — export a full JSON checkpoint before replacing the current world. Import only trusted Astra saves. The first seed is 73421. Choose another unsigned 32-bit seed for a different world.

## Persistence

The browser stores one world in IndexedDB. A small localStorage record helps recover progress if a tab closes during a write. Keep backups. Private browsing, clearing storage, an abrupt crash, or moving a file may lose local progress. There is no cloud synchronization.

Closing the browser stops computation. Reopening an unpaused save adds elapsed time at 1× to the queue. Importing an unpaused export also includes elapsed time. Pause before exporting to preserve a particular moment. Acceleration and catch-up both call the same tick function. Long absences may take substantial time to replay. Determinism is tested within one JavaScript runtime and version. Cross-engine floating point equivalence is unverified.

## What is learned

Each being has a recurrent reservoir with random input weights, plastic output weights and an inherited tendency to add neurons. Action, silence and pitch choices use stochastic policies. Eligibility traces assign recent activity credit using changes in energy, health, cold and company, plus inherited sharing and reproductive incentives. A separate memory of demonstrations can bias later choices. Children are asexual, inherit mutated traits and start with new networks.

The simulation supplies motor primitives, including approaching visible resources and gathering, along with inherited biases. It does not supply a sequence of goals, a vocabulary, a desired population or rescue spawns. Each tick samples a snapshot of neighbors and shuffles resource priority. Vision uses local range, weather and terrain occlusion. A being attends to the nearest visible neighbor.

### Observations and comparisons

A learner must attend to the same visible neighbor across two snapshots. Gathering, eating, sharing, igniting pyrite, picking up an ember and setting one down can leave a visible example. Each replaces the previous example of that action. Memory strength depends on inherited imitation, elapsed time, foresight and similarity to the learner’s surroundings. Beings have no access to a neighbor’s energy gain or private reward. Source IDs, deaths and transmission paths are observer records and never affect memory strength.

For a recorded use, the action must succeed visibly and differ in two comparisons with the same random draw. One removes the selected example. The other removes all demonstration biases. The network and prior experiences stay fixed. Delayed uses require at least 20 ticks since observation. A relay links three or more distinct beings through delayed uses of the same action. A loop restarts the chain. Multiple uses can come from one memory. The journal keeps counts, the latest 40 delayed uses, the longest chain, the longest delay and one example per action favoring uses after a source died.

The two vocal controls each have four pitch levels. Calls can form longer sequences. There is no built-in meaning. The observer tracks individual calls and immediate echoes, not syntax. The Signals tab also recalculates a listener’s immediate motor choice with the incoming call silenced, keeping sight, prior neural state, memory and sampling draw fixed. This includes sensitivity from random initial weights. A changed choice alone cannot establish a learned meaning, shared language or persistent culture.

## Ecology

A seeded elevation field, moisture and drainage generate land, forests, steppe, caves, rivers and lakes. Yearly rainfall, seasonal temperatures and precipitation affect resources and bodies. Fish require a remaining stock to replenish. Heat dries bodies and cooks carried food. Age spoils it. Lightning, pyrite strikes and carried or spreading embers can ignite fuel. Terrain drawings interpolate the underlying cell grid. These are simplified ecological rules.

## Reproduce the checks

Run with Node 20 or newer. No packages are required.

```sh
node test.mjs
node test.mjs --survey
node test.mjs --silent-memory
node test.mjs --survey 106 207 308 409 510 611
node test.mjs --control 106 207 308 409 510 611
```

The tests cover neural updates, occlusion, attribution, save migration, population accounting, extinction and complete serialized state after 1,617 ticks with and without save/restore and batching. The survey runs five simulated years per seed. The --control option suppresses demonstration memory in a test subclass. The --silent-memory option keeps counting sounds while disabling sequence weight updates. It keeps individual learning and calls active. The browser has no experiment switches.

### Original six seeds under version 2

| Seed | Peak | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 17 | 148 | 29 | 29 | 34 | 22 | 38 |
| 343 | 124 | 9 | 19 | 8 | 19 | 13 |
| 1234 | 160 | 31 | 18 | 31 | 25 | 40 |
| 6891 | 128 | 23 | 18 | 13 | 17 | 27 |
| 52780 | 132 | 35 | 26 | 21 | 8 | 19 |
| 73421 | 120 | 15 | 21 | 26 | 13 | 28 |

### Six additional seeds under version 2

Both population columns show living beings at the end of year five. Event counts come from the runs with observation memory.

| Seed | Memory | Control | Delayed uses | After source died | Relays |
| --- | ---: | ---: | ---: | ---: | ---: |
| 106 | 5 | 13 | 870 | 83 | 10 |
| 207 | 11 | 19 | 1572 | 160 | 28 |
| 308 | 31 | 25 | 1015 | 103 | 19 |
| 409 | 16 | 27 | 1151 | 161 | 16 |
| 510 | 7 | 38 | 667 | 87 | 7 |
| 611 | 22 | 21 | 828 | 125 | 12 |

Across these six seeds, 6,103 delayed uses included 719 after the source died and 92 relay events. Eating accounted for 4,490 uses. The silence comparison changed 9,547 of 498,026 immediate listener decisions. All twelve runs retained living populations. Three seeds ended with a larger population under observation memory and three with a smaller one. These small samples do not establish a survival benefit. The shared random stream can diverge after the first different choice, so even subsequent weather can differ across paired runs.
