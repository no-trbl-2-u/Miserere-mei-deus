# UX

1. [sev 3] Combat, bird icon left of foe. Expected: info or a confirm. Happened: one tap spent 4 Conviction and fired "The Open Hand", healing the foe 7 (3 -> 10 VITAE). No label on the button. SEEN: shots/018-combat-conviction-ready.webp (before), log ~hold 44 204. Fix: name under the icon; confirm, or require drag.
2. [sev 2] Combat, free vs die values. The small top badge is the free-play value, the bottom line is the powered value; nothing says so on the first turn. SEEN: shots/014. Fix: label "free" / "with die" on first fight.
3. [sev 2] Ascend screen (level up). COMMIT sits below the fold with no scroll cue; the lower third looks empty. SEEN: shots/036 (hidden), then after drag it appears. Fix: pin COMMIT or show a scroll cue.
4. [sev 2] Ascend screen: no text says what HEART / BODY / MIND do. SEEN: shots/035. Fix: one line per stat.
5. [sev 2] Net-Mender "tangled" (no FREE plays) is only explained after a card is staged. SEEN: shots/029. Fix: show it on the foe intent.

Delight: MERCY that heals then bursts for double is a real gamble; the victory lines are good.
6. [sev 3] Hazard "The Wreck": 60 s timer on the first one met, with a new ruleset (free line vs die line, APPLY, two numbers per line) and no practice. Icons-only numbers; which die fits which card is unclear until tried. SEEN: shots/043-045. Fell short 21/27 (77%), 5 VITAE, still got 2 potions. Fix: untimed first hazard, or pause the clock while reading.
7. [sev 2] Combat, after "banked" dice appear, the dice tray moves and wraps to two rows; APPLY popover appears at different heights (y253 vs y333). Muscle memory fails. SEEN: shots five-dice-tray.
8. [sev 1] Dragging a card opens a full "APPLY - FREE" popover that hides the foe; a die drag onto it is needed for the powered line. One card = 2 gestures + 1 tap, ~20-30 per turn. Fix: drop card on die, or auto-apply.
9. [sev 3] Hazard (Back Lanes): APPLY buttons stay inactive or do nothing with mismatched dice and give no reason; die colour vs card colour is not shown in words. 60 s ran out while working it out. Result 12/18, -3 VITAE, still paid +10 XP and 2 potions. SEEN shots/141 and log. Fix: say "needs a purple die" on the card; pause while dragging.
10. [sev 2] Failed hazards still pay potions and XP (both hazards). Failing has little cost. SEEN.
11. [sev 3] Map: a node tap that does nothing gives no feedback (non-adjacent or hidden road), and cleared-node moves happen with one tap. I spent >15 min finding the route to the dark tower; no quest marker or direction. SEEN log 10:15-10:40. Fix: show quest direction arrow; flash reachable nodes.
12. [sev 3] Ascend: all 4 level points stayed unspent from level 2 to 6 although I pressed +/COMMIT at levels 2, 3 and 4. COMMIT is below the fold, and only a drag starting inside the upper panel scrolls; a tap on the hidden button does nothing, with no warning on leaving. SEEN: "level 2 -> level 6, 4 points banked" (shots/151). I played 4 levels without my stats. Fix: pin COMMIT; warn on leaving with a draft.
