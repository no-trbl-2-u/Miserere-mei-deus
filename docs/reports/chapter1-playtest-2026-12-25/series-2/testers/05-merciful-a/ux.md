# UX log

| sev | screen | expected | happened | shot | fix |
|---|---|---|---|---|---|
| 2 | combat | visible SCRAP target | "drag a card onto SCRAP" text but no visible SCRAP zone at rest; 3 drops (footer, discard count, Conviction box) did not scrap (SEEN, log 11:3x) | 013 | label the drop zone permanently |
| 2 | combat | tapping the momentum chip area is safe | APPLY button and "no momentum" chip share y; a late APPLY tap opened the MOMENTUM modal (SEEN) | 015 | separate them |
| 2 | map | quest tracker not where node-panel BACK/TRAVEL sit | tracker occupies the same spot as BACK and TRAVEL HERE; a tap after the panel closed opens the memoir (SEEN twice) | 018 | move tracker or panel |
| 1 | map | nodes away from current are tappable for info | non-adjacent nodes do nothing, no feedback | 006 | show a read-only panel |

| 2 | combat | momentum chain HEART>BODY>MIND gives a GHOST die | chain showed two nodes lit, mind-die play did not surge and no reason was shown (SEEN fight 3 T2, shot 026) | 026 | say which colour broke it |
| 2 | combat | staging one card at a time | a second drag stages a second card with its own APPLY; easy to assign the die to the wrong card (SEEN fight 4 T3, shot 031) | 031 | allow one staged card, or label targets |
| 2 | combat | drag lands on the card I grab | cards overlap heavily; the visible left strip is 40px and a drag at y=600 grabbed the neighbour (SEEN fight 4 T2) | 030 | fan cards wider |
| 2 | level up | COMMIT visible | COMMIT sits below the fold, no scroll hint; accessibility dump reports it at a position where nothing is drawn (SEEN) | 039 | pin COMMIT to bottom |
| 3 | combat | a locked turn is readable before I try | with TANGLE and all dice MISS the hand looks playable; the reason only appears after staging a card (SEEN fight 6 T6, shot 042/043) | 043 | grey cards and show TANGLE count on the board |
| 2 | hazard | time to read 6 cards | 60 s clock runs while cards are small and overlapped; values need reading under pressure (SEEN, shots 047-049) | 047 | pause or longer first-time timer |
| 2 | hazard | result explains what counted | FELL SHORT shows 85% but not which card failed to apply | 049 | list applied cards |
| 2 | rest upgrade | upgrade picker lists all cards at once | 6 icons visible, a carousel of 12; steps skip cards if you tap the far icons | 054 | list view |
| 3 | map | know how to reach a quest goal | no marker or route to the dark tower; nodes not adjacent give no response, so finding it is trial taps (SEEN, many minutes after quest 1) | 073 | quest marker on map; panel for any seen node |
| 3 | reward | wearing a quest relic keeps my family offered | after Ruby Signet the reward read "Blood Price set, 1 of 5" and had no Merciful card (SEEN, shot reward9) | 075 | say on WEAR IT NOW that it changes the draft |
| 2 | combat | Shared Mending / heal-scaled cards at full HP | HEAL-scaled cards and RADIANCE do nearly nothing at full VITAE; no warning (SEEN fight 9) | - | show the live number on the card |
| 2 | village | back to village after leaving via bottom nav | tapping memoir/map from the village leaves it; no way back in without walking away and returning (SEEN) | - | tap own node to re-enter |
## Delights
- Quest reward screen previews the stat delta and signature before WEAR.
- Card preview with NO DIE vs +DIE lines and keyword gloss (shot mended-wrath).
- Momentum SURGE granting a GHOST die (fight 4) turned a hand into 3 paid plays; strong payoff.
- Open Hand MERCY burst took Quay-Crab 59 to 5 in one foe turn (SEEN fight 1 T4). Clear payoff.
| Map: black road to the keep starts at a node whose line runs under the windmill node; reads as starting at the windmill. No route to quest target (keep gate). Cost ~20 min | exploration | quest points the way | hunted by tapping | 3 | shots/142-map-windmill.webp | marker/highlight the next leg of the active quest |
| Wreckmaster: MERCY cards heal the foe (178->186), which reads as a mistake while racing | combat | mercy feels like progress | HP bar goes back up | 2 | (log 14:0x) | show the mercy threshold on the foe bar |
| Staging a card often grabs the neighbour when the hand fans 5+ cards | combat | drag the card touched | adjacent card staged/played FREE | 3 | shots/143 era, log | bigger separation / lift on touch before commit |
| Boss fight runs 60+ turns with a Merciful deck and no danger (VITAE rarely under 110) | Saint Beneath | a climax | a grind | 3 | log 14:12-14:40 | cap MERCY healing on bosses or add a damage payoff |
| BARNACLE shed rule (spend a body die) was not noticed in play; I learned it from the doc | combat | card says how to remove it | card shows only "utility" (SEEN) | 3 | shots/145 era, log 14:15 | print the rule on the Barnacle card |
| RADIANCE at full VITAE does nothing and nothing says so | combat | a warning or some damage | silent | 2 | log 14:12 | grey the number at full VITAE |
| Village rest repeats if you step one node away and back: 1 -> 200 VITAE for 4 x 6 shillings in a few taps (SEEN). Makes village rest stronger than rest sites | village | once per visit means something | free reset | 2 | log 14:45-14:47 | reset only after a fight |
| After the last quest nothing says the chapter is finished; the map just says to walk the roads | exploration | a chapter-end screen | plain map | 3 | shots/148 | show a Chapter 1 complete screen |
