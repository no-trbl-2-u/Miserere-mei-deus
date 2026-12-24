# 99 · Guard the traps: automate every footgun seen twice

**Why:** a trap seen twice gets automated, never logged again. Settle opens this spec when an open footgun
reaches 2×, adds one chunk per footgun with its entry in the Asap lane, and removes the spec and its rows when
its last chunk closes. Write nothing else here.

## Acceptance

- **A36** `sync-test-starves-vitest` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.

## Chunks
Measure: 1 open · 35 closed · next A37

- [ ] **99.36** Automate footgun `sync-test-starves-vitest` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A36 · needs —
