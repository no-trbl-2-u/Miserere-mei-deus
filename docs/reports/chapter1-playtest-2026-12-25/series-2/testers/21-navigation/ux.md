# UX (severity 1-4)

## Next goal log

| stop | next goal | what told me |
|---|---|---|

| Gallows Crossroads | Find the men of the boat (tracker + memoir) | bottom-left quest card; no direction, no map marker |

| Field Road, Quay End | same | tracker unchanged; chose north on cutscene text only |

| Crane Quay | same "find the men" | nothing new; west read as Harbour Light Pier, chosen to sweep the coast |

| Harbour Light Pier | The Wreck (sheet: "town's own boat") | node description matched quest text; first real pointer |

| The Wreck | same "find the men" (nothing found at the boat) | no new text in tracker; dead end, backtrack 2 moves to Harbour Steps |

| Harbour Steps | same "find the men" | map only; nodes not adjacent give no response (no "not reachable" text) |

| Bridge Approach | River Bridge sheet labelled QUEST (gold marker) | finally: gold ring = quest node; learned by tapping, no legend |

| River Bridge | gold quest nodes seen on zoomed-out map (NW, W, S) | zoom out; guessed camp = gold node on the west branch off the windmill |

| South Fork | same "find the men" | windmill west branch dead; following the south road toward the bottom gold node |

| High Pass, South Fork again | gold = QUEST (learned by holding a node) | hold-to-read is undiscoverable; River Meadow east leads to a gold quest node |

| Windmill again | REST node on the west branch unresponsive | camp blocked from this side; checking the town side for another road |

| Upper Town | Cliff Crossroads: "see the dark tower and the keep at once" | node flavour text is the only pointer |

| Cliff Crossroads | Cliff Road: "The dark tower ahead" (village) | tower = lighthouse, quest step 2 area; camp still unreached |

| Lighthouse | screen offers "The Paid Key" (step 3) while step 1 unfinished; tracker still "find the men" | quest screen confuses order |

| Cliff Crossroads (2nd visit) | The Fishing Hamlet (sheet, by sweeping unvisited nodes) | not from any quest text; found only by exhaustive sweep |

| Boat Sheds | find the boat men | node sheet text "men the sea has kept" read as a lead; it was only treasure |

| Book of Deeds (journal) | where are the boat men? | story says outer reef; no place name, no marker |

| Lighthouse revisit | main line wants The Paid Key | quest card "Bring: The Paid Key"; no hint where it is |

| south-east sweep | where is the fishermen camp? | dim nodes looked unvisited but were empty; no tracker help |

| quest tracker tapped | where do I go? | opens journal only: no marker, no place |

| south-west sweep | reach quest node B | on a dark (sealed) road; no road from any light node; the game never says what unseals it |

| Camp (after the elite) | step 2: climb to the dark tower | Abel Corse, quest card; names "dark tower", the map calls it The Lighthouse |

| Lighthouse (step 2 done) | carry key to keep gate | Enoch Marrable: "the sea door under the keep"; quest card "Bring: The Paid Key" |

| windmill with key (step 3) | keep gate | tracker "Ready to turn in"; no place; only road to the keep refuses me |

| Keep Gate | go down under the keep (boss) | Serjeant Dunmore, quest card |

| River Bridge (final turn-in) | none left | hint: "walk the roads from where you stand" |

## Problems

## Delights
- [2] combat, Barnacle card. Face says "utility"; dragging it does nothing, no refusal message. Expected: play it, or a reason. HOWTOPLAY says "clear them". SEEN fight1 turn 4 (log ~11:4x). Fix: print "falls off when you spend a body die".
- [2] combat, Dawn Bulwark (paid, gold die) at 158/158 VITAE: foe stayed 56. RADIANCE hits only for what it healed; nothing on the card or board warned. SEEN fight2 t3, log. Fix: show "0 (full VITAE)" on the card.
- [2] combat momentum meter: heart die paid earlier, then body then mind paid; meter still "♥ · · → ⚡", no surge die, no explanation. Unsure of the rule (needs long-press). SEEN fight3 t4, log. Fix: highlight the next colour wanted.
- [2] level-up screen (390x844): COMMIT is below the fold, no scroll hint; driver "see" listed it while invisible. Tap did nothing until scrolled. SEEN shots ascend-*. Fix: pin COMMIT.
- [2] hazard: 60s timer starts at FACE IT before the board is read; card applies lock with no undo. SEEN hazard shots. Fix: start timer on first drag, or allow unstage.
- [3] quest tracker: "Find the men of the boat" never says where; after clearing The Wreck (the boat itself) tracker unchanged, no log line, no marker. Camp is not named on screen. SEEN map shots. Fix: add a heading ("north, past the harbour") or a marker.
- [2] map: tapping a non-adjacent unexplored node sometimes does nothing at all, sometimes prints "This path is sealed. I will not say for how long." Expected: node name and "not reachable from here". No legend for node icons. SEEN map shots.
- [3] node sheet says only "BATTLE"; level (Bilge-Stalker level 5 vs me 2) shows only after travelling and watching 4 story panels. Fix: show foe level on the sheet.
- [3] River Bridge offers quest "The Saint Beneath" (step 4) with no lock text while step 1 is open; tracker order unclear. SEEN shots bridge-*.
- [2] map: at default zoom no quest marker is on screen; the three gold nodes are visible only after pinching fully out. Fix: edge arrows toward the active quest node.
+ delight/useful: holding a map node names its type (QUEST, REST, hazard, "PATH ONWARD"). Nothing on screen says you can hold.
- [3] windmill west REST node: hold shows the legend, tap does nothing (also SEEN at start). If the road is one-way, say so.
- [3] Wrecker BAIT chip reads "End your turn with GUARD up" (reads as advice); held gloss says GUARD up gives the foe WARD, no GUARD means it hits. Fix: "GUARD up: foe gains WARD. No GUARD: you are hit." SEEN fight12, log.
- [2] hazard with two meters: Force met or near, Escape negative: result reads "0% OF THE GOAL". Expected a partial figure. SEEN hazard6 shot (Clifftop Chapel).
- [sev 3] Quest journal (bag-side tab, Story) tells the story but no place or direction for the current step. Screen: Book of Deeds. Expected: a place name or map marker. Happened: none. Shot shots/170. Fix: name the node or pin it on the map.
- [sev 2] Dim map nodes read as "not yet visited"; walking to the two dim nodes at the south-east end gave nothing. No legend for node states. Shot shots/174.
- [sev 3] A road line passes through a node it does not connect to (west of the windmill). I read it as a blocked road for over an hour across two stretches. Screen: map. Shot 186. Fix: bend the line around the node.
- [sev 2] No chapter-complete moment seen: after the last TURN IN and LEAVE the map returns with a walking hint. Shot 196. Fix: a closing screen.
- Delight: each quest turn-in pays at once and offers the next step in place; the boss entry card and victory line.
