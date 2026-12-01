# miserere-api Architecture Decision Records

Code-level decisions for the `backend` Worker, moved here from code comments by `/delete-comments`
(`skills/delete-comments.md`). One file per decision, numbered, never renumbered; a superseded record
stays and names its replacement. Game-design decisions are the D-numbers in `identity/decisions/`.

## Source-of-truth hierarchy

See root [`docs/truth-sources.md` § Source-of-truth hierarchy](../../../docs/truth-sources.md#source-of-truth-hierarchy--decision-authority) (the one copy).

## Records

- [ADR-0001 — miserere-api routes, bearer auth, body caps and CORS](./ADR-0001-api-routes-auth-cors.md)
- [ADR-0002 — Where each wire contract lives, and how it versions](./ADR-0002-api-contracts.md)
- [ADR-0003 — One module per D1 table; the Worker stamps time](./ADR-0003-d1-table-modules.md)
- [ADR-0004 — Fixed-SQL play-log reports and their definitions](./ADR-0004-play-log-reports.md)
- [ADR-0005 — The nightly retention sweep](./ADR-0005-retention-sweep.md)

## Format

```
# ADR-NNNN — Title

- Status: accepted | superseded by ADR-NNNN | historical
- Date: YYYY-MM-DD
- Code: path(s)

## Context
## Decision
## Consequences
```
