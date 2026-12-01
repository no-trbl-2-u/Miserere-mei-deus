---
date: 2026-12-01
---
## Edit plan/192-dq1-report-data-cleanup.md
~~~ old
- **Decided context:** `docs/adr/0004-play-log-reports.md` (the reports' definitions), `identity/decisions/2026.md` D3 (human rows are kept for good, so old-build rows never age out).
~~~
~~~ new
- **Decided context:** `backend/docs/adr/ADR-0004-play-log-reports.md` (the reports' definitions), `identity/decisions/2026.md` D3 (human rows are kept for good, so old-build rows never age out).
~~~
## Edit plan/192-dq1-report-data-cleanup.md
~~~ old
- `/v1/` paths and shapes stay; new figures are added fields, never renamed or removed ones (`docs/adr/0002-api-contracts.md`).
~~~
~~~ new
- `/v1/` paths and shapes stay; new figures are added fields, never renamed or removed ones (`backend/docs/adr/ADR-0002-api-contracts.md`).
~~~
## Edit plan/192-dq1-report-data-cleanup.md
~~~ old
  - `reports.ts` table, `handleReport` reads it, test over every report name; ADR 0001 and 0004 updated.
~~~
~~~ new
  - `reports.ts` table, `handleReport` reads it, test over every report name; `backend/docs/adr/` ADR-0001 and ADR-0004 updated.
~~~
