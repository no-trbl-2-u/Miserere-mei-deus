# Chapter 1 card balance: the ten values, before and after

All ten merged on 2026-12-30 (PR #2562).

> measured at e80c313da (before) and the same commit plus the ten changes below (after), 2026-12-30. 4,000 runs a deck on each side, seeds 10001-12000 and 14001-16000, none used to search or tune. A measurement, not a gate (D57).

Decks are built and upgraded in play by the lane bots from the real opening deck: no preset deck, no tuning flag. A clear counts one retry against the Saint Beneath. ± is the 95% margin.

## The values

| card | line | old | new |
| --- | --- | --- | --- |
| Open Vein (Blood Price, rare) | PAID | LEECH 2 | LEECH 3 |
| Siphon (Blood Price, uncommon, in the opening deck) | PAID | LEECH 4 | LEECH 5 |
| Scar Tissue (Blood Price, common) | FREE | GUARD 7 | GUARD 10 |
| | PAID | GUARD 16 | GUARD 22 |
| Brimming (Blood Price, common) | FREE | HEAL 4 | HEAL 6 |
| | PAID | HEAL 10 | HEAL 14 |
| Draw the Fever (Merciful, common, in the opening deck) | FREE | DEAL 2, LEECH 1 | DEAL 1, LEECH 1 |
| | PAID | DEAL 4, LEECH 2 | DEAL 2, LEECH 1 |
| Absolve at Dawn (Merciful, rare Global) | both | RADIANCE 5 | RADIANCE 2 |
| Steady Pulse (Merciful, rare Global) | both | HEAL 2, or 5 below half | HEAL 2, or 3 below half |
| Searing Mend (Merciful, common) | FREE | RADIANCE 3 | RADIANCE 2 |
| | PAID | RADIANCE 7 | RADIANCE 4 |
| Offer of Peace (Merciful, common) | FREE | MERCY 3 | MERCY 2 |
| | PAID | MERCY 7 | MERCY 4 |
| Overflowing Cup (Merciful, uncommon) | FREE | DEAL 4, or MERCY 2 | DEAL 3, or MERCY 1 |
| | PAID | DEAL 9, or MERCY 5 | DEAL 7, or MERCY 4 |

Numbers are at neutral stats and no upgrade. Costs, clocks and colours stay. No wording changes.


## Before and after

| deck, built in play | before | after | change |
|---|---|---|---|
| Merciful | 3680/4000 (92.0% ±0.8) | 3386/4000 (84.7% ±1.1) | -7.3 ±1.4 |
| Defender | 3387/4000 (84.7% ±1.1) | 3321/4000 (83.0% ±1.2) | -1.6 ±1.6 |
| Elementalist bot | 2898/4000 (72.5% ±1.4) | 2697/4000 (67.4% ±1.5) | -5.0 ±2.0 |
| Blood Price | 2293/4000 (57.3% ±1.5) | 2428/4000 (60.7% ±1.5) | +3.4 ±2.2 |

Average of the four: 76.6% before, 74.0% after. Best deck minus worst: 34.7 points before, 24.0 after. Stuck runs: 0.

Without the Offer of Peace change, seeds 14001-16000: Merciful 1729/2000 (86.5% ±1.5), against 1697/2000 (84.9% ±1.6) with it.

- Seeds 10001-12000: Merciful 92.3% to 84.5%, Defender 84.4% to 83.5%, Elementalist bot 73.4% to 68.2%, Blood Price 56.8% to 60.2%.
- Seeds 14001-16000: Merciful 91.7% to 84.9%, Defender 85.0% to 82.5%, Elementalist bot 71.5% to 66.6%, Blood Price 57.9% to 61.3%.

## Elites and the Saint, for the record

Neither is tuned here.

- **Elites:** 47,894 fights before and 47,921 after. The middle fight costs about 0% of the VITAE the deck starts it with (many heal more than they lose), nine in ten cost under 15%, and 5 were lost before, 10 after.
- **The Saint Beneath:** nearly every lost run is lost to him.

| deck | first Saint fight won, before | after | Saint's cost, middle first fight, % of VITAE at its start, before | after |
|---|---|---|---|---|
| Merciful | 77% | 67% | 20 | 18 |
| Defender | 72% | 71% | 58 | 56 |
| Elementalist bot | 57% | 53% | 68 | 80 |
| Blood Price | 46% | 49% | 100 | 100 |

## How the set was picked

- Three searches, one per family, about 120 settings and 100 random mixes, well over 100,000 runs, all on seeds below 10001. The combined set was picked on seeds 13001-13600. It then held an eleventh change, below.
- **Blood Price** loses at the Saint, and he takes about 15 rounds: healing and GUARD that last the fight help, more damage does not. Letting Blood for Blood sacrifice less helps too (+3.5 points), but "Sacrifice caps stay" (D109), so it is not here.
- **Merciful** wins by outlasting him, not through one card. Halving Draw the Fever costs it the most (7 points once other cards are cut too). No single card brings the deck under 85%.
- **The Elementalist bot** loses points although no Elementalist card changes. Tested one card at a time on seeds 2001-3200: Absolve at Dawn alone takes 3.7 points, Steady Pulse alone 3.2, the other Merciful cuts nothing clear of noise. Both are among the four open rares an elite can pay, so every deck takes them. Softer numbers do not help: with RADIANCE 3 for Absolve this bot still won 67.3%, against 66.4% (1,200 runs), and Merciful went back over 85%, more so with HEAL 2 or 4 for Steady Pulse (86.5%).
- That bot ends a run with about one Elementalist card in a deck of 20, because nothing in Chapter 1 opens the lane. Its row says how a mixed deck does, not how the Elementalist lane does.

- **Don the Brambles (Defender) was in the set and came out.** GUARD half your THORNS, in place of 1×, took Defender's test deck from 43% to 26% against Chapter 4's Act Boss, and Defender does not need it: the two shared rares already keep it under 85%. Defender wins 81.7% of Chapter 1 runs with the change and 83.0% without it (4,000 runs each).

## What card values do not fix

- **Elites cost almost nothing.** The target is about a third of VITAE. No card value here moves it; that is a foe matter.
- **About 10 points of Blood Price's gap is its bot,** which retries the Saint at 1 VITAE without resting (1,200 runs: 58.7% as it is, 69.1% when it pays for a bed first).
- **Chapters 2 to 4** were not retuned. The table in `docs/reports/chapter2-4-enemies.md` is regenerated with these values. Against Chapter 4's Act Boss, the Creditor, the Blood Price test deck goes from 21.7% to 27.2% (his band wants 25% or less) and the half-upgraded one from 48.5% to 54.0% (it wants over 50%), so he misses his band by about 2 points on the other side. The Merciful test deck goes from 20% to 12% at measured VITAE. These are fixed test decks, not decks built in play.

## Numbers T picked before

- **Offer of Peace is T's own number** (2026-11-03: "bigger MERCY"), and this set lowers it. The other nine changes work without it.
- Searing Mend's RADIANCE 3 and 7 were numbers T chose to ship on 2026-10-30. The test "prints the numbers T chose to ship" (`merciful.engine.test.ts`) now expects 2 and 4.
- A set that leaves Offer of Peace and Overflowing Cup alone and cuts Dawn Bulwark (RADIANCE 4 and 9 to 2 and 5) and Twin Mending (MERCY 2, RADIANCE 3 and MERCY 4, RADIANCE 6 to 1, 2 and 3, 3) was tried after the freeze and reaches the same Merciful rate (84.5%, seeds 14001-16000). It fails `act1-progression.test.ts`: the scripted run's deck, never upgraded, beats the Saint in 10.4% of first fights (15.9% today, 11.2% with this set, 1,500 fights each), and the test's own 100 fights give 7% where it wants over 10%.

## Reproduce

`npm run sim:run -- --policy <blood-price|defender|elementalist|merciful> --runs 2000 --seed 14001` on each commit. The runs here used a runner that loads the same source without installed packages; it matched `npm run sim:run` on seeds 100-120.
