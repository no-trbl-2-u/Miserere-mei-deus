# 99 · Guard the traps: automate every footgun seen twice

**Why:** a trap seen twice gets automated, never logged again. Settle opens this spec when an open footgun
reaches 2×, adds one chunk per footgun with its entry in the Asap lane, and removes the spec and its rows when
its last chunk closes. Write nothing else here.

## Acceptance

- **A40** `boon-copy-names-conviction` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.

## Chunks
Measure: 1 open · 39 closed · next A41

- [ ] **99.40** Automate footgun `boon-copy-names-conviction` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A40 · needs —
