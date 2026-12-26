# 343 — Eleven settled calls: a warning at the Saint's door, and the records set straight

> The map tells a player below the Saint's level what he is before they go in. The Chronicle lists all four finished errands, Settings says what the sounds really do, and the credits name each licence beside the thing it covers.

## Why

### Sources

- **The calls** are the thirteen in `plan/AUDIT.md`, "Thirteen calls for T from the Chapter 1 pilot" (2026-12-24).
- **How eleven of them were settled.** T, 2026-12-24, asked two agents to settle them: "Answer them yourself, ignoring the picks. If they align, use them. If they differ, plead your case to the other agent. Do this back and forth until either the two of you agree or you go back and forth twice". So each answer below is the two agents' agreed one, reached the way T asked. None is T's own pick, and T can change any of them here.
- **The warning's words** are T's to approve, by merging the build that adds them.
- **The theme music.** Asked which Suno plan made it, T answered "Free plan." (2026-12-24).
- **D232:** a full run should reach the Saint at level 8 to 10. **D88 and D99:** art and words are T's.

### What each call came to (checked in code, 2026-12-26, at 2df6e2f)

| Call | The agreed answer | Work now |
|---|---|---|
| Bridge cards | After Chapter 1 | none |
| The Creditor's odds after Chapter 1's smaller XP | Wait for Chapter 4 | none |
| The Saint's door | Warn on the map below level 8, and never lock it | 343.1 |
| A hazard's scenario and intro lines | Stay hidden, the text kept | none; 341.8 moves only the place's own line |
| Four finished errands, one shown | Four lines in the Chronicle | 343.2 |
| Level-ups and new places in the Chronicle | Stay out (D233) | none |
| The music switch and the sound effects | Stay separate | none |
| The music hint | Reword it, and the false note under the effects volume | 343.3 |
| The app icon's credit | One record for the picture, one for the lettering | 343.4 |
| A flood of drift rows | One row per cause | none: no drift row is open, and 340.4 files one per run |
| The fight backdrops | Keep them as they are | 343.4 closes 146.7 |

### What exists (read in code, 2026-12-26, at 2df6e2f)

- **The Saint** is level 8 (`BW_DOOR_LEVEL`), on `bw-k2`. The map's travel panel (`NodeConfirmPanel.tsx`) shows a place's kind, name and line, and says nothing of a foe's level. His title card shows LEVEL 8 since 337.1, but by then the fight has begun, and a boss cannot be fled.
- **The run log** gets an errand only in `turnInQuestStep`, and only at a questline's last step. The Breakwater's four errands are one questline, so the Chronicle shows one. Step 2 is paid on arrival and never passes through that function at all.
- **Settings** says the music is "the theme under the road", though fights and hazards have their own track, and "sound effects are still to come", though seven shipped on 2026-12-24.
- **The credits sheet** prints Gustave Doré's name beside "Public domain (icons); SIL Open Font License 1.1 (wordmark face)", because one record covers the icons cut from his plate and the lettering on the launch screen.
- **The theme's record** says its licence is UNRESOLVED. The fight track's says "Suno free plan: non-commercial use only".
- **Backdrops:** each region has T's default, and 17 places name another of T's twelve plates, 7 of them on the Breakwater. 146.7 has waited since 2026-11-04 for T to pick plates for places.

## Design

No foe, price, reward, gate or save field changes.

### The map warns at a boss's door (343.1)

