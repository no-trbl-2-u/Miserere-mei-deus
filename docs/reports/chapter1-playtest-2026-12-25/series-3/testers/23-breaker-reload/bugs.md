# Bugs (tester 23, breaker, 390x844, build c7e3b65b)

## B1. Reload during the opening cutscene leaves a dead screen (severity 3) SEEN
- Steps: New game, BEGIN, CONFIRM The Chosen, reload within ~3 s (cutscene open).
- Expected: cutscene replays, or the map.
- Actual: `/cutscene` shows only "Nothing here. The road went on." No button, tap does nothing. Browser Back recovers to the map. The opening scene is never shown.
- How often: 1 of 1. Shots 005, 006, 007. Log 16:43:04 to 16:43:23. No page error logged.

## B2. Reload on the victory screen forfeits the card reward (severity 4) SEEN
- Steps: win a fight (Quay-Crab), on "Add a card to your deck" reload the page.
- Expected: reward screen again, or an unclaimed reward waiting.
- Actual: map. XP 14 and 6 shillings kept, card offer (Call Back a Kindness / Rummage / Scar Tissue) gone for good. No warning.
- How often: 1 of 1. Shots 034, 035, 036.
