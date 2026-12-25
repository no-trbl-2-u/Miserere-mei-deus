# UX

- [sev 2] combat: tapping where the APPLY button was (y~405) after it moved opens the MOMENTUM help over the board. Expected APPLY. shots/015. Fix: keep APPLY at one fixed y.
- [sev 2] combat: with no matching die, dragging a card up plays its FREE line at once; with a usable die it only stages and asks APPLY-FREE. Expected one behaviour. log.jsonl ~11:3x. SEEN.
- [sev 2] combat: momentum showed "MOMENTUM BROKEN" after a heart play with no hint beforehand which colour was next. SEEN (log). Fix: highlight next colour.
- [sev 3] combat: hint "drag a card onto SCRAP for Conviction" but no SCRAP target visible at rest; drops on Conviction chip, discard count, screen edge and pile did nothing. Expected a labelled zone always on screen. shots/022. Fix: show SCRAP pad next to the dice. (Could not capture mid-drag: GUESS that a zone appears only during the drag.)
- [sev 2] combat: APPLY button moves between y=350 and y=430 depending on staged card. Muscle memory fails. Fix: fixed position above the dice.
- [sev 2] combat: MERCY chip shows only a number and turns ("2t 26"); that the burst is 2x the total is not on the chip. Fix: show "bursts for 52".
- Delight: Spare end screen lists damage by card and names what mercy paid ("Searing Mend becomes Searing Mend+"). SEEN shots spare-netmender.
- [sev 3] hazard (The Wreck): APPLY under a staged card locks it at FREE ("LOCKED"); no die can be added after. I staged Unbroken Oath to draw first, meaning to power it after; lost 12 points and the puzzle. Expected: die can still be dropped, or button says "PLAY FREE". shots/043, 044.
- [sev 2] hazard: 60 s clock with 6 cards, +, -, two-value lines, and no practice. First-time reading alone eats much of it. SEEN.
- [sev 2] rest upgrade: button says HOLD with no hint that it is a press-and-hold; a tap does nothing. SEEN.
- [sev 2] combat: a Barnacle curse can be dragged up and given a die, APPLY appears, then nothing happens (card stays). Expected refusal with reason. shots/barnacle-die-staged.
- [sev 4 for flow] map: the road to the quest target starts behind the windmill node and passes under it, so it reads as a road from the windmill. Tapping the next node from the windmill does nothing (no panel, no message). I lost about 15 minutes. Expected: a message ("not reachable from here") and a line that does not run under an unrelated node; or a quest marker/route hint. shots/081, 082, 085.
- [sev 2] combat: banked dice add a second die row and move the tray (y 505 to 400); the same drag spot then holds no die. Fix: keep the tray row fixed. SEEN town gate fight.
- [sev 1] village anvil: every HONE needs a GOOD popup tap; five hones = ten taps. Fix: toast, no popup.
- [sev 2] shop card carousel: swipes past card 2 of 5 did not advance. SEEN shots/107. GUESS: the swipe zone is narrow.
- [sev 3] hazard (Back Lanes): 60 s; a die dropped on a card whose colour it cannot pay gives no refusal message (red Iron Grip took neither die, silently). After Read the Wind was powered, the blank die never became wild. Needed: "cannot power: needs red" text, and pause while reading. shots/114-116.
- [sev 3] combat: the APPLY button floats at different heights and the MOMENTUM indicator sits where APPLY was; mistaps open the MOMENTUM help repeatedly (5+ times in one fight). Fix: APPLY in a fixed place, help behind a clear ⓘ only.
- Open Hand rules (heal 15, MERCY +15, burst = 2x total) SEEN only when tapped while short of Conviction (shot openhand-help-only-on-short). Severity 2. Fix: hold-to-read any time, and show MERCY clock on the foe.
