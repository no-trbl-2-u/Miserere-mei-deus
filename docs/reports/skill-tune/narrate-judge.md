# Narrate judge: agreement with T

A measurement, not a gated baseline (D57). Written by `node scripts/skill-tune/narrate-judge.mjs`; nothing else on disk.

- Commit: 45f483929a9f4838a4eb42268477f840de98b0a5
- Date: 2026-12-06
- Model: Sonnet (`claude -p --model sonnet`)
- Model calls used: 30

## Held-out pairs (the gate)

- Agreement: 33.3% (2 of 6 pairs agreed, 3 order-inconsistent)
- Floor: 70% agreement on at least 20 held-out pairs
- Verdict: not measurable

## All pairs (information only; the judge is never tuned, so no leak)

- Agreement: 33.3% (5 of 15 pairs agreed, 3 order-inconsistent)

## Before / After

Before is the first run (commit 93cdf28ce, no examples); after is this run (commit 45f483929, four worked examples).

| | Before | After |
|---|---|---|
| Held-out agreement | 33.3% (2 of 6 pairs agreed, 3 order-inconsistent) | 33.3% (2 of 6 pairs agreed, 3 order-inconsistent) |
| All-pairs agreement | 31.6% (6 of 19 pairs agreed, 11 order-inconsistent) | 33.3% (5 of 15 pairs agreed, 3 order-inconsistent) |
| Verdict | not measurable | not measurable |
| Model calls | 38 | 30 |

Verdict: not measurable (floor 70% on at least 20 held-out pairs).

## Worked examples in the judge prompt

The same 4 train pairs head every prompt (rule: train side only; pairs with a note first; then ascending sha256 of ballot|slot|cut). Slots: E-01, E-08, E-10, E-07.
4 example pairs are left out of the all-pairs figure, so the judge is never asked about a pair it was shown. No held-out text reaches any prompt.

## Lint pass on T's verdicts (no model call)

- T's kept lines that pass the lint: 17 of 19
- T's cut lines that pass the lint: 19 of 19

A judged pair counts as agreed only when the judge picks T's keep in both A/B orders.
