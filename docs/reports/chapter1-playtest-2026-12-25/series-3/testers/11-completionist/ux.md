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
