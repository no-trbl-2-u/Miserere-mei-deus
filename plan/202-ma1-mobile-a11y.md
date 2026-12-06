# 202 — Every tappable thing on the phone has a name and a role for the screen reader

> A guard test counts the pressables and images the screen reader meets with no label, no role or no hide mark, and lets the count only fall. Then the screens that hold them are named, worst first, each chunk lowering its own files' counts. No screen looks different.

## Why

### Sources

- **`plan/AUDIT.md` [1.6] "Mobile accessibility gaps"** (impact 4, ease 4): "focus management + a11y labels surfaced repeatedly in prior critique. Ongoing drain." Triaged **T, 2026-12-06: plot**.
- **The critique history** (`plan/CRITIQUE.md`): about a dozen accessibility findings over the run, every one fixed one at a time (the SACRIFICE-floor announcement, the phase ledger, the double VITAE read, the Title screen's hidden CTA, the two Globals with one label). No accessibility row is open today, so none blocks a release. They found gaps by eye on one screen at a time; nothing counts them, which is why the finding kept coming back.
- **The scan** (2026-12-06, a script over `axiomancer-mobile/app` and `components`, tests, fixtures and dev tools left out; 207 pressable and image tags): **36 pressables** have no `accessibilityLabel` and no `accessibilityRole`, and **28 images** have neither a label nor an `accessible={false}` / `importantForAccessibility` mark. 174 files already use these props, so the rest of the app is done; the gaps sit in the files below.

### What exists today

Pressables with no label and no role, by file (the scan; a Pressable that draws a `Text` child is read by its text, but still has no role, so a reader says "text", not "button"):

| Group | Files (count) | Total |
|---|---|---|
| Combat | `combat/encounter/CombatEncounterPanel.tsx` (8: the card-detail, effect-tip, signature, momentum, gloss and pilgrim scrims and their close targets), `CombatRewardsOverlay.tsx` (1), `SpoilsButton.tsx` (1) | 10 |
| Labyrinth | `labyrinth/GateSockets.tsx` (4), `LabyrinthAccordion.tsx` (3), `FinalePanel.tsx` (2), `RoomScene.tsx` (2), `app/labyrinth/index.tsx` (2) | 13 |
| Hazard | `hazard/HazardOverlays.tsx` (4), `hazard/RewardsOverlay.tsx` (1), `hazard/puzzle/HazardPuzzleOutcomePanel.tsx` (1), `hazard/puzzle/HazardPuzzleStrip.tsx` (1) | 7 |
| Items and kit | `inventory/EquipmentDetailModal.tsx` (2), `inventory/ItemModal.tsx` (2), `experience/KitSurface.tsx` (3), `tooltip/TooltipProvider.tsx` (1) | 8 |
| Dev tools (left out of the guard) | `dev/DevToolsSections.tsx` (1) | 1 |

Images with no label and no hide mark (28): `exploration/MapCanvas.tsx` (5, the plate and its layers), `labyrinth/RoomScene.tsx` (2), `experience/KitBackdrop.tsx` (2), `combat/encounter/VictoryScreen.tsx` (2), `combat/frames/EnemyFramePlayer.tsx` (2), `travel/TravelPicture.tsx` (2), `upgrade/CardUpgradePicker.tsx` (2), `app/cutscene/index.tsx` (2), and one each in `ScreenBg`, `Splatter`, `CombatBoard`, `CombatCombatantPane`, `DeckCardTile`, `DeckOpenCard`, `CampfireFrames`, `app/blacksmith`, `app/character-select`. Most are decorative plates and frames: the right fix is a hide mark, not a label.

Other facts:

- **The map and the deck have no unlabelled pressables**: their gap is images only (`MapCanvas` 5, `DeckCardTile` 1, `DeckOpenCard` 1). The brief's "combat, map, deck" worst-screens list holds for combat; map and deck are in the images chunk.
- **Screen-change focus.** `AccessibilityInfo.announceForAccessibility` is used on the combat board; `setAccessibilityFocus` is used nowhere. No critique finding, issue or audit line names a screen where focus lands wrongly after a route change, so this spec plots none (call 1).
- **The ratchet pattern**: `state/__tests__/content-placeholders.test.ts` walks `axiomancer-mobile` and `axiomancer-mechanics/src`, counts a marker per file, compares against `content-placeholders.counts.json`, and fails when a count rises or a listed file's count can be lowered without the record being lowered too. Spec 202's guard copies its shape.
- **The label voice.** Labels read as the screen's own words (`VITAE`, never `Health`; no "stance"): AGENTS.md's copy rules apply, and a new label reuses the visible text, a presenter string or an existing `*.copy.ts` line, never fresh prose (D88, D99: no content from the loop).

## Design

- **The small version first: count, then lower.** MA1a ships the guard with today's counts recorded, plus labels on combat, the worst file. Each later chunk lowers the counts of its group's files and rewrites the record; a count may never rise, and a file whose count reaches zero leaves the record.
- **The guard** (`axiomancer-mobile/state/__tests__/a11y-unlabelled.test.ts` and `a11y-unlabelled.counts.json`):
  - Walks `app/` and `components/` `.tsx` files, skipping the placeholder test's skip list plus `dev`, `Debug*` files, and `app/dev*`.
  - For each `<Pressable>`, `<TouchableOpacity>`, `<TouchableWithoutFeedback>`, `<TouchableHighlight>` and `<Button>` opening tag (scanned to its closing `>`, braces and strings skipped), counts one **pressable gap** unless the tag carries `accessibilityRole` or `role` and either `accessibilityLabel`, `aria-label` or a spread of an object named `a11y`, `*A11y` or `*Props`.
  - For each `<Image>` and `<ImageBackground>` tag, counts one **image gap** unless it carries a label or `accessible={false}`, `importantForAccessibility`, `accessibilityElementsHidden` or `aria-hidden`.
  - Compares per-file counts with the record: a rise fails with the file and the tag's line; a fall without a record update fails too (so the record is always the real count), the same two directions as the placeholder ratchet. Records are `{ "<file>": { "pressables": n, "images": n } }`.
  - A self-test feeds it a few fixture strings (one gap of each kind, one tag with each escape) so the scanner itself cannot rot.
  - This is a source scan, not a render: it cannot tell a Pressable whose child text reads well from one that does not. That is why it demands a role and a label together; the label can repeat the visible text.
- **Scrims.** A full-screen backdrop that dismisses a modal gets `accessibilityRole="button"` and `accessibilityLabel` from the screen's existing close wording (`CLOSE` where the modal already says it; else the modal's own title, "dismiss"); it is not given `accessible={false}`, because a screen-reader user needs a way to dismiss.
- **Decorative images** get `accessible={false}` and `importantForAccessibility="no"` (and `accessibilityElementsHidden` where the image sits in a group that is itself labelled). An image that carries meaning (an enemy portrait, a card's art) gets the label its name already has in the presenter. When one is not obvious the builder hides it and lists it in the PR, never invents copy.
- **No visual change, ever.** The props are not drawn. A chunk's tests assert the new props by `testID` (the existing ids stay). No snapshot changes.

### Decisions made upfront (do not ask)

- The guard counts, it does not forbid: legacy gaps stay on the record until a chunk lowers them, so the guard passes the day it ships.
- Dev tools, debug panels and `__tests__` are outside the guard; they are not player screens.
- Labels reuse words already on screen or in a presenter; no new player-facing prose (D88, D99). Where a label has no existing word, the build uses the control's `testID`-named purpose in plain words (`CLOSE`, `BACK`) and reports it.
- A role of `button` for anything that acts, `link` for anything that only navigates, `image` for a meaningful image; the builder picks by what the press does.
- No new dependency; `react-native` already ships every prop used.

### Out of scope

- Colour contrast, font scaling and touch-target size (their own critique findings, fixed one at a time; the map's 28px node floor is T's call).
- Screen-change focus management (`setAccessibilityFocus` on a route change): no concrete finding exists (call 1).
- Web (`aria-*` beyond what React Native Web maps from the props above).
- Reader testing on a device (T's act; the guard and the prop tests are what the loop can prove).

## Acceptance

- **A1** A guard test counts the pressable gaps and image gaps per file over the player screens and fails when any file's count rises, and when a count falls without the record following. The record holds today's counts; the test passes on the parent by design (a guard, like the placeholder ratchet) and its self-test pins one gap of each kind and one escape of each kind.
- **A2** Every pressable in the combat files (`CombatEncounterPanel.tsx`, `CombatRewardsOverlay.tsx`, `SpoilsButton.tsx`) carries a role and a label, the scrims included; the guard's record for those files has no `pressables` entry; each new prop is asserted by `testID` in the combat tests.
- **A3** The labyrinth group (`GateSockets`, `LabyrinthAccordion`, `FinalePanel`, `RoomScene`, `app/labyrinth/index.tsx`) has no pressable gap and its record entries are gone; props asserted by `testID`.
- **A4** The hazard group (`HazardOverlays`, `RewardsOverlay`, `HazardPuzzleOutcomePanel`, `HazardPuzzleStrip`) and the items and kit group (`EquipmentDetailModal`, `ItemModal`, `KitSurface`, `TooltipProvider`) have no pressable gap and their record entries are gone. After this the record's `pressables` total is 0.
- **A5** Every image on the record is labelled or hidden: the 28 image gaps are gone, the map plate and its layers and the deck tiles' art included, and the record is empty. A meaningful image (a portrait, a card face) is labelled from its presenter name; a decorative one is hidden; the PR lists which was which.

## Open questions

1. Plot screen-change focus (set the screen reader's focus on the new screen's heading after a route change) as a chunk? Default: no, there is no concrete finding for it and `setAccessibilityFocus` is untested on the pinned Expo/RN versions; AUDIT [1.6] names it, so a `/critique` or reader pass that finds a real case files it and T plots it then. Or: plot it now as one M chunk on the shared `Screen` wrapper; or: plot a device test first (T's act). `[T to confirm #1]`
2. Should the guard also fail on a Pressable whose label is a literal string in the JSX (a content-in-screens smell), forcing labels through presenters? Default: no, the guard counts presence only and the builder prefers presenter strings; stricter is a later ratchet. Or: yes from MA1a. `[T to confirm #2]`

## Chunks

Measure: 5 open · 0 closed · next A6

- [ ] **202.1** The guard test with today's counts recorded, and the combat screen named · M · closes A1, A2 · needs — · alias: MA1a
  - New: `axiomancer-mobile/state/__tests__/a11y-unlabelled.test.ts` and `a11y-unlabelled.counts.json`. Edit: `components/combat/encounter/{CombatEncounterPanel,CombatRewardsOverlay,SpoilsButton}.tsx` (props only), the combat tests that already render them.
  - Copy the walk, the skip list and the two-way compare from `content-placeholders.test.ts`; add the tag scanner and its fixture self-test.
  - Measure: `npm run verify -w axiomancer-mobile` is green; the record's totals read 26 pressables and 28 images after this chunk (36 minus the 10 combat ones).
- [ ] **202.2** The labyrinth names its sockets, rooms and accordion rows · M · closes A3 · needs 202.1 · alias: MA1b
  - Files in A3; lower and rewrite the record; extend `GateSockets`, `LabyrinthAccordion` and the labyrinth screen tests with the prop assertions.
  - Measure: the record's `pressables` total is 13 lower.
- [ ] **202.3** The hazard overlays, items and kit modals name their buttons · M · closes A4 · needs 202.1 · alias: MA1c
  - Files in A4; same method. The hazard puzzle strip and outcome panel are touched by spec 196 (196.4 lands words): keep to the props and rebase over its copy edits.
  - Measure: the record's `pressables` total is 0.
- [ ] **202.4** Every image is labelled or hidden, the map plate and the deck tiles included · M · closes A5 · needs 202.1 · alias: MA1d
  - The 28 image gaps (the list in "What exists today"); the record's `images` totals go to 0 and the record's files are all gone.
  - Measure: the guard's record is `{}`; `npm run verify -w axiomancer-mobile` is green. After this the guard can drop its record and assert zero (a follow-up, not a chunk).
