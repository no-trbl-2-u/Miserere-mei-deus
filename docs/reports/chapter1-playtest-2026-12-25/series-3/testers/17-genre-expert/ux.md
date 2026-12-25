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
