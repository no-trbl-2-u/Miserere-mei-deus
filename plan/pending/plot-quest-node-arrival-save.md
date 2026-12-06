---
date: 2026-12-06
---
## Edit plan/README.md
~~~ old
**Held** (waits on a person's word; never picked until the
~~~
~~~ new
- **198.1** · QA1a: a quest node's arrival stays owed until its screen answers it, so a save with the screen open reloads onto it (T triage, `/plot asap`, 2026-12-06)

**Held** (waits on a person's word; never picked until the
~~~

## Edit plan/README.md
~~~ old
| 192 | The play-log reports stop guessing around gaps in the data | [192-dq1-report-data-cleanup.md](192-dq1-report-data-cleanup.md) | planned | 1 left |
~~~
~~~ new
| 192 | The play-log reports stop guessing around gaps in the data | [192-dq1-report-data-cleanup.md](192-dq1-report-data-cleanup.md) | planned | 1 left |
| 198 | A save taken on a quest node still says the node is owed | [198-qa1-quest-arrival-save.md](198-qa1-quest-arrival-save.md) | planned (**Asap**: 198.1) | 1 left |
~~~

## Decisions
- **D?quest-arrival-owed** · 2026-12-06 · A quest node's arrival stays owed until its quest screen answers it (ACCEPT spends the node, LEAVE leaves it unspent), held by the mobile quest branch, not the engine's `resolveMapEvent`. *Why:* a save taken with the screen open must reload onto the screen, and the engine's other callers (CLI, reducer, run-sim) have no screen to answer a debt.
