# 326 — A card's FREE play reads at a glance: glyph, two-tone tile, or a hex that points at the PAID line

> Every FREE line on a lane card is a mark a player can read without opening the card: one effect is its glyph and amount, two effects are a two-tone tile, and "the PAID line with smaller numbers" is a hexagon whose amounts match the pills on that PAID line.

## Why

### Sources

- **T's pitch (attended, 2026-12-22):** "I want to /pitch a solution to FREE cost card confusion: 2 Keywords? (Half one glyph, half the other to signify it's effect). More than 2 keywords? Rewrite. Full sentence, not just keywords? A shared, unique glyph to signify 'Hey this is the same as the paid line, but just a different number'. And then, put a little badge/pill background behind the number on the PAID line to signify that this is the variable number the free line is different from."
- **T's picks in the same session:** a hexagon plate for the shared glyph; `3|6` for "one or the other" and two small hexes for "both"; the two-tone tile over the split glyph; a multiplier shown as the keyword's glyph with a small hex; the PAID pill may sit behind any amount (a digit, `2×`, `=`, `half`); a blind read before building.
- **Card voice:** `docs/card-voice.md` §7 (a FREE line of glyphs alone, one to three keywords; the rest wait for T's FREE session), §10 (a glyph never means two things; Words is the default for the PAID line), §12 (the blind cold read and its pass bar). This spec narrows §7's "one to three" to one or two.
- **Decisions:** D88 and D99 (card wording and effects change only from a brief T wrote or approved), D91 (a FREE pill if and only if the card has a FREE line), D110 (card colours).

### What exists (read in code, 2026-12-22)

- `FreeCornerPill` in `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx` draws one silhouette (`components/combat/glyphShapes.ts`) and one value, 26 pt tall on the 120 by 176 hand card. The one-keyword face is therefore already built.
- `programFreeCell` in `state/presenters/card-program.engine.ts` picks the **first** keyword its pattern list knows and drops the rest. Salve (`HEAL 2, DRAW 1`) shows only a heart and 2; Weight of Grace (`DEAL = foe's MERCY`) shows a sword and `X`. That dropped half is the confusion T pitched against.
- CONVICTION has no glyph on purpose: it is a system word (`state/presenters/keyword-glyph.engine.ts`), and its mark across the board is `◆`.
- The PAID line can already ink an amount an upgrade changed. Nothing sits behind an amount.

### What the blind reads said (2026-12-22, fresh readers, legend shown)

| Face | Readers | Mean confidence (pass 3.5) |
|---|---|---|
| Two-tone tile | 3 | 4.56 |
| Split glyph with amounts | 3 | 3.28 |
| Hex `n\|m` | 3 | 4.67 in one round, 4.17 in the next |
| Glyph with a multiplier hex | 3 | 4.89 |
| Two small hexes | none | not read |

The faces were read as mocks in an 80 px box, about twice the size a hand card has room for. No score above proves the real size, so A6 reads the shipped component.

## Design

### The rule, in order

1. The card has no FREE line (a Global): the GLOBAL plate, unchanged.
2. The FREE line is one keyword and an amount: **glyph** and amount, today's pill.
3. The FREE line is two keywords, each with an amount: **tile**.
4. The FREE line is the PAID line with other amounts: **hex**, in the form the amounts need.
5. Anything else (three keywords, or a different effect): today's pill stays until T's FREE session (326.4) rewrites the line.

A SACRIFICE counts as a keyword. EXILE and DISCARD costs printed only on the PAID line do not make the lines differ. A duration (`for 1 turn`) is not printed on the face; the opened card's NO DIE row carries it, as today.

### The marks

| Mark | Drawn as | Cards |
|---|---|---|
| Glyph | today's pill | 27 one-keyword lines |
| Tile | a box split down the middle; the left half dark with an ivory glyph, the right half ivory with a dark glyph; the amount beside each glyph | 34 two-keyword lines, plus Shared Wound, Cracking Swing and Crack the Armour, whose second or first keyword also has a duration |
| Hex, one amount | an ivory hexagon, the amount in dark ink | Brimming `4`, Spiked Shell `4`, Shared Mending `3`, Call Back a Kindness `1`, Repaid in Kind `1×` |
| Hex, either | one hexagon, `n\|m` | Cornered `3\|6`, Brace in Rime `4\|8`, What Grace Owes `3\|6`, Sanctuary `3\|5`, Stay the Hand `2\|3`, Overflowing Cup `4\|2` |
| Glyph with a multiplier | the keyword's glyph with a small hexagon in the PAID pill's colour | Full Tally DEAL `½`, Raise the Drift GUARD `1×`, Spite Growth THORNS `½`, Weight of Grace DEAL `1×`, Spread the Mantle GUARD `1×` |
| Two small hexes | one hexagon per amount, side by side, in the PAID line's order | Transfusion `3` `6`, Cool the Burn `2` `1×`, Bristling Blow `2` `½`, Thornwall `2` `1×`, Mended Wrath `2` `1×`, Purifying Light `1` `2` |

That is 27 + 37 + 22 = 86 of the 104 lane cards. The other 18 are rule 5.

`=` on a FREE line is printed `1×` on the mark, because blind readers took a bare `=` two ways. Repaid in Kind takes a plain hex because "the foe loses VITAE" is not DEAL (GUARD does not stop it) and has no glyph.

### Decisions made upfront

- **One pure presenter decides the mark.** `state/presenters/free-face.engine.ts` exports `freeFace(card)`, returning the mark, its glyph keys and amounts, and the spans of the PAID line to put a pill behind. It reads the printed lines (`programFaceText`), after stats and upgrades, so the mark and the line can never disagree. The board, the reward offer, the shop, the cache and the opened card all draw through it. No rule or number moves in mechanics.
- **The class comes from the lines, never from a list of card names.** A test sweeps every lane card and pins the counts and each hex card above, so a new or reworded card that falls to rule 5 is seen (footgun `iff-rule-needs-sweep`).
- **The tile is flat: 68 by 26 pt on the hand card,** each half a glyph (15 pt) with its amount (11 pt) beside it, the same height and corner as today's pill. Mocked at that size on 2026-12-22 beside a taller 46 by 36 pt one, and it clears the card name. The narrow faces (`NARROW_FACE_W`) keep it or shrink it, whichever keeps the name readable. The large face scales it as the pill scales. The blind reads used the tall form, so A6's read is the first of this one. Confirmed by T (2026-12-22): "I like the wider than the tall one."
- **PAID pills sit only on hex and multiplier cards (22).** On a glyph or tile card the FREE mark already says everything, and a pill there would send the player to the PAID line for nothing. [T to confirm #2]
- **An upgrade preview's ink wins.** When an upgrade changed an amount that has a pill, the pill stays and the amount takes the upgrade ink.
- **CONVICTION on a tile is `◆`,** its mark everywhere else on the board. No new glyph is drawn. This replaces the "CONVICTION glyph T picks" of the pitch, which rested on my wrong claim that it had no mark. [T to confirm #3]
- **The legend is in the rules glossary** (`SYSTEM_GLOSSARY`), where the card voice puts the rules a face leans on (§8), as one entry each for the tile, the hexagon, `n|m`, two hexagons, and the pill. It also says EXILE and DISCARD on a PAID line are the PAID play's alone, which the readers asked. The large face shows the entry its mark needs.
- **Screen readers hear the FREE line,** word for word, on every mark.
- **Colour is never the only signal.** The tile's halves differ by tone and position, the pill by shape.

### Out of scope

- Any card's wording, effect or number, until T's FREE session (326.4) and the `/plot` it ends in.
- The PAID line's Words or Glyphs setting. The FREE mark is the same in both.
- The grey starters and the Globals.

## Acceptance

- **A1** `freeFace` returns the mark in the table above for every lane card; a sweep test pins 27 glyph, 37 tile, 22 hex and multiplier, and 18 waiting, and names each of the 22 with its amounts.
- **A2** On the hand card, a two-keyword FREE line shows both glyphs and both amounts in a two-tone tile, and no card name is covered at the hand, reward and opened sizes.
- **A3** On each of the 22 hex and multiplier cards, every PAID amount the FREE play changes sits on a pill, no other card has a pill, and the line still fits its rows (`paid-line.engine.ts`).
- **A4** The 16 hex and multiplier cards that need one mark (all but the six "both" cards) wear it.
- **A5** The six "both" cards wear two small hexes.
- **A6** Three fresh readers read the shipped component from screenshots at true hand-card size, with the glossary entries as the only legend. Each mark passes card-voice §12: no confident wrong reading and a mean confidence of 3.5 or more. The scores go in the PR.
- **A7** The rules glossary explains the tile, the hexagon, `n|m`, two hexagons and the pill, and `docs/card-voice.md` §7 and §8 state the rule.
- **A8** T has ruled on each of the 18 waiting FREE lines, the verdicts are written down, and the build is plotted (attended).

## Open questions

1. Confirmed by T (2026-12-22): the wide, flat tile, not the tall one.
2. [T to confirm #2] PAID pills only on the 22 cards whose FREE mark points at the PAID line. Alternative: on every card whose two lines differ in an amount.
3. [T to confirm #3] CONVICTION is `◆` on a tile. Alternative: T picks a new glyph.
4. [T to confirm #4] The 18 rewrites are one sitting (326.4). Alternative: fold each family's share into its health pass (323.4 to 323.7), so no FREE line is voted twice; it means waiting for those four sessions.

## Chunks

Measure: 8 open · 0 closed · next A9

- [ ] **326.1** The mark each FREE line wears, decided in one place · S · closes A1 · needs — · alias: FF1a
  - `free-face.engine.ts`, its sweep and its unit tests. Nothing on screen changes.
  - Measure: the sweep pins the four counts and the 22 named cards.
- [ ] **326.2** Two-tone tile, hexagon, multiplier and PAID pills on every card face · M · closes A2, A3, A4, A7 · needs 326.1 · alias: FF1b
  - The marks in `CombatBoard.tsx`, the glossary entries, the card-voice edit, and changed visual baselines. The six "both" cards keep today's pill until 326.3.
  - The build runs A6's read on the marks it ships, before it opens the PR. A mark that fails is redrawn once and read again; if it fails again its cards keep today's pill and the PR says so.
  - Measure: component tests at the hand, reward and opened sizes; `verify:visual`; the read scores in the PR.
- [ ] **326.3** Two small hexes for "both amounts", read blind first · S · closes A5, A6 · needs 326.2 · alias: FF1c
  - Same read, same bar, before it ships. If it fails twice, the runner-up is one hexagon with `3·6`, which read at 4.00 as a mock with readers noting it could pass for 3.6 or 3 times 6; it must pass the same read.
  - Measure: the read scores in the PR; a component test per card.
- [ ] **326.4** T's FREE session: the 18 lines that need new words (attended) · M · closes A8 · needs — · alias: FF1d
  - Three have three keywords: Weave the Three, Hedge Strike, Kind Cut. Fifteen have a FREE effect the PAID line does not share: Uneven Trade, Pinpricks, Raised Stakes, Feeding Mark, Call Lightning Twice, Stir the Thundersnow, Hurl Your Fire, Douse the Flames, Spit Fire, Mend the Shell, Hastened Reckoning, Scarred Resolve, Swelling Grace, Kindled Prayer, Deep Well.
  - T rules card by card: new FREE words that fit a mark, or keep the line. FREE lines only. Claude's starting suggestions, not approved and not checked for balance, are on the pitch page T holds. It ends in T's `/plot` of the build.
  - Measure: a verdict for each of the 18; the build is a roadmap row.

**Gate note:** tests run capped (jest `--maxWorkers=1`), never a bare `npm run verify`. CI runs the full verify.
