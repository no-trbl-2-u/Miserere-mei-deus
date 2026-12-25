# UX

Evidence tags: entries with no screenshot name are SEEN in play (times in log.jsonl), no screenshot cited, except the momentum "card colour" rule and the hazard "wrong colour" cause, which are GUESS.

- [sev 2] Combat: releasing a dragged card with no die playable plays it at once (no APPLY step), so a drag aimed at staging a card can spend it. Seen with Blow/Draw the Fever, turn 1. Fix: always require APPLY, or show a "release to play" ring.
- [sev 2] Combat: momentum row (heart > body > mind) did not advance after paid "any" cards (Word, Blow) although red then blue dice were used. The rule is not taught on screen. (log turn 2)
- [delight] Painted encounter and victory prose; LEECH ticking down the foe is satisfying.
- [sev 2] Combat hand: cards overlap so a touch on the middle of a fanned card often grabs the neighbour (and it may play at once). Seen twice. Fix: hit-test the topmost visible strip, or raise the touched card before dragging.
- [sev 2] Momentum chain reads the CARD colour, not the die: paying a Word ("any") with a mind die did nothing (row stayed heart+body). Screen only shows three coloured pips; I expected the die colour. (log: Net-Mender turn 5, shots/018). Fix: say "card colour" in the momentum tooltip.
- [sev 3] Fanned hand: a drag from the left edge of the hand grabbed Rose Wrap instead of Word and played it (release plays at once), costing VITAE each turn. No undo. Fix: require APPLY for any card with a VITAE cost.
- [sev 3] Rose Wrap (VITAE cost) played by misgrab three times over five fights; release-to-play with no confirm. Screenshot shots/024 area. Fix: confirm for VITAE-cost cards.
- [delight] Spare screen shows damage-by-card and best card; nice.
- [sev 1] HOLD button on the smith upgrade: a tap does nothing and there is no hint it must be long-pressed (label says HOLD only). Fix: add "press and hold" hint or a progress ring on touch.
- [delight] Village shop: buying/removing is clearly priced; refusals greyed.
- [sev 2] Map: no minimap or quest marker; finding the Fishermen's Camp is guesswork, and "No road reaches this" repeats on most taps. Fix: mark the quest node or show roads from the current node.
- [sev 3] Hazard: APPLY on a staged card locks it even when the die drag failed, with no undo. Cost me the pass (25/27). Fix: warn "no die on this card" or allow unlock before CONFIRM.
- [sev 3] Hazard: 60s clock with drag+drag+APPLY per card is tight; the card effects (reroll, draw) are explained nowhere on screen. 
- [delight] Fell-short still paid potions and lost nothing.
- [sev 3] Hazard: dropping a die on a staged card often does not register and nothing says why (wrong colour?). APPLY stays lit but does nothing (Back Lanes, shots backlanes-board). Die icons on cards and dice are hard to match at a glance.
- [sev 2] Hazard rules card can be tapped past by an ordinary screen tap, so the 60 s clock starts before reading.

## Saint Beneath defeat at full VITAE (SEEN, shots/130-saint-defeat-screen.webp; log 2026-12-25T18:40)
- Screen: combat, round ~61.
- Expected: a warning or a readable cause before a death from 188/188.
- Happened: tapped END with VITAE 188/188 shown, boss at 45; next screen "Defeat". Cause not named. GUESS: a timed or charged boss attack behind the intent icon.
- Severity: 4.
- Fix: show the lethal intent with its damage or countdown as text; name the killing blow on the Defeat screen.

## Inn once per visit, but a step out and back resets it (SEEN, shots/132-inn-price.webp)
- Screen: village rest. Severity 2.
- Expected: rest to full, or a limit that means something.
- Happened: "you have rested here this visit"; leaving to the next node and returning allows another. Four round trips to fill 188.
- Fix: one "sleep to full" at a priced total.

## Map: no way to jump back to a known inn or boss (SEEN, map screens)
- Severity 2. Zoomed map icons are too small to read; no legend. Fix: village and boss markers readable at all zooms; tap a walked node to travel there.

## Card removal refusal shows an internal id (SEEN, log 2026-12-25 shop)
- Text: "Refused: Cannot remove 'grey-ward': the deck is at its floor of 10 cards". Severity 2. Fix: use the card name; grey out REMOVE at the floor before payment is attempted.

## Update after attempt 3 (SEEN, shots/137-saint-defeat3.webp)
- All three boss deaths came on the 60th END (log.jsonl count). No round counter, countdown or cause was on any screen read. The limit itself is a GUESS; severity 4. Fix: show "round N of 60" and name it on the Defeat screen.
- [sev 3] SEEN: "tangled, the next cards cannot use their FREE line" appears only after a card is staged. Fix: show the state on the hand before the drag.
- [delight] SEEN: the boss defeat line and the damage-by-card table.
- [delight] SEEN: honing MISS faces at 3 shillings is a clear, cheap, felt upgrade (shots dated near 19:19).
