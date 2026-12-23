---
date: 2026-12-23
---
## Edit plan/AUDIT.md
~~~ old

## Done
~~~
~~~ new
### [ ] [finding] `pr-unstick.mjs`: an orphaned `in_progress` check blocks clearing `loop:pr-stuck` for good (PR #2114, 2026-12-23)
- category: finding
- impact: 5
- ease: 6
- detail: `scripts/pr-unstick.mjs` `checksGreen` reads check runs with `filter=all` and keeps the label while any run is not `completed`, though a newer run of the same name succeeded. On #2114 head `dc027523b`, Cloudflare Pages check run 158155499558 stayed `in_progress` while 158155722979 (same name) concluded `success`. Related to the two open `pr-unstick.mjs:81` rows from the #2048 review (red re-runs); this one is an unfinished run.
- next: treat an unfinished run as replaced when a newer run of the same name succeeded, as `checksGreen` already does for cancelled ones. A review-pipeline change: T's to merge.

## Done
~~~
