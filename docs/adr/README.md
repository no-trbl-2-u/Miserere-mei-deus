# Architecture decision records

Code-level decisions that used to live as comments in source. One file per
decision, numbered, never renumbered. A superseded record stays and names the
record that replaces it.

Game-design decisions are not here: they are the D-numbers in
`identity/decisions/` and `plan/`. An ADR may cite one.

Comments were moved here by `/delete-comments` (`skills/delete-comments.md`).

| ADR | Decision | Code |
|---|---|---|
| [0001](0001-api-routes-auth-cors.md) | miserere-api routes, bearer auth, body caps and CORS | `backend/src/index.ts`, `auth.ts`, `env.ts`, `http.ts`, `cors.ts` |
| [0002](0002-api-contracts.md) | Where each wire contract lives, and how it versions | `backend/src/contract.ts`, `ballot.ts` |
| [0003](0003-d1-table-modules.md) | One module per D1 table; the Worker stamps time | `backend/src/attempts.ts`, `fights.ts`, `deck-events.ts`, `ballot-verdicts.ts`, `play-runs.ts`, `run-events.ts` |
| [0004](0004-play-log-reports.md) | Fixed-SQL play-log reports and their definitions | `backend/src/reports.ts`, `index.ts` |
| [0005](0005-retention-sweep.md) | The nightly retention sweep | `backend/src/retention.ts`, `index.ts` |
| [0006](0006-dialogue-trees.md) | Dialogue is data the engine walks; the runtime applies effects | `axiomancer-mechanics/src/NPCs/` |
| [0007](0007-atlas-export.md) | The atlas is derived from the libraries, never typed in | `axiomancer-mechanics/src/Atlas/` |
| [0008](0008-seeded-rng.md) | One seeded RNG; fresh seeds scrambled, restored state not | `axiomancer-mechanics/src/Utils/rng.ts` |
| [0009](0009-status-effect-engine.md) | How status effects stack, tick and amplify | `axiomancer-mechanics/src/Effects/` |
| [0010](0010-card-effect-vocabulary.md) | Card effect ids must resolve; retired ids stay dead | `axiomancer-mechanics/src/Effects/` |

## Template

```
# NNNN. Title

Status: accepted (YYYY-MM-DD)
Code: path(s)

## Context
## Decision
## Consequences
```
