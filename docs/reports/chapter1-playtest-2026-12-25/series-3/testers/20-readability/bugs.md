# Bugs

1. **Raised Stakes card face clips "CONVICTION"** (reward screen). Steps: win fight 1, reward offer. Expected full word. Got "CONVICTIO 3. EXILE". Seen once. shots/032.
2. **Keyword panel cut off behind card preview** (reward long-press on Collect the Debt). LEECH text ends mid-sentence; rest hidden. Once (every long-press likely, GUESS). shots/035.
3. **"BARNACLE 1 if WARD holds" overlapped by foe intent badge** (combat). Happened 2 turns of fight 1. shots/025.
4. **Barnacle card face reads "utility"** instead of its effect. Every time seen. shots/026.
5. **Barnacle (unplayable card) can be staged and a die dropped on it** with APPLY shown greyed; hint offers nothing. shots/029.
6. **Card preview hides keyword text** again (Shield Bash: DISCARD text cut). Every preview with 2 keywords (2 of 2 seen). shots/054.
7. **SCRAP hint and momentum pips drawn over the foe art** / board (combat). shots/050.
8. **Shield Bash resolves FREE on release** (no staging), unlike other cards, although a usable die is on the table; then "no staged card can take this die". 2 of 2 tries. log 16:59:46Z and next turn. shots/061.
9. **Tangled notice truncated and contradicted** (Net-Mender). Red "Tangled: the next cards ..." cut off with "..." under the staged card, while the hint says "no die matches your hand - APPLY FREE still works". Once. shots/078. Severity 4.
10. **TANGLE popup says "intensity 1 · 0 turns left"** while it is active. shots/077.
11. **Hazard hand is cut off at the bottom of the screen** (The Wreck, 390x844): cards run past y=844, CONFIRM sits on top of the right-hand card, card names break as "UNBRO/KEN ...", "HEADL/ONG ...", "WAYF/RER'S". shots/123, 124. Severity 4.
12. **Hazard play area: overflow cards float over the board** (Headlong Dive, Wayfarer's Tithe drawn on top of the play area and of the footer text). shots/126 log ~17:26Z.
13. **Shield Bash resolves FREE on release** confirmed 4 of 4.
14. **"previous session crashed" banner after a reload**; report: unhandled-rejection, "The play() request was interrupted by a call to pause()". The same page error fired at 17:32, 17:33, 17:38, 17:39, 17:43Z during map and combat. shots/150. Severity 3.
15. (Withdrawn: the taps were "No road" toasts; the toast fades before 1.5 s.)
16. **Cache: tapping the second TAKE (goods) granted the card instead** (High Pass, "TAKE A CARD: Draw the Fever"). Driver `tap "TAKE" 2`; could be my index (GUESS). log ~17:53Z.
(Update to 16: at the Old Watchtower cache, tapping the second TAKE by position gave the goods correctly, so 16 was most likely my index error. SEEN log 18:57Z.)
(Note on my earlier "stuck" report: the roads to the Moored Ship and Long Pier left from the Wreck node. I had not seen them on screen before and did not go back to look. My miss, not a game bug.)
- Reload on the quest accept screen (The Light He Saw, after LEAVE) shows a black page "No one is waiting here." in ~9px dim grey, with no button. SEEN log 19:25Z, once (my reload). Recovery below.
(Correction to the earlier "stuck" verdict: not a blocker. The Camp was reachable through the Wreck, the Moored Ship and the sea cave.)
