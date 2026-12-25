# UX

| # | screen | expected | happened | sev | shot | fix |
|---|---|---|---|---|---|---|
| 1 | fight | signature asks or shows what it does | one tap on the round icon cast The Open Hand (ate 4 Conviction, healed foe 57 to 64) | 3 | 037 | show text and confirm |
| 2 | fight | unplayable Curse says so | Barnacle stages with APPLY FREE; APPLY silently returns it | 2 | 039, 040 | no APPLY; "cannot be played" line |
| 3 | prelude/victory | double tap is absorbed | taps fall through to the next screen | 3 | 021, 050 | input lock ~300ms on screen change |
| 4 | victory | TAKE CARD visible | below the fold; must scroll | 2 | 046, 049 | pin buttons |
| 5 | fight card popup | "ANY/WILD" on one line | wraps as ANY/WIL D | 1 | 021 | widen label |
| 6 | bottom nav | icons named | six icons, no labels; one (third) does nothing from character tab | 2 | 013 | labels |
| 7 | WARD gloss | duration clear | says "0 turns left" while WARD is up (SEEN log, long press) | 1 | - | hide turns for WARD |

Liked: miss die refused on a card; staged card swaps cleanly; "no die matches your hand" line.

| 8 | fight | face shows both FREE and PAID | face prints only PAID; FREE value only in the popup; my free Blow did 1, face said 3 | 2 | 058 | show both lines |
| 9 | fight | dragging a die that cannot fit says why | hand cards overlap; a drag near the edge grabs the neighbour card (played Fever FREE by mistake) | 3 | 064 | wider spacing, confirm FREE when a matching die is free |
| 10 | prelude | WITHDRAW explained | returns to the previous node with no notice | 1 | 054 | one line |
| 11 | fight | a die the card refuses does nothing | the button still reads APPLY FREE; pressing it (by habit) plays the card free | 3 | 064 | after a refused die, keep APPLY disabled or label the refusal |
| 12 | fight | dragging a card shows an APPLY step | a card with no matching die plays FREE at once on drag (Rose Wrap lost its PAID this way) | 3 | 090 | always stage; confirm |
| 13 | fight | RADIANCE says it may do nothing | Dawn Bulwark PAID at full VITAE: foe barely moved (heal 0 so hit 0), no warning | 3 | 090 | show "0: you are at full VITAE" on the card |
| 14 | hazard | time to learn the puzzle | 60 s clock, first ever hazard: card roles (colour, costs, dice) not explained; wrong card staged via overlapping hit areas | 3 | 131-134 | no clock on first hazard; wider fan |
| 15 | hazard | fell short has a real price | -1 VITAE, +5 XP, a potion: failing costs nothing | 1 | 134 | - |
| 16 | map | non-adjacent node says why | tapping a node that is not a neighbour does nothing, no panel; hard to tell which nodes are reachable | 3 | 105,136 | highlight reachable nodes |
| 17 | map | REST panel | unreachable Moored Ship panel stayed up with TRAVEL HERE and tapping other nodes did not change it | 2 | - | close on other tap |
| 18 | map | quest points to reachable nodes | the lighthouse road has no hint; found only by tapping nodes until one opened (several minutes) | 4 | 105 | mark reachable nodes; quest marker |
| 19 | map | tapping a visited neighbour asks first | moved at once; reading a far node does nothing | 2 | - | - |
| 20 | hazard | rules of dice on cards shown | after a card is LOCKED it takes no die; APPLY is a second step that is easy to miss; 3 hazards, 3 failures from interface, not choices | 3 | log | allow die-after-apply or say LOCKED means no die; no timer until learned |
21. Map after the Walled Manor | a dead-end branch says so or the quest points the way | nothing marks which way is new; I read nodes one tap at a time and non-adjacent taps give no feedback | 3 | - | highlight adjacent nodes
22. Delight: pinch zoom-out shows the whole travelled map at once.
23. Combat, staging | staging a second card replaces or clearly queues the first | two cards sit staged side by side with two APPLY buttons; the die went to neither on the first try | 2 | shots none | allow one staged card, or label which die goes where
24. Delight: a wrong die says why ("only a MIND or WILD die can power Dawn Bulwark").
25. Mercy summary "Damage by card" | lists thorns from Rose Wrap, my main damage | lists Fever, Blow, Bulwark, Word only; "Direct damage 139" with no thorns line | 2 | - | add a thorns/global row
26. Hazard with four cards | the two pink-arrow cards say what die they want | Iron Grip and Dead-Man Haul refuse the blue die with no message; the APPLY button stays | 3 | - | name the die on the card, or say why it refused
27. Hazard failure | cost is readable | +13 XP and a potion for failing, -4 VITAE; failing is the better deal than the time it takes | 2 | - | raise the cost or drop the potion
28. Momentum rule | the wheel rule is shown when the wheel first matters | I learned HEART>BODY>MIND only at fight 16, by mis-tapping the momentum chip | 3 | - | show the help once at the first lit node
29. Staging a card | dragging picks the card under the finger | 3 times a drag staged the neighbour card (overlap), then needs an unstage tap | 3 | - | lift the card under the finger before the drag commits
30. Signature buttons | a label or confirm | icon only, casts at once, and the foe gained VITAE | 3 | shots/147 | show name and effect, confirm on first use
31. "The Paid Key: Ready to turn in" | the card or map says where | no destination anywhere; satchel flavour only; about 10 minutes of map walking to find the keep road | 4 | - | name the place on the quest card and mark its node
32. Non-adjacent node taps | feedback | nothing happens; on a dense map I tapped dozens of nodes to find which were neighbours | 3 | - | highlight reachable nodes
33. Hazard: a card with negative value (Turn the Stones) | cannot be staged by accident or can be removed | dragged in with the hand overlap and lowered my total | 2 | - | confirm or easy unstage
34. Story page (memoir > STORY) | a back or close control, or the bottom nav | neither; the tappable list was empty and I left with the browser back | 3 | log.jsonl 13:33 | add a back button and keep the nav
35. Camp revisit with quest "Ready to turn in" | the NPC who takes it says so, or nothing wrong to walk to | walked from the keep road to the camp (about 8 minutes and an elite fight) and nothing opened; the card names no person or place | 4 | log.jsonl 13:45-13:50 | name who and where on the card
36. Crash report view | a close/back button | none; the tappable list is COPY only; reload needed to leave | 3 | log.jsonl 14:08 | add close
37. Victory screen | a late END tap does nothing | a tap at the END button position (344,804) after the last blow selected the reward card Draw In | 2 | log.jsonl 14:21 | ignore taps for a moment after the screen changes
38. Map walking | backtracking is cheap | every hop is one tap at most one node away, non-neighbours ignore taps silently; over an hour of the run was walking | 4 | - | tap any visited node to travel there
39. Delight: the Story page | reads as a plain log | it retold the quest so well that it pointed me to the next step better than the quest card did | - | log.jsonl 13:33 | link it from the quest card
