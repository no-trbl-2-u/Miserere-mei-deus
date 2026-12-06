---
date: 2026-12-06
---
## Add plan/177-nv1-narrator-voice.md
~~~ acceptance
- **A?seen** A fixture that places the run on a node marks that node's before-slot seen whether or not the node has a scene: the staged node opens on its own event, so an arrival card approved for a scene-less fight node (177.23, PR #1837) never plays ahead of the staged fight. A test registers an arrival card for a scene-less fight node and fails on the builder as it is on main.
~~~
~~~ chunks
- [ ] **177.?seen** A fixture on any node marks its before-slot seen · S · closes A?seen · needs — · alias: NV1z
  - `axiomancer-mechanics/src/Game/fixtures/state-fixture.builder.ts` (`applyWorld`, the `sceneSeen` line): mark `target.node` seen whenever the fixture names one, in place of only when `getNodeScene` finds a scene. A fixture that names no node stays as it is (the start node's before-slot still plays).
  - `axiomancer-mechanics/src/Game/e2e/state-fixture.engine.test.ts`: the two tests that assert a scene-less node is left unseen ("leaves seenScenes alone on a node with no scene in its slot" and "marks nothing seen on every Breakwater node that has none") are rewritten to the new rule, and their `guard-test` comment stays true. One new test registers an arrival card with `registerArrivalCardSource` for a scene-less Breakwater fight node (restoring the source after), builds the fixture on that node and expects `resolveMapEvent` to return the encounter, not a before-slot cutscene; it fails on main's builder.
  - Measure: the new test fails on the old builder and passes on the new; the fixture engine tests and the arrival card screen test (`arrival-card.screen.NV1w.test.tsx`) pass.
~~~
~~~ section Design
- **Fixtures and the arrival card** (T approved, 2026-12-06, merging PR #1837). Chunk 177.23 made an approved arrival line a card in the node's before-slot, so a node without a scene now has something to play there once a line is approved for it. The state-fixture builder marked a placed node seen only when it had a scene, so such a node's fixture would open on the card, not the staged fight. The invariant: a fixture stages the node's own event, so the node's before-slot is spent for every placed node. No line is approved yet (177.5 is held behind 177.3), so nothing fails today; the fix lands before 177.5 can.
~~~

## Edit plan/177-nv1-narrator-voice.md
~~~ old
- [ ] **177.5** Arrival lines in the game · S · closes A5 · needs 177.3 · alias: NV1e
~~~
~~~ new
- [ ] **177.5** Arrival lines in the game · S · closes A5 · needs 177.3, 177.?seen · alias: NV1e
~~~
