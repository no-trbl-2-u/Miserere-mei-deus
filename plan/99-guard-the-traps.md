# 99 · Guard the traps: automate every footgun seen twice

**Why:** a trap seen twice gets automated, never logged again. Settle opens this spec when an open footgun
reaches 2×, adds one chunk per footgun with its entry in the Asap lane, and removes the spec and its rows when
its last chunk closes. Write nothing else here.

## Acceptance

- **A37** `measured-drift-by-design` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.
- **A38** `pr-shots-upload-refused` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.

## Chunks
Measure: 2 open · 36 closed · next A39

- [ ] **99.38** Automate footgun `pr-shots-upload-refused` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A38 · needs —
- [ ] **99.37** Automate footgun `measured-drift-by-design` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A37 · needs —
