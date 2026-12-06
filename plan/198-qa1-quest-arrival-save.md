# 198 — A save taken on a quest node still says the node is owed

> On a quest node the resolve clears the owed arrival before any later save, so a slot written while the quest screen is open says nothing is owed, and a reload does not offer the quest screen again until the player taps the node. The arrival stays owed until the screen answers it, as a fight's does.

## Why

### Sources

- **PR #1814's review** (the `pass` verdict, MED, filed to `plan/AUDIT.md` on 2026-12-04; T triage, 2026-12-06: plot it): "On the quest-node path `pendingArrival` is already cleared when the save runs, so the slot records nothing owed on an unspent quest node. After a kill the quest screen is not re-offered until the node is tapped again. This contradicts the `saveIfQuestsMoved` docstring, and no test reloads the slot."
- **Standing rules it rests on:** `identity/footguns.md` `resolve-after-move-unsaved` (the move saves before the event resolves, so what the resolve changes needs its own save) and AGENTS.md § Building a phase, "Save compatibility".

### What exists today (verified on `origin/main` f940d9466, 2026-12-06)

- **The move saves the debt.** `moveToAction` (`axiomancer-mobile/state/actions.ts`) writes `pendingArrival: <node>` with `arriveAtNode` and saves, so a reload right after a tap re-offers the arrival (`vm.arrivalPending`, read by the exploration screen's mount effect).
- **The resolve pays it.** `resolveMapEvent` (`axiomancer-mechanics/src/World/MapEvents/resolve-map-event.ts`) clears `pendingArrival` first, "whatever the roll produces". An `encounter` is the one exception: it rolls against the unanswered state, so the debt stays owed until the fight settles or is fled. A `quest` event is not an exception.
- **The quest branch of `resolveCurrentMapEventInner`** (`actions.ts`) opens the quest screen with the debt already cleared and calls `saveIfQuestsMoved`. That save runs whenever the resolve moved the quest log (the arrival ticked a `reach` objective, as at `bw-c2`), and it writes `pendingArrival: null` on an unspent quest node. Any later save while the screen is open (turn-in, the exit save) writes the same.
- **Reproduced** on `origin/main` with a throwaway jest test on the real AsyncStorage adapter (the shape of `quest-save-lands.CA1b.engine.test.ts`): walk to `bw-c2` with step 1 given, resolve the arrival, wait past the debounce. The stored slot reads `pendingArrival: null`, `consumedNodes` without `bw-c2`, while the quest screen is open in memory. After the move alone (before the resolve) it read `pendingArrival: bw-c2`. So the finding stands.
- **The quest screen's exits**: `closeQuestAction` (LEAVE: nothing accepted, nothing spent) and `acceptQuestStepAction` (the engine's `acceptQuestStep` spends the node and opens its held roads, and leaves `pendingArrival` alone). A turn-in keeps the screen open on the next step. The `quest` slice is transient (not in the save), which is why a reload loses the screen.
- **The `saveIfQuestsMoved` docstring** says the helper "never answer[s] a debt the resolve left owed: a before-scene and a fight keep their arrival owed". For a quest node the resolve does answer it, so the docstring is wrong for that path.

### Not in this spec

- The `bw-l5` case of `quest-save-lands.CA1b.engine.test.ts` passing without its fix: a parallel branch (`loop/iterate-audit-save-tests`) tightens that file. This spec's test goes in its own file and does not edit it.
- The engine's `resolveMapEvent`, the mechanics CLI and `run-sim`: unchanged (see Decisions).

## Design

- **The small version first.** The fix is the smallest one built from what exists: the mobile quest branch puts back the debt the resolve cleared, and the quest screen's two exits answer it with verbs the engine already has. No new engine surface.
  - **Quest branch** (`resolveCurrentMapEventInner`): when the map owed the arrival at the node under the player before the resolve (`pendingArrival === currentNode`), write `pendingArrival: <node>` back onto the resolved map before `openQuestScreenAction` and before `saveIfQuestsMoved`. A resolve that owed nothing (a walk back onto a spent quest node with business, a retry already answered) writes nothing back.
  - **LEAVE** (`closeQuestAction`): answers the debt with the engine's `answerUnsettledArrival` in the same `setState` that empties the quest slice, so the exploration screen's mount effect never sees the screen closed with the debt still owed. The node stays unspent and the player stays on it; tapping it again re-owes the arrival (`moveToNode` onto the node underfoot), as today.
  - **ACCEPT** (`acceptQuestStepAction`): the same answer in the same `setState` as the engine's result, before its `save()`, so the stored slot says the node is spent and nothing is owed.
  - **TURN IN** keeps the screen open on the next step: the debt stays owed and its save says so.
  - **Docs:** the `saveIfQuestsMoved` docstring and the quest branch's comment say a quest node keeps its arrival owed until its screen answers it.
