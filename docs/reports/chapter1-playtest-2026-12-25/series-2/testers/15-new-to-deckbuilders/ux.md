# UX

| # | screen | expected | happened | sev | shot | fix |
|---|---|---|---|---|---|---|
| 1 | map bottom bar | icons labelled | six unlabelled icons; I opened them one by one to learn | 2 | 007 | add captions |
| 2 | map, zoomed out | tap node shows info | tap on a node did nothing when zoomed out; worked at normal zoom (SEEN log 11:2x) | 2 | 011 | open panel at any zoom |
| 3 | deck screen | keywords explained | LEECH, THORNS listed with no explanation | 3 | 009 | tap keyword for gloss |
| 4 | combat first turn | long-press a card shows a gloss | hold on a card showed nothing I could see | 2 | 014 | gloss on long press |
| 5 | combat | die colours obvious | card colour needed is not readable on the card; learned it from "only a BODY or WILD die can power" | 3 | 015 | print colour name/pip on card |
| 6 | combat | free DEAL 3 takes 3 | free Blows took 1 VITAE each early in fight (GUESS: WARD/gear), no explanation | 3 | 016 | show damage number and why it was reduced |
| 7 | combat wheel | wheel tells why it reset | MOMENTUM BROKEN appeared; the order HEART>BODY>MIND was not obvious until I opened the info | 2 | 015 | label nodes |
| 8 | combat | dragging only stages | some drags played the card FREE at once when no die matched (GUESS) | 2 | - | always confirm |
| 9 | combat skull intent | know what it means | skull/warning icon with no text; did not know it was a big attack | 3 | 018 | name it |

## Delighted
- Art and crab death line are lovely.
- "no die matches your hand" line is very helpful.

## Fight 2
| 10 | mercy check | know what each choice pays | "Spare / Finish" with no reward or consequence text | 3 | 024 | state what each gives |
| 11 | combat | tap elsewhere cancels staging | drag-down did not unstage a card, tap did (SEEN log fight 2) | 2 | - | allow drag back |
| 12 | combat hand | card picked is the one I drag | overlapping fan cards: drag picks a neighbour (SEEN several times) | 3 | - | spread cards or raise pressed one |

## Fight 3 (Net-Mender)
| 13 | combat icons | know what "#1" means | an unlabelled purple # box was TANGLE; only a tap told me; panel also says "0 turns left" while active | 3 | - | label it; fix duration text |
| 14 | combat free play | same gesture as paid | dragging with no matching die plays the card at once, no APPLY; my next tap hit the momentum icon | 2 | - | always require APPLY |
| 15 | combat | momentum rules | MOMENTUM BROKEN with no visible reason (GUESS: wrong colour order) | 2 | - | say which colour was expected |

## Map / level up
| 16 | level up | COMMIT visible | COMMIT below the fold; first taps did nothing visible | 3 | 036 | pin the button |
| 17 | level up entry | prompt after level | no prompt; found the character tab by trying unlabelled icons | 3 | 033 | badge or prompt |
| 18 | quest | know where the camp is | objective names "the men" but no map marker or direction | 3 | 025 | mark the direction |
| 19 | sealed node | understand why | "This path is sealed. I will not say for how long." | 2 | 029 | say what opens it |

## Hazard (The Wreck)
| 20 | hazard intro | a chance to learn | 60s clock, a new deck of cards, no tutorial beyond 4 lines; reading the board ate 30s | 4 | 038 | pause the clock until first move, or show a practice |
| 21 | hazard board | unstage a card | tapping the staged card unstaged it, but dragging near the hand staged a neighbour (Turn the Stones) | 2 | - | larger separation |

