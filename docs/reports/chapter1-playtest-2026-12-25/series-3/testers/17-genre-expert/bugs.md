# Bugs

## B1. Card plays itself on drag release
- Steps: in combat, drag a card whose colour matches no untaken die (or after dice are spent).
- Expected: card staged with APPLY button. Actual: FREE line resolves immediately, no confirm, no undo. Played Rose Wrap and Slow Drip (Globals that cost VITAE each turn) by accident; a scrap drag to the Conviction chip also played the card.
- How often: every time (4+ SEEN in two fights). Shot 009. Log 16:47, 16:59. No page error.