- **Reload.** A slot saved with the quest screen open loads with `pendingArrival` on the quest node; the exploration screen's existing mount effect reads `vm.arrivalPending` and resolves, which reopens the quest screen. Resolving it again is idempotent for the quest log (a ticked `reach` stays ticked).

### Decisions made upfront (do not ask)

- **D?quest-arrival-owed** (proposed): a quest node's arrival is owed until its screen answers it (ACCEPT spends the node; LEAVE leaves it unspent), so a save taken with the screen open reloads onto the screen. Why this and not the engine: the engine's `resolveMapEvent` is also run by the mechanics CLI (`game.cli.ts`, `labyrinth.cli.ts`), `game.reducer.ts` and `run-sim`, none of which has a quest screen to answer the debt; keeping the debt in the engine would leave it owed there forever. The mobile quest branch is the host that opens the screen, so it holds the debt, as the combat host holds a fight's.
- The save is not changed: it still runs on the same two paths, and `resolve-saves-source.test.ts` (the `resolve-after-move-unsaved` guard) stays green with no edit.
- No save migration: `pendingArrival` is an existing optional field, and a slot written before this fix loads as it does today (nothing owed, the node tapped again).

## Contracts

- `pendingArrival` on a quest node under the player means "the quest screen is still owed", and is cleared only by ACCEPT or LEAVE.

## Acceptance

- **A1** While a quest node's screen is open, the map records the node's arrival as owed, in memory and in every save taken then: the arrival's own save (when it ticked a `reach`), a turn-in's save, and the exit save. A resolve that owed nothing writes no debt.
- **A2** A slot saved with the quest screen open reloads onto the node with the arrival owed, and the exploration screen opens the quest screen again on mount with no tap. A test plays the arrival at `bw-c2` on the real adapter, rebuilds the store from the slot (no flush, no clean exit), mounts the exploration screen and expects the quest screen open; it fails on main (the stored slot says nothing owed) and passes with the fix.
- **A3** Answering the screen clears the debt in the stored slot: LEAVE leaves the node unspent with nothing owed (a reload does not reopen the screen; tapping the node does), and ACCEPT leaves the node spent with nothing owed (a reload does not reopen the screen). A test per exit reads the slot after the debounce and reloads from it.

## Open questions

nothing

## Chunks

Measure: 3 open · 0 closed · next A4

- [ ] **198.1** A quest node's arrival stays owed until its screen answers it · M · closes A1, A2, A3 · needs — · alias: QA1a
  - `axiomancer-mobile/state/actions.ts` (the quest branch of `resolveCurrentMapEventInner`, the `saveIfQuestsMoved` docstring) and `axiomancer-mobile/state/quest/store-actions.ts` (`closeQuestAction`, `acceptQuestStepAction`, each answering the debt in one `setState` with the slice change).
  - `axiomancer-mobile/state/persistence/e2e/quest-arrival-owed.QA1a.engine.test.ts` (new, on the real AsyncStorage adapter, the production debounce, no `flush()`): the three reload cases of A2 and A3, mounting the exploration screen the way `state/e2e/start-node-arrival.engine.test.tsx` does. It does not edit `quest-save-lands.CA1b.engine.test.ts`.
  - Mobile gate only (`npm run verify -w axiomancer-mobile`, then root `npm test`); no `axiomancer-mechanics` file changes, so no cross-package leg.
  - Measure: the new test fails on main's `actions.ts` (stored `pendingArrival` null at `bw-c2`) and passes with the change, shown in the PR; `resolve-saves-source.test.ts` and `quest-save-lands.CA1b.engine.test.ts` pass untouched.