## Fights 6-7
| 22 | combat | know what a new icon means | "☾ 2 of 2 plays left" then CAN'T PLAY on cards; no explanation on screen | 3 | - | caption the cap when it lands |
| 23 | combat | card stages before commit | cards with no matching die play FREE the moment they are dragged up; several cards were spent by accident (Hunker Down, Not Yet, Dawn Bulwark) | 3 | - | always show APPLY/cancel |
| 24 | smith upgrade | tap HOLD to confirm | HOLD needs a long press; tapping did nothing and said nothing | 3 | - | label it "press and hold" |
| 25 | village | spend money wisely | honing miss faces is huge but nothing tells a new player | 2 | 050 | hint |
| 26 | hazard | converted die and APPLY understandable | 60s clock; "convert X to gold" and APPLY buttons under cards unclear; fell short at 66% | 4 | - | tutorial or pause |
| Wrecker fight | Drag the card under my finger | Fanned cards overlap; 4 times in one fight a neighbour (Ward, Hunker Down, Blow) was picked and in two cases it took the die | 3 | shot 064; log 12:35-12:40 | lift the touched card on press, commit die only on APPLY |
| Lighthouse quest screen | Know where to get what it asks | "Bring: The Paid Key" with no hint where; LEAVE is the only button; step dots unexplained | 2 | 068 | name the giver or place |
| Hazard result | Progress shown matches meters | Force 14/19 on screen, result says "0% of the goal" (escape was -2). Reads as if nothing counted | 3 | 069 | show each meter separately |
| Hazard chapel | Understand staged card costs | Free line can lower a meter (escape -3, -1); new player stages cards then finds the other meter negative. No undo seen | 3 | - | warn before negative |
| Card reward | Understand the offered cards | "Merciful set, 1 of 5" and MERCY cards offered with no explanation of MERCY | 2 | - | gloss on tap |
| Hazard die drop | Told why a die will not go on a card | Die dragged on Unbroken Oath did nothing, no message; about 15 s of the 60 lost | 3 | 071 | say which colour it takes |
| Hazard dice | Drag die to card, or tap die then APPLY | After one card "Locked", two more dice showed READY but drag and APPLY did nothing on other staged cards; no reason shown. 2 dice unused | 4 | 072 | say why, or highlight valid cards |
| Hazard unstage | Tap a staged card to take it back | Pawned Breath (-2/-2) picked by mistake from the fan; first tap did not unstage, second did | 3 | - | clear remove control |
| Shop remove card | Tap a card, confirm, gone | Banner "Bought..." pushed the list down as I tapped; Word was removed instead of Rose Wrap, instantly, no confirm, no undo | 4 | log 13:0x | confirm dialog; fixed banner space |
| Anvil exit | Leaving keeps what I bought | "LET THE COALS DIE" sits where an exit button would and cancels every purchase; lost 9 hones and an upgrade twice. Keeping them needs TAKE THEM AND GO then PAY AND POCKET THEM | 4 | 051, 053 | label it CANCEL, or confirm "discard N purchases?" |
| Keep Gate | Told where the key is | "you have no key" with no pointer; quest card at bottom of map still says find the boat men | 3 | 075+ | name who holds the key |
| Momentum popup | Delighted: the wheel finally explained in plain words | Found only by tapping the small wheel by accident, fight 14 | 1 | momentum-help | show it the first time momentum breaks |
| Shop buy weapon | Bought weapon is equipped, or asked | 40 shilling Siphoning Blade went to the satchel silently; fought 4 battles with the old blade (elite drop does ask "Wear it now") | 3 | satchel | same prompt as loot |
| Quest step 1 | Find where the fishermen are | No marker or direction; 13:47: explored ~30 nodes, the cave with a quest icon says 'This path is sealed' | 4 | 079 | mark the camp or name the road |
| Map | Tapping a far node says why nothing happens | Taps on non-adjacent nodes do nothing; crossing the map is one road per tap and I lost about 20 minutes hunting | 3 | 078, 080, 081 | fast travel to visited nodes, or a message |
| Map | Know which nodes are next to me | Roads and neighbours are hard to read; a far node says "This path is sealed" (reads as locked) and a tap sometimes says "walked already" without moving. Two map searches failed to find the way into the sea cave | 4 | 082-088 | highlight neighbours; say "too far" |
