# Card drafting tuning round, 2026-12-07

A staged proposal (spec 191, A5). Nothing here is applied: T adopts or rejects in an attended session, and only then does `docs/lane-creator-drafting.md` change. A measurement, not a gated baseline (D57).

- Commit: 87669ca46d2dde0eda458637f63f5bcc1518945c
- Model: none called (Sonnet `sonnet` was not asked)
- Held-out family: defender
- Model calls: 0 of 100
- Result: The judge is below its floor (50%), so the round is not measurable and proposes nothing.

## Diff to docs/lane-creator-drafting.md

No change proposed.

## Scores per held-out family

The score is the share of held-out slots where a fresh draft is not beaten by T's kept card in both orders of the judge.

| held-out family | current guidance | best candidate | slots |
|---|---|---|---|
| defender | not computed | not computed | 0 |

The other families were not held out in this round.

- No candidate was scored.

## The judge's agreement with T

Verdict: not measurable (`docs/reports/skill-tune/card-judge.md`). Floor: 50% of judged slots, all three orders naming T's keep.

| family | judged slots | agreed | agreement | per pick | chance (per pick) |
|---|---|---|---|---|---|
| blood-price | 9 | 1 | 11.1% | 33.3% | 33.3% |
| elementalist | 8 | 3 | 37.5% | 41.7% | 33.3% |
| defender | 8 | 3 | 37.5% | 45.8% | 33.3% |
| merciful | 8 | 3 | 37.5% | 45.8% | 37.5% |
| overall | 33 | 10 | 30.3% | 41.4% | 34.3% |

## Three before-and-after drafts

None: no candidate beat the current guidance, so there is no after to show. Drafts are scoring material and stay in the scratchpad (D88, D99).

## Current guidance (0 lines)

None adopted yet.

## Ruling (191.5)

Stand-in for T (2026-12-21), in T's overnight session (nothing here is T's word until T merges the PR that carries
it): **seen**. The round proposed nothing, since its judge was below the floor, so there is nothing to adopt or
reject, and `docs/lane-creator-drafting.md` takes nothing from this file. Why: a round with no diff has no line to
rule on; the guidance came by the direct route instead (`card-guidance-2026-12-09.md`, its "Ruling").

- Ballots seen: blood-price-2026-09-30, elementalist-2026-10-22, defender-2026-10-26, merciful-2026-10-29
