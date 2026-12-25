Title: Back and reload must not skip a fight or strand a cutscene
Summary: Back on the encounter screen walks past the fight and spends it for nothing, and a reload during a cutscene leaves a black screen with nothing to tap. Make Back mean Withdraw (or do nothing) on an encounter, and make a cutscene route resume or fall through to the map.
Kind: bug
Effort: small
Confidence: 65
Best picture: docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/009-bug-reload-intro-stuck.webp

Series: S1. Findings: F17, F18.

## Evidence

- [23 shot 009](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/009-bug-reload-intro-stuck.webp): "Nothing here. The road went on." on black, no control. 2 of 2 tries (intro, Gallows Crossroads).
- [23 shot 024](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/shots/024-map-gallows-revisit-no-fight.webp) and [bugs.md B2](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/b715c81/docs/reports/chapter1-playtest-2026-12-25/testers/23-breaker-reload/bugs.md): Back from "ENTER COMBAT / WITHDRAW" lands on the map on the battle node; the fight never comes back; XP 0/70.
- One tester (the breaker persona), clear pictures and steps.

- Update (097f0a8): tester 23 added four more: reload on the victory screen loses the card pick; on a hazard intro leaves a black screen and spends the hazard; on a treasure choice destroys it; mid-fight restarts the fight with the same deal, a free retry (F28). Tester 24: a sideways swipe acts as Back and drops a cutscene.

- Update (3100a6d): Back on the victory screen also loses the card pick; a village reload gives a dead screen; a reload after END can re-roll the opening hand. Softer than first reported: a fight dodged with Back comes back on a later visit (23).

- Update (d5502c6): closing and reopening on the victory screen rolls back the whole win; reload on a quest card gives a dead screen; Back mid-fight is a free retry.

- Update (7d625a3): reload on Spare/Finish loses the won fight; Back then Forward resets a hazard clock.

## The change

1. Encounter screen: intercept Back. Either ignore it or treat it as WITHDRAW with its normal cost. A battle node left this way stays unspent.
3. Reward, hazard intro and treasure screens: save "pending" state on entry and return to the same screen after a reload; never spend the node before the choice is made. Mid-fight reload: resume the turn, or reseed.
2. Cutscene route with no scene to show (after reload): resume the scene from saved page, or go straight to the map. Never render the empty line without a way out; at least a "Go on" button.

## Risk

Low. Intercepting Back can trap a player if WITHDRAW is ever unavailable; keep one exit.

## Measure

Tester 23's two step lists, before and after: fight still there after Back (yes/no); screen after reload has a tappable control (yes/no).

## What would prove it wrong

On the phone builds the system back gesture is already blocked on these screens and an app restart mid-cutscene resumes cleanly. Then this is web-only and drops to a low rank.
