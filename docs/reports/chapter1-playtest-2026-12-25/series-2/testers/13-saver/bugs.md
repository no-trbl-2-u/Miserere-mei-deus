# Bugs

## "Previous session crashed" banner after reload
- Steps: in Harbour Town, leave village, reload the page.
- Expected: no crash banner. Actual: banner; report = unhandled-rejection "The play() request was interrupted by a call to pause()."
- How often: once (only reload tried). Screenshot: shots (bug-crash-banner, bug-crash-report). Page error: the line above.

## Hazard result shows 0% when one of two meters is empty
- Steps: Clifftop Chapel puzzle (Force 19, Escape 1), confirm with Force 11, Escape 0.
- Expected: a partial percentage. Actual: "FELL SHORT 0% OF THE GOAL". Once. Shot: result-chapel-zero. No page error. (GUESS: percent is the lower meter.)

## Map taps dead after cache + level-up
Steps: clear harbour quay cache (TAKE THE GOODS), ascend on character tab, return to map. Expected: tapping a neighbour moves. Actual: taps and pinch did nothing; map stayed zoomed out; satchel tiles still listed below the screen. Page reload fixed it. How often: 1 of 1. Screenshot: shots/135-map-after-cache.webp. Page error: none in log.

## Boss soft-lock: full hand of Barnacles
Steps: Saint Beneath, hold Barnacles; by about turn 12 all 6 hand slots are Barnacles. Expected: some way to act or clear them. Actual: no card playable, nothing to spend a body die on, scrap not allowed; only END remains. How often: 1 of 1 boss attempt. Screenshot: shots/145-barnacle-softlock.webp. Page error: none seen. Severity 4.
