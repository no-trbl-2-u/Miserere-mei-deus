# Harder Chapter 1 elites and five stronger Blood Price cards

> measured at 4de51b7b1 with the changes below applied, 2026-12-30. 2,000 runs a deck for each version, seeds 50001-52000, none used to search or choose. A measurement, not a gate (D57).

T's ask, 2026-12-30: take the "Harder" elite set, and raise some Blood Price cards to bring the decks closer to the middle. Merciful is meant to stay the easiest path.

Decks are built and upgraded in play by the lane bots from the real opening deck: no preset deck, no tuning flag. A clear counts one retry against the Saint Beneath. ± is the 95% margin. The Saint's numbers are untouched.

## The cards

| card | line | old | new | Blood Price wins it adds alone, harder elites in |
|---|---|---|---|---|
| Open Vein (rare) | PAID | LEECH 3 | LEECH 5 | +3.0 ±2.4 |
| Slow Drip (uncommon Global) | each turn | LEECH 1 | LEECH 2 | +2.7 ±1.2 |
| Gorge (uncommon) | PAID | LEECH 3, or 6 at half VITAE | LEECH 5, or 9 at half VITAE | -0.4 ±1.2 |
| Transfusion (uncommon) | FREE / PAID | HEAL 6 / 12 | HEAL 10 / 20 | +0.1 ±0.8 |
| Brimming (common) | FREE / PAID | HEAL 6 / 14 | HEAL 9 / 20 | +0.7 ±1.0 |

Each card alone: 2,000 runs on the seeds above, against the same runs with the harder elites and none of the five. The five were chosen on seeds 40001-41000 and 42001-43500. Costs, clocks and colours stay.

Open Vein and Slow Drip do most of the work: the pair alone reads 60.6% ±2.1. Gorge, Transfusion and Brimming show nothing clear one at a time, but the three together add +3.0 ±1.5 to that pair on the same runs.

Left alone:

- **Siphon** is in every opening deck, so a bigger number there reaches all four decks. In a trial with it Merciful read 86.3% ±2.1.
- **Nothing Wasted** and **Collect the Debt** added nothing clear on top of the five.
- **Blood for Blood** keeps its SACRIFICE cap, as ruled.

## Win rates

| deck, built in play | today | harder elites alone | with the five cards too | what the cards add |
|---|---|---|---|---|
| Merciful | 1709/2000 (85.5% ±1.5) | 1699/2000 (85.0% ±1.6) | 1699/2000 (85.0% ±1.6) | +0.0 ±0.2 |
| Defender | 1654/2000 (82.7% ±1.7) | 1354/2000 (67.7% ±2.0) | 1369/2000 (68.5% ±2.0) | +0.8 ±0.8 |
| Elementalist bot | 1324/2000 (66.2% ±2.1) | 1145/2000 (57.2% ±2.2) | 1231/2000 (61.6% ±2.1) | +4.3 ±2.0 |
| Blood Price | 1205/2000 (60.2% ±2.1) | 1112/2000 (55.6% ±2.2) | 1272/2000 (63.6% ±2.1) | +8.0 ±2.5 |

Best deck minus worst: 25.2 points today, 29.3 with the harder elites alone, 23.4 with both. Average of the four: 73.7%, 66.4%, 69.6%.

## The elites

Authored numbers are in `enemy.library.ts`; only hits change. No VITAE, GUARD, phase or rule moves.

| elite fights, average of the four decks | today | harder alone | both |
|---|---|---|---|
| middle fight, VITAE gone at the end, % of the maximum | -0.3 | 23.3 | 21.6 |
| middle fight, furthest drop, % of the maximum | 5.3 | 32.1 | 31.2 |
| one in ten costs more than | 8.2 | 50.4 | 48.7 |
| fights lost, % | 0.2 | 5.9 | 5.0 |
| runs over before the Saint, % | 1.3 | 10.9 | 9.0 |

| deck, with both | middle elite fight costs | furthest drop | runs over before the Saint |
|---|---|---|---|
| Merciful | 18% | 30% | 0.2% |
| Defender | 28% | 30% | 14.6% |
| Elementalist bot | 26% | 34% | 11.1% |
| Blood Price | 14% | 30% | 10.2% |

## Other bots

| Blood Price | today | harder alone | both |
|---|---|---|---|
| the normal bot | 60.2% ±2.1 | 55.6% ±2.2 | 63.6% ±2.1 |
| the same bot, resting when dying | not run | 59.0% ±2.2 | 66.0% ±2.1 |

The normal Blood Price bot goes back to the Saint at 1 VITAE. The resting bot walks to the nearest rest or village bed it can afford first. It has 2,000 runs a side here and is not in the repository.

| bot that mixes cards from every deck | today | harder alone | both |
|---|---|---|---|
| explorer: sees the whole map, elites late | 66.0% ±6.6 | 60.0% ±6.8 | 62.5% ±6.7 |
| reckless: fights hurt | 63.0% ±6.7 | 52.0% ±6.9 | 55.5% ±6.9 |
| cautious: walks to the keep causeway second | 71.5% ±6.3 | 2.5% ±2.2 | 2.5% ±2.2 |
| rusher: walks to the keep causeway second | 55.5% ±6.9 | 0.5% ±1.0 | 0.5% ±1.0 |

Those four bots have 200 runs each on seeds 60001-60200. They take the first card offered from any deck.

**The keep causeway stops a starting deck.** Its road is open from the second node. The cautious and the rusher bot walk there after one fight, at level 1 with 11 cards, and lose the first fight in 194 of 200 runs. Before this change they won it in all 200. The explorer and the reckless bot arrive at level 6 to 8 and win it 352 times in 353.

## What holds Blood Price back

- Its bot retries the Saint at 1 VITAE.
- Card numbers level off. Bigger sets stopped at about 62 to 65% on the search seeds.

## Side effects

- The Creditor, Chapter 4's Act Boss, gets easier for the fixed Blood Price test deck: the plain deck beats him 44.7% of the time (was 27.2%, band 25% or less), the half-upgraded one 68.3% (was 54.0%). His numbers are untouched; he waits for bots that build their decks as they play. Full table: `docs/reports/chapter2-4-enemies.md`.
- The biggest single hits are now 50 to 65 as they land, and the fight screen never says how hard an ordinary attack will hit.
- Bots only. No person has played these values.
