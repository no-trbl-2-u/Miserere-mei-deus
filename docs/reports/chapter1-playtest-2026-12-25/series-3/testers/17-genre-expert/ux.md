# UX

## 1. Release plays a card with no confirm (severity 3)
- Screen: combat. With no matching die left, dragging a card up plays its FREE line at once. A drag toward the conviction chip played Rose Wrap (a Global that costs VITAE each turn).
- Expected: stage + APPLY, at least for Globals that cost VITAE.
- Shot: shots/009-bug-release-played-global.webp
- Fix: keep the APPLY step for every card.

## 2. SCRAP target not visible at rest (severity 2)
- Screen: combat. "drag a card onto SCRAP" appears only after dice run out; no SCRAP zone is drawn.
- Fix: a persistent SCRAP slot.

## 3. Overlapping hand (severity 2)
- At 390px five cards overlap; a drag at a card's printed name can lift its neighbour.
- Fix: tap to focus, or less overlap.

## Delights
- Card faces print stat-scaled numbers. Victory page has a short piece of foe writing.

## 4. Momentum rule not learnable (severity 2)
- Screen: combat. Played heart die, body die, mind die with any-colour cards: meter showed MOMENTUM BROKEN / stayed at one pip. It appears to count card colour, not die colour. The screen does not say.
- Fix: say "card colour" (or die colour) on the meter.

## 5. Die positions move when a die is banked (severity 1)
- Screen: combat. A banked die adds a fifth slot and re-centres the tray. A player aiming by memory misses.
- Fix: fixed slots.

## 6. Hazard: staged card with a negative value locks and cannot be taken back (severity 3)
- Screen: hazard. APPLY/LOCKED cards cannot be removed; a -2 card staged by a mis-drag cost the goal (25/27). Timer 60s punishes overlapping fan.
- Fix: allow unstaging until CONFIRM.

## 7. FELL SHORT pays potions and costs nothing (severity 2)
- Screen: hazard result, shot 030. 92% of goal: +XP, +2 Greater Healing Potions, "Nothing lost". Reads like a success.

## Delights
- Anvil: die faces shown as tiles, clear HONE/TEMPER wording and a receipt page before paying.

## 8. Hazard: die drop on a staged card gives no clear feedback (severity 3)
- Screen: hazard, shots 028, 029. Dragging the wrong-colour die does nothing and says nothing; the card symbols are small; 60s clock runs during trial and error.
- Fix: highlight legal cards while dragging a die, flash on refusal, pause the clock on first view.

## Delights
- Spare/Finish screen and the damage-by-card summary (shot 081) are excellent: it showed Draw the Fever as best card.

## 9. Rest respawn is a surprise (severity 2)
- Screen: rest result: "The Cave Choir is back at The Sea Cave." No rule on screen or in the how-to says resting respawns foes.
- Fix: say it on the rest choice before sleeping.

## 10. No chapter-end screen (severity 3)
- Screen: map after turning in The Saint Beneath. Expected a "chapter complete" moment. Actual: back on the map (shot 119 is the last quest page); the ending is only entries in the memoir (shot 122).
- Fix: an end-of-chapter page with the closing text and a run summary.

## 11. "SACRIFICE X" never says what X is (severity 2)
- Screen: combat, Name Your Price (max 21). No chooser appears; the cost paid is not shown.
- Fix: print the value X will take on the card face.

## 12. Level 15 arrives when the chapter is over (severity 2)
- The boss paid +1280 XP (level 8 to 15). The points have nowhere to matter.

## Delights (more)
- The writing: turn-in texts and the four closing entries.
- Building the LEECH engine pays off well the first two times.
