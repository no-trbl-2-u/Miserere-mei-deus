# Bugs

## "previous session crashed" banner after a plain reload
- Steps: play on the map for a while, reload the page.
- Expected: no crash notice.
- Actual: banner "previous session crashed - view / copy report"; report says unhandled-rejection "The play() request was interrupted by a call to pause()". Same page error appears 5 times in log.jsonl (17:03 on).
- How often: seen once as a banner; page error repeats.
- Screenshot: shots/128.
- Follow-on: Back from that report screen (history back) lands on /character-select, whose X does not close; closing and reopening the browser then Continue restores the run. SEEN log 17:1x.

## Hazard: Read the Wind powered CONVERT leaves the blank die blank
- Steps: Back Lanes hazard, stage Read the Wind, drop purple die, APPLY.
- Expected: the blank die becomes a usable die (card says CONVERT blank to mana, ALL when powered).
- Actual: die row still shows 1 blank, 1 ready, 1 spent. Seen once. GUESS: may convert only at a later step; screen gives no feedback.
- Screenshot: see log 17:5x.

## Quest step 2 pays a weapon already held
- Steps: take the Siphoning Blade from the Wrecker elite (to satchel), then reach the Lighthouse.
- Expected: a different reward, or no duplicate.
- Actual: "Payment for the Breakwater: Siphoning Blade" again. Seen once.
- Screenshot: shots/130-bug-duplicate-blade, shots/140-fight13-item.

Crash banner: seen a second time at 18:35 UTC after a reload on the map (SEEN log 18:35; no screenshot file).
