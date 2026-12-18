# 99 · Guard the traps: automate every footgun seen twice

**Why:** a trap seen twice gets automated, never logged again. Settle opens this spec when an open footgun
reaches 2×, adds one chunk per footgun with its entry in the Asap lane, and removes the spec and its rows when
its last chunk closes. Write nothing else here.

## Acceptance

- **A30** `gate-router-identity` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.
- **A34** `parallel-last-close` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.

## Chunks
Measure: 2 open · 32 closed · next A35

- [ ] **99.34** Automate footgun `parallel-last-close` (seen 3×): a test, hook or lint, then mark it guarded · S · closes A34 · needs —
- [ ] **99.30** Automate footgun `gate-router-identity` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A30 · needs —
