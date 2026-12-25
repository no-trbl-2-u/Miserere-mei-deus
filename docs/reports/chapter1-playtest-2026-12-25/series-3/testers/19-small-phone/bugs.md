# Bugs
1. (Resolved, not a bug) Blow hit 5 instead of 3: Opening Blade "First DEAL +2" (inventory). Kept as UX note.
2. Fight 2, turn 3: Blow (die) under VULNERABLE 140% against WARD 10 left WARD 5 and took VITAE 57->50 (HOWTOPLAY: WARD soaks before VITAE). SEEN log, shots 048, 049. Possible intended mechanic; unexplained on screen.
3. Hazard: popup/detail opens from a drag (press-move) on a hand card (Sure Footing, Iron Grip) and the clock keeps running behind it. GUESS: drag threshold; observed with automated touch drag, not confirmed on a finger.
4. Max VITAE read 169 before the Brine-Widow fight and 164 right after it (map and character screen; no scar or rest in between). SEEN log ~17:36, map line "164/164". Cause unknown (GUESS: Ruby Signet +5 Heart not counted in max after victory or level-up).
5. A hand-card drag release played Rose Wrap+ on its FREE line with no APPLY (Brine-Widow 2nd fight), same as bug seen in fight 1 with Rose Wrap. Twice in ~15 fights. SEEN log, shot 016 (first time).
6. Crash notice after reload: "previous session crashed - unhandled-rejection: The play() request was interrupted by a call to pause()" (also page-errors at 17:51:11 and 17:54:23 in log.jsonl). Save intact. GUESS: audio play/pause race; web build only. shot 145.
7. After a long session (~75 min, village visit), map taps on any node gave no panel and no "No road" message; a reload/reopen + CONTINUE restored (see below). SEEN log 17:56-17:58.
8. Browser back from the crash report went to /character-select, where the close (X) does nothing; a New Game CONFIRM there would start a new run. SEEN log ~17:58. Exit needed reopen.
9. Mid-fight (Bilge-Stalker, Cliff Crossroads, ~18:09): card drags stopped staging anything (5 attempts, different cards/targets), screen looked unchanged; END still worked and the next turn resolved. SEEN log. GUESS: the layout had shifted up ~27px (IN PLAY row), causing drop-target mismatch.
10. Saint Beneath: under TANGLE, card drags did nothing for two turns with no message (3-4 tries); a slower, longer drag then showed "tangled, the next cards cannot use their FREE line, pay with a die". SEEN log ~19:05-19:06. Likely the same cause as bug 9 (GUESS).
11. Walled Manor village: tapping BLACKSMITH fired TAKE THE ROAD (buttons overlap at 360x740). SEEN log ~18:43, ux item 24.
