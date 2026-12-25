# Bugs

## B1. Card plays itself on drag release
- Steps: in combat, drag a card whose colour matches no untaken die (or after dice are spent).
- Expected: card staged with APPLY button. Actual: FREE line resolves immediately, no confirm, no undo. Played Rose Wrap and Slow Drip (Globals that cost VITAE each turn) by accident; a scrap drag to the Conviction chip also played the card.
- How often: every time (4+ SEEN in two fights). Shot 009. Log 16:47, 16:59. No page error.

## B2. Banked dice wrap to a second row and cover the hand
- Steps: hold 6+ dice (Reserve 2 banked plus a full tray) in a fight with several chips on screen.
- Expected: one row. Actual: tray wraps; the second-row die sits over the hand, and a card dragged to mid-screen does not stage (only a drag higher up does).
- Seen: Saltwick Swarm, shot 039, log 17:17-17:19. No page error.

## B3. Page errors on the map
- AbortError: "The play() request was interrupted by a call to pause()" as an unhandled rejection when leaving a fight (log 16:52, 16:57, 17:02). No visible effect.

## B4. Reload mid-fight rerolls the elite (save-scum)
- Steps: enter the Lighthouse Path elite (The Glass-Boy, 240 VITAE), play turns, close the app/browser, reopen, CONTINUE.
- Expected: same foe, fight resumed or restarted. Actual: the node shows The Wrecker (the other elite), fight not started.
- How often: 1 of 1 (forced by a test-machine restart, not chosen). SEEN shots 086 and 088. Title also showed "previous session crashed - view / copy report" (shot 087), expected after a killed browser.
