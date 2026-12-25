# Bugs

## B1 withdrawn (was "anvil purchases discarded")
Not a bug. On a later visit (Walled Manor) a hone persisted after TAKE THEM AND GO > PAY AND POCKET THEM (95 shillings, heart die 3 mana / 2 miss on revisit). The two earlier losses came from leaving by "LET THE COALS DIE" and by browser Back, which cancel the work. Filed as UX in ux.md.

## B2 "previous session crashed" banner after a plain page reload
- Steps: reload the page on the map (seen again on several later reloads). Actual: banner "previous session crashed", report: unhandled-rejection "The play() request was interrupted by a call to pause()". Expected: no crash banner. SEEN shots 054, 055.

## B3 (severity 4, GUESS that it is a bug) Quest step 1 could not be completed
- Steps: take the windmill quest, walk every open road on the Breakwater. Expected: a fishermen's camp to turn in at. Actual: none found; tapping the road toward the quest icon by the cave gives "This path is sealed. I will not say for how long." SEEN shot 079 and log 2026-12-25 about 13:46. Without step 1 the lighthouse shows "Bring: The Paid Key" (shot 068) and the chapter cannot advance (GUESS). Once, one save.
