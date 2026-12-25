# UX
| sev | screen | expected | happened | shot | fix |
|---|---|---|---|---|---|
| 3 | combat vs deck list | one number per card | deck list says Blow "Deal 5 VITAE", combat face says "DEAL 3" (stat scaling unexplained) | 011, 019 | show scaled value in both |
| 2 | combat card | face shows real damage | FREE Blow face "Deal 1", dealt 3 (Opening Blade first DEAL +2); VULNERABLE not shown either | 020 | preview effective damage |
| 3 | Barnacle curse | plain rules text | card face reads ": utility" (placeholder); detail shows "COMMON"; rules sit in the "+DIE - ANY/WILD" row though it cannot be played | barnacle | write face text, hide rarity and die rows |
| 2 | combat | APPLY and info button apart | the momentum (i) button moves to where APPLY was (y~381-396); mis-tap opens popup (happened twice) | momentum-info | fix positions |
| 2 | combat | one clear hint | "drag a card onto SCRAP for Conviction" and "no die matches your hand" overlap the foe art and each other | momentum-broken | one hint at a time |
| 2 | map | node purpose readable | far node tap says "This path is sealed. I will not say for how long." (sounds like a story lock, it only means not adjacent) | 015 | "Too far. Walk closer." |
| 1 | title | labelled button | "Embark" is image only, no text for readers | 001 | add label |
| 1 | settings | hold does nothing destructive | a long-press on empty satchel position while on settings switched the theme | 012 | tester error, noted only |
| 3 | field road cutscene | art matches text | grey grain fields text over ferryman-in-boat art | cutscene-fieldroad-art-mismatch | swap art |
| 3 | combat | APPLY and (i) separate | momentum popup opened by APPLY taps 4 times in 2 fights | momentum-misclick-4th | move (i) away |
| 2 | reward | header says which card is which | "one card from Merciful" gives no mark on the card | reward-coralback | badge the card |
| 2 | reward cards | plain numbers | corner badges like "½", "1x", "3|5", "-2" unexplained on the face | reward-coralback | gloss or words |
| 3 | TANGLE popup | correct duration | "intensity 1 · 0 turns left" while active | tangle-0-turns | hide duration for count effects |
| 2 | combat END | tap ends turn | END tap ignored once right after a card resolved | end-tap-ignored | queue input |
| 2 | combat drag | touched card is the one staged | overlapped hand: the wrong card was picked up 6+ times | tangle-0-turns | widen visible strip / tap to lift |
| 3 | Blood for Blood | face numbers match what happens | face says "DEAL 3x X" (36 at X=12) but body scaling made it 23; Blow's face IS scaled | bfb-x12 | print scaled formula |
| 2 | Blood for Blood stepper | X defaults to a useful value | X starts at 1; raising to 12 is 11 taps | bfb-x12 | MAX button or hold |
| 3 | second Net-Mender | unique narrated man appears once | same foe, same epitaph twice | netmender2-end | variant text for repeats |
| 3 | momentum | docs and popup agree | wheel counts CARD colour; "any" cards paid with a body die do not advance it; game-model says dice | momentum-broken | say "card colour" everywhere, show card colour on face |
| 2 | hazard | time to read 5 cards and a rule intro | 60 s clock runs while reading; card text on face is tiny numbers without meter labels | hazard-wreck-board | pause until first drag |
| 1 | hazard | fail result reads clearly | 70% still pays two potions and 5 XP; unclear what 100% adds | hazard-wreck-result | show the full-clear reward |
| 2 | mercy prompt | know what each choice pays | no hint that Spare gives no XP/card | fight-mercy-check | one line under each button |
| 2 | combat END | END after a card | ignored 3 times so far if tapped within about 2.5s | end-tap-ignored | queue the tap |
| 1 | shop gear | clear rule | "1 VITAE per card held, never last" reads cut off | village-gear3 | "never your last point" |
| 2 | anvil upgrade | picker labelled | five unlabeled round medallions; must tap each to learn which card | village-upgrade | show names |
| 2 | hazard | a card is applied in one obvious step | a die on a card still needs its small APPLY; the CONVERT card's effect was not visible on the X die | hazard-backlanes-stuck | auto-apply; animate the conversion |
| 1 | hazard | fail hurts | both fails paid potions and XP for -2/-4 VITAE: failing is profitable | hazard-backlanes-result | pay less on a fail |
| 4 | Upper Town | the scene's foe appears | grandmother "come back up the hill changed" leads into a Coralback crab | upper-coralback | give the node its own foe or rewrite the scene |
| 3 | map | new roads are visible when you stand there | the Moored Ship only showed after returning to the Wreck (fogged until then); quest says "Past the wreck, through the sea cave" with no marker | wreck-new-nodes | mark the objective on the map |
| 2 | Camp/turn-in | know who is speaking | 'Abel Corse' is master yet speaks of 'the master' in third person | - | name the speaking sailor |
| 2 | Elite mercy | text matches the mercy | 'It turns back to the sea and keeps its watch' reads as if it goes on wrecking; reward of sparing unclear | - | say what sparing changes |
| 3 | Elite spared | XP, or a line saying none | XP stayed 314/325 before and after sparing The Wrecker; screen lists shillings and a potion only, never says XP is forfeited | - | show '0 XP' or the trade at the prompt |
| 3 | Story page | open at top with back visible | opens scrolled to the newest entry; BACK is off screen above, no nav bar; I thought I was stuck | - | sticky back button |
| 2 | Chronicle | mercy line matches foe | 'mercy, and it was owed' for a foe that 'did not ask' | - | vary line |
| 3 | Hazard (Foothills) | staged cards keep counting up | Turn the Stones and Iron Grip re-counted on apply; total fell 17->11 after staging/applying negative and drawn cards, with no explanation; Force 'FORCE 13 ESCAPE -2' | - | show per-card delta before commit |
| 2 | Hazard | failing costs something | 57%: +13 XP, a Minor Healing Potion, -3 VITAE. Failing is profitable (3rd hazard) | - | - |
| 2 | Elite withdraw | same foe on return | Withdraw and return swaps the elite (Glass-Boy -> Wrecker; Wreckmaster -> The Half-Taken); free reroll exploit | - | keep the rolled foe |
| 2 | Relic reward | something usable | Elementalist relic offered to a Blood Price build; swapping would lose +Heart | - | draw from worn lane |
| 3 | Combat | a visible SCRAP zone | 'drag a card onto SCRAP for Conviction' but nothing is labelled SCRAP; drops on the text, the badge and the deck did nothing for conviction | - | draw the zone |
| 2 | Boss victory | levels read as one jump | banner animates LEVEL 7 then 9, character page says 13 | - | one summary 'level 5 to 13' |
| 3 | Quest card 'The Saint Beneath' | the boss or his hall | samurai with a katana and topknot; nothing in the game is Japanese | - | use boss art |

## Delight
- Opening narration and foe epitaphs: excellent, one consistent voice.
- Long-press glosses (WARD, UNBROKEN, LEECH, CONVICTION) are clear.
- Keep Gate scene (Serjeant Dunmore, bread through the grate) is the best moment of the run.
- Enoch Marrable log of a light that is not there: strong payoff, pays off the boat.
- Spoon on the causeway returns in the Half-Taken victory line.
- Cliff Crossroads to Lighthouse to Keep: the town-sold-its-lamp thread lands at the boss.
