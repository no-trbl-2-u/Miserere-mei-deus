# Bugs

## "Previous session crashed" banner after reload
- Steps: in Harbour Town, leave village, reload the page.
- Expected: no crash banner. Actual: banner; report = unhandled-rejection "The play() request was interrupted by a call to pause()."
- How often: once (only reload tried). Screenshot: shots (bug-crash-banner, bug-crash-report). Page error: the line above.

## Hazard result shows 0% when one of two meters is empty
- Steps: Clifftop Chapel puzzle (Force 19, Escape 1), confirm with Force 11, Escape 0.
- Expected: a partial percentage. Actual: "FELL SHORT 0% OF THE GOAL". Once. Shot: result-chapel-zero. No page error. (GUESS: percent is the lower meter.)
