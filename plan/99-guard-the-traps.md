# 99 · Guard the traps: automate every footgun seen twice

**Why:** a trap seen twice gets automated, never logged again. Settle opens this spec when an open footgun
reaches 2×, adds one chunk per footgun with its entry in the Asap lane, and removes the spec and its rows when
its last chunk closes. Write nothing else here.

## Acceptance

- **A13** `resolve-after-move-unsaved` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.
- **A14** `rules-slots-are-placeholders` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.

## Chunks
Measure: 2 open · 12 closed · next A15

- [ ] **99.14** Automate footgun `rules-slots-are-placeholders` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A14 · needs —
- [ ] **99.13** Automate footgun `resolve-after-move-unsaved` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A13 · needs —
