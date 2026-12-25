# UX (skips text and popups)

1. SEEN (shots/010-fight1-dove-healed-foe.webp, /combat-encounter): tapped the dove button without reading. Expected an attack or buff; foe VITAE rose 61 to 68 and a new MERCY chip appeared. No preview or confirm. Severity 3. Fix: one-line preview on first tap ("Heals foe 7; bursts later"), second tap confirms.
2. SEEN (log, fight 1): a long drag up plays a card's FREE line at once, a shorter one only stages it. Skippers cannot tell which will happen. Severity 2. Fix: always stage; FREE needs the APPLY tap.
3. SEEN (shots/006-map-start.webp): arrival text box covers the upper map at start; one tap removed it. Severity 1.

Delights: SKIP on every cutscene, one tap (shots/005). Combat opens with "drag a card up to play it" hint, enough to play without any tutorial (shots/009).
4. SEEN (log ~16:50, fight 2): dragging a card to y=400 often did nothing (no staging, no message); y=360 staged, y=300 sometimes played FREE. Expected one consistent gesture. Severity 2. Fix: single drop zone with highlight.
5. SEEN (fight 2, "MOMENTUM BROKEN"): skipper used body then heart and was told it broke, never told the order (icons only). Severity 2. Fix: name next colour on the chip.
6. SEEN (shots/014-fight2-reward.webp): reward cards are long rules text at tiny size; a skipper cannot compare, took nothing. Severity 2. Fix: a one-word role tag per card.
7. SEEN (shots/019-fight4-tangled.webp): TANGLE message ("tangled, the next cards cannot use their FREE line, pay with a die") is clear and in place. Delight. Same for "only a HEART or WILD die can power Siphon".
8. SEEN (fights 3-4): HUD chips (star n, # n, triangle n) appear with no label; a skipper does not know what they mean. Severity 2. Fix: label on first appearance.
9. SEEN (fight 1-4): two or three staged cards can sit side by side; good.
10. SEEN (log ~17:2x): tapping a map node that is not next to you does nothing: no panel, no message (HOWTOPLAY says "This path is sealed"). Skipper assumes a broken tap. Severity 2. Fix: toast "walk one hop at a time".
11. SEEN (map): character sheet opens from unlabeled bottom icons; level-up point is not announced on the map. A skipper may never spend it. Severity 2. Fix: badge on the icon.
12. SEEN: quest banner truncates its text ("Ann Greave's brother ...") and gives no direction or marker to the Fishermen's Camp. A skipper wanders. Severity 3. Fix: map pin on the current quest node.
13. SEEN (shots/025, hazard 2, ~17:3x): hazard die drags silently miss when the die row shifts as cards are staged; Unbroken Oath was APPLYed without its die (locked at 0/0), no warning, no undo. That cost the clear (17/27). Severity 3. Fix: warn on APPLY without die when a die is ready; allow un-apply before CONFIRM.
14. SEEN (shots/025): goal 27 with 2 dice and 5-card board was not obviously reachable; no hint of odds. Severity 2.
15. SEEN (shots/036, hazard 3): APPLY on "Read the Wind" (convert miss dice) did nothing when tapped even after a die drop; no message. Cost the clear (12/18). Severity 3.
16. SEEN: hazard cards show die colour only by a tiny icon; purple/blue dice could not power the two red cards and nothing said why. Severity 2.
17. SEEN (log ~17:2x-17:4x): finding the Fishermen's Camp took ~20 minutes of blind walking; quest banner names no place or direction, map nodes unreachable give no feedback. Severity 4 for a skipper.
18. Upgrade picker: cards are round icons with no names; the icons rotate on each tap, so a remembered position picks a different card. I held HOLD expecting Forfeit Strike+ and got Siphon+ (SEEN shots/045). Severity 3. Fix: name under each icon; keep positions fixed.
19. Map: the road to "The West Cliff Road" is drawn behind the player marker when standing at the windmill, and looks joined to the windmill but hangs off the Gallows. Tapping it from the windmill does nothing, silently. I lost over 30 minutes (SEEN shots/041, 043, 044). Severity 4. Fix: route edges around nodes; show "no road from here" on a dead tap; point at the quest step on the map.
20. Delight: the camp's rest screen offering sleep or card work is clear and short (SEEN shots/045).
21. After the Moored Ship, a new road to the Sea Cave Mouth appeared. Nothing told me that visiting a node opens roads (SEEN shots/050). Severity 4. Fix: a "new road" marker and camera pan.
22. Boss turn 2: hint "drag a card onto SCRAP for Conviction" but I see no SCRAP target on screen; dragging a Barnacle to the middle, the top-left and the deck counter does nothing (SEEN log.jsonl 18:4x). Severity 3. Fix: draw the SCRAP zone while the hint shows.
23. TANGLE blocks FREE plays; the staged card then sits in the middle until the small ring at its corner is tapped, and dragging it down did nothing for me (SEEN log.jsonl, Glass-Boy and boss). Severity 2. Fix: drag back should unstage.
24. All dice blank with "no die matches your hand" is frequent late in a turn; fine once understood. Severity 1.
25. Delights: chapter complete screen is short and clear (shots/081); the boss title card (shots/ near 072); the quest story pages tie the chapter together for someone who skipped it (shots/078).
