# 325 — The grey cards get their own paintings, and the splash is set in the title's font

> Every new run opens on the three grey cards, and they still borrow paintings from the old pool. T paints one sheet for them and for the Barnacle curse, and the loop wires it in. The launch splash still draws the wordmark in Pirata One, the blackletter T retired, so the title screen jumps to Uncial Antiqua on its first frame. The splash is re-set in Uncial Antiqua so the launch reads as one shot again.

Written by T's stand-in in the overnight heads-down of 2026-12-21, for the two owner-led rows 134.6 (B10, the dev menu) and 134.8 (B8, card art). Nothing here is T's word until T merges it.

## Why

### Sources

- **The part plan:** `plan/revamp/mobile.md` § B8 ("replaces R8's placeholder mapping, decides art per card type, and repaints the title key-art wordmark") and § B10 (the 2026-09-28 dev-menu audit). Decisions D60, D62, D64 (ratified), D88 (art and words are T's), D115 (the art is open source).
- **The notes on the rows:** 134.6 "ST1b (132.2) moves the dev menu into Settings, so this row may shrink"; 134.8 "CA3a-e painted all four lanes' cards, so this row may be down to the title wordmark".
- **Spec 213:** "the dev menu stays in the beta and preview builds" (T, 2026-12-19).
- **The design direction:** `docs/design-direction.md` (no blackletter titles; Uncial Antiqua replaces Pirata One; monospace stays only in debug).
- **Spec 319 (T, 2026-12-21):** every image is AI-generated or open source and credited; nothing is called a stand-in except T's "for now" pieces. The grey pool paintings are not on that list.

### Design record: 134.6 (B10), the dev menu

What shipped, with receipts:

| What the part plan asked | What shipped | Receipt |
|---|---|---|
| Cut the leaves with nothing left to act on | T asked for a clutter audit and picked the cuts: QuestState, PopulateAllItems, PresetPicker, PlayerTierPresets, HazardDeckRandomize, BlacksmithButton, GetAllRelics, KNOW ALL CARDS. Every section opens closed on every visit. The wallet moved to RUN & DIAGNOSTICS. | PR #594, merged 2026-10-16 |
| The link moves off SELF | DEV TOOLS is the last row of Settings, `settings-dev-tools-link` | PR #1463 (159.4, 2026-11-08), PR #1530 (132.2 ST1b, 2026-11-09); `ARCHIVE.md` lines for 159.4 and 132.2 |
| Who sees it | Dev and preview builds, beta testers included | Spec 213, T 2026-12-19 |
| A section baseline | Nine sections: STATE, PLAYER, DECKS & ITEMS, CARDS, WORLD, ENCOUNTERS, MINIGAMES & REWARDS, STORY, RUN & DIAGNOSTICS | `axiomancer-mobile/components/dev/DevToolsSections.tsx` |

The audit's other rows, checked against main on 2026-12-21:

| Audit row (2026-09-28) | Now |
|---|---|
| DebugEffectApply: "afflictions the player can't receive" | Stale. Foes now lay BRINE, TANGLE, UNDERTOW and LEECH on the player (`combat.enemy-words.resolve.ts`), and the board shows them. The leaf is live. |
| DebugRestButton "duplicates TriggerEncounter REST" | Stale. It also opens an inn rest, which nothing else reaches, and `audit-capture.mjs` drives it. |
| TriggerEncounter VILLAGE "dead content" | Stale. Villages are live nodes (`bw-t4`, `bw-m5` in `MapEvents/content.ts`). |
| WorldTravel and StateInspector name the labyrinth | Kept. The labyrinth is hidden, not cut, and B9 (134.9) re-themes it; the dev reach is how that work gets tested. |
| D19 "keep all Debug* tools" | Superseded by T's own cuts in #594. |

- Stand-in for T (2026-12-21): 134.6 is delivered; close it. — why: T already ran the dev-menu audit and picked its cuts (#594), the link moved (#1530), and spec 213 settled who sees it. Nothing in the audit is left that is not stale.
- Stand-in for T (2026-12-21): no redesign of `/dev` to the new look. — why: the design direction keeps monospace for debug; a tester tool needs to be dense, not beautiful.
- Stand-in for T (2026-12-21): D19 is retired. The dev menu keeps what it holds; a new leaf joins only when a harness or T uses it, and one that reaches nothing in real play is cut. — why: that is the rule #594 already applied, written down so the next audit does not re-argue it.

### Design record: 134.8 (B8), card art

What shipped, with receipts:

| What the part plan asked | What shipped | Receipt |
|---|---|---|
| Decide art per card type | Every lane card has its own painting from T's sheets, in the portrait style: Defender 30, Merciful 29, Elementalist 30, Blood Price 30 | CA3a #1169, CA3b #1191, CA3c #1193, CA3d #1195, all 2026-10-31; `ARCHIVE.md` lines for 251.1 to 251.5; `assets/images/cards/__tests__/card-art.test.ts` |
| Name the cards as actions | All four lanes named | CA3e #1166 |
| Repaint the "AxiomanceR" wordmark as "Miserere Mei, Deus" | The painted key art was retired (2026-10-11). Splash, title and menu share one typeset wordmark. | PR #499 (2026-10-12); `state/presenters/title.engine.ts` `TITLE_COPY.wordmark`; `plan/bearings.md` "Product name" |
| Replace R8's grey placeholders | **Not done.** Blow, Ward and Word still borrow `ice-sword`, `guard-1` and `god-eye-silver` from the pool. | `axiomancer-mobile/assets/images/cards/index.ts` |

Found in the audit, not in the part plan:

- **The splash is still blackletter.** `axiomancer-mobile/scripts/build-title-assets.mjs` renders `splash-icon.png` in Pirata One. T's font ballot (156.2, #1424, 2026-11-07) moved the title wordmark to Uncial Antiqua, so the launch's first frame is blackletter and the title screen's is uncial. `title.engine.ts` says the two must be the same frame. This is one of the five tells in the design direction.
- **The Barnacle curse has no painting.** A foe's BARNACLE word puts it in the player's hand, and it falls back to `circe-placeholder.jpg`.

- Stand-in for T (2026-12-21): close 134.8 and carry what is left here as 325.1 and 325.2. — why: the lanes and the wordmark are done; what is left is one code fix and one sheet of T's art, and both fit a chunk.
- Stand-in for T (2026-12-21): keep the typeset wordmark; no painted wordmark. — why: T chose one typeset wordmark for splash, title and menu (#499, 121.2), and a painted one would bring back a second look. A prompt for one is under Follow-ups if T wants it anyway.
- Stand-in for T (2026-12-21): the grey cards and the Barnacle get one sheet of T's art, in the four lanes' style. — why: the grey deck is the first hand of every run, so it is the most-seen art in the game, and it is the only hand still drawn from the pool.
- Stand-in for T (2026-12-21): the pool paintings stay on the grey cards until T's sheet lands, and nothing calls them stand-ins. — why: spec 319's R1; they are licensed and credited.
- Stand-in for T (2026-12-21): the splash fix waits for 319.1. — why: the splash's record is `assets/images/icon.provenance.json`, which 319.1's pass also edits; landing after it avoids a conflict on that file.

### What remains

| # | What | Who | Chunk |
|---|---|---|---|
| 1 | The splash wordmark in Uncial Antiqua, matching the title screen | the loop (code and a text render, no new art) | 325.1 |
| 2 | Paintings for Blow, Ward, Word and the Barnacle | T paints one sheet; the loop cuts and wires it | 325.2 (Held) |
| 3 | A painted wordmark | nobody, unless T asks | Follow-ups |
| 4 | The dev menu | nothing left | 134.6 closes |

```mermaid
flowchart LR
  B10[134.6 B10 dev menu] -->|"#594, #1463, #1530, spec 213"| C1[close]
  B8[134.8 B8 card art] -->|"CA3a-e, #499"| C2[close]
  B8 --> R1[325.1 splash in Uncial]
  B8 --> R2[325.2 grey sheet, T paints]
  S319[319.1 art records] --> R1
```

## Design

### 325.1: the splash in Uncial Antiqua

- `axiomancer-mobile/scripts/build-title-assets.mjs` renders the wordmark from the Uncial Antiqua TTF that `@expo-google-fonts/uncial-antiqua` ships (the package the app already loads), not `assets/fonts/PirataOne_400Regular.ttf`. The script finds the font with `require.resolve`, so the font is not committed twice.
- Run `node scripts/build-title-assets.mjs --wordmark-only` and commit the new `splash-icon.png`. `app.json`'s `imageWidth` stays 180 and `SPLASH_WORDMARK_WIDTH` with it (a test pins the two).
- If nothing else reads Pirata One, delete `assets/fonts/PirataOne_400Regular.ttf` and its `assets/fonts/LICENSES` entry, and fix the comments that name it (`app/_layout.tsx`, `HazardCard.tsx`, `title.engine.ts`).
- `icon.provenance.json` says the splash is set in Uncial Antiqua (OFL) from that package.
- A unit test pins an exported `WORDMARK_FONT` constant in the script to Uncial Antiqua.

### 325.2: the grey sheet

- T runs the prompt in `art-department/masters/cards/prompts/grey.md` and saves the sheet as `art-department/masters/cards/grey/sheet-1.webp` (WebP q95 of the PNG, as the lanes did), with a `manifest.json`: `grey-strike`, `grey-ward`, `grey-word`, `barnacle`, then `null`, `null` (two spare tiles T may pick from instead).
- The build cuts it with `art-department/tools/split-card-sheet.py`, encodes the four as `assets/images/cards/<id>.webp`, maps them in `cards/index.ts` (the pool keeps `ice-sword`, `guard-1` and `god-eye-silver`), and adds a `provenance.json` record in the lanes' shape.
- `card-art.test.ts` gains "the grey cards and the Barnacle each have their own painting, not a pool one".
- `verify:visual` baselines that show a grey card are re-approved in the same PR.

## Acceptance

- **A1** The launch splash's wordmark is set in Uncial Antiqua, the same face as the title screen's, and nothing in the app's assets is drawn in Pirata One. The title, icon and asset tests pass.
- **A2** Blow, Ward, Word and the Barnacle each show their own painting from T's grey sheet (the Barnacle's reads obviously as a curse), recorded in `provenance.json`. `card-art.test.ts` and the mobile asset tests pass.

## Open questions

- Confirmed by T (2026-12-21) #1: "there shouldn't be a ban on animals. When I called that out originally, it was situational. In this case, however, we do need to get new card art. The card needs to be very obviously a curse (or whatever we called dead cards)." The Barnacle (`cardType: 'curse'`, a dead card) keeps its name and gets a new painting that reads at a glance as a curse. The animal rule is not a blanket ban: animals are allowed and T rules case by case.
- Confirmed by T (2026-12-21) #2: keep the typeset wordmark; no painted wordmark.

## Follow-ups

- **A painted wordmark, only if T wants one.** Brief: "Miserere Mei, Deus" lettered by hand as an uncial, like the display capitals of an early gospel book; parchment ivory with one rubricated initial M in the oxblood of the combat intent; no gold, no blackletter, no frame. It must read at 180 points wide on a phone splash. Prompt: "Hand-lettered title 'Miserere Mei, Deus' in an insular uncial script like the display capitals of an early medieval gospel book. Ivory parchment-coloured ink strokes with a slightly rough quill edge, the first capital M rubricated in deep oxblood red with a thin ink outline. Transparent background (or pure black #000000 if transparency is not possible). One line, centred, no extra ornament, no frame, no gold, no gothic blackletter, no drop shadow. Wide landscape, 2400 x 400."

## Chunks

Measure: 2 open · 0 closed · next A3

- [ ] **325.1** The splash wordmark set in Uncial Antiqua · S · closes A1 · needs 319.1 · alias: GW1a
  - Re-render with the script, retire Pirata One if nothing else reads it, update the splash's record.
  - Measure: the new `splash-icon.png` is uncial beside the title screen's first frame; the icons, store-submission and title tests pass.
- [ ] **325.2** The grey cards and the Barnacle wear T's paintings · S · closes A2 · needs — · alias: GW1b
  - Held until T supplies `grey/sheet-1.webp`. The prompt is `art-department/masters/cards/prompts/grey.md`. The Barnacle's painting must read obviously as a curse (a dead card), at a glance.
  - Measure: `card-art.test.ts` passes with the new case; no grey card and not the Barnacle resolves to a pool painting or the fallback.

**Gate note:** tests run capped (jest `--maxWorkers=1`), never a bare `npm run verify`. CI runs the full verify.
