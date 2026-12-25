# UX

| sev | screen | expected | happened | shot | fix |
|---|---|---|---|---|---|
| 2 | combat | MOMENTUM help card shows once | full-screen card popped again on every chain step in fight 1 (log 16:4x), blocking input | 012 | show once per save, then a toast |
| 2 | combat | momentum dots show which colour is next | after mind play on lit heart+body the chain did not surge; "MOMENTUM BROKEN" with no reason | 035 | show the expected next colour on the dot |
| 3 | combat | foe SCOUR announced before it strips LEECH | intent icon was only a skull; LEECH 13/8 vanished | 035 | name the move / list what it strips |
| 2 | combat | FREE refusal (TANGLE) says why where the card is | message overlaps the monster art, only "#" icon explains | 046 | tint the APPLY button and name TANGLE |
| 3 | hazard | 60 s puzzle readable in time | card fan overlaps; a drag from the visible part picked the neighbour (Turn the Stones, -2) and it locked with no undo | 053 | allow unstaging; wider card spacing |
| 2 | hazard | "Fell short" says what it cost | "92% of goal", gained XP and potion, "Nothing lost": fail has no visible cost | 056 | say "no penalty" or what a full win adds |
| 3 | rest upgrade | HOLD button says press and hold | a tap on "HOLD" silently redrew the picker | 059 | label "hold to confirm" / add fill ring |
| 1 | rest upgrade | carousel icons identify cards | small unlabeled circles; card name only after selecting | 059 | name under each |
| 2 | map | TRAVEL targets obvious | camp is not next to Cave Face; road hangs off Sea Cave; gold marker looked adjacent; tapping it silently did nothing | 067 | show "no road from here" for every non-adjacent node |
| 3 | map | ◎ centres on me | after combat the map is often stale/centred elsewhere; nodes listed while player is off screen | 057 | recentre after every event |
| 2 | cache | TAKE A CARD lets me choose or decline | one card (Searing Mend, Merciful) added at once; deck thinning goal hurt | 080 | show the card first, allow leaving it |
| 3 | combat | a die that will not stage says why | staged card with a die could only be removed by tapping the die on it; dragging the card back failed; with banked dice on a second row, drops failed silently or "no staged card can take this die" | 096 | drag back should always unstage |
| 2 | combat | long press opens card help only on purpose | slow drags opened the full card popup mid-turn | 076 | require a still press |
| 3 | village remove | a list tap asks to confirm | one tap removes the card for money, no undo | 116 | confirm step |
| 1 | shop | carousel shows it scrolls | swipe did nothing; only tapping the peeking card moved it | 113 | support swipe |
| 2 | hazard | 60s timer with 5 small cards, apply buttons and dice; hard to read before time runs out | - | shots/135 | pause timer while staging |
| 3 | hazard | APPLY locks the card at its negative (unpowered) value; dice must go on first, not stated on screen | dice after apply or apply warns | shots/136 | warn before locking an unpowered card |
| 3 | map | Keep road: black roads and unrevealed nodes give no hint of where to walk from; ~15 minutes lost | a way to route to the quest target | shots/137 | tap the errand to highlight the next hop |
| 3 | map | A far visited node can be walked to in one order | "Walked already. Not next to you: walk back a road at a time"; sea keep to river bridge is one tap per hop with recentring | shots/145 | tap a visited node to auto-walk |

## What delighted me
- Narrator text on places, foes and deaths (Glass-Boy, Half-Taken, Saint).
- LEECH stacking: a clear payoff from one good turn.
- The Ruby Signet turning SACRIFICE into LEECH changes card choices.
- Errand banner always names the next goal.
- Painted map and boss art.