- **When:** the player taps a place that holds a boss, and is below his level. On the Breakwater that is `bw-k2` below level 8. At his level or above, nothing is added.
- **Where:** on the travel panel, under the place's own line, in the panel's oxblood ink. TRAVEL HERE and BACK stay as they are.
- **The words**, a draft T approves by merging [T to confirm #1]:

  > You are level 5. What waits here is level 8, and there is no leaving once it begins.

- **The picture:** [`door-warning.webp`](../docs/reports/settled-calls/door-warning.webp), a mock on the game's own panel.
- It does not name him. The number is the boss's own, read from the place's event, so a later map's boss gets the same line with no new code.
- It warns once per look and never locks, asks twice or adds a tap.

### Four errands, four lines (343.2)

- An errand is logged where it is paid, in `settleQuestLog`, so all three ways of finishing one are covered: turned in, on arrival and on a won fight. `turnInQuestStep` stops logging its own.
- Each of the Breakwater's four errands gives the Chronicle one line, "FINISHED THE BOAT ON THE ROCKS" and so on, newest first, worded as today's one line is.
- A run saved before this keeps the lines it has. Nothing is added for the past.

### Settings says what the sounds do (343.3)

Drafts, T's to edit [T to confirm #2]:

| Where | Today | After |
|---|---|---|
| Under MUSIC | the theme under the road; the volume below is kept | the music on the road and in fights; the volume below is kept |
| Under SOUND EFFECTS | sound effects are still to come — the slider is kept for the build that brings them | cards, dice, blows and rewards; the music switch does not mute them |

- The switch and both volumes work as they do now.

### Each licence beside its own thing (343.4)

- **The icon's record splits.** `icon.provenance.json` keeps the icons and Doré, public domain. A new `splash-icon.provenance.json` holds the launch screen's lettering: the Uncial Antiqua typeface, its maker, and the SIL Open Font License 1.1. The credits sheet then shows two true lines.
- **The theme's licence** becomes "Suno free plan: non-commercial use only", with the fight track's note that it must be replaced or remade on a paid plan before the game earns money.
- **146.7 closes** with the plates as they are: 17 named places, and each region's default for the rest. [T to confirm #3]
- **The audit row** of the thirteen calls keeps only the two that need T's ears and eyes: the "win" and "reward" sounds overlapping with "hit" on a self-sacrifice, and the Relics total that went from 0/6 to 0/10.

### Decisions made upfront (do not ask)

- No sound file changes. Replacing the two tracks is work for before release, not here.
- The warning is on the map's panel only. The boss's title card keeps its level line.

### Out of scope

- The other pitches, tuning the Saint or the Creditor, and new bridge cards.
- Where the brass and vellum frame pictures came from. T was asked; it is needed before release.

## Contracts

- `ExplorationOption.warning: { playerLevel, foeLevel } | null` in `exploration.engine.ts`, set only for a boss above the player's level. The panel words it through one function beside `nodePurseLines`.
- `settleQuestLog` appends one `{ kind: 'errand', quest }` per questline quest it pays. The entry's shape does not change.

## Acceptance

- **A1** At levels 1, 7, 8 and 9 the panel for `bw-k2` warns at the first two only, with both numbers right. No other Breakwater place ever warns.
- **A2** TRAVEL HERE still goes in on one tap with the warning showing, and a screen reader hears the warning with the place.
- **A3** At 360 by 740 the panel with the warning, a two-line place and both buttons is whole.
- **A4** Finishing the four Breakwater errands in a run logs four entries in order, each once: the first and third turned in, the second on arrival, the fourth at the bridge. A refused turn-in logs none.
- **A5** The Chronicle shows four FINISHED lines, a save written mid-chapter loads unchanged, and the dry run of a win (`winQuestItems`) logs nothing.
- **A6** Neither old sentence is left in the app or its docs, and the new ones fit their rows at the largest text size.
- **A7** The credits sheet has no line with two licences in it. Doré's line covers the icons, and the lettering's line names its typeface and licence.
- **A8** The theme and the fight track share one credits line with the free plan's terms, and `build-credits.mjs --check` is green.
- **A9** 146.7 is archived, its Held line is gone, and no layout file changed.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] The warning's words. Default: "You are level 5. What waits here is level 8, and there is no leaving once it begins." T approves them again on the build's own PR.
2. [T to confirm #2] The two Settings lines. Default: the drafts above.
3. [T to confirm #3] The fight backdrops. Default: keep all as they are and close the chunk that waits for T to pick. Or: leave it open, so T can still name plates.

## Chunks

Measure: 9 open · 0 closed · next A10

- [ ] **343.1** The map warns at a boss's door · S · closes A1, A2, A3 · needs 338.2, 339.10 · alias: TC1a
  - Owns: the warning in `exploration.engine.ts` and `NodeConfirmPanel.tsx`, one line of `axiomancer-mobile/docs/playtest-guides/map.md`. New words, so T merges the PR by hand.
- [ ] **343.2** Four errands, four lines in the Chronicle · S · closes A4, A5 · needs — · alias: TC1b
  - Owns: `settleQuestLog` and `turnInQuestStep` in `questline.ts`, `run-log.engine.test.ts` (its "logs no errand" case turns round), the run log's lines in `docs/game-model.md`.
- [ ] **343.3** Settings says what the sounds do · S · closes A6 · needs — · alias: TC1c
  - Owns: `musicSwitchHint`, `soundNote` and the header comment of `settings.engine.ts`, `axiomancer-mobile/docs/save-slots-and-settings.md`. New words, so T merges the PR by hand.
- [ ] **343.4** Each licence beside its own thing · S · closes A7, A8, A9 · needs — · alias: TC1d
  - Owns: the two icon records, the theme's record, the launch screen's name in `build-credits.mjs`, `credits.generated.ts`, the audit row, and a pending close for 146.7 (`absorb` as its spec needs, since it is the last chunk there).
