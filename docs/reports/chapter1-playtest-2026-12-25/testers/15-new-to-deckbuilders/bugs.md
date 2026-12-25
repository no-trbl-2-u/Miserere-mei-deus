# Bugs
1. Barnacle card text is placeholder: "This effect — minor for now." (shot 036). Steps: let the Quay-Crab's barnacle enter deck, tap the card. Always (1/1). No page error. SEEN.
2. Deck tab lists Blow as "Deal 5 VITAE" (010) but card face says DEAL 3 / no die 1 (021). Possibly weapon bonus, not explained. SEEN, cause GUESS.
3. SOFTLOCK (Harbour Steps, Coralback L4). Barnacle cards are unplayable and are not discarded at end of turn: APPLY returns them to hand (068). Hand reached 7 Barnacles, draw stopped bringing real cards, crab at 14/93 could not be damaged. No flee/surrender button. SEEN (064-068, log). Severity 4. Fix: discard Barnacles at end of turn, or let SCRAP take them.
4. "drag a card onto SCRAP for Conviction" is shown but no SCRAP target is visible anywhere. SEEN (033, 063). Sev 3.
5. Banked dice wrap onto a second row over the board (066). Sev 2.
6. After closing and reopening, a banner says "previous session crashed" (069); report (070) shows an unhandled rejection "play() request was interrupted by a call to pause()". The game had not crashed. SEEN. Sev 2.
