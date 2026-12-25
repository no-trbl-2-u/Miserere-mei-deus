# 338 — Walk back in one tap: any visited place you can reach, however far

> A tap on a visited place walks the player there along the roads they know, however far it is. A place that cannot be walked to says so plainly, and never says it is sealed when it is only far.

## Why

### Sources

- **T, 2026-12-25:** "If it's the case that the player can only move 1 node at a time when going backwards, plot a fix for that so that the player can move more freely without all the extra taps".
- **The picture:** [`docs/reports/walk-back/walk-back-taps.webp`](../docs/reports/walk-back/walk-back-taps.webp) (moving: `walk-back-taps.gif`). Lighthouse to windmill on the real map: 12 taps today, 1 proposed.
- **D113** (T, 2026-10-28): the player walks the roads, visited places can be walked onto, and nothing jumps across the map. This spec keeps all of it: every road is still walked, one tap walks several. WR1's brief left "whether long walks back want a fast-travel affordance: let play decide".
- **Play has answered.** In the Chapter 1 playtest (evidence branches, 2026-12-25), testers 01, 08, 09, 19 and 21 of series 1 each reported one tap per place on the way back; 08 counted about 15 from the lighthouse to the quay. In series 2, testers 04, 10, 12 and 18 read "This path is sealed" on a place that was only far away as a story lock; 10 lost about 25 minutes to it and 12 about 15.

### What exists (read in code, 2026-12-25, at 4d625e2)

- **The premise holds.** `legalMovesFrom` gives the neighbours only. `onNodePress` (`axiomancer-mobile/app/(tabs)/exploration/index.tsx`) moves at once onto a quiet visited neighbour. On any other visited place it says "walked already" and moves nobody. With all 43 places visited, the farthest two the roads join are 16 taps apart.
- **The engine already finds the way.** `roadRouteTo`, `roadReachable` and `walkRoadTo` (`World/world.reducer.ts`) give the shortest walk that crosses visited places only and stops at a shut road, a held road or an unbeaten foe. The CLI and the engine tests use them. The app never does.
- **A walk costs nothing today.** `moveToAction` changes no VITAE, shillings, items or quests on a visited place, and owes no event. It saves, and it writes one `node-entered` row to the run log for each place.
- **What acts again on a visit:** a village, a travel door, a quest place with business (`actsOnRevisit`). An elite a rest brought back is unvisited again, so a route cannot cross it.
- **"This path is sealed. I will not say for how long."** (`SEALED_NODE_TIP`) answers every unvisited place that is not next door, unless a quest holds the road; then the panel gives the reason.

## Design

No rule, number, reward, map or save field changes. The engine is not touched.

### One tap walks back (338.1)

