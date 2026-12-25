# Bugs

## "Previous session crashed" banner after reload
- Steps: in Harbour Town, leave village, reload the page.
- Expected: no crash banner. Actual: banner; report = unhandled-rejection "The play() request was interrupted by a call to pause()."
- How often: once (only reload tried). Screenshot: shots (bug-crash-banner, bug-crash-report). Page error: the line above.
