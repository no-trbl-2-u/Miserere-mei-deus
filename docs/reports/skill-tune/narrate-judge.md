# Narrate judge: agreement with T

A measurement, not a gated baseline (D57). Written by `node scripts/skill-tune/narrate-judge.mjs`; nothing else on disk.

- Commit: 93cdf28ce3f1add4d96c7645c3e68b99e1ba0b4a
- Date: 2026-11-30
- Model: Sonnet (`claude -p --model sonnet`)
- Model calls used: 38

## Held-out pairs (the gate)

- Agreement: 33.3% (2 of 6 pairs agreed, 3 order-inconsistent)
- Floor: 70% agreement on at least 20 held-out pairs
- Verdict: not measurable

## All pairs (information only; the judge is never tuned, so no leak)

- Agreement: 31.6% (6 of 19 pairs agreed, 11 order-inconsistent)

## Lint pass on T's verdicts (no model call)

- T's kept lines that pass the lint: 17 of 19
- T's cut lines that pass the lint: 19 of 19

A judged pair counts as agreed only when the judge picks T's keep in both A/B orders.
