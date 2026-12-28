# 345 — Notes from playing v2.0: the opened card loses its mark legend, nothing on it is cut off, and Kind Cut's die is worth paying

> The opened card stops explaining its own corner mark. The reward preview shows the whole mark. The definitions over an opened card are no longer cut mid-line. Kind Cut's PAID line prints DEAL 3 on a new hero, not DEAL 1.

## Why

### Sources

T played v2.0 on 2026-12-27 and wrote notes in a chat, each with a screenshot. T's words, whole, for the two notes this spec builds:

- **Note 1**, on the line under an opened card that explains the corner mark: "We don't need this information here". Asked where, T picked "Both, all marks": the card opened in a fight and the reward preview, for every mark.
- **Note 2**, on Kind Cut in the reward preview: "1) This card doesn't make sense. The PAID effect is only 1 damage different. The PAID effect, depending on the power of the merciful lane, should be increased to DEAL 3 or 5 even. 2) More importantly, the free effect gets cut off". Asked for the number, T picked base DEAL 5.
- **The go-ahead** (T, 2026-12-27): "See what the agent thinks is the best answer, come to your own conclusion. If you agree, plot, merge, then have sessions work on the fixes."

T's notes 3 (what a definition says, and turns against decay) and 4 (`=` against `1×`) are not here: they are T's to pick from a page.

### What exists (read in code, 2026-12-28, at ce23d99)

- **The legend** is `FreeMarkLegend` in `FreeFaceMark.tsx`, drawn by `CombatEncounterPanel.tsx` (the opened card) and `CombatRewardsOverlay.tsx` (the preview). Its words are the SPLIT TILE and HEXAGON rows of `SYSTEM_GLOSSARY`, which Settings, RULES GLOSSARY also lists.
- **The cut mark.** On a large face the mark stands 18 points above the card (`cornerLarge`). The preview draws the card first in a `ScrollView` whose content has no top padding, so the scroll view clips those 18 points. The opened card in a fight has a 16 point margin for it and is fine.
- **The cut definitions.** `CardKeywordLedger` is capped at 112 points and scrolls with its bar hidden. Laid out with the game's own font at 390 wide, 69 of the 123 cards need more than that, so a definition ends mid-line with nothing to say there is more. Kind Cut needs 140. The tallest is 248 (Weave the Three), then 232.
- **Kind Cut** (`mc-m-07c`) prints FREE `MERCY 3, DRAW 1` and PAID `MERCY 3, DEAL 3, DRAW 1`, T's own line of 2026-12-22. A DEAL scales with Body, and the hero starts at Body 3, so the card prints DEAL 1 until Body 4.

### Is the Merciful lane too weak or too strong for it

- The note's chat quoted 43% for the Merciful against the Saint. That is the fixed 20-card test deck (`docs/reports/measured/latest.md`). T ruled on 2026-12-25 that a preset deck is not tuning evidence, so it does not count.
- Bots that build and upgrade their deck as they play, one retry, 300 runs for each number (Actions run 52212136364, seeds 1001 to 1300, at ce23d99): chapter clears with a base DEAL of 3, 5 and 8 are 278, 274 and 273. The number makes no difference the runs can see. About four decks in ten end with a Kind Cut.
- So base 5 is safe, and it prints 3 at Body 3 and 5 at Body 5, the two numbers T named. The lane itself is above the 50 to 85% T set for a deck built in play; that is the tuning pass's business, not this card's.

## Design

### Decisions made upfront (do not ask)

- **The legend goes, the glossary stays.** `FreeMarkLegend`, `freeMarkEntry` and the legend's style are deleted. The SPLIT TILE and HEXAGON rows stay in Settings, RULES GLOSSARY, the only place that explains the marks. The mark still says its FREE line to a screen reader.
- **The preview gives the mark its room**: the scroll content gets a top padding of the mark's overhang and a little air. The panel's own top padding shrinks by as much as it can, so the buttons do not move down by the full amount.
- **The definitions get room by the height of the screen.** The cap becomes 26% of the window's height, never under today's 112: about 219 on a phone 844 high, 192 on 740. All but two of the 123 cards then fit whole at 844. Where a list still runs over, its scroll bar shows. The hazard's opened card keeps 112, because it shares its height with the card.
- **On a short phone the buttons stay**: the preview's card scrolls inside its panel, as now, and BACK and CHOOSE THIS never leave the screen.
- **Kind Cut's PAID DEAL is base 5.** MERCY, DRAW, the FREE line, the colour, the rank and the art stay. Its upgrades follow the magnitude step from 5.

### Not changed

The words of any definition, the marks themselves, the small face, the reward tiles, every other card, the Saint.

## Acceptance

- **A1** No opened card and no reward preview prints a line that explains the corner mark, for any mark; Settings, RULES GLOSSARY still lists all of them.
- **A2** In the reward preview the whole corner mark or pill is inside the scroll view, for a tile, a hexagon, a multiplier, a pill and the GLOBAL plate.
- **A3** At 390 by 844 Kind Cut's two definitions show whole, in the preview and in the opened card, and a list that does not fit shows its scroll bar.
- **A4** At 360 by 740 BACK and CHOOSE THIS are on screen for the card with the most definitions.
- **A5** Kind Cut PAID prints `MERCY 3, DEAL 5, DRAW 1` at stats of 5 and DEAL 3 at Body 3, and deals what it prints; its FREE line is unchanged.

## Open questions

None. T picked each answer above.

## Chunks

Measure: 5 open · 0 closed · next A6

- [ ] **345.1** The opened card: no mark legend, a whole corner mark, definitions that are not cut · S · closes A1, A2, A3, A4 · needs —
  - alias: VN1a
  - `FreeFaceMark.tsx`, `CombatEncounterPanel.tsx`, `CombatRewardsOverlay.tsx`, `CardKeywordLedger.tsx` and their tests. No engine file and no words.
- [ ] **345.2** Kind Cut's PAID line deals 5 · S · closes A5 · needs —
  - alias: VN1b
  - `merciful.cards.ts` and the tests, snapshot and report that quote it. A card file, so T merges the PR.
