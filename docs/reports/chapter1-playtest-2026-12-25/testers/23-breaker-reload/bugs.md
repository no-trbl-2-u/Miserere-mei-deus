# Bugs

## B1. Reload during the intro cutscene: dead screen (severity 4). SEEN
- Steps: New game, Confirm, on cutscene page "1 of 9" reload the page.
- Expected: cutscene resumes or the map shows.
- Actual: black screen "Nothing here. The road went on." with nothing to tap. Tap and wait do nothing. Back shows the map; forward returns to the dead screen; reopen + Continue gets to the map. The rest of the 9-page intro is lost.
- How often: 1/1. Shot: shots/009-bug-reload-intro-stuck.webp. log.jsonl 2026-12-25T08:50:25Z (reload). No page error.

## B2. Back on the encounter screen dodges the fight (severity 4). SEEN
- Steps: travel to a battle node, reach "ENTER COMBAT / WITHDRAW", press browser/system Back.
- Expected: stay in the encounter, or Back = Withdraw with its cost.
- Actual: map, character standing on the battle node, can walk to the next node and leave the fight behind (shots 020, 021, 022). 
- How often: 1/1 (Quay-Crab at Gallows Crossroads). No page error.

B1 also happens on a node arrival cutscene (Gallows Crossroads, shot 019): 2/2.
Follow-up on B2: travelling back to the Gallows Crossroads later gave no fight; XP stayed 0/70. The encounter is consumed for free. SEEN (log 08:53-08:55, shot 024).
