# Bugs

## "previous session crashed" banner after a plain reload
- Steps: play on the map for a while, reload the page.
- Expected: no crash notice.
- Actual: banner "previous session crashed - view / copy report"; report says unhandled-rejection "The play() request was interrupted by a call to pause()". Same page error appears 5 times in log.jsonl (17:03 on).
- How often: seen once as a banner; page error repeats.
- Screenshot: shots/128.
- Follow-on: Back from that report screen (history back) lands on /character-select, whose X does not close; closing and reopening the browser then Continue restores the run. SEEN log 17:1x.
