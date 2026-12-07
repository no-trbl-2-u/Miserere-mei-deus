---
date: 2026-12-07
says: The loop:pr cap is removed; no PR waits on open PRs
---
## Edit identity/decisions/2026.md
~~~ old
through `loop-land.mjs open`, outside the cap of 5 (decided by the label), never a push
~~~
~~~ new
through `loop-land.mjs open`, with no PR cap at all (T, 2026-12-07: every PR is exempt, and only `plot`, `review:rules-change`, `review:needs-T` and `nexus-sync` PRs wait for T), never a push
~~~

## Decisions
- **D?no-pr-cap** · 2026-12-07 · There is no cap on open `loop:pr` PRs: `loop-land.mjs` never stops at a count (`count` only reports), `/march` has no `pr-cap` lane, and no skill pauses for open PRs; the review merges and T merges only `plot`, `review:rules-change`, `review:needs-T` and `nexus-sync` PRs (T's answer to spec 197 question 1). *Why:* the cap (D85) only made ticks idle; the holds and the review already bound what lands. Pinned by `scripts/loop-pr.test.mjs`.
