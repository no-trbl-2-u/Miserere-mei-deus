# Later chapter lords, before and after the Chapter 1 cut (DB1d)

> before: 89097cf (the parent of the cut, d2125b8); after: 4910da3 (the head of `loop/next-335.2`). Seeds 1 and
> 1001, 600 runs per cell, greedy witness, 2026-12-24. A measurement, not a gate (D57), and not a licence to tune.

## Method

- The run sim (`npm run sim:run`) ends at Chapter 1's clear, so no persona reaches a later lord.
- Each side ran `npm run chapter2-4-enemies -w axiomancer-mechanics -- --runs=600 --search-runs=1 --seed=<1|1001>`
  on its own checkout. Only the two chapter tables' lord rows are quoted. `--search-runs=1` shortens the tool's
  unrelated number search; the report's other sections from these runs are meaningless and are not kept.
- Arrival level is the tool's: a walk of every Act 1 fight (`walkAct1`, printed by `npm run act1-progression`).
  It is one value per lord, with no range and no persona.
- The player has an even stat spread, the grey pair worn (`grey+bare` wears nothing) and a preset test deck.
- No source changed for this report.

## Arrival level (every fight won, fights only)

| lord | lord's level | before | after |
| --- | --- | --- | --- |
| Collier | 21 | 21 | 19 |
| Beaconward | 27 | 27 | 26 |
| Creditor | 31 | 31 | 30 |

## Win rate

Each cell is seed 1 / seed 1001.

### Live VITAE (x2, what the app stages)

| lord | side | player v lord | grey | blood-price | elementalist | defender | merciful | blood-price+half | grey+bare |
|---|---|---|---|---|---|---|---|---|---|
| Collier | before | L21 v L21 | 25% / 27% | 96% / 96% | 100% / 100% | 100% / 100% | 93% / 91% | 98% / 99% | 10% / 11% |
| Collier | after | L19 v L21 | 14% / 16% | 94% / 94% | 100% / 100% | 100% / 100% | 89% / 87% | 98% / 97% | 5% / 7% |
| Beaconward | before | L27 v L27 | 27% / 27% | 95% / 92% | 93% / 94% | 98% / 98% | 78% / 69% | 98% / 98% | 15% / 15% |
| Beaconward | after | L26 v L27 | 26% / 26% | 94% / 91% | 92% / 94% | 97% / 98% | 75% / 67% | 98% / 98% | 14% / 14% |
| Creditor (Act Boss) | before | L31 v L31 | 0% / 0% | 27% / 29% | 33% / 34% | 42% / 41% | 0% / 0% | 55% / 56% | 0% / 0% |
| Creditor (Act Boss) | after | L30 v L31 | 0% / 0% | 6% / 8% | 32% / 34% | 31% / 30% | 0% / 0% | 30% / 31% | 0% / 0% |

### Measured VITAE (x1, what the measured report plays)

| lord | side | player v lord | grey | blood-price | elementalist | defender | merciful | blood-price+half | grey+bare |
|---|---|---|---|---|---|---|---|---|---|
| Collier | before | L21 v L21 | 88% / 85% | 98% / 98% | 100% / 100% | 100% / 100% | 95% / 96% | 100% / 99% | 68% / 66% |
| Collier | after | L19 v L21 | 80% / 81% | 98% / 99% | 100% / 100% | 100% / 100% | 92% / 93% | 99% / 100% | 55% / 57% |
| Beaconward | before | L27 v L27 | 96% / 96% | 100% / 100% | 100% / 100% | 100% / 100% | 99% / 98% | 100% / 100% | 93% / 91% |
| Beaconward | after | L26 v L27 | 96% / 95% | 100% / 100% | 100% / 100% | 100% / 100% | 98% / 98% | 100% / 100% | 92% / 90% |
| Creditor (Act Boss) | before | L31 v L31 | 8% / 8% | 82% / 84% | 55% / 55% | 71% / 72% | 21% / 22% | 94% / 92% | 3% / 2% |
| Creditor (Act Boss) | after | L30 v L31 | 5% / 3% | 67% / 66% | 54% / 54% | 62% / 62% | 15% / 16% | 87% / 88% | 1% / 1% |

## What moved

- Collier (player two levels lower): grey falls from 25-27% to 14-16% at live VITAE and from 85-88% to 80-81% at
  measured VITAE. The five lane decks move by 6 points or less.
- Beaconward (one level lower): no deck moves by more than 3 points.
- Creditor (one level lower), live VITAE: plain Blood Price falls from 27-29% to 6-8%, Blood Price half-upgraded
  from 55-56% to 30-31%, Defender from 41-42% to 30-31%. Elementalist stays at 32-34%. Grey, bare grey and
  Merciful win nothing on either side.
- Creditor, measured VITAE: plain Blood Price falls from 82-84% to 66-67%.

## Bots' own experience (arithmetic, not simulated)

The walk pays no hazard or quest experience. Adding each persona's mean whole-Chapter-1 total from
`2026-12-24-chapter1-xp.md` (before) and `2026-12-24-chapter1-xp-cut.md` (after) to the walk's later fights gives:

| lord | lord's level | cautious, reckless, explorer, rusher before | after |
| --- | --- | --- | --- |
| Collier | 21 | 23, 23, 24, 22 | 20, 19, 20, 19 |
| Beaconward | 27 | 28, 28, 28, 27 | 26, 26, 27, 26 |
| Creditor | 31 | 32, 32, 32, 31 | 31, 31, 31, 31 |

On these figures a player like the bots still meets the Creditor at 31 after the cut, the level of the "before"
row above, and met him at 31 or 32 before it. No win rate was run at 32. Hazards and quests in Chapters 2 to 4
are left out here too; they would raise these levels.

## Limits

- No full run was played past Chapter 1: no real deck, rewards, relics, carried VITAE, shop or rest.
- One stat spread (even), preset decks, one witness. The sampled deck families are not covered.
- A fresh fighter at each lord, with full VITAE.
- The bots' levels come from persona means, not per-run totals. Every later fight is assumed won; skipping any lowers them.

## Candidate

The Creditor on a fights-only clear (level 30 against 31) is now below the band his numbers were set by
(`BOSS_BAND`: half-upgraded Blood Price above 50%, plain at 25% or under, live VITAE): half-upgraded wins 30-31%.
Before the cut it was 55-56% half-upgraded and 27-29% plain, the plain figure already just over the band.
Whether to re-set him or lift the arrival level is T's call; it depends on what a real run arrives with.
