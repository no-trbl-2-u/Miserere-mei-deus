# Bugs



1. **VITAE refills after a won fight** (GUESS whether intended). Steps: end a fight below max, open the character tab. Expected per rules: VITAE stays. Actual: full. Seen 4 of 4 fights. shots/005, log.
2. **Swiping the card shop carousel leaves the village** (web build; sev 3). Steps: Harbour Town > SHOP > drag right on the card row a few times. Expected: previous card. Actual: two back navigations to /village then /exploration (log 12:12:19-12:12:23). The village did not reopen on arrival again: rest, anvil and remaining shop were lost. 1 time. May be a web-only artefact: GUESS.
3. **Hazard result says 0% of the goal with Force at 14 of 19** (sev 2). Clifftop Chapel: dice applied by dragging, Force bar 14/19, Escape -2/1, pressed CONFIRM, result 0%. Expected a partial percent or a line saying Escape below 0 zeroes it. 1 time. SEEN shots chapel-result.
4. **A cleared elite node fights again with the other elite** (GUESS: by design?). Lighthouse Path: beat The Wrecker there, walked back later, The Glass-Boy was waiting. 1 time. SEEN shots/encounter-glass-boy.
5. **Quest pays a duplicate of the weapon you wear** (sev 2). The Light He Saw paid Siphoning Blade after The Wrecker had already dropped Siphoning Blade. Reward page says "Wearing this takes off Siphoning Blade, which returns to the satchel." 1 time. SEEN shots/reward-duplicate-blade.
- Hazard dice (River Meadow): drag die onto a staged card, or tap die then card: die stays in the tray, "READY" count unchanged; tapping the card unstages it. 3 tries. SEEN shot river-meadow-fell-short and the hazard shots before it. Cause GUESS (game or web driver). Severity 3.
  - Update: at Manor Road drags worked when the die suited the card and landed on the card body. River Meadow failure is likely colour mismatch or my drop point (GUESS). The missing piece is feedback: a refused die gives no message. Severity 2.
- Note on the elite refight above: a rest screen said "The Glass-Boy is back at The Lighthouse Path", so elites return on rest by design. Not a bug.
