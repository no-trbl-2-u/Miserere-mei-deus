# The Saint Beneath's tuning: before, after and why Barnacles

> before: `2026-12-24-chapter1-xp-cut.md` (d2125b8d); after: `2026-12-24-saint-tuned.md` (fea622f6). 200 runs each,
> 50 per persona, the same seeds. A measurement, not a gate.

## Before and after

"Won" is the count the earlier reports use: a run wins when it beats him in any of its fights with him. A first loss
puts the run back at the keep gate on 1 VITAE and it can come back; a second ends it. The first-fight rate is beside it.

| persona | won before | won after | first fight before | after |
| --- | --- | --- | --- | --- |
| cautious | 100% | 74% | 100% | 54% |
| reckless | 100% | 68% | 100% | 54% |
| explorer | 100% | 68% | 100% | 46% |
| rusher | 100% | 62% | 98% | 52% |
| all runs | 100% (200/200) | 68% (136/200) | 100% (199/200) | 52% (103/200) |

The same numbers on seeds never tuned against (each persona's seeds + 10000, 200 runs; + 20000, 100 runs): 66% and
70% overall. All 500 runs together: 68%; cautious 71%, reckless 66%, explorer 72%, rusher 61%.

## What moved

| number | old | new |
| --- | --- | --- |
| Communion, damage per Curse you carry (at his level 8) | 2 (3) | 5 (8) |
| Communion, BARNACLE when you carry none | 1 | 3 |
| Swell, BARNACLE | 2 | 3 |

His VITAE (320, 640 in the app), level (8), Tithe, Pull Under, MEND and SEIZED are what they were.

## Why these

Two of the three moves in his loop deal no damage, and his hits count Curses and cards in hand. The bots ended a turn
holding about one of each, so Communion took 1.4 VITAE on average. The fight was long and safe.

- **Danger, not length.** A fight runs 14.7 turns now against 14.2 before. More VITAE was not used.
- **The player can answer it.** Three Barnacles land a loop before the hit that counts them, and spending a body die
  sheds them. The largest single loss seen in the 200 runs is 128 VITAE, late in the fight.
- **Heavier hits alone were worse.** They reached the band only with the rusher under 50%.

| Communion per Curse / BARNACLE if none | Swell BARNACLE | Tithe per card | Pull Under | runs | cautious | reckless | explorer | rusher | all | first fight |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 / 1 (before) | 2 | 3 | 16/24 | 200 | 100% | 100% | 100% | 100% | 100% | 100% |
| 8 / 2 | 2 | 8 | 30/44 | 64 | 94% | 100% | 100% | 69% | 91% | 73% |
| 8 / 3, Tithe BARNACLE 3 | 3 | 8 | 24/36 | 80 | 40% | 35% | 40% | 25% | 35% | 25% |
| 10 / 3, Tithe BARNACLE 3 | 4 | 8 | 24/36 | 80 | 25% | 20% | 5% | 5% | 14% | 5% |
| 5 / 3, Tithe BARNACLE 3 | 3 | 5 | 20/30 | 80 | 55% | 60% | 50% | 40% | 51% | 34% |
| 6 / 3 | 3 | 4 | 24/36 | 80 | 75% | 75% | 55% | 45% | 63% | 44% |
| 5 / 3 | 3 | 4 | 20/30 | 200 | 66% | 70% | 68% | 52% | 64% | 46% |
| 5 / 3 | 2 | 4 | 24/36 | 200 | 96% | 82% | 78% | 76% | 83% | 66% |
| 4 / 3 | 3 | 4 | 24/36 | 200 | 68% | 68% | 64% | 56% | 64% | 46% |
| 6 / 3 | 2 | 4 | 24/36 | 200 | 90% | 84% | 80% | 66% | 80% | 64% |
| 8 / 3 | 2 | 4 | 24/36 | 200 | 80% | 88% | 78% | 60% | 77% | 58% |
| 8 / 3 | 2 | 5 | 24/36 | 200 | 76% | 86% | 78% | 62% | 76% | 57% |
| 8 / 3, Tithe BARNACLE 3 | 2 | 5 | 24/36 | 200 | 70% | 78% | 68% | 42% | 65% | 48% |
| 10 / 3 | 2 | 5 | 24/36 | 200 | 74% | 78% | 76% | 48% | 69% | 55% |
| 9 / 3 | 2 | 5 | 24/36 | 200 | 76% | 80% | 76% | 48% | 70% | 55% |
| 9 / 2, Tithe BARNACLE 3 | 3 | 5 | 24/36 | 200 | 52% | 60% | 50% | 22% | 46% | 29% |
| **5 / 3** | **3** | **3** | **16/24** | **200** | **74%** | **68%** | **68%** | **62%** | **68%** | **52%** |

The 9 / 3 row had the better total, but its rusher stayed under the floor on fresh seeds too (42%).

## What to watch when playing him

- **A hand can fill with Barnacles.** A run carried five or more Curses in 164 of the 296 fights and won 28 of those
  (before: 3 of 201 fights). A hand of five Barnacles has no card to spend a body die on, so it cannot be shed.
- **The opening deck no longer beats him.** The ten grey cards with the grey pair worn, at level 8 against his app
  VITAE, went from 99% to 1% of 100 fights. That deck needs far more turns than a drafted one, so it falls first: 5 per
  Curse with 2 BARNACLE and a 6 per card Tithe, gentler than the 8 / 2 row above, already takes it to 2%. No sim run
  meets him with it: each arrives with about 13 reward cards. The link in the `/combat-playtest` sheet deals it.

## The measured report's row

Preset decks at level 8 against him at level 8, 300 runs, seed 1, stats even: win rate, before from
`docs/reports/measured/latest.md` (9adc2c90e), after from the same command on his fight alone at fea622f6
(`npm run measured-truth -- --runs=300 --seed=1 --draws=16 --shard=18/38`). That report plays his library VITAE, 320;
the app doubles it. `latest.md` itself is rewritten whole when this merges.

| deck | before | after |
| --- | --- | --- |
| grey (the opening deck, grey pair worn) | 100% | 7% |
| grey, nothing worn | 100% | 0% |
| Blood Price | 93% | 19% |
| Blood Price, half upgraded | 94% | 20% |
| Elementalist | 100% | 92% |
| Defender | 100% | 83% |
| Merciful | 95% | 48% |
| Elementalist, sampled | 100% | 86% (51% to 95%) |
| Defender, sampled | 100% | 83% (55% to 93%) |
| Merciful, sampled | 100% | 48% (42% to 63%) |
| mixed, sampled | 96% | 35% (19% to 62%) |

Blood Price and mixed preset decks do far worse than the runs' own decks, which hold gear, a relic and upgrades.
