# 99 · Guard the traps: automate every footgun seen twice

**Why:** a trap seen twice gets automated, never logged again. Settle opens this spec when an open footgun
reaches 2×, adds one chunk per footgun with its entry in the Asap lane, and removes the spec and its rows when
its last chunk closes. Write nothing else here.

## Acceptance

- **A19** `brief-pointer-drift` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.
- **A26** `ccr-graphql-403` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.
- **A27** `worktree-no-node-modules` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.
- **A29** `brief-e2e-script-paths` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.
- **A30** `gate-router-identity` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.
- **A31** `red-leg-is-infra-noise` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.
- **A32** `create-enemy-drops-fields` is guarded: a test, hook or lint fails on the trap, and its footgun line says `guarded by` it.

## Chunks
Measure: 7 open · 25 closed · next A33

- [ ] **99.32** Automate footgun `create-enemy-drops-fields` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A32 · needs —
- [ ] **99.31** Automate footgun `red-leg-is-infra-noise` (seen 4×): a test, hook or lint, then mark it guarded · S · closes A31 · needs —
- [ ] **99.30** Automate footgun `gate-router-identity` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A30 · needs —
- [ ] **99.29** Automate footgun `brief-e2e-script-paths` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A29 · needs —
- [ ] **99.27** Automate footgun `worktree-no-node-modules` (seen 7×): a test, hook or lint, then mark it guarded · S · closes A27 · needs —
- [ ] **99.26** Automate footgun `ccr-graphql-403` (seen 2×): a test, hook or lint, then mark it guarded · S · closes A26 · needs —
- [ ] **99.19** Automate footgun `brief-pointer-drift` (seen 5×): a test, hook or lint, then mark it guarded · S · closes A19 · needs —
