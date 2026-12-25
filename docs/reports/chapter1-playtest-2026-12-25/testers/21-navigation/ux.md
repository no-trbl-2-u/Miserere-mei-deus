# Navigation and UX problems (severity 4 worst)

| # | screen | expected | happened | sev | shot | fix |
|---|---|---|---|---|---|---|
| 1 | map | some pointer to the quest target | quest card says "find the men"; no marker, no direction, no place name | 3 | 007, 014 | mark target node or name a direction |
| 2 | map | legend or labels on node icons | dark dots and small gold/green/knot icons, no key | 3 | 014 | legend; labels when zoomed |
| 3 | map | to know nodes can be previewed | only hint is "drag · pinch"; tap/long-press preview is found by trying | 2 | 017 | add "tap a place to look" |
| 4 | map | full quest line | cut off: "Ann Greave's brot..." | 2 | 014 | wrap to two lines |
| 5 | bottom bar | labelled tabs | six icons, no text | 3 | 007 | add short labels |
| 6 | map (start) | map gets the screen | intro text panel covers about a quarter until first travel | 1 | 007 | collapsible |
| 7 | fight | to know what the foe will do | intent is an icon only; tapping or holding it showed nothing | 3 | 021 | tap for intent text and number |
| 8 | fight | plain rule text | "BARNACLE 1 if WARD holds": whose ward, what happens, unclear until a Barnacle card appeared in my hand | 3 | 031 | full sentence |
| 9 | fight | dragging a die says what it needs | wrong-colour die silently does not attach; button just stays "APPLY - FREE" | 2 | 033 | flash "needs HEART die" |
| 10 | map after fight | the buckle clue recorded | victory text mentions a buckle from the gallows road; Errands unchanged | 2 | 037 | add clue line to the errand |

## Delights
- Tapping a neighbour gives name, type (BATTLE), a line of prose, TRAVEL HERE / BACK. Safe to look before moving (shot 017).
- Memoir: errand, story, felled log in one place (shot 010).
- Zoomed-out map art is strong and readable as terrain (shot 014).
| 11 | fight | signature (dove) button asks before spending | one tap spent 4 Conviction and healed the foe 7 (MERCY); no name, no preview, no confirm | 3 | 054 | tap shows text, second action spends |
| 12 | fight | overlapping hand: drag the visible strip of a card | a neighbouring card staged instead (Ward for Rose Wrap, Barnacle for Word) | 2 | 025 | wider exposed edge; hit-test to visible part |
| 13 | fight | SCRAP zone visible | "drag a card onto SCRAP" appears, no SCRAP target seen | 2 | 050 | draw the target |
| 14 | map | errand reminder says where next | after 2 fights still no direction; travel is guesswork | 3 | 058 | marker or "toward the harbour" |
| 15 | map | health after a fight carries over visibly | fight ended at 147, map shows 134 with no explanation | 2 | 071 | show post-fight cost line |
| 16 | fight | "Tangled" shown before I play | free plays fail; reason only after staging, small red text | 2 | 069 | show status on cards |
| 17 | map | level up announced | only the small number at top changes; point must be found under the character tab | 3 | 085 | popup or badge on the tab |
| 18 | ascend | what HEART/BODY/MIND do | only "from 7" and max VITAE change; no description | 2 | 088 | one line per stat |
| 19 | ascend | COMMIT visible | below the fold, no scroll hint; I left thinking the point was spent and fought a level without it (shots 089, 107) | 3 | 107 | pin COMMIT to the bottom |
| 20 | quest | ACCEPT button, or a reason why not | "The Saint Beneath" shows reward and goal but only LEAVE; it is not added to Errands | 4 | 112, 115 | ACCEPT or "locked until ..." |
| 21 | map | moving back over old ground confirmed like a first move | one tap on a cleared neighbour moved me instantly | 3 | 118 | same BACK / TRAVEL HERE sheet |
| 22 | map | walking back to a far place in one tap | only adjacent cleared nodes move; five single steps, each needing recentre; taps on farther nodes do nothing and say nothing | 3 | 153 | tap any cleared node to path there, or say "too far" |
| 23 | map | BACK spot safe after sheet closes | where BACK was, the quest card sits; a stray tap opens the journal | 1 | 092 | - |
| 24 | quest | the errand names "The Wreck" or marks it | named nowhere until the node preview; found only from the ship drawn in map art when zoomed out | 4 | 149 | marker on map, place name in errand |
| 25 | hazard | time to learn a new mode | first-time rules then a 60 s clock at once; no practice; card values unlabeled (force/escape, free/powered) | 3 | 180 | untimed first hazard or labelled columns |
| 26 | hazard | unstage a card | dragging down did not return it; 3-slot cap not stated | 2 | 181 | tap to return; say "3 max" |
| 27 | map | errand text updates after finding the boat | unchanged "Find the men", no next step | 4 | 183 | new line: "her men are not here; try ..." |
| 28 | rest story | key lead saved to journal | "drowned rowed to the sea door of the keep" appears once in a skippable cutscene, not in Errands | 3 | 188 | add to errand log |
| 29 | map | one icon per meaning | gold marker means quest at one node and treasure at another | 2 | 203 | distinct shapes + legend |
| 30 | map | a drawn road is walkable, or says why not | mill to keep road: taps and holds on its nodes do nothing, no message | 4 | 223 | lock icon plus one line |
| 31 | hazard | dice state tells what they fit | die dragged onto a card bounces back with no message; APPLY buttons seemed to do nothing while the clock ran | 3 | 233 | say why; no clock on first tries |
| 32 | hazard | know a goal is possible | needed Force 18; red cards, no red die, no way to reach it; fell to 38% and scarred | 3 | 256 | guarantee a route or show "best possible" |
| 33 | quest | "Bring: X" says where to look, or lists it in Errands | lighthouse card asks for "The Paid Key"; only LEAVE; not listed in Errands; no hint | 4 | 283 | add errand with a lead |
| 34 | cache | option wording matches result | "Read the last page of the watch log" gave a card, showed no log | 2 | 307 | show the page, or say "take a card" |
| 35 | hazard | withdraw when the goal is impossible | no leave option after opening; forced to take scar | 3 | 315 | allow retreat |
