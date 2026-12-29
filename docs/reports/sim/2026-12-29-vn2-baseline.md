# VN2: the lane bots before the change (346.1, A1)

> measured at bcd114f9, 2026-12-29, 300 runs a row, seeds 1-300. A measurement, not a gate (D57).

Spec 346 rule chunks measure against these numbers. 346.14 repeats the same five rows.

## Command

After `npm ci` at the root:

```
npm run -s sim:run -- --policy blood-price,defender,merciful,elementalist --runs 300 --seed 1
npm run -s sim:run -- --policy elementalist --start-relic relic-elementalist-signet --runs 300 --seed 1
```

One process per policy was used here; a run's result depends only on its seed. Nothing was posted. "Clears" is
`chapter-clear`. "One retry" is the run's own rule: a first loss returns the run, a second ends it.

## Clears

| row | clears | clear rate | avg end level | avg boss damage | stuck |
| --- | --- | --- | --- | --- | --- |
| blood-price | 175/300 | 58% | 12.4 | 82.1% | 0 |
| defender | 239/300 | 80% | 13.7 | 96.4% | 0 |
| merciful | 269/300 | 90% | 14.0 | 95.6% | 0 |
| elementalist, plain | 162/300 | 54% | 12.1 | 78.6% | 0 |
| elementalist, with the signet | 220/300 | 73% | 13.3 | 85.4% | 0 |

## Decks and where failed runs ended

| row | avg deck by lane | failed runs ended |
| --- | --- | --- |
| blood-price | blood-price=20.6 grey=5.2 merciful=0.7 defender=0.1 | bw-k2=124 bw-t3=1 |
| defender | defender=13.9 grey=6.5 merciful=3.5 blood-price=0.3 | bw-k2=61 |
| merciful | merciful=23.8 grey=2 defender=0 | bw-k2=31 |
| elementalist, plain | merciful=9.9 grey=7 blood-price=1.7 defender=0.9 elementalist=0.6 | bw-k2=138 |
| elementalist, with the signet | elementalist=17.1 grey=5.9 merciful=1.3 blood-price=0.2 defender=0.1 | bw-k2=80 |

The plain elementalist row barely sees Elementalist cards, INFERNO's included: the only character opens `defender`
and `blood-price` (`axiomancer-mechanics/src/Character/roster.ts`, `startingLaneIds`) and its relic opens `merciful`
(`Items/relic.library.ts`), so `unlockedLaneIds` (`Combat/combat.rewards.ts`) never adds `elementalist` without its
signet.
