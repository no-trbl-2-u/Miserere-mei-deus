# Bugs / mismatches (running)
- Doc mismatch (SEEN, shots/013): game-model says a run starts with no relic; the screen shows Suppliant's Ring worn and The Open Hand available from the first fight.
- Level-up screen (shots/041): the old character page stays behind the ledger and its text (ASCEND, XP) is in the accessibility/text layer; visually fine. Not confirmed as a player-visible bug.
- SEEN log 2026-12-25 Bilge-Stalker turn 1: red die dragged onto staged Blood for Blood then APPLY did not resolve the PAID line (foe 140 to 132, VITAE -1), die spent. Cause unclear (the screen text read APPLY FREE). Seen once. GUESS: the drag did not attach the die and the APPLY took the free line.
- Blood for Blood: PAID opens an X stepper under the staged card that defaults to 1 (shots fight-blood-x-stepper). I applied twice without seeing it and got DEAL 3 for a spent die. Expected: default to max or make the stepper prominent. Severity 3.
- SEEN: Reward card screen: tapping a card when the list is scrollable picks a different card (the list shifts after selection), Harbour Light Pier reward.
- Doc mismatch (SEEN shots/121): game-model says the Saint Beneath has 320 VITAE; the fight shows 640. The Wreckmaster shows level 9; game-model says level 8.
- Boss reward (SEEN shots/123): +1280 XP, level 9 to 16 at once. Expected: in line with other fights. Once. GUESS: intended or a share-table value; not confirmed as a bug.
