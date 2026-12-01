# ADR-0013 — Card effect ids must resolve; retired ids stay dead

Status: Accepted (moved from code comments by `/delete-comments`)  
Date: 2026-12-01  
Code: `axiomancer-mechanics/src/Effects/e2e/deprecated-effects.engine.test.ts`, `Effects/*.library.json`  

## Decision

- A combat card may name any live effect id, across every reference channel
  (branch steps count both forks), and every id it names must resolve: a typo,
  a deleted id or a rename fails the test.
- **Ids die; they are never renamed and never resurrected.** Retired
  card-vocabulary ids are banned from `cards.library.ts` forever.
- Effects that only non-card content resolves (items, consumables, the Cards
  system, enemy passives, old saves) carry the tags `support` and `non-card`.
  They stay resolvable forever, and cards may not use them.
- The support set and the card set are disjoint, and together they are the
  whole library.
- Every card-vocabulary entry has a tier 1-3, a non-empty payload, `resistedBy`
  and `resistDR` at tiers 2 and 3, and provenance (`addedIn`, `tags`), which the
  engine ignores.
