# Card judge: agreement with T

A measurement, not a gated baseline (D57). Written by `node scripts/skill-tune/card-judge.mjs`; nothing else on disk.

- Commit: c6c25be074b82ac77e208ffc09c85d1e22b54191
- Date: 2026-12-01
- Model: Sonnet (`claude -p --model sonnet`)
- Model calls used: 100 (cap 100)

## Top-pick agreement per held-out family

Each judged slot shows the slot pitch, the family's Session 0 rulings and the candidates' text under neutral labels in a stable shuffled order. The judge names the card T would keep. A MERGE slot counts either kept card. Chance is the share of candidates T kept.

| family | judged | judgeable | agreed | agreement | chance | skipped (off page / cut) |
|---|---|---|---|---|---|---|
| blood-price | 22 | 22 | 10 | 45.5% | 33.3% | 8 / 0 |
| elementalist | 26 | 29 | 12 | 46.2% | 33.3% | 0 / 1 |
| defender | 26 | 29 | 18 | 69.2% | 33.3% | 0 / 1 |
| merciful | 26 | 28 | 6 | 23.1% | 34.6% | 0 / 2 |
| **overall** | 100 | 108 | 46 | 46.0% | 33.7% | |

- Floor: the judge names T's keep in at least 50% of judged slots across the rotation
- Overall: 46.0% of 100 slots, beside chance 33.7%
- Verdict: not measurable

## Picked position (position bias)

- Overall: A 27 (27.0%), B 50 (50.0%), C 23 (23.0%), D 0 (0.0%)
- blood-price: A 8 (36.4%), B 10 (45.5%), C 4 (18.2%), D 0 (0.0%)
- elementalist: A 4 (15.4%), B 15 (57.7%), C 7 (26.9%), D 0 (0.0%)
- defender: A 9 (34.6%), B 12 (46.2%), C 5 (19.2%), D 0 (0.0%)
- merciful: A 6 (23.1%), B 13 (50.0%), C 7 (26.9%), D 0 (0.0%)

Even picks (about a third each) mean no position bias.

## Clean keeps per family (the live number, reported never gated)

| family | slots | clean | edited | redrawn | cut | clean share |
|---|---|---|---|---|---|---|
| blood-price | 30 | 30 | 0 | 0 | 0 | 100.0% |
| elementalist | 30 | 9 | 20 | 0 | 1 | 30.0% |
| defender | 30 | 11 | 18 | 0 | 1 | 36.7% |
| merciful | 30 | 18 | 10 | 0 | 2 | 60.0% |

Skipped slots: Blood Price's purple drafts kept off the page, and cut slots (no keep). Where a family has more judgeable slots than its share of the cap, a stable subset (lowest slot-id hash) was judged.
