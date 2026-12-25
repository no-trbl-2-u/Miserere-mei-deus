# UX

## U1 (sev 3) A release with no matching die plays the card at once, no confirm
- Screen: combat. Expected: card stages, APPLY to commit. Happened: Ward and Siphon played FREE on release (log 2026-12-25 ~16:5x). Sometimes it stages with "APPLY - FREE" instead (Blow with an off-colour-capable die on the tray), so the rule is not predictable.
- Fix: always stage and ask.

## U2 (sev 2) Hand fan overlaps and reorders; a drag can take the neighbour card
- Screen: combat, hand of 5-6. Expected: drag the card I see. Happened: a drag aimed inside one card's area played another (Draw the Fever instead of Word; Ward instead of Blow). Partly my driver aiming by rectangle; the fan leaves narrow visible strips. Fix: wider spacing or lift on touch before drag.

## U3 (sev 2) Card long-press gives no help
- Screen: combat. Expected: held card shows both FREE and PAID text. Happened: nothing changed while held (shots/013). PAID/FREE split only visible after staging.

## Delight
- Opening cutscene and the Crossroads scene: strong writing, each node has a reason to exist. Quay-Crab death line is good.

## U4 (sev 3) Momentum meter is unreadable
- Screen: combat, row under the dice. Expected: to see which colour comes next. Happened: pips with a lightning, a star and a heart; playing purple/red/blue paid cards did not move it as I predicted; "MOMENTUM BROKEN" appears with no explanation. Fix: show the next colour.

## U5 (sev 2) The Open Hand's price is not obvious
- Long-press says it heals the foe; the only payoff is a burst "when the clock runs out". As a signature on turn 1 it reads like a trap.
