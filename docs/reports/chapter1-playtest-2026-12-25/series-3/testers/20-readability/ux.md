# UX

Format: severity 1-4 (4 worst). All SEEN unless marked GUESS.

1. **Settings tap targets small** (/settings). Expected 44 px or more. Got: COLOUR THEME header 16 px tall, size chips 36 px, volume -/+ 34x34, X 40x40. Severity 2. shots/003. Fix: min 44 px.
2. **Settings X scrolls away** (/settings). Expected a fixed close button. Got: after scrolling, a tap where X was hit volume + (80% to 90%). Severity 2. log ~16:45Z. Fix: pin the header.
3. **Settings has no glossary shortcut at top**: RULES GLOSSARY is about 1,200 px down; the glossary is 3,132 px with no index. Severity 1. shots/004.
4. **Embark button is art only** (title): no text node, so no readable label for assistive tech (GUESS on screen readers). Severity 2. shots/001.
5. **Character select: relic "Suppliant's Ring" shows no effect**; tapping it does nothing. Expected a description. Severity 2. shots/007.
6. **Quest tracker truncated** (/exploration): "Find the men of the boat that did not come in. Ann Greave's brot..." Severity 3. shots/011. Fix: wrap to 2 lines.
7. **Map nodes are 28x28 px targets** and small dark dots on dark art; "drag · pinch" hint and "158/158" are very small. Severity 3. shots/011. Fix: 44 px hit area, larger markers.

