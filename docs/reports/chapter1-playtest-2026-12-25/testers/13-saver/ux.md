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
