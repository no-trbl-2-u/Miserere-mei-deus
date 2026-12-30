# Night visitors in the run sim (chunk 348.8, spec 348 A13)

Measured 2026-12-30 at `54fb1dce3` (branch `loop/next-348.8`: main plus
`loop/next-348.10`, `347.9` and `347.10`; seven-night rest and 348.5 `b467198f`
included). Next-fight effects are emptied after the fight they wait for. 300 runs a row, seeds 1 to 300,
Chapter 1. A measurement, not a gate. No number changed.

The branch then merged `loop/next-348.10` at `e6fab5ed1`. Seeds 1 to 20 of the
unflagged and `--always-sleep` rows were replayed on that tree and matched run
for run, so the numbers were not measured again.

Command: `npm run -s sim:run -- --policy <id> --runs 300 --seed 1` plus the
flags in the table. `--always-sleep` takes every rest node's heal and pays for
every village bed it can afford. `--no-visitors` empties the visitor roster.

## How each bot answers

| Bot | Answer | When it sleeps unflagged |
|---|---|---|
| blood-price | surprise attack | under 50% VITAE |
| defender | continue resting | under 35% |
| merciful | wake and greet | under 40% |
| elementalist | one of three at random | under 45% |

## Clears, with and without visitors

No run stuck or crashed in any row (4,800 runs).

| Bot | Flags | Clears | Clears, no visitors | Nights a run | Visits a run | Runs with a visit |
|---|---|---|---|---|---|---|
| blood-price | none | 54.3% | 57.7% | 0.44 | 0.19 | 15% |
| defender | none | 82.7% | 82.3% | 0.09 | 0.05 | 4% |
| merciful | none | 92.0% | 92.0% | 0.00 | 0.00 | 0% |
| elementalist | none | 73.0% | 72.7% | 0.18 | 0.08 | 7% |
| blood-price | always sleep | 56.0% | 56.7% | 4.28 | 1.98 | 92% |
| defender | always sleep | 86.7% | 84.7% | 4.64 | 2.07 | 94% |
| merciful | always sleep | 88.7% | 90.7% | 4.41 | 2.00 | 92% |
| elementalist | always sleep | 75.0% | 73.7% | 4.48 | 2.06 | 92% |

| Bot | Flags | Level at end | No visitors | Shillings at end | No visitors |
|---|---|---|---|---|---|
| blood-price | always sleep | 12.0 | 12.1 | 90 | 80 |
| defender | always sleep | 14.2 | 14.0 | 46 | 46 |
| merciful | always sleep | 13.9 | 14.0 | 102 | 92 |
| elementalist | always sleep | 13.4 | 13.3 | 61 | 62 |

One row's 95% range is about 6 points either way at 300 runs, so no clears
difference above is larger than the noise.

## How often each visitor came

Share of runs, all four bots together (1,200 runs a column).

| Visitor | Unflagged | Always sleep |
|---|---|---|
| The Door-Taker (camp) | 1.9% | 52.8% |
| The Swimmer (camp) | 1.5% | 51.0% |
| The Offering-Bearer (camp) | 0.5% | 46.8% |
| The Stakeholder (harbour town) | 0.9% | 13.2% |
| The Night-Seller (walled manor) | 1.2% | 11.6% |
| The Salvage Pedlar (common) | 0.9% | 9.2% |
| The Lodger (common) | 0.7% | 9.2% |
| The Wreckers' Lookout (common) | 0.3% | 8.8% |

Always sleep: 2,432 visits, 1,807 at camps and 625 in villages.

## What looks off

- **The bots almost never sleep.** Unflagged they rest only when badly hurt,
  so the unflagged rows say nothing about visitors. The merciful never sleeps.
  A player who likes the heal will meet far more.
- **Village visitors are rare beside camp ones**, even when every bed is paid:
  about 1 run in 8 for each village's own, 1 in 2 for each camp's.
- **blood-price clears 54 to 58%, against 72 to 92% for the others.** It does so
  with no visitors too, so visitors are not the cause.

## Not measured

A fight's own effect on the run, the value of each card, die or flask given,
and any answer a player would choose by the arriving line.
