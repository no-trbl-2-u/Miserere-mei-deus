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
