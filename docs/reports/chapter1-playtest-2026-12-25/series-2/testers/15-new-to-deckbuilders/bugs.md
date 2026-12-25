# Bugs

## B1 withdrawn (was "anvil purchases discarded")
Not a bug. On a later visit (Walled Manor) a hone persisted after TAKE THEM AND GO > PAY AND POCKET THEM (95 shillings, heart die 3 mana / 2 miss on revisit). The two earlier losses came from leaving by "LET THE COALS DIE" and by browser Back, which cancel the work. Filed as UX in ux.md.

## B2 "previous session crashed" banner after a plain page reload
- Steps: reload the page on the map. Actual: banner "previous session crashed", report: unhandled-rejection "The play() request was interrupted by a call to pause()". Expected: no crash banner. SEEN shots 054, 055. Once.
