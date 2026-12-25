# 337 — Three screens: the last turns, the Saint's numbers, the chest where it lies

> A lost fight shows the turns that lost it. A chapter boss's title card gives its level and VITAE. A cache's chest stands in the place it was found, with no black box round it.

## Why

### Sources

- **T, 2026-12-25** (attended; three looks drawn for each screen, then a pick):
  - "These are all very good ideas. For the UI/UX, show me 3 variants for each item you mentioned."
  - "Chest: Use 2. Defeat: Use 2, last turns. Saint: Use 1."
  - "Open the plan PR".
- **The picture T picked from:** [`docs/reports/three-screens/three-picks.webp`](../docs/reports/three-screens/three-picks.webp). It is a mock at 390 × 844 made with the game's own art, faces and kit pieces. The fight in it is a real one, lost by a bot that built its deck as it played.
- `plan/CRITIQUE.md` already holds the chest's black square as a finding; 337.2 fixes it.
- D88 and D99: art and words are T's. The fight and hazard screens stay as they are (T, 2026-12-24).

### What exists (read in code, 2026-12-25, at c004af2)

- **The defeat screen** is `axiomancer-mobile/components/combat/encounter/CombatSummaryModal.tsx`, which a spared foe's ending shares. On a loss it shows the foe's cause line and the player's own damage by card. It never names the foe, the move or the hit.
- **What the fight keeps:** `CombatEncounterState.log` holds each hit on the player with what was blocked (`damage-dealt`, target `self`), then the move that dealt it (`threat-fired`, whose text opens with the move's name). It does not hold the player's VITAE turn by turn, the Curses a move counted, or which card a VITAE cost came from (`loseVitae` logs only "VITAE lost").
- **The boss card** is `BossTitleCard.tsx`. `buildRevealVM` already carries `level` and `vitae`; the panel does not pass them on. The tap hint is drawn over the figure's foot.
- **The chest** is `axiomancer-mobile/assets/images/treasure/treasure-box-a.webp`. Its black ground is in the file: no pixel is more than 10% clear. The gold hoard and the coins beside it are cut out properly. Only `/cache` draws the chest.
- **The caches:** five in Chapter 1 (`bw-h8` pier end, `bw-d2` boat sheds, `bw-m3` riverbank, `bw-d5` old watchtower, `bw-p3` high pass) and six in the later chapters. Scene pictures live in `assets/images/cutscenes/`.

## Design

No rule, number, reward or save field changes. Each chunk leaves a whole, playable game.

### The Saint's numbers (337.1)

- Under the place, the boss card prints the same line an ordinary foe's reveal prints: LEVEL, the number, the number, VITAE. Same faces; the two numbers at 30 pt. The VITAE is what the fight starts with (640 for the Saint in play, not the 320 in the library).
- It comes from `revealVM.level` and `revealVM.vitae`, so all four chapter bosses get it.
- The tap hint moves below the figure's box, so no foot or fin sits under the words. The card stays one button, and its spoken label gains the level and the VITAE.
- `saint-beneath.webp` has a stray white mark at its left edge, which shows on this card. It is cleared, with a `post_process` line in the provenance record.

### The chest cut out (337.2)

- `treasure-box-a.webp` is keyed again: the black joined to the border goes clear, the black inside the chest's own outline stays, and the edge is softened by a pixel. Same file name, same size, a `post_process` line in its provenance record.
- The band gets a soft shadow under the chest, drawn in code. Nothing else on the screen moves in this chunk.

### The chest where it lies (337.3)

- The picture band becomes the place: one of the game's scene pictures, edge to edge from the top of the screen, fading into the screen's black, with the chest standing in front. The title and the purse sit over its top, on a short dark fade.
- The scene takes the height the words leave: 488 pt at most and 200 pt at least, so both TAKE buttons stay on the screen without a scroll.
- One table, map node id to scene, beside `cache-pictures.ts`:

| Cache | Scene |
|---|---|
| `bw-h8` pier end | `harbour-quay` |
| `bw-d2` boat sheds | `harbour-quay` (it has no picture of its own) [T to confirm #1] |
| `bw-m3` riverbank | `river-bridge` |
| `bw-d5` old watchtower | `old-watchtower` |
| `bw-p3` high pass | `high-pass` |

- A cache with no row keeps the map behind the chest, as 337.2 leaves it. The six later caches start that way, and a row each is all they need once T has pictures for them.
- After the take, the scene stays: the gold hoard stands where the chest stood, and the card moment shows the scene alone in place of the stand-in cave. [T to confirm #2] A cache with no row keeps today's pictures for both.
- The flavour line, the two choices, their words and their order do not change. Nothing on the screen names a reward.

### A record of each turn (337.4)

- `CombatEncounterState` gains `turnRecords`, one entry for each turn, written as the turn ends and once more if the fight ends mid-turn. Shape under Contracts.
- **A field, not a new log event.** Installed preview apps post the log to the `/v1/` play-log API, whose validator refuses a kind it does not know.
- `loseVitae` already knows its source card (`LineCtx`), so the record can name it. The log line stays as it is.
- The state is never saved, so no save changes.

### Your last turns (337.5)

- A new `components/combat/encounter/DefeatScreen.tsx` takes the lost fight. `CombatSummaryModal` keeps the spared foe's ending, unchanged. A new presenter turns the records into rows; the view works nothing out.
- **Top:** the foe's face in a brass ring, "Defeat", the foe's name, then the turn and what the foe had left ("Turn 14 · 143 of 640 left"). The foe's own cause line sits under it, faded in as today.
- **The rows:** the turns before the last one, up to four, oldest first, on one thin line. Each has the turn's number in a brass ring, the move's name, one small line on what it did, the VITAE it took in red, and the VITAE left with a short bar. A turn that took nothing shows a grey 0.
- **The last blow** is the wide row at the foot, framed, in larger type, with an oxblood ring and what the player had against it.
- **The small line** says, in this order, whichever hold: the Curses the move counted ("4 Barnacles, 16 each"; "Curses" when they are of more than one kind; no "each" when the hit does not divide evenly), what was blocked ("7 blocked"), the Barnacles it added, and what else took VITAE that turn, by name ("3 from" and the card).
- On the last blow the counted Curses are also drawn, each with its card's own picture: five at most, then "+2".
- **When the last loss was not the foe's hit,** the wide row names what it was: the player's own card, or the status that ticked. When the turns ran out, it says so and shows the VITAE left.
- The player's damage by card and "Best card" leave this screen, as in the picture. [T to confirm #3]
- CONTINUE stays pinned where it is today, and the rest scrolls above it on a short phone. A screen reader hears each row as one sentence.

### Decisions made upfront (do not ask)

- The mock's words say "he". The build says no pronoun, because most foes are not a "he".
- Every text goes through its type role, every touch target is at least 44 pt, and no new colour is added outside `theme/hue.ts`.
- The three screens do not wait on each other. 337.1 and 337.2 are the small ones and go first.

### Out of scope

- The victory screen, the "You fell" and game-over screens, and the fight itself.
- New pictures: T's.
- The spared foe's list prints the MERCY burst as "mercy" in lower case and leaves out THORNS. Seen while drawing; a bug for `/bug`, not this spec.

## Contracts

```ts
/** One turn of a fight, as the player lived it. */
interface CombatTurnRecord {
    turn: number;
    /** The foe's move, or null when it did not act. */
    move: { name: string; kind: string } | null;
    vitaeStart: number;
    vitaeEnd: number;
    /** VITAE restored in the turn, after the cap. */
    healed: number;
    /** Every loss in order. `name` is the move, the card or the status. */
    losses: readonly { source: 'foe' | 'own' | 'status'; name: string; amount: number; blocked: number }[];
    /** The Curses a counting move read, by card id. */
    cursesCounted: readonly string[];
    barnaclesGained: number;
}
```

337.5 reads it, and nothing else does yet.

## Acceptance

- **A1** Each chapter boss's title card shows the level and the VITAE that fight starts with, and its spoken label says both.
- **A2** At 360 × 740 and at 390 × 844, the tap hint does not touch the boss's figure.
- **A3** Every pixel on the border of the chest picture is fully clear, and the chest's own dark parts are not.
- **A4** Each of the Breakwater's five caches shows its scene from the table, and a row for a node that is no cache fails a test that names it.
- **A5** A cache with no row shows the map behind the chest, and today's pictures after the take.
- **A6** At 360 × 740, with the longest Chapter 1 cache text (the boat sheds), both TAKE buttons are on the screen without a scroll.
- **A7** In every turn of 200 seeded fights, the start, less the losses, plus the healing, equals the end, and each turn starts where the last one ended.
- **A8** A fight lost to a card's own cost ends with a record that names the card.
- **A9** `COMBAT_EVENT_KINDS` and the save shape are the same before and after.
- **A10** A lost fight shows the foe, the turn, what the foe had left, up to four earlier turns oldest first, and the last blow set apart.
- **A11** Each row's move, loss and VITAE left match that turn's record, for a hit, a full block, a turn with no attack and a turn the foe lost.
- **A12** A last blow that counted Curses shows how many and what each dealt; seven Curses draw five pictures and "+2".
- **A13** Losing to a card's own cost, to a status and to the turn limit each names the right cause in the last row.
- **A14** A spared foe's ending and a won fight's look exactly as before.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] The boat sheds chest has no picture of its own. Default: it borrows the harbour quay.
2. [T to confirm #2] After the take, the same place stays behind the gold or the card. Default: yes.
3. [T to confirm #3] The defeat screen drops the player's damage by card and the best card. Default: yes, as in the picture.
4. [T to confirm #4] The new words on the defeat screen: "Your last turns", "Your VITAE", "blocked", "each", "left" and "The turns ran out". Default: ship them as drafts T can edit on the build's own PR.

## Chunks

Measure: 14 open · 0 closed · next A15

- [ ] **337.1** A boss's title card gives its level and VITAE · S · closes A1, A2 · needs — · alias: TS1a
  - Owns: `BossTitleCard.tsx` and its test, the two props in `CombatEncounterPanel.tsx`, `saint-beneath.webp`, the `combat-boss` baseline.
- [ ] **337.2** The chest cut free of its black box · S · closes A3 · needs — · alias: TS1b
  - Owns: `treasure-box-a.webp`, its provenance record, the shadow in `app/cache/index.tsx`, the `cache` baseline. Tick the CRITIQUE row.
- [ ] **337.3** The chest stands where it was found · M · closes A4, A5, A6 · needs 337.2 · alias: TS1c
  - Owns: the scene table beside `cache-pictures.ts`, the band in `app/cache/index.tsx`, `axiomancer-mobile/design/encounters/loot-cache.md`, a Breakwater cache fixture and its baselines.
- [ ] **337.4** The fight keeps a record of each turn · M · closes A7, A8, A9 · needs — · alias: TS1d
  - Owns: `combat.encounter.types.ts`, the turn's start and end in `combat.engine.ts`, `loseVitae` in `combat.card-program.ts`, a new e2e test.
- [ ] **337.5** The defeat screen shows the last turns · L · closes A10, A11, A12, A13, A14 · needs 337.4 · alias: TS1e
  - Owns: new `DefeatScreen.tsx` and its presenter, the defeat branch in `CombatEncounterPanel.tsx` and `CombatSummaryModal.tsx`, `app/devdefeat/index.tsx`, the `defeat-panel` baseline.
