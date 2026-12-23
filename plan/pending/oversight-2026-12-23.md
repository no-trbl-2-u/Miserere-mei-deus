---
date: 2026-12-23
---
## Edit plan/README.md
~~~ old
- **119.3** · attended: T does this one (BV1c) · since: 2026-11-01 · until: T's word · max_age: 55d
~~~
~~~ new
- **119.3** · attended: T does this one (BV1c) · since: 2026-11-01 · until: T's word · max_age: 91d
~~~
~~~ old
- **123.1** · attended: T does this one (PF2) · since: 2026-11-01 · until: T's word · max_age: 55d
~~~
~~~ new
- **123.1** · attended: T does this one (PF2) · since: 2026-11-01 · until: T's word · max_age: 91d
~~~
~~~ old
- **146.7** · owner-led: art is owner-only (D88) (AP1g) · since: 2026-11-04 · until: T's word · max_age: 52d
~~~
~~~ new
- **146.7** · owner-led: art is owner-only (D88) (AP1g) · since: 2026-11-04 · until: T's word · max_age: 88d
~~~
~~~ old
- **134.4** · owner-led: T's session 2026-09-28 (B6) · since: 2026-11-01 · until: T's word · max_age: 55d
~~~
~~~ new
- **134.4** · owner-led: T's session 2026-09-28 (B6) · since: 2026-11-01 · until: T's word · max_age: 91d
~~~
~~~ old
- **134.9** · owner-led: T's session 2026-09-28 (B9) · since: 2026-11-01 · until: T's word · max_age: 55d
~~~
~~~ new
- **134.9** · owner-led: T's session 2026-09-28 (B9) · since: 2026-11-01 · until: T's word · max_age: 91d
~~~
~~~ old
- **166.4** · attended: T does this one (CK1d) · since: 2026-11-09 · until: 2026-12-23 · max_age: 60d
~~~
~~~ new
- **166.4** · attended: T does this one (CK1d) · since: 2026-11-09 · until: 2027-01-31 · max_age: 83d
~~~
~~~ old
   `skills/next/land.md`'s local block). The loop stays off
   (`march` and `night` disabled) until NX1i.
~~~
~~~ new
   `skills/next/land.md`'s local block). The loop is on:
   `march` and `night` are enabled on GitHub.
~~~
~~~ old
2026-10-31, is in git: `git show fd21d04ab:plan/steps/01_build_plan.md`.
~~~
~~~ new
2026-10-31, is in git: `git show fd21d04ab:plan/steps/01_build_plan.md`.

- **2026-12-23** — actor: **T, in session** (`/oversight`). Action: **closed 131.1, 133.9, 134.2 and 134.5**, and
  **extended the Held locks** of 119.3, 123.1, 134.4, 134.9, 146.7 and 166.4 to 2027-01-31. Confirmed T's request: T
  ticked all four rows in `AskUserQuestion`, whose text said the rest of the expiring locks would be extended. Reason:
  not stated. Commit: this one.
~~~

## Edit plan/bearings.md
~~~ old
  local block). The loop stays off until NX1i turns `march` and `night` on.
~~~
~~~ new
  local block). The loop is on: `march` and `night` are enabled on GitHub
  (T closed NX1i on 2026-12-23).
~~~

## Footguns
- **retro-report-serial** · `retro-report.mjs` makes one `gh` call after another for every close and PR, so a week of about 200 PRs printed nothing in 10 minutes → fetch each PR's commits in parallel (8 at once took 12 s) · seen 1× · last 2026-12-23 · open
