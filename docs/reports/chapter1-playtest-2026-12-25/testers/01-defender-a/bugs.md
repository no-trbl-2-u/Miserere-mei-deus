# Bugs

## B1. Harmless audio error is shown as "previous session crashed" [severity 2]
- Steps: play on the web build, then reload.
- Expected: no crash notice (the game never crashed).
- Actual: banner "previous session crashed - view / copy report"; the report is "unhandled-rejection: The play() request was interrupted by a call to pause()". The report screen showed no close button; I had to reload again.
- How often: logged about once per scene change (see log.jsonl page-error lines); banner seen on the one reload. GUESS that a phone build may differ.
- Screenshot: shots/105, 106. Page error: AbortError, above.