Delights: cutscene narration is large, high-contrast on parchment (shots/008-010). Text-size setting and card-text words/glyphs choice exist.
8. **Hand cards overlap** (combat): 5-6 cards hide names/effects ("Draw th...", "VULN", "DEA", "LEE"). Overlap also made me grab Barnacle twice instead of Ward. Severity 4. shots/015, 026, 029. Fix: fan less, or enlarge on touch.
9. **FREE line not on card face; PAID number only** — the corner "⚔1" is the free value, unexplained on screen. Severity 2. shots/015.
10. **"+DIE · HEART/WILD" breaks as HEART/W / ILD** (card detail). Severity 3. shots/016.
11. **Status chips (▼ 2t 35, ∿ 8t 10) are 34x34 with microscopic duration text.** Severity 3. shots/019, 030.
12. **Momentum pips and "no momentum" drawn over the foe art**, barely visible; "MOMENTUM BROKEN" gives no reason. Severity 3. shots/021, 024, 028.
13. **A die vanished (3 dice) with no message** (Quay-Crab Grip = SEIZED, GUESS). Severity 3. shots/026.
14. **Intent is an icon only**; DANGER unnamed; shield vs sword only by colour/shape. Severity 2.
15. **Reward screen buttons cut at the bottom** (43 px of scroll, TAKE NOTHING/TAKE CARD half visible). Severity 3. shots/032.
16. **Reward card face text is ~9 px** and unreadable without long-press. Severity 3. shots/032.
17. **Reward preview shows dev note "Blood Price trial card, Payoff sub-lane."** Severity 2. shots/035.
18. **Low contrast (sampled estimate):** title psalm 2.6:1, WITHDRAW 3.6:1, map hint 3.6:1. Severity 2. shots/001, 014, 011.
19. **Spare/Finish dialog gives no consequence** (Spare pays no XP and no card per docs). Expected one line each. Severity 3. shots/070.
20. **Momentum chain carries over between turns visually** and a mind die did not fill the third pip; "MOMENTUM BROKEN" gives no reason. Severity 3. shots/060, 063.
21. **Hints and the APPLY plate sit on top of the foe art**, low contrast ("drag a card onto SCRAP..."). Severity 2. shots/050, 069.
22. **Barnacle card and dice seizure never explained on the board** (only via card preview). Severity 2.
23. **Same victory flavour text twice in a row** for the Quay-Crab. Severity 1. shots/032, 052.
24. **"drag a card onto SCRAP" but no element labelled SCRAP on screen** (idle board). Two drag guesses (CONVICTION chip, discard count) did nothing. Severity 3. shots/078.
25. **Status "#" icon** means TANGLE; unreadable without tapping. Severity 2. shots/076.
26. **Momentum chain carries across turns** so a heart die can break it at the start of a turn; nothing says the chain is still live. Severity 2.
27. **Level-up gives no description of Heart / Body / Mind** (ascend screen); only numbers and "from 3". Severity 3. shots/103.
28. **Bottom nav is six unlabeled icons** (41x41); I found the character page by guessing. Severity 3. shots/101.
29. **Hazard card faces are unreadable**: faded pale cards, numbers about 9 px, meaning of "+" and hexagon unexplained. 60 s clock makes it worse; lost on readability, not on choice (77%). Severity 4. shots/123-125.
30. **Cards overlap in the hazard hand**, so a drag picked the wrong card (Turn the Stones for Iron Grip), and staged cards cannot be taken back. Severity 3.
31. **Quest says "reach the camp" but the map never names it or marks it**; node icons have no legend; names show only after tapping a node. Severity 3. shots/128.
32. **Tapping a far or blocked node can be silent** (no message at all, mill to west cluster, ~17:28Z). Severity 3. shots/130.
33. **Smith exit buttons "TAKE THEM AND GO" vs "LET THE COALS DIE"** do not say which keeps the changes. Severity 3. log ~17:47Z.
34. **Smith HONE/TEMPER and dice key text small and dim**; die names are tabs that look like headings. Severity 2. shots/147.
35. **Card upgrade picker shows unlabeled circle thumbnails**; "HOLD" means press and hold, not stated. Severity 2. shots/149.
36. **Shop gear text "Purple die: +1 hit" unclear**; prices small on dark. Severity 1.
37. **"No road reaches this" toast vanishes in under 1.5 s** and overwrites the quest line; I read it as silent taps for several minutes. Severity 3. log ~17:56Z. Fix: keep 4 s, separate chip.
- 2 | Map zoomed out: the 52x52 current-position marker covers neighbor nodes; tapping the neighbor answers "you stand here" and nothing moves. SEEN (log 17:54Z). Fix: shrink the own-marker hit area at low zoom.
- 2 | Quest offer at River Bridge shows "+20 XP  Scavenger's Coat" with no label. I read it as received; Satchel GEAR 3 has no such coat, so it seems to be the promised reward (GUESS). Screen /quest, log 18:00Z. Fix: label "REWARD ON COMPLETION".
- 3 | Back Lanes hazard: die-only lines ("◆ CONVERT 1 ✕→◆", "◆ DRAW 1") print at about 7 px on 70x112 staged cards; a dropped die changes no number until APPLY, under a 60 s timer. I ended at FORCE 12/18. SEEN log 18:10Z. My input lag (driver) also cost time, so difficulty for a finger is not judged. Fix: larger staged cards; live preview of the die bonus.
- delight | Failed hazard still pays (+8 XP, 2 Greater Healing Potions, -4 VITAE) and says "66% of the goal". SEEN /hazard result.
- 3 | Die colors do not say their type: red die = BODY, blue = MIND, purple = HEART. I learned it only from the "APPLY · X DIE" button. No legend on the combat screen. SEEN log 18:00-18:20Z. Fix: print the stat letter or icon large on each die.
- delight | Rejected second die says "Blow+ already holds a die — tap it to unstage first". Clear.
- 2 | Level-up: MIND row clipped by a fixed panel edge at 390x844 (y 450-500), and no line says what HEART/BODY/MIND do; only MAX VITAE +6 appears after picking. SEEN log 18:22Z. Fix: one-line effect per stat; let the list scroll visibly.
- 2 | TANGLE state reads "0 q 2 plays left" style small text at ~8 px over the enemy art; cards then stamp CAN'T PLAY (that stamp is clear). SEEN log ~18:30Z. Fix: larger counter near the hand.
- delight | Rest upgrade carousel prints the change as "DEAL 4 → 6 · LEECH 2 → 3" in large gold type.
- 1 | Elite "The Glass-Boy" portrait shows an old bearded figure with a lantern; name says boy. SEEN /combat-encounter 18:15Z. May be story intent (GUESS).
- delight | Gear drop screen states "Wearing this takes off Bracing Coat" before choosing. Very clear, high contrast.
- delight | Lamp status tap opens a full plain-language rule for the elite (Lit/Dark/Shutter).
- 3 | Clifftop Chapel hazard: a staged card with negative FORCE stayed staged; a tap and a drag back down did not remove it, and no control says how. Result FELL SHORT "0% OF THE GOAL", -12 VITAE, -5 max VITAE. SEEN log 18:25Z (unstage failure may be my input method: GUESS). Fix: an X or "tap to take back" label on staged cards.
- 2 | Result says "0% OF THE GOAL" though ESCAPE goal showed met (2/1). Reader cannot tell why it is 0. SEEN /hazard.
- 1 | Book of Deeds chronicle: every entry reads "a foe falls." (12 times), no place or detail; small 9px gold headers. SEEN /memoir log 18:27Z.
- delight | After rest: "The Glass-Boy is back at The Lighthouse Path." Says exactly what rest cost.
- 2 | Quest banner on the map still says "The Boat on the Rocks" after I accepted "The Saint Beneath" and "The Paid Key"; no quest switcher seen. SEEN. Fix: show the tracked quest and a way to switch.
- 3 | Quest "The Boat on the Rocks": the route ("Past the wreck and the moored ship, through the sea cave") shows only in the Book of Deeds, below 16 chronicle rows; the map banner truncates before it and there is no map marker. I searched about 25 minutes before reading it (my miss too). SEEN /memoir 19:00Z, map banner. Fix: show the full quest text on tapping the banner; pin the target.
- delight | Hazard cleared screen: large "CLEARED", "100% of the goal", gains and losses listed. Staged cards turn green "LOCKED". SEEN Tower Switchbacks.
- 3 | Walked map nodes carry no name or label; to get back to a named place (the Wreck) I must hop and guess among identical 14 px dots, and the message "Walked already. Not next to you" does not say the way. SEEN log 18:45-19:10Z. Fix: labels on visited nodes at zoom, or tap-to-walk along known roads.
- 2 | Unvisited neighbor icons off-screen are easy to miss: from the Wreck, the two roads east were outside the recentred view. No edge arrow. SEEN log 19:20Z. Fix: edge markers for unvisited neighbors.
- 3 | After the lead sent me back: returning to an earlier quest place (Keep Gate) needs hop-by-hop walking on an unlabeled map; 20+ minutes without finding the way again from the Lighthouse. Taps on far walked nodes only say "walk back a road at a time". SEEN log 19:45-20:08Z. Fix: tap a walked node to auto-walk.
