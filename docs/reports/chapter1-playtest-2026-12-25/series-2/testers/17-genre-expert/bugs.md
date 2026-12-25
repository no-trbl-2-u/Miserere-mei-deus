# Bugs

## B1 Audio play() rejection shows a "previous session crashed" banner
- Steps: play through several fights/nodes (errors logged 11:36:28, 11:37:52 on the map), then reload.
- Expected: no crash banner; nothing crashed.
- Actual: top banner "previous session crashed - view / copy report"; report says unhandled-rejection "The play() request was interrupted by a call to pause()".
- How often: errors twice in 15 minutes; banner on the next reload. SEEN shots/043, 044, log.jsonl 11:36:28.
- Note: headless Chromium may trigger it more than a phone; GUESS.
