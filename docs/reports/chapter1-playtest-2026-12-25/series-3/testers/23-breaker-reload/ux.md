# UX (tester 23)

- [2] Double-tap TAKE CARD: card taken once (good), second tap falls through to the footer and opens Settings. Expected: tap swallowed. Fix: ignore input for ~300 ms after a modal closes.
- [2] Combat: dragging a free-line card (Rose Wrap) toward the Conviction chip played it at once. No staging, no undo. Fix: always stage, or show the SCRAP zone as a fixed target.
- [2] Combat: momentum row unclear with grey "any" cards; no visible rule for which card counts as heart/body/mind without long-press. "MOMENTUM BROKEN" appears with no cause named.
- [1] Map quest tracker cuts text mid-word ("Ann Greave's brot...").
- Delight: reload mid-fight says "The fight begins again. What was done before is undone." and deals the same dice and hand. Honest, no reroll scum.
- [3] Mid-fight close or reload restarts the fight at full pre-fight VITAE with the same dice (shot 063). No penalty: a bad turn can be replayed with other choices until it goes well. Fix: resume the saved turn, or count the restart.
- Delight: closing the app mid-travel and pressing CONTINUE restored the arrival scene and the fight (shots 058-060).
- [3] Combat: releasing a card sometimes plays its FREE line at once instead of staging it (seen with Siphon, Draw the Fever, Rose Wrap, Word), even with a matching die on the table. No undo. Overlapping fanned cards make it easy to grab the wrong one. Fix: always stage on release.
- [2] Village: "previous session crashed" banner with a raw audio error (play() interrupted by pause()) after a reload. Expected: silent. Shot 124/125. Fix: swallow play() rejections.
- [3] Hazard puzzle: 60 s timer covers reading five card faces, staging and dice. One round only. Ran out at 66% with a wild die unspent (shots 128-129). Fix: pause timer until first card is staged, or no timer on story nodes.
- [2] Hazard: dragging a die onto a staged card often did nothing (2 of 3 drags), no feedback. GUESS: drop target smaller than the card.
- Delight: reload with a level-up point staged but not committed keeps the level and the unspent point (shot 136).
- [2] Combat: "only a BODY or WILD die can power Blood for Blood" shown on a wrong die (shot wrong-card-body-die-msg). Delight: says exactly why.
- [2] Reload on the "Spare / Finish" prompt restarts the whole elite fight (240 HP) instead of reopening the prompt (shots 144-145). The win is discarded.
- [1] Memoir chronicle repeats "a foe falls." under every kill: filler. Quest tracker tap opens Memoir, not the map target.
- [3] Hazard (Clifftop Chapel): free card lines apply on staging and can be negative (Escape -3); cards cannot be unstaged; result reads "0% OF THE GOAL" with Force 12/19; failing still pays +15 XP and two potions (shot 149). Expected: undo before CONFIRM, and a clear fail reason.
- [3] Hazard: APPLY on a staged card locks it with no die, and a locked card refuses dice. APPLY reads as "confirm my die", so dice end unspent (Manor Road, 3 dice unused). Fix: label it "PLAY FREE", allow a die on a locked card.
- Delight: smithy exit shows an itemised receipt (3 honed, Forfeit Strike+, -14).
