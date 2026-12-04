# 194 — A first-time player can play a card, and an accepted quest survives a hard quit

> Two defects the Chapter 1 alpha run reproduced on today's player path: nothing teaches the drag that plays a card (#147), and a quest accepted on the quest screen can be lost when the app is killed before the save lands (#338, narrowed).

## Why

### Sources

- **T, 2026-12-04:** prepare the Chapter 1 alpha queue; retest #337, #338 and #147 on today's player path and queue only fixes that reproduce. After the run, T chose `/plot #147 + #338 only`, asap.
- **The run** (2026-12-04, main `ef26f31`, web export, real taps and drags, fresh profile, 414x896): every step from EMBARK to Chapter Complete. The report and 133 screenshots were kept outside the repo; what it found for these two issues is restated below.

### What exists today

- **#147.** A card plays only by dragging it from the hand into the play region (`axiomancer-mobile/components/combat/encounter/CombatBoard.tsx`). Tapping a card opens a read-only detail sheet with no play control. Phase R10d (216.7, T's request, D76) removed every tutorial window. The board's hints exist but only once a drag is under way: "release to stage" while a card is lifted, then "drag a die onto your card · APPLY to commit" once one is staged (`CombatBoard.tsx`, `testID="combat-stage-hint"`). On the first fight, before any drag, the empty play region shows nothing and stays that way after 8 s. The run reproduced this: a player who only taps never finds out how to play.
- **#338, narrowed.**
  - Travel saves at once, and `components/SaveOnExit.tsx` writes on `pagehide`/`visibilitychange` and on `AppState` changes on native. Those parts of #338 no longer reproduce.
  - `acceptQuestStepAction` and `turnInQuestStepAction` (`state/quest/store-actions.ts`) already call `save()`. The adapter debounces writes by 500 ms (`state/persistence/asyncStorageAdapter.ts`).
  - The run still saw an accepted quest missing from the stored slot:
    - In slot 3, after the windmill scene, the tracker showed the quest, but the slot stayed `{"node":"bw-w1","quests":[]}` at 3, 8 and 15 s. After a hard kill, LOAD GAME replayed the scene.
    - At bw-l5, step 2 paid on arrival and step 3 was accepted on the quest screen. The browser was killed about 17 s later, and CONTINUE resumed at bw-l4 with step 2 open. A normal close resumed correctly.
  - The cause is not yet known: the `save()` call is there and yet nothing was written. The chunk finds it before it fixes anything.
- **#337** (blank screen on relaunch) did not reproduce: the title renders and CONTINUE resumes on the same node. It is not plotted here.

## Design

- **The small version first.** #147 reuses the board's existing hint line. When the play region is empty, no card is lifted and the player has not yet staged a card this run, the region shows one resting line telling the player to drag a card up to play it. The line goes away for the rest of the run after the first stage. No window, overlay or step-through, so R10d's ruling stands. The card detail sheet gains the same line under its effect text while no card has been staged.
  - The words are UI instruction, not narration. [T to confirm #1]: the default line is "drag a card up to play it".
  - "Staged this run" is kept on the run's state so a reload doesn't show the hint again. [T to confirm #2]: default per run. The alternative is per save slot, once ever.
- **#338.** First a test that reproduces the loss: accept the first quest, kill without `pagehide`, reload, and the quest is gone. Then fix the cause the test points to:
  - a missed `save()` path, for example a step settled on arrival or a quest started by a scene;
  - the debounced write not being flushed after a quest change;
  - or a write that is refused.
  
  The fix makes a quest accept, turn-in and pay-on-arrival write the slot within the debounce window. If the cause is the browser's own storage commit and not the app's, the chunk says so in its close and the bw-l5 case is closed as not-app.

### Decisions made upfront (do not ask)

- No tutorial windows come back (R10d, D76). The hint is part of the board's existing hint line.
- Save timing stays owned by mobile (`state/store.ts`, "mobile owns save timing"): the fix adds or repairs a deliberate `save()`/`flush()` and does not turn on engine autosave.
- Each chunk runs `npm run verify -w axiomancer-mobile`.

### Out of scope

- The other defects the run found: no healing after a death near the keep, the signature info modal with no visible close, the FIGHTS WON count on Chapter Complete, the tracker saying "Ready to turn in" at the wrong place, the wreck puzzle's timer, and map pan inertia. Also out: boss difficulty at bw-k2, and the `[content]` placeholders, which are spec 177's.
- Closing #337 on GitHub. That is T's call; this spec only records that it did not reproduce.

## Acceptance

- **A1** On a new run's first fight, with nothing staged and no card lifted, the play region shows the drag hint. A screen test renders it and an e2e run finds it before the first drag.
- **A2** After the first card is staged, the hint stays away for the rest of that run, including after a reload of the same run. A test pins both.
- **A3** The card detail sheet shows the same instruction until the first stage, and not after.
- **A4** A test accepts the first quest and reads the stored slot without a `pagehide`. Within 1 s past the debounce the slot holds the accepted quest. The test failed before the fix, or the close names why the loss is not the app's.
- **A5** The same holds for a turn-in and for a step settled on arrival: the slot holds the new quest state within 1 s past the debounce.

## Open questions

1. The hint's words: "drag a card up to play it" (default), or T's own line? `[T to confirm #1]`
2. Shown once per run (default), or once per save slot, ever? `[T to confirm #2]`

## Chunks

Measure: 5 open · 0 closed · next A6

- [ ] **194.1** The first fight shows how to play a card · S · closes A1, A2, A3 · needs — · alias: CA1a
  - `components/combat/encounter/CombatBoard.tsx` (the empty-region line), the card detail sheet, the run-state flag and its persistence, a screen test, and one assertion in `scripts/combat-round-e2e.mjs` (or `map-walk-e2e.mjs`) before the first drag.
  - Measure: the hint renders on a fresh run's first fight and is gone after the first stage and after a reload.
- [ ] **194.2** An accepted quest is in the save without a clean exit · S · closes A4, A5 · needs — · alias: CA1b
  - A failing test first (engine or screen test over `state/quest/store-actions.ts` and the persistence adapter), then the fix where it points.
  - Measure: the new test passes; it failed on `main` before the fix, or the close records why the loss is not the app's.
