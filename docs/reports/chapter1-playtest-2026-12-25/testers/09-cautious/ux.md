# UX problems (severity 1-4)

- [2] Combat: the momentum help panel opens by itself again and again (each reset/play). Expected once. SEEN shots/018. Fix: show once, then on the info button only.
- [2] Combat: intent icon (crossed swords, shield, skull) gives no number, and a tap does nothing; only a long press opens help for some icons. SEEN shots/011. Fix: show the incoming number beside the icon.
- [2] Deck screen says "Blow: Deal 5", "Draw the Fever: DEAL 4"; the card in hand says DEAL 3 / DEAL 2. Expected one number. SEEN shots/007 vs shots/011. Fix: show the same values, or label base vs with die.
- [2] Combat: fanned cards overlap so much that a drag at a card's label picks up the neighbour. SEEN log 2026-12-25T08:53 (drag meant for Ward lifted Word). Fix: lift the card under the finger by its visible strip.
- [1] Combat: dice move sideways when the number of dice changes. SEEN shots/024.
- [1] Map: tapping a node that is not a neighbour does nothing, with no message. SEEN shots/008. Fix: say "too far" or show the path.

## Delight
- Engraving art and the narrator lines are strong. The crab's death line is very good. SEEN shots/028.
- Long press on a foe status gives a clear plain explanation. SEEN shots/021.
- [3] Combat: with no usable die, dragging a card up plays it at once; with a die available the same drag only stages it and waits for APPLY. A cautious player cannot take it back. SEEN log, Coralback turns 1 and 3. Fix: always stage, or say "plays now".
- [2] Combat: whole turns with "no die matches your hand" (dice all blank) happened twice in a row against Coralback. SEEN shot 040. Fix: guarantee one die a turn.
- [2] Combat: Thorn Lash "DISCARD 1" discarded a card with no choice offered. SEEN after shot 042. Fix: let the player pick, or say "at random".
- [3] Combat: under TANGLE a drag can leave two cards staged side by side with truncated red text ("# tangled, the next cards..."); unclear which one applies. SEEN shots/051. Fix: one staged card at a time, full sentence.
- [2] Combat: die positions shift as dice appear or vanish (3, 4 or 5 slots), so muscle memory fails. SEEN shots 050/051.
- [2] Level up: the COMMIT button sits below the fold with no scroll cue; the point looks spent but is not saved. SEEN shots (commit-below-fold). Fix: pin COMMIT on screen.
- [1] Level up: stats do not say what they do. Only "MAX VITAE +12" shows for Body. SEEN shot body-plus-one. Fix: one line per stat.
- [2] Smith: die faces are explained only here. In fights a blank die is never explained. SEEN shots 082. Fix: same legend on the dice in combat.
- Delight: the smith shows each die's faces and disables HONE with a reason ("a die must keep at least 1 miss face"). SEEN shot 086.
- [4] Smith: "LET THE COALS DIE" discards every hone and upgrade already confirmed with "-3 shillings" and "GOOD" popups, with no warning. Expected: keep them, or ask. SEEN shots 084-088 then bug shots (purse 58, die back to 1/2/3). Fix: confirm before discarding; name the button "Cancel all work".
- [3] Hazard: a 60 second timer on the first visit, with card text cut off ("DEAD-MAN ...", "READ THE ..."), and staged cards showing APPLY buttons I could not get to act. Expected: untimed first try or a tutorial. SEEN shots 101-103. Fix: untimed first hazard; full card names; say what APPLY does.
- [3] Combat: with 6 dice the tray wraps to two rows over the foe and the momentum line, and a staged card covers the foe's Vitae bar. SEEN shots 106 and staged-card-over-hp-bar. Fix: shrink dice, keep staged card below the bar.
- [2] Camp: a tap meant for the last narration card landed on REST, which acts at once with no confirm (bug shot camp-rest-tap-through; +2 Vitae at near full). Fix: ignore input for a moment after a cutscene, or confirm REST.
- [3] Combat: late fights show 6-7 dice in two rows; which die a staged card will accept is unclear until tried. Long turns of dragging die by die. SEEN shots 106, 119. Fix: tap card then tap die, or auto-fill.
- [2] Hazard: the same APPLY/lock mechanic is not explained; negative cards look like normal cards. Once learned the second hazard was fair and fun (cleared with 26 s left). SEEN shots 129, 130.
- [2] Inventory: tapping a potion once does nothing visible until you scroll to find USE under its card. SEEN shots 152, 153. Fix: USE button on the tile.
- [4] Hazard "The Wreck" (the main errand): 60 s, goal 27, a hand with negative cards, max a few cards staged, drags that silently do nothing. A slow, careful player cannot pass it. SEEN shot 155. Fix: no timer, or pause while dragging; show each card's total before staging.
- [3] Map: going back means one tap per node plus re-centring; no route to a far known place; lines and dim nodes are hard to read on 390 px. SEEN shots 144, 163. Fix: tap any visited node to walk there.
