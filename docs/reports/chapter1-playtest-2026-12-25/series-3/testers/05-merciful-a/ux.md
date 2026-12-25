# UX
- Reward screen says "Merciful set, 1 of 5: one card from Merciful" but no card is marked Merciful. Expected a lane tag per card. Severity 2. shots/011-reward-fight1.webp. Fix: tag each offered card with its lane.
- Long-press on a reward card selects it (no preview popup). Severity 1.

## Delight
- Spare screen: damage by card plus "Mercy pays: Word becomes Word+" is clear and rewarding.

- Delight: dragging a die onto a card whose colour does not match prints "only a MIND or WILD die can power Salve".
- Drag from the middle of an overlapped hand card often picks the card above/beside it (cards overlap; only a thin strip of each is free). Severity 2. shots/018-fight4-start.webp. Fix: more spread or lift on touch.
- On fights with many free plays, FREE plays trigger on release, so a mis-drag plays a card (Rose Wrap played by accident). Severity 2.
- [BUG] Fight vs Net-Mender, TANGLE: staged cards read "tangled, the next cards cannot use their FREE line, pay with a die" while the line below says "no die matches your hand - APPLY FREE still works". Contradiction. Severity 2. shots/*tangle-refusal*.
- [UX] No visible SCRAP drop zone although the board says "drag a card onto SCRAP". Dragging to the conviction chip, pile or centre played the card FREE instead. Severity 3. Fix: show a labelled SCRAP target.
- [UX] Hazard: APPLY button looks the same with or without a die; an unpowered card locks and cannot take a die afterwards. Severity 3. shots/*wreck*. Fix: label APPLY (FREE) vs APPLY (DIE).
- Delight: fell-short screen gives partial reward and states percentage.
- [UX] The two signature buttons (dove: Open Hand, gem: Owed in Blood) are small, unlabeled and adjacent; one tap between them cast the wrong one. Severity 2. shots/*fight7*. Fix: bigger spacing, show name.
- [UX] Map gives no name or direction for the quest target (the Lighthouse); unreachable nodes only say "No road reaches this from where you stand", so finding the road is trial and error. Severity 3.

## Route note
- Finding the Lighthouse took much walking with no direction on the map (all roads look alike; a tap on a far node says only "No road reaches this").
- [UX] Signature buttons move when conviction changes (dove at y170 or y204, gem 220 or 254), so a muscle-memory tap casts the wrong one or opens a popup. Severity 2.

- [UX] Shop GEAR tab says "2 of 3" but the carousel would not move to the third item. Severity 2.
- [UX] Anvil: after each hone a full-screen "GOOD" modal must be dismissed; with several hones it is many taps. Severity 1.
- Delight: die faces shown as a grid with a plain count line (1 BOON, 2 MANA, 3 MISS); HONE says exactly MISS face to MANA.
- [UX] Hazard APPLY button did not respond to the first taps (needed 2-3 taps), costing clock time. Severity 2. shots/*backlanes*.

## hazard: fell-short screen says 0% (SEEN ~18:21Z)
Clifftop Chapel, Force 19 + Escape 1. Confirmed at Force 12/19, Escape -2. Screen: "0% OF THE GOAL". Expected: partial percent, or a line saying Escape failed voids all. Severity 2. Shot: shots/*fell-short-zero-percent*. Also: 60 s timer runs while cards need drag + die + APPLY each (severity 2).

- The mercy check: I wanted to spare the second Net-Mender; no prompt appeared (15% roll per game-model; not visible on the screen). A player playing Merciful cannot choose to spare a foe they are mercy-flooding (severity 2).

- Late fight: with globals in play and no matching die, 5 straight turns are END only (hand never changes). Dull (SEEN, Bilge-Stalker, severity 2). Fix: allow SCRAP to be discovered / redraw, or speed the finish.
- Delight: mercy check dialog "It lies still and does not ask." and the spare screen. Spare silently swaps a deck card (Absolve at Dawn -> Shed the Shell); a player may lose a card they wanted (severity 2).

- Chest "TAKE A CARD": the card is granted with no preview and no decline; got off-lane Bloodletting on a Merciful run (severity 2). Fix: show card before commit, or offer skip.

- Momentum tutorial pops up whenever a tap lands on the wheel strip, which sits right where the APPLY button was a turn earlier; it reappeared 4 times (severity 2, SEEN Net-Mender and Wreckmaster). Fix: show once; move APPLY away from the wheel.

- Level-up: after the first ascend the screen showed a second banked level only when the character tab was reopened; the only map hint is an arrow on the tab. I walked with an unspent point (severity 2).
