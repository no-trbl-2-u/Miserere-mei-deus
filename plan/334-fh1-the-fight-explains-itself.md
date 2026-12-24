# 334 — The fight explains itself: one hint at a time, and a restarted fight says so

> The first fight shows one short line at a time, each when it is first needed, and a fight that restarts after the app was closed tells the player it did.

## Why

### Sources

- **T's calls, 2026-12-24** (attended session on the "Chapter 1 gap map" of 2026-12-23, gaps 2 and 15):
  - **First fight:** hints, short, one at a time, each when it is first needed. No guided fight.
  - **Closing the app mid-fight:** the fight still restarts, and the screen says so.
- **Candidates promoted:** "The first fight teaches the rules" and "A fight survives closing the app" (`plan/CANDIDATES.md`, both 2026-11-14). The second is answered, not built: the restart stays.
- **Decisions:** D17 (a fight is not saved mid-way; reopening the app restarts it). T, 2026-10-02 (R10d): the tutorial windows were removed, and a hint is "a line of text, never a window or overlay".
- D88 and D99: hint lines are game writing, approved by T's merge.

### What exists (read in code, 2026-12-24, at d20315b)

- **One hint:** `axiomancer-mobile/state/combat/play-hint.ts` (`PLAY_HINT_COPY`, "drag a card up to play it"), shown until the run's flag `ui:card-staged` is set. Rendered by `components/combat/encounter/CombatEncounterPanel.tsx` and `CombatBoard.tsx`.
- **Fight state** lives in the panel's component state, so a reload starts the fight again; `state/e2e/mid-fight-resume.engine.test.tsx` pins that. Nothing on screen says it happened.
- **`GameState.flags`** is per run and saved.

## Design

### A restarted fight says so (334.1)

- When a fight begins, the panel sets the run flag `ui:fight-open:<node>`; when the fight ends (won, lost, fled) it clears it.
- A fight that begins with its flag already set was cut short. It shows one line above the board for the first turn, then never again for that fight.
- DRAFT line, in `components/combat/encounter/restart-notice.copy.ts`: "The fight begins again. What was done before is undone." T edits it on the PR.
- The line is text in the hint's place, not a window. It takes precedence over a hint for that turn.

### Hints, one at a time (334.2)

- `play-hint.ts` becomes a small ordered table. Each entry is a run flag, a condition on the fight in front of the player, and a line. The first entry whose flag is unset and whose condition holds is shown; nothing else is.
- A hint's flag is set when the player does the thing, not when the line is read. Flags are per run, as today, so a new run teaches again.

| # | Shown when | Cleared by | DRAFT line |
|---|---|---|---|
| 1 | a card can be played | staging a card (today's hint) | "drag a card up to play it" (unchanged) |
| 2 | a staged card's price is unpaid | paying it with a die | "tap a die to pay for it" |
| 3 | the foe shows an intent and a turn has not been ended | ending a turn | "the foe's next move is shown above it" |
| 4 | a card in hand cannot be afforded | scrapping a card | "hold a card to scrap it for Conviction" |

- The builder checks each line against how the fight really works at build time (the gesture names, what scrapping gives) and corrects a draft that is wrong; the table's words live in a `.copy.ts` file so T approves them by merging.
- Fights only. Hazards keep their own board notes.
- The sound hooks (333.3) land first, so this chunk does not fight them for the panel.

### Decisions made upfront (do not ask)

- No arrows, highlights, overlays or forced moves. One line of text.
- No "skip tutorial" setting: a hint goes away when the player does the thing.
- D17 is not revisited. Saving a fight mid-way stays a candidate.

## Acceptance

- **A1** A fight entered again after a reload mid-fight shows the restart line on its first turn; a fight entered fresh, or after it ended, does not.
- **A2** The restart line is gone after the first turn and does not return in that fight.
- **A3** At most one hint line shows at a time, and they appear in the table's order.
- **A4** Each hint disappears for the run when its action is done, and returns in a new run.
- **A5** A player who has done all four actions sees no hint in any later fight of the run.

## Open questions

Calls T left open, each with the default this spec builds. Merging the PR that carries the lines accepts them.

1. `[T to confirm #1]` The restart line's wording. **Default:** the draft above.
2. Accepted at merge (default): the four hints in the table, their wording checked against the fight and kept in `play-hint.copy.ts`.

## Chunks

Measure: 5 open · 0 closed · next A6

- [ ] **334.1** A restarted fight says it restarted · S · closes A1, A2 · needs — · alias: FH1a
  - Owns: new mobile `components/combat/encounter/restart-notice.copy.ts`, `components/combat/encounter/CombatEncounterPanel.tsx`, `state/e2e/mid-fight-resume.engine.test.tsx`.
  - Game writing: label the PR `content`; T merges.
- [ ] **334.2** Hints one at a time, each when first needed · M · closes A3, A4, A5 · needs 334.1, 333.3 · alias: FH1b
  - Owns: mobile `state/combat/play-hint.ts` and its test, a new `components/combat/encounter/play-hint.copy.ts`, `CombatEncounterPanel.tsx`, `CombatBoard.tsx`, one e2e test.
  - Game writing: label the PR `content`; T merges.
