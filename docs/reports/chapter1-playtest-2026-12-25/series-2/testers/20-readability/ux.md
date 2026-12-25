# UX

## 1. Signature casts on one tap, no name, no confirm (sev 3) SEEN
Screen: combat, top-left dove icon (44x44, only "◆4" under it). Expected: tap shows what it does. Happened: tap cast The Open Hand: Conviction 4 to 0, Quay-Crab 46 to 53 healed. Shot 029 to 030. Fix: tap opens gloss with CAST button.

## 2. Hand fan overlaps: cards unreadable and easy to grab the wrong one (sev 4) SEEN
Screen: combat hand, 5 cards, 390 wide. Each card shows about 60px of its 130px; effect text cut to "VUL", "DEA", "LEEC" (shot 013). Twice my drag on one card staged its neighbour (shots 016, 031-033: meant Word got Ward; meant Draw the Fever, gold die went to Ward). Fix: tap-to-raise, scrollable or two-row hand, or keyword icons that stay visible on the exposed edge.

## 3. FREE line missing from card face and staging (sev 3) SEEN
Card face prints only the die line (cube + "GUARD 5"). Staged card says "APPLY - FREE" but never shows what FREE does (GUARD 2). Only the tap detail shows it (shot 025). Fix: print FREE number on face and on the APPLY button ("APPLY FREE: GUARD 2").

## 4. Small text / small targets on map (sev 3) SEEN
Map nodes 28x28 px (min 44 recommended), about 45 of them, glyphs ~10px on dark-on-dark map; node type shown only by glyph and ring colour (shot 009). "drag - pinch" hint about 8px (shot 009). Quest line cut off with "..." (shot 009). BACK / TRAVEL HERE 36px high (shot 010). Fix: 44px hit areas, type label on selected node (that exists), legend, two-line quest.

## 5. Dice colour carried by ring colour only (sev 3) SEEN
Combat tray: four dice, same cube and ring shape; only hue says body/mind/heart/gold (shot 013). Miss vs mana shows as ring vs glyph. Hold on a MISS die gives a gloss; the colour name is not written. APPLY button does name the die ("APPLY - HEART DIE"), good. Fix: distinct symbol or letter per colour.

## 6. Intent icon has no label and no tap info (sev 3) SEEN
Top-right circle: swords (attack, red), shield (defend, blue), skull (danger, purple). Tap and long-press do nothing (shot 014, 028). Fix: word under the icon; tap opens gloss.

## Delighted
- Status chips open a clear gloss with numbers (LEECH, momentum) (shot 021, 035).
- "BARNACLE 1 if WARD holds" spelled out in text next to chips (shot 027).
- Story text is large, high contrast, on parchment (shot 006).

## 7. Upgrade picker: unlabelled thumbnails that re-centre (sev 3) SEEN
Screen: rest, upgrade a card. Five round 54px thumbnails, no names; the strip re-centres on each tap so positions move. I meant Draw the Fever and held Siphon (shots 041, 042). HOLD to confirm then settles with no undo. Fix: names under thumbnails, keep positions fixed, confirm sheet with name.

## 8. Footer nav icons unlabelled (sev 3) SEEN
Six 41x41 icons (eye, crown, scroll, satchel, hand, gear), no text, no selected-state beyond red tint (colour only) (shots 048, 049). Fix: short labels, non-colour selected marker.

## 9. Grey low-contrast secondary text (sev 2) SEEN
"NOT THIS ONE" on the upgrade screen and "WITHDRAW" on the fight intro are dim grey on near-black (shots 012, 041). Gear descriptions in satchel about 8-9px and clipped (shot 049). Fix: raise contrast, min 12px.

## 10. New intent glyph (gold warning triangle) with no label (sev 2) SEEN
Net-Mender turn 7 (shot 088): intent shows a gold "!" triangle; no word, no tap text. Same fix as #6.

## 11. TANGLE state says it only in small red text mid-screen (sev 2) SEEN
When tangled, FREE plays are refused; drag snaps back and the reason is ~9px red text over the art (shot 086). The "#" chip has no label. Fix: toast, and grey the cards' FREE badges.

## Delighted
- TANGLE gloss is plain and clear (shot 087).

## 12. With a die available, several cards stack up staged; labels overlap (sev 2) SEEN
Screen: combat. Dragging more cards while one die is left stages all of them; three 20px-high "APPLY - FREE" buttons side by side (shot 096), target 92x20 (below 44). Fix: 44px buttons, one staged at a time.

## 13. Hazard board: 60-second clock with small dense text (sev 4 for readers) SEEN
Screen: /hazard (The Wreck), shots 120-122. Five cards in a fan, card names clipped ("WAY... RCB"), numbers about 9px, card colour (which die fits) shown by frame colour only; intro says "Yellow fits any" (colour word). Timer auto-confirms. Fix: no timer or an accessibility option to stop it; colour symbol on each card and die; wrap the fan to two rows.

## 14. Story narration block overlaps hazard header (sev 1) SEEN
The italic story paragraph sits above the board and takes about 10% of the screen (shot 121).

## Delighted
- "CLEARED 100% of the goal" summary is large and clear (shot 123).

## 15. Five dice and banked labels crowd the tray (sev 2) SEEN
With a banked die the row has five 62px cubes and a "BANKED +1" label about 8px (shot 138). Fix: larger label, separate bank slot.

## 16. Chronicle lines read "a foe falls." for every fight (sev 2) SEEN
Memoir/CHRONICLE: each entry "FELLED <FOE>" + "a foe falls." with no difference (screen after Coralback). Also a tooltip box "COMBAT - ENDED: a fight you won. the entry reads felled or spared..." reads like an internal description. Fix: foe-specific line; rewrite the tooltip.

## 17. APPLY overlaps the momentum chip; tap opens a gloss instead (sev 2) SEEN
Screen: combat with a staged card. APPLY sits where "no momentum (i)" sits after it is applied, and while the die-applied animation plays the first APPLY tap is ignored. Repeated taps open the MOMENTUM gloss. Fix: move momentum chip; queue the tap.

## Delighted
- Spare summary is excellent: damage by card with plays, best card, journal line (shot 145).

## 18. Hazard: die drag silently refused when colour does not match (sev 3) SEEN
Back Lanes (60 s): dragging a die onto a card of another colour snaps back with no message; card colour is frame colour only. Dice on this board carry symbols (eye, moon, X) but cards do not show the matching symbol clearly. Fell short at 66% with the clock at 9 s. Fix: same symbol on card and die; "needs RED die" toast.

## 19. Saint quest card art does not look like the Saint fought (sev 1) GUESS
Screen: final turn-in. Card art reads as an old swordsman in a kimono; the text is about a drowned lord. No screenshot (cap reached); log 13:44. Fix: check the art key.
