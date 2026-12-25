# F37: Barnacles can fill the hand until no real card is drawn; the fight cannot be finished

- Series: S1
- Where: fights against the Quay-Crab and Coralback (BARNACLE).
- What happens: Barnacles cannot be played or scrapped and stay in hand. Tester 15 reached seven Barnacles and no other card, Coralback at 14 of 93, own VITAE 150 of 170. END works; nothing else does. No flee or give-up button. The tester reopened the app.
- Testers: 1 locked (S1: 15, new to deckbuilders); pile-ups of four or more without a lock: 05, 14, 18, 22.
- Severity: 4
- Confidence: 75 that this is a true lock, not a misread.
- Cause (doc): the hand is 5 and refills to 5 each turn; a Barnacle "cannot be played or scrapped and holds a slot; it falls off when you spend a body die on a card" (docs/game-model.md, BARNACLE, `COMBAT_HAND_SIZE`). With five or more Barnacles no card is drawn, so no body die can be spent on a card, so no Barnacle can fall off. Only effects already in play (THORNS, LEECH) can still end the fight. The card itself explains none of this: its text is the placeholder of F23.
- Proof: [15 shot 068](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/15-new-to-deckbuilders/shots/068-combat-softlock-seven-barnacles.webp) (seven Barnacles, nothing else, five dice ready, END lit); [15 bugs.md](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/15-new-to-deckbuilders/bugs.md) item 3; [22 shot 076](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/d5502c6/docs/reports/chapter1-playtest-2026-12-25/testers/22-cards-and-shop/shots/076-fight4-barnacles-piling.webp).
- Against it: one tester, one fight. A still cannot prove that a later END would not have changed things (the foe might stop adding Barnacles, and Rose Wrap would have ticked). The tester did not know the body-die counter, which would have prevented the pile-up earlier.
