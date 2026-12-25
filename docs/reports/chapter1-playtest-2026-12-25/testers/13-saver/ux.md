# UX

1. Screen: combat. Expected: dragging the visible card plays that card. Happened: fanned cards overlap; dragging at a card's apparent position staged or free-played a neighbour (turn 2: meant Siphon/Word, Rose Wrap entered play). Severity 3. Shot: shots/023-fight1-turn2.webp; log 2026-12-25 fight 1. Fix: spread hand or require confirm for cards with no die match.
2. Screen: combat. Expected: a free play needs a confirm like a die play. Happened: with no matching die, the drag plays at once. Severity 2. Fix: keep the APPLY step.
3. Delight: LEECH popup explains stacking clearly (shots/021-fight1-status.webp).
4. Screen: combat, "drag a card onto SCRAP for Conviction". Expected: a SCRAP target visible. Happened: none visible at rest; dragging a card to the Conviction box PLAYED it (Rose Wrap, fight 2). Severity 3. Fix: draw a persistent SCRAP zone.
5. Screen: combat intent "BARNACLE 1 if WARD holds". Expected: clear whether guarding prevents or causes the Barnacle. Happened: unclear; tapping the skull intent icon opens nothing. Severity 2. Shot: shots/035-fight2-turn3.webp. Fix: tap-to-explain intent.
6. Screen: combat, signature bird button (bottom-left of foe). Expected: a tap shows what it does before spending 4 Conviction. Happened: one tap spent it at once, and the foe's VITAE went 29 to 35 (MERCY heals the foe first, explained only in the status popup). Severity 3. Shots: shots/038-fight2-signature.webp, 039. Fix: preview + confirm.
7. Screen: combat momentum wheel. Expected per the info card ("each right colour lights the next node"): heart die + body die + mind die on three cards surges. Happened: wheel stayed "no momentum" after Word+heart, Blow+body, Ward+mind (fight 4 turn 1). GUESS: the card's colour counts, not the die's; the screen does not say so. Severity 3. Shot: shots/058-fight4-surge.webp. Fix: say "card colour" in the popup, mark card colour.
8. Update to 7: the wheel moved only after a red card (Draw the Fever); grey cards never light it (SEEN, fight 4 turn 3 wheel). Also Rose Wrap (drains own VITAE) entered play by accident 3 times through hand overlap.
9. Delight: "Mercy pays: Blow becomes Blow+" and the Spare/Finish choice (shots/075, 076); the damage-by-card table is very clear.
10. Screen: Spare/Finish. Expected: some hint of what each pays. Happened: no hint. Severity 1. GUESS that Finish pays a card reward.
11. Screen: combat vs Net-Mender. LEECH status disappeared between turns with no visible message (leech 10t/10 gone, shots/083; again turn after leech 6t/6). Expected: a line saying the foe cleansed it. Severity 2. GUESS: the foe's mend move.
12. Delight: the town shop, anvil dice faces (boon/mana/miss) and greyed Rest "your VITAE is already full" are clear (shots town-*).
13. Screen: blacksmith. Expected: what HONE/TEMPER change on which die. Happened: "MISS face -> MANA" needs HEART/BODY/MIND/WILD tab to be noticed. Severity 1.
14. Screen: hazard. 60-75 s timer while the player is still learning the rules; a die that does not match colour gives no message. Severity 3. (My first failed die drags on the first hazard were partly aim error: on the second hazard a die attached.) Shots: hazard-*. Fix: message on a refused die; no timer on a first hazard.
15. Screen: hazard intro. "Your stats unlock nothing here" reads as an error. Severity 1.
16. Screen: combat vs Coralback, hand of 6 Barnacle cards ("utility", no text). Expected: a way to see what they do and clear them. Happened: nothing on screen explains; no SCRAP target visible. Severity 3. Shot: fight10-barnacle-flood.
17. Screen: combat LOG (hidden under portrait button). The only place that says "a Barnacle cannot be played, spend a body die on a card to knock it off". The card says "utility"; trying to play it gives no on-screen refusal. Severity 4 (hand soft-locks; my VITAE fell 142 to 98 before I found it). Shot: shots fight10-log. Fix: put that sentence on the card and as a toast on refusal.
18. Screen: village REST. Expected: once-per-visit means once. Happened: stepping to the next node and back gives another rest. Severity 1 (lets money buy full health; fine for a saver).
19. Delight: defeat screen lists damage by card, and "what you carried is still yours" is clear (shots 163, 164).
20. Screen: hazard (Clifftop Chapel). Force 14/19 and escape -2 showed "0% OF THE GOAL". Expected: partial percent. Severity 2. Shot: hazard3-result. Negative escape ("DEBT") also unexplained. Cards with negative meters are easy to stage and cannot be taken back.

## 21. Banked stat points are easy to miss (severity 3)
- Screen: /character; map bottom bar.
- Expected: a clear prompt on level up.
- Happened: I reached level 6 with 5 unspent points. Only a small badge on a bottom icon.
- Shot: shots/284-quests-badge.webp
- Fix: prompt on level up, or badge with the count.

## 22. COMMIT on the level screen is below the fold (severity 3)
- Screen: ASCEND ("THE LEDGER OPENS").
- Expected: COMMIT visible after spending points.
- Happened: COMMIT and "keep deliberating" are off the visible area, no scroll cue, blank space above the nav. I thought the screen was broken and reloaded.
- Shot: shots/287-ascend-commit-button-invisible.webp, shots/290-ascend-commit-after-scroll.webp
- Fix: pin COMMIT, or show a scroll cue.

## 23. Stats are not explained (severity 2)
- Screen: ASCEND.
- Expected: one line per stat.
- Happened: only MAX VITAE changes; nothing says what HEART/BODY/MIND do.
- Shot: shots/285-ascend-screen.webp

## 24. "previous session crashed" after a reload (severity 2)
- Screen: any, after reload.
- Expected: no crash banner; nothing crashed.
- Happened: banner; report shows only "play() request was interrupted by a call to pause()" (audio). Headless build, so GUESS that real devices may differ.
- Shot: shots/288-crash-banner-after-reload.webp
- Fix: do not count a rejected audio play() as a crash.

## 25. Black roads west of the windmill did not respond (severity 2)
- Screen: /exploration.
- Expected: a preview, or a reason.
- Happened: taps on the dark nodes toward the ruined castle did nothing. GUESS: locked or not adjacent; I may also have mis-aimed. Not verified as a bug.
- Shot: shots/299-map-castle-roads.webp
- Fix: show a locked message.
