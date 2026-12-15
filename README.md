# Astra · Living atlas

A browser-based experiment in artificial life. Follow one being through a winter, compare signals across regions, or leave the world alone. Extinction is permanent in that run.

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

Each being has a recurrent reservoir with random input weights, plastic output weights and an inherited tendency to add neurons. Action, silence and pitch choices use stochastic policies. Eligibility traces assign recent activity credit using changes in energy, health, cold and company, plus inherited sharing and reproductive incentives. Observing a successful neighbor can reinforce the observed action. Children are asexual, inherit mutated traits and start with new networks.

The simulation supplies motor primitives, including approaching visible resources and gathering, along with inherited biases. It does not supply a sequence of goals, a vocabulary, a desired population or rescue spawns. Each tick samples a snapshot of neighbors and shuffles resource priority. Vision uses local range, weather and terrain occlusion. A being attends to the nearest visible neighbor.

The two vocal controls each have four pitch levels. Calls can form longer sequences. There is no built-in meaning. The observer tracks individual calls and immediate echoes, not syntax. Shared language, persistent culture and intergenerational knowledge transfer have not been established.

## Ecology

A seeded elevation field, moisture and drainage generate land, forests, steppe, caves, rivers and lakes. Yearly rainfall, seasonal temperatures and precipitation affect resources and bodies. Fish require a remaining stock to replenish. Heat dries bodies and cooks carried food. Age spoils it. Lightning, pyrite strikes and carried or spreading embers can ignite fuel. Terrain drawings interpolate the underlying cell grid. These are simplified ecological rules.

## Reproduce the checks

Run with Node 20 or newer. No packages are required.

```sh
node test.mjs
node test.mjs --survey
```

The first command checks parsing, neural updates, line of sight, conservation of population, extinction and complete serialized state after 1,617 ticks with and without save/restore and batching. The survey runs the same engine for five years per seed. These six initial runs informed development and are not an independent estimate of survival.

| Seed | Peak | Year 1 | Year 2 | Year 3 | Year 4 | Year 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 17 | 127 | 12 | 25 | 21 | 36 | 19 |
| 343 | 124 | 9 | 21 | 10 | 11 | 24 |
| 1234 | 146 | 16 | 36 | 38 | 19 | 21 |
| 6891 | 130 | 22 | 18 | 19 | 21 | 22 |
| 52780 | 123 | 29 | 6 | 14 | 34 | 15 |
| 73421 | 120 | 27 | 23 | 19 | 16 | 18 |

The boom and bust cycle remains visible. The survey measures survival only. To investigate cultural transmission, future experiments should compare new seeds and measure whether a call predicts a listener's behavior beyond local conditions and whether the association persists after the original callers die.