- A tap on a visited place two roads off or more walks there, if `roadReachable` holds it. A quiet place moves at once, as a neighbour does today. [T to confirm #1]
- The walk is the same move as today's taps, made once for each road of `roadRouteTo`, in one go. So the save, the run log, and the place a first death returns the player to are what the single taps would have left.
- The place's name shows in the map's toast, so a stray tap is seen. No new words.
- A far village, travel door or quest place with business opens the TRAVEL HERE panel, as it does from next door. Confirming walks there and opens it: two taps.
- On the way, nothing opens. A village, a door or an errand that is passed stays as it was, to be tapped when wanted.
- The walk never crosses a place that is not visited, a shut road, a held road or a door's passage. It never ends in a fight.
- The marks do not change. The dashed ring stays on the places next door; the solid mark already means visited.
- The player's token and the camera move as they do now. No walking animation.

### A far place says it is far (338.2)

- The sealed line goes. An unvisited place that is not next door answers one of two lines. [T to confirm #3]

| The place | It says |
|---|---|
| A visited road leads right up to it | "Too far from here. Walk to the place beside it first." |
| No visited road leads to it | "No road you have walked leads there." |

- A visited place the player cannot get back to (an elite is back on the only road) says the second line, in place of "walked already".
- A road a quest holds shut keeps its panel and its reason, word for word.
- An unvisited place that is not next door is still reached by walking next to it and tapping it. [T to confirm #2]
- The spoken label follows: "too far" or "no road" in place of "sealed". A place behind a quest's road keeps "sealed" and the reason.

### Decisions made upfront (do not ask)

- `walkable`, `actsAgain` and `options` keep their meaning (next door only): the camera's focus, the kind tokens and the sim read them. The far places get their own fields.
- `moveTo` still refuses a place that is not next door. The new action is separate.
- One `node-entered` row for each place walked, as now, so the run reports do not shift.
- The map is redrawn once, at the end of the walk.
- The labyrinth is untouched.

### Out of scope

- A quest marker on the map, a stronger mark on the places next door, and road drawing. The playtest raised all three; none is this ask.
- Walking through a passage: T's rule is that the player learns where it leads (D112).

## Contracts

```ts
interface ExplorationNode {
    // ...
    /**
     * A visited place, not next door, that a walk along visited places can
     * reach. `quiet` moves on the tap; `acts` opens the confirm panel first.
     * Absent when it is next door or cannot be walked to.
     */
    farWalk?: 'quiet' | 'acts';
    /** Why a tap on this unreachable place does nothing. Absent when the tap does something. */
    outOfReach?: 'far' | 'no-road';
}
interface ExplorationViewModel {
    // ...
    /** The confirm panel's entries for the `acts` places. Kept apart from `options`. */
    farOptions: readonly ExplorationOption[];
}
/** Walks `roadRouteTo(nodeId)`, one `moveTo` for each road. Moves nobody when there is no route. */
walkTo(nodeId: string): MoveToResult;
```

## Acceptance

- **A1** On the Breakwater with its roads visited, one tap on the windmill from the lighthouse moves the player there. The world, the save and the run log's places, in order, equal those of twelve single taps.
- **A2** Over that walk VITAE, shillings, items, deck and quests do not change, no event screen opens and no arrival is owed.
- **A3** With the Lighthouse Path's elite back after a rest, a tap on the lighthouse from the windmill moves nobody; a tap on the Cliff Road before it still walks.
- **A4** For every pair of Breakwater places, with random sets visited, `walkTo` moves only when `roadRouteTo` has a route, and every place it crosses is visited (or the map's start).
- **A5** A tap on a far visited village, travel door or quest place with business opens the panel. BACK moves nobody. TRAVEL HERE walks there and opens it once.
- **A6** A walk that passes a village, a door or an errand opens none of them, and the errand can still be answered after.
- **A7** From any place, `walkable`, `actsAgain`, `options`, the kind tokens and the camera's focus key are what they were.
- **A8** The two new lines show for the two cases in the table, a visited place with no route gives the second, "sealed" is said only for a road that a quest holds, and that road's panel is unchanged.
- **A9** Each place's spoken label agrees with what its tap does.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] A far walk goes on one tap, with no question. Default: yes. Three series 1 testers (03, 14, 21) moved to a neighbour by accident and asked for a confirm step; the same tap can now go farther, but it costs nothing and one tap usually walks back.
2. [T to confirm #2] One tap walks to visited places only, not to a new place at the edge of them. Default: yes, visited only, as T asked. It costs one extra tap at the end of a walk.
3. [T to confirm #3] The two new lines. Default: ship them as drafts T can edit on the build's own PR.

## Chunks

Measure: 9 open · 0 closed · next A10

- [ ] **338.1** One tap walks back to any visited place · M · closes A1, A2, A3, A4, A5, A6, A7 · needs — · alias: FW1a
  - Owns: `walkTo` in `axiomancer-mobile/state/actions.ts`, `farWalk` and `farOptions` in `exploration.engine.ts`, the tap and the confirm in `app/(tabs)/exploration/index.tsx`, a new e2e beside `revisit-nodes.WR1b.test.tsx`. Until 338.2 lands, a visited place with no route keeps "walked already".
- [ ] **338.2** A far place says it is far, not sealed · S · closes A8, A9 · needs 338.1 · alias: FW1b
  - Owns: `SEALED_NODE_TIP` in `narration.copy.ts` and its rows in `scripts/check-prose.mjs` and its test, `outOfReach`, the label in `ExplorationNode.tsx`, their tests, and `axiomancer-mobile/docs/playtest-guides/map.md`, which still describes a map with no walking back.
