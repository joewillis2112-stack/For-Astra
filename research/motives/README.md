# Why did #20 give away its food?

At tick 12, a young being gathered food. At 13, it gave the item to #15, its parent. At 14, #15 ate that same item. Following the object through the transfer matters. A decision to share can fail if the intended recipient already has food.

[Download the offline replay of all 97 decisions](https://github.com/joewillis2112-stack/For-Astra/raw/refs/heads/main/research/motives/life.html) · [Study plan](plan.md) · [Search the evidence](../logbook/guide.md)

Open the downloaded HTML in a browser. It starts at the gift. Compare tick 7, when #20 ate its first meal, with tick 13. Use the slider to follow the rest of its life. The replay is from a fresh v11 world on seed 73421.

| Tick 13 with the same random draw | Chance of sharing | Choice |
|---|---:|---|
| Original | 8.69% | Share |
| Remove the general sharing bonus | 2.62% | Eat |
| Remove the inherited preference for kin | 2.93% | Eat |
| Remove reinforcement updates from the sharing score | 8.72% | Share |

Eating had an 81.86% chance in the original decision. A low-probability action won. Two built-in influences each mattered to the result and the learned weight changes slightly **opposed** it. Each removal was tested on its own. The model gives credit for a successful transfer, especially to kin. That credit came after the handoff. This example provides no evidence of deliberate sacrifice or of knowing what a parent is. The kin rule uses shared ancestry.

## How different are the worlds?

![Seed 9014, starter seed 73421 and seed 9114, with terrain and founder positions](islands.svg)

The first launch uses 73421. Reopening a saved slot resumes it. **World & saves → Start fresh** offers a new random seed and replaces that slot after confirmation. Export first to keep a copy. Switching to an empty rule slot starts the current seed paused. Keeping the same seed and rules reproduces the same history. Changing the rules can change it.

Every world has continuous movement over 52 × 38 simulation units, with 2,380 irregular resource sites. The area is 1,976 square units. No physical scale is assigned. The generator varies shorelines, heights, moisture, the pool and stream, food, minerals, weather and founding individuals. It keeps an island outline and favors higher northwestern ground. The sample spans versions of one habitat.

- On the starter map, water covers 41.86%, meadow 23.25%, grove 14.80%, dry grass 10.36%, sand 7.84%, ridge 1.28% and cave terrain 0.60%. There are nine cave sites and 16 mineral sites. Area uses 505,856 evenly spaced probes into the continuous terrain. The [survey](terrain.csv) uses a quarter as many points on each map. Every starter category agrees within 0.1 percentage point.
- In 32 fresh maps, land covers 53.4–59.7% of total area. Grove coverage ranges from 7.4% to 28.4%, dry grass from 3.0% to 19.5%, cave sites from 3 to 16 and mineral sites from 9 to 22. The outer maps show the extremes of grove coverage.

## How different are the beings?

Every seed starts with 18 founders of one kind. They differ in age, energy, lifespan, location, neural activity and 12 inherited traits. Each child has one parent, inherits its line and receives small mutations. In the starter population, social need spans 0.12–0.88, kin care 0.13–0.85, imitation 0.14–0.85 and heat seeking 0.18–0.84. A trait called foresight governs retention and learning traces. Its name alone says nothing about planning.

| Fresh reference, 80 days | Peak | Births | Deaths | Alive at year end | Lines left | Deepest generation after founders |
|---|---:|---:|---:|---:|---:|---:|
| Default v11 | 60 | 101 | 110 | 9 | 6 | 4 |
| Place learning v12 | 53 | 106 | 105 | 19 | 5 | 5 |

In the default run, the largest surviving line had three members. In v12 one line had 10 of 19. Across the 32 other v12 worlds, peak populations ranged from 31 to 67, with 4–22 alive from 1–6 founding lines at year end. These are fresh replays. They say nothing about the current tick of an existing save.

There are no assigned ethnicities, occupations or languages. In the default replay, 119 speakers produced 10,310 calls. All 16 possible two-pitch forms and all 256 ordered pairs of consecutive forms occurred. A varied sound inventory cannot establish shared meanings, a vocabulary or a culture. [Reference counts and trait ranges every ten days](island.json) · [All worlds](worlds.csv)

## What moves them to act?

We recorded 1,279,754 task decisions in two groups of 16 fresh v12 worlds over 1,600 ticks each. Calling is a separate decision on the same ticks. All 32 worlds lasted the full year. An unmodified replay of every world and both references produced exactly the same saved state as the observed run.

The percentages below ask how often the being would have done something else **among times it actually chose that task**, after removing one contribution from that task's score and reusing the draw. Each row keeps all alternatives and eligibility rules intact. The counts overlap. A small change in probability can change the sampled action and a large change can leave it intact.

| Chosen task | Times chosen | What changed the choice |
|---|---:|---|
| Approach food | 555,384 | Hunger 31.3%, inherited foraging preference 33.3%, fixed bonus 36.1% |
| Gather | 75,451 | Fixed bonus 61.2%, inherited foraging 9.5%, remembered example 3.2%. Hunger has no separate direct bonus here. |
| Eat | 75,268 | Hunger 26.5%, appetite 18.4%, remembered example 9.3% |
| Seek cover | 59,609 | Cold 76.0% |
| Rest | 79,335 | Lost health 35.8% |
| Approach another | 41,319 | Inherited social preference 54.0%, accumulated isolation 1.1% overall |
| Share | 205 | Kin preference changed 95 choices. Only 196 attempts completed a transfer. |
| Bear young | 2,755 | Inherited fertility 63.2%. Age, health, energy and time since birth determine eligibility. |
| Carry an ember | 4,020 | Remembered example 26.9%. A nearby usable fire is required. |
| Call | 279,882 | Applying the no-neighbor penalty when someone was visible changed 73.3% of all calls. The voice trait changed 53.2%. |

Wandering has a curiosity bonus. Recalling a place, following a last sighting or moving relative to a sound requires the corresponding cue. Those four movements have no separate positive task bonus. Neural signals and random sampling still influence the result. Returning and knowing *where* to return are separate decisions.

The body, perceptions, learned associations, prior activation and random sampling all feed into the policy. After acting, energy, health, cold, social contact and special credit for births and sharing affect reinforcement. The reinforcement comparison keeps original weights with ordinary decay and subtracts only the accumulated updates to the selected output. For calls it compares both voice and silence outputs. The comparison keeps the actual history that produced the current body, memories and activations. It cannot measure every indirect effect of learning. A direct term of zero leaves open other pathways.

### When an average hides an influence

Seeing anyone reduces accumulated isolation by 0.12 per step. Without anyone visible, it grows by 0.016 times the social trait. Approaching a being requires a visible neighbor more than one unit away. In 541,309 of 552,225 opportunities, isolation was already zero.

| What preceded an opportunity to approach | Opportunities | Approached | Switched when isolation was removed |
|---|---:|---:|---:|
| At least 20 consecutive steps seeing nobody | 1,870 | 291 | 156 (53.6%) |
| Otherwise, some isolation remained | 9,046 | 939 | 312 (33.2%) |
| Isolation already zero | 541,309 | 40,089 | 0 |

The first row was 85 of 156 in the first group and 71 of 135 in the second. This was a follow-up on the same seeds after seeing the overall result. It describes a conditional effect of an explicit rule. It does not establish that seeking company was learned, or that the being sought a particular individual. All original measurements matched after adding these checks. [Isolation counts](social.csv)

## Do they prefer the cheaper of two equally distant memories?

The [previous comparison](../journeys/README.md) left distance as a possible explanation. We matched two remembered locations in the same scene, normalized their distances along the original bearings and estimated energy cost over the terrain. Positive values mean the higher-ranked direction was cheaper. The estimates below average within each world first. Brackets show approximate 95% intervals from 20,000 resamples of whole worlds.

| Comparison | First 16 worlds | Next 16 worlds |
|---|---:|---:|
| Estimated energy saved across all matches | +0.0014 [−0.0088, +0.0117] | −0.0011 [−0.0094, +0.0077] |
| Added saving from personal place values | +0.0039 [+0.0010, +0.0073] | +0.0010 [−0.0001, +0.0022] |
| Saving when the being actually steered back | +0.0060 [−0.0657, +0.0700] | −0.0037 [−0.0450, +0.0335] |

Across 16,306 matched pairs, the higher-ranked direction was cheaper 8,425 times. Equalizing distance reversed five rankings. Removing learned place values reversed 287 equal-distance rankings. Neither ranking had ties. The small added saving in the first group was uncertain in the second. Restricting to the same remembered activity or retaining original distances also gave intervals spanning zero. We have no reliable evidence for anticipating the cheaper trip.

Only 504 matched decisions actually started a return. Over 20 ticks, 131 of 502 entered the original top location and 77 entered the other. Eight entered both. These windows held 332 meals and 14 deaths. Over 40 ticks, 170 of 500 entered the first, 109 the second and 17 both, with 777 meals and 26 deaths. Two and four windows respectively extended beyond year end. Deaths count as observed outcomes. Windows can overlap.

Straight trips held initial health, weather, warmth from fire and network size fixed. They used changing terrain, wetness, cold, speed and a fractional final stride. The estimate omits steering momentum, encounters, later choices and damage. The model never saw the cost estimates. The two candidates were selected around the original top memory, so this comparison is conditional on recall.

## Evidence and reproduction

- [Actions](actions.csv) gives pooled totals, the two groups and separate reference runs. A blank means the contribution was not tested. Zero means no observed switch. The completed field is reserved for visible transfers, strikes, lifts and placements.
- [Per-world effects](effects.csv) counts positive and negative probability effects separately. Loss and raise are sums of probability changes upon removal. [Examples](examples.csv) stores the first changed decision per task and contribution per world. A source identifies the observed model for imitation.
- [Routes](routes.csv) covers both horizons, [cost contrasts](contrasts.csv) gives per-world values, [summary](summary.csv) gives intervals and [turns](turns.csv) shows the first return of each cost sign where available per seed. A and B refer to the original top location and the closest qualifying distance match.
- [Checklist](../logbook/checklist.md) now includes motivation on every new run. Next, test on unseen seeds whether first approaches after isolation favor a familiar individual once proximity, visibility and inherited preferences are accounted for.

Run from the repository root with Node 24 and an empty temporary directory. The scripts only use fresh worlds. Remove the check flags to regenerate the committed files.

```sh
work=$(mktemp -d)
(seq 9001 9016; seq 9101 9116; echo 73421) | xargs -n 2 -P 4 node research/motives/observe.mjs "$work"
node research/motives/report.mjs "$work" --check
node research/motives/island.mjs --check
node research/motives/terrain.mjs --check
node research/motives/atlas.mjs --check
node research/motives/life.mjs --check
node --test research/motives/test.mjs research/logbook/test.mjs
node research/log.mjs check
node research/log.mjs find --study motives --seed 73421 --being 20 --tick 13 --arm trait
```
