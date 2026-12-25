# Tuning notes
- Quay-Crab (level 2, 69 VITAE): never threatening, 158 -> 155 VITAE over about 8 rounds (fights.csv row 1). GUESS: long for so little risk.
- Turn with three blank dice (turn 4) left only free plays (SEEN, shot 018).
- Coralback (69) and Net-Mender (81): each 4 rounds, VITAE lost under 5 (fights.csv). The dove turns Conviction into a large delayed burst: Net-Mender went 68 to 11 in one foe turn. GUESS: too strong for act 1.
- Coralback level 4 (93 VITAE): dead in 3 rounds with 1 VITAE lost (fights.csv). The MERCY loop outscales the act.
- Glass-Boy elite (fights.csv row, 240 VITAE): died in 3 rounds to one MERCY burst (47 stored, 200% Vulnerable), 2 VITAE net lost. Too easy for an elite if the MERCY engine is in hand (SEEN shots 121-123).
- Bilge-Stalker L6 (fights.csv): Vulnerable stacked to 360% made a 16-stored MERCY burst do 145 (SEEN bilge-vuln360 shot, then foe 156 to 11). Vulnerable stacking is uncapped-looking and multiplies the burst; combo too strong for act 1 (GUESS).
- Hazards 3 of 3 failed (78%, 66%, 55%). My command latency counts against the 60 s timer, so the failure rate is partly an artifact of this driver; a human may do better (GUESS).
- Hazard 4 (Manor Road, 75 s): 53%, timer ran out. Learned: APPLY on a card locks it, tapping a staged card unstages it. None of this is explained on screen; with the driver latency 75 s is not enough to learn it.
- Half-Taken elite (L8, 264 VITAE): dead on turn 2, 0 damage taken. Vulnerable above 300% turns a 37-MERCY burst into 350+. Too easy (SEEN halftaken-pre-burst / kill shots).
