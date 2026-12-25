# UX
1. (sev 2) Combat: hand cards overlap heavily; a drag from a card's centre can grab its neighbour (SEEN: log 2026-12-25T16:45, Ward drag staged Blow). Expected: the card under the finger. Fix: fan spacing or raise on touch.
2. (sev 3) Combat: with no die matching, dragging a card up plays its FREE line immediately; dragging toward SCRAP did the same, so I never scrapped (SEEN: Siphon drag to the left, 16:4x). No visible SCRAP target in the idle board (shots/011). Fix: show the SCRAP drop zone always.
4. (sev 2) Combat: drag of a free line near an overlapping card can take the neighbour; twice the card I meant stayed in hand (SEEN log).
3. (sev 2) Map: tapping a node two hops away says only "No road reaches this from where you stand" (delight: says why).
5. (sev 2) Level-up screen: HEART/BODY/MIND show no effect text; the pick is blind (shots/023). Fix: one line per stat saying what it changes.
Delight: the hazard puzzle is tight and readable; drawing a card mid-puzzle solved it exactly.
6. (sev 2) Rest upgrade screen: the HOLD button needs a long press; a tap does nothing and nothing says to hold (label alone). Fix: hint "press and hold" or a fill bar on tap.
7. (sev 2) Smith: every single HONE/TEMPER opens a full-screen "THE EDGE TAKES" modal; 11 upgrades = 11 extra taps (shots/044). Fix: inline toast, no modal.
8. (sev 1) Shop gear carousel: items reachable only by tapping the side card; horizontal drag sometimes does nothing, once left the shop (SEEN log ~18:0x).
9. (sev 3) Hazard: a staged card does nothing until its own small APPLY button is tapped; with 60s clock I had several pending and lost (shots/048). Clock runs "as it stands" without them. Fix: apply on stage/die drop, or count staged cards at timeout.
10. (sev 3) Hazard: tapping a card APPLY with no die locks the card at its FREE value for good; dice stay unused with no undo (switchbacks, shots/switchbacks-result). Fix: allow dropping a die on a locked card before CONFIRM, or confirm "apply without die?".
11. (sev 3) Spare reward: "Mercy pays: Crack the Armour+ becomes Don the Brambles" — the card is replaced without asking (shots/spare-transforms-crack). My main card gone. Fix: offer accept/decline.
12. (sev 3) Map: quest says "turn in at The Keep Gate" but nothing on screen shows where that is or which road leads there; nodes have no labels until tapped, many taps give only "No road reaches this" or nothing. About 20 minutes lost retracing (SEEN log 18:25-18:38). Fix: quest marker/arrow on the map; tap tracker to centre on target.
13. (sev 3) Hazard: timer (60s) keeps running while dice drags fail to attach; River Meadow ended at 22% mid-placement (-10 VITAE, scar -7 max). Fix: pause the clock during a drag, or give more time. SEEN shots/ (river meadow time ran out).
- delight: a failed hazard with "Nothing lost" still pays; die conjuring made a 3-dice roll feel like a puzzle. SEEN shots/059.
- delight: card buys at 6 and removals escalating 20/25 are clear. But Rest costs more than the change the shop leaves; no hint before spending.
- delight: quest reward screen shows the relic, the effect and Wear it now; instant. SEEN shots/096.
14. (sev 3) Map: walking back is one road per tap ("Walked already. Not next to you"). Crossing the map took over 10 taps each way (shots/066-093, 103-113). Fix: auto-walk along cleared roads.
15. (sev 2) Boss: Barnacle cards filled the hand as "utility" with no text saying what playing one does (shots/098-102 fight). Fix: one rules line on the card.
16. (sev 2) Sacrifice X: stepper starts at 1 and needs 11 taps to reach 12 (shots/094). Fix: MAX button.
- delight: the Chapter 1 ending scenes and the "Move to The Charcoal Wood?" choice close the chapter cleanly. SEEN shots/119-120.
