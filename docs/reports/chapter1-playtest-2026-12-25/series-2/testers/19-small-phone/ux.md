# UX (360x740)

| # | Screen | Expected | What happened | Sev | Shot | Fix |
|---|---|---|---|---|---|---|
| 1 | Fight hand | card names readable | 5-6 cards overlap; names cut ("Draw t", "Barnac", "Sipho"); PAID text covered | 3 | 016, 026 | fan less, smaller art, or scroll; put name on the exposed edge |
| 2 | Fight intent | learn what the foe will do | icon only; tap and hold give no name or explanation | 2 | 017, 018 | popup on tap like the status chips |
| 3 | Fight, turn 4 | know why a die is gone | 3 dice shown, no placeholder for the SEIZED one | 2 | 026 | greyed, locked die in its slot |
| 4 | Fight hints | clear hint | hint text drawn over art and footer ("unusable dice are discarded" on the VITAE bar) | 2 | 020 | one hint slot with a background |
| 5 | Fight | finger-size button | APPLY is 112x27px | 2 | 019 | at least 44px tall |
| 6 | Map | tappable nodes | node targets 28x28px, many close together; full map is very small | 2 | 009 | 44px hit area |
| 7 | Map first visit | see the map | place text covers the top half until tapped; no close hint | 2 | 008 | a close mark |
| 8 | Node panel | read the description | cut to 2 lines with "..." | 2 | gallows panel (log) | grow the panel |
| 9 | Reward | see cards on arrival | the 3 cards are below the fold; only their tops show | 2 | 030 | shorter victory art and text |

## Delights
- Character select and cutscenes fit 360px cleanly; art is strong.
- WARD chip popup: plain words plus the counter (023).
- Victory line written for the foe.
| 10 | Fight | pick the card I touch | cards overlap; drag from a card's visible middle often picks its neighbour (3 wrong cards in 2 fights) | 3 | 016, 037 | wider exposed edge; confirm before a die lands |
| 11 | Fight signature | read what The Open Hand does, then choose | one tap casts it: no description, no confirm; foe healed 44 to 51 (the MERCY chip explains it afterwards) | 3 | 056, 057 | first tap explains, second casts |
| 12 | Reward | read card text | three 110px cards, rules text about 6-7px tall | 3 | 060 | tap to enlarge, or one card per row |
| 13 | Victory then map | level-up point offered | LEVEL 2 banner not tappable to a stat screen; the point hides under the pilgrim tab (ASCEND) with no map badge | 3 | 073, 076 | open the ledger after the win, or badge the tab |
| 14 | Ledger (level up) | COMMIT visible | below the fold at 360x740 | 2 | 077, 078 | tighten stat rows or pin COMMIT |
| 15 | Fight, mercy | keep context | (delight) Spare / Finish prompt is clear and fits |  | 070 | |
| 16 | Fight | SCRAP target visible when the hint says "drag a card onto SCRAP" | no SCRAP zone or label on screen at 360x740; dragging just played the card | 4 | 097, 098 | show a fixed SCRAP slot |
| 17 | Fight turn 1 | some die to use | 4 of 4 dice missed (seen once in 6 fights) | 2 | 097 | guarantee one live die on turn 1 |
| 18 | Map | current zoom shows neighbours | after tabs/fights the map re-frames; the recenter button zooms in, which helps a lot; default zoom is too far for 360px | 2 | 009, 093 | open the map at the recenter zoom |
| 19 | Hazard | time to read | 60s clock starts on a screen with 4 cards of 70px and unlabelled card colours; could not read text in time | 3 | 122, 123 | pause until first card move, or longer on first hazard |
| 20 | Map | tap reads a node | tapping a visited neighbour moves at once, with no panel | 3 | log 2026-12-25 | confirm like new nodes |
| 21 | Hazard result | percent reflects progress | Force 17 of 19 but Escape below 0 reads "0% OF THE GOAL"; 12 VITAE lost and 5 max VITAE scarred | 3 | chapel-zero-percent | show each meter's share |
| 22 | Hazard | understand debt | cards with negative numbers (Turn the Stones, Wayfarer's Tithe) and "DEBT" appear with no explanation, on a 60s clock | 3 | 124, chapel | explain before the timer |
| 23 | Quest screen at lighthouse | shows the current step | shows next step "The Paid Key" with a reward, but the log still says "The Boat on the Rocks" and nothing was paid | 3 | 133 | only show a step that can be done; say "find the fishermen first" |
| 24 | Map | find the quest goal | no marker or direction for "the fishermen's camp"; I walked the wrong way for about 15 minutes | 4 | 134 | mark the objective node or name a direction |
| 25 | Map | tell roads apart | open, walked and sealed roads differ only by line shade; a sealed node answers "This path is sealed. I will not say for how long." with no cause | 4 | log 12:4x | name the condition that opens it |
| 26 | Chronicle | a record of the run | every entry reads "a foe falls." | 1 | 075 | write one line per foe |
| 27 | Map | see which nodes are next to me | a road passes close under the player and under a spur node; the node it reaches is off screen; I judged the run stuck twice | 4 | log 2026-12-25 | highlight neighbours; end roads visibly on their nodes; allow zoom out |
| 28 | Boss fight | keep a playable hand | 7 Barnacles, only END usable; won by passive damage | 4 | boss-allbarnacle | cap Barnacles in hand below hand size |
| 29 | Boss fight | (delight) thorns payoff | the boss's big hit took about 150 of its own VITAE through thorns |  | log | |
| 30 | Turn-in | (delight) payment screen | Scavenger's Coat screen says what comes off before you choose |  | log | |
| 31 | Map, walking back | travel home quickly | turn-in after the boss took about 10 one-hop taps and map drags | 3 | log 13:40 | tap a walked node to walk the whole path |

