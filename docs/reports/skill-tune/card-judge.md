# Card judge: agreement with T

A measurement, not a gated baseline (D57). Written by `node scripts/skill-tune/card-judge.mjs`; nothing else on disk.

- Commit: 9d7e78c8b4c118a81a12ab497b602331e04b168e
- Date: 2026-12-06
- Model: Sonnet (`claude -p --model sonnet`)
- Model calls used: 99 (cap 100)

## Top-pick agreement per held-out family

Each judged slot shows the slot pitch, the family's Session 0 rulings and the candidates' text under neutral labels, once in each of the 3 cyclic orders of a stable shuffle. A slot counts as agreed only when all 3 picks name T's keep (a MERGE slot: either kept card); picks are compared as the card chosen, not the letter. Chance is the share of candidates T kept, per pick, and that share cubed for all 3.

| family | judged | judgeable | agreed (all three) | agreement | per-pick agreement | chance (per pick) | chance (all three) | changed with order | skipped (off page / cut) |
|---|---|---|---|---|---|---|---|---|---|
| blood-price | 9 | 22 | 1 | 11.1% | 33.3% | 33.3% | 3.7% | 5 | 8 / 0 |
| elementalist | 8 | 29 | 3 | 37.5% | 41.7% | 33.3% | 3.7% | 1 | 0 / 1 |
| defender | 8 | 29 | 3 | 37.5% | 45.8% | 33.3% | 3.7% | 3 | 0 / 1 |
| merciful | 8 | 28 | 3 | 37.5% | 45.8% | 37.5% | 6.9% | 1 | 0 / 2 |
| **overall** | 33 | 108 | 10 | 30.3% | 41.4% | 34.3% | 4.5% | 10 | |

- Floor: the judge names T's keep in all 3 orders in at least 50% of judged slots across the rotation
- Overall: 30.3% of 33 slots, beside chance 4.5% (all three) and 34.3% (per pick)
- Order sensitivity: 10 of 33 slots had a pick that changed with the order
- Verdict: not measurable

## Picked position (position bias)

- Overall: A 32 (32.3%), B 32 (32.3%), C 35 (35.4%), D 0 (0.0%)
- blood-price: A 11 (40.7%), B 6 (22.2%), C 10 (37.0%), D 0 (0.0%)
- elementalist: A 7 (29.2%), B 9 (37.5%), C 8 (33.3%), D 0 (0.0%)
- defender: A 5 (20.8%), B 10 (41.7%), C 9 (37.5%), D 0 (0.0%)
- merciful: A 9 (37.5%), B 7 (29.2%), C 8 (33.3%), D 0 (0.0%)

Share of all picks. Even picks (about a third each) mean no position bias.

## Before / After

Before is the first run (commit c6c25be07: one order per slot, no examples, 100 slots); after is this run (commit 9d7e78c8b: 3 orders per slot, four worked examples, 33 slots). The two runs judge different slot subsets, so read the change as indicative.

| | Before | After |
|---|---|---|
| blood-price agreement | 45.5% (10 of 22) | 11.1% (1 of 9, all three orders) |
| elementalist agreement | 46.2% (12 of 26) | 37.5% (3 of 8, all three orders) |
| defender agreement | 69.2% (18 of 26) | 37.5% (3 of 8, all three orders) |
| merciful agreement | 23.1% (6 of 26) | 37.5% (3 of 8, all three orders) |
| Overall agreement | 46.0% (46 of 100) | 30.3% (10 of 33, all three orders) |
| Overall per-pick agreement | 46.0% | 41.4% |
| Chance | 33.7% | 34.3% per pick, 4.5% all three |
| Position B share | 50.0% | 32.3% |
| Slots changed with order | not measured | 10 of 33 |
| Verdict | not measurable | not measurable |
| Model calls | 100 | 99 |

## Worked examples in the judge prompt

Four examples head every prompt, each a slot pitch, its candidates, T's keep and T's note. THE RULE: only judgeable slots (kept clean or edited) of the other families, never the family being judged; slots with a note of T's first, then ascending sha256 of `family/slot`; at most two per family. The same four serve every slot of the judged family; no held-out text reaches its prompt.

- Judging blood-price: elementalist/P-03, elementalist/E-02, defender/P-06, defender/P-04
- Judging elementalist: defender/P-06, defender/P-04, merciful/M-02, merciful/P-09
- Judging defender: elementalist/P-03, elementalist/E-02, merciful/M-02, merciful/P-09
- Judging merciful: elementalist/P-03, elementalist/E-02, defender/P-06, defender/P-04

## Clean keeps per family (the live number, reported never gated)

| family | slots | clean | edited | redrawn | cut | clean share |
|---|---|---|---|---|---|---|
| blood-price | 30 | 30 | 0 | 0 | 0 | 100.0% |
| elementalist | 30 | 9 | 20 | 0 | 1 | 30.0% |
| defender | 30 | 11 | 18 | 0 | 1 | 36.7% |
| merciful | 30 | 18 | 10 | 0 | 2 | 60.0% |

Skipped slots: Blood Price's purple drafts kept off the page, and cut slots (no keep). Where a family has more judgeable slots than its share of the cap, a stable subset (lowest slot-id hash) was judged.
