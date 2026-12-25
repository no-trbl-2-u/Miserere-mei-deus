# Bugs
1. Barnacle card text is placeholder: "This effect — minor for now." (shot 036). Steps: let the Quay-Crab's barnacle enter deck, tap the card. Always (1/1). No page error. SEEN.
3. DEAD HAND (Harbour Steps, Coralback L4). Steps: let the crab's ward add Barnacles. Expected: dead cards leave the hand. Actual: they returned to hand on APPLY and stayed at end of turn until the hand was 7 Barnacles and no real card came. END still worked and the crab still attacked (VITAE 157 to 150), so it may not be a hard lock; I closed and reopened the app. Once (retry avoided it). Shots 064-068. No page error seen. Severity 4. Fix: discard Barnacles at end of turn or let SCRAP take them. SEEN.
2. "drag a card onto SCRAP for Conviction" is shown but no SCRAP target is visible anywhere. SEEN (033, 063). Sev 3.
4. Banked dice wrap onto a second row over the board (066). Sev 2.
5. After closing and reopening, a banner says "previous session crashed" (069); report (070) shows an unhandled rejection "play() request was interrupted by a call to pause()". The game had not crashed. SEEN. Sev 2.
