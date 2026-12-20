# Miserere Mei, Deus: narrative inconsistencies (blind read, 2026-12-20)

Source: `docs/reports/narrative/narrative.md` only (main `f06fcd50`). Severity: **A** a player-visible contradiction; **B** timeline or order (a line cannot be true when the player meets it); **C** tone or purpose (repeats, off-voice, broken, or unreachable per its tag). Strongest first. Quotes are verbatim, trimmed with "..." only at sentence edges. The fact ledger is at the end.

Totals: **A 20 · B 8 · C 8** (36).

## A: player-visible contradictions

**NC-01 (A) The Lamp needed no tending, yet it had forty-two lamplighters with soot rags, and the last one is black with its soot.**
- "It hung from a chain of four hundred links and burned without oil or tending, and whatever stood beneath it cast no shadow" `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:503@f06fcd50 BW_NODE_SCENES.scene.before.lines -->`
- "They are black to the wrist with the soot of the first light, and the left thumbnail is split, from the winch." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1221@f06fcd50 ldDeepStair.entries.payload.lines -->`
- also: "Their poles lean by the door, a soot rag knotted at each hook. Forty one. There were forty two." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1165@f06fcd50 LD_CAMP_NODES.ld-17 -->`
- Why: an oil-less, untended flame gives no soot and needs no lamplighters, and this is the image the final reveal rests on.

**NC-02 (A) The Lamp fell "beyond living memory", yet the narrator stood under it as a young man and is alive.**
- "...through fields gone to thistle and dock and the grey stalks of a grain no one has sown in living memory." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:504@f06fcd50 BW_NODE_SCENES.scene.before.lines -->`
- "No one has sown these fields since the lamp came down. The grain comes up grey regardless." `<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:110@f06fcd50 breakwaterLayout.nodes.description -->`
- "I stood under it. I looked down and there was nothing at my feet, no shadow, and I did not think it strange. I was young and supposed it would hang there always." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:831@f06fcd50 cwArrival.lines -->`
- Why: if the fields went unsown when the Lamp came down, someone alive remembers it (the narrator); and if "the lamp" here is the harbour lamp, 30 years is well inside living memory.

**NC-03 (A) Coralback spared: it "climbs on", and it "did not climb on".**
- "It climbs on toward the good houses. They will take it in for the crown." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2150@f06fcd50 Coralback.mercyLines.spare -->`
- "Let go, it did not climb on. It turned on the step and looked down the way it had" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2174@f06fcd50 Coralback.mercyEntry.body -->`
- Why: the spare line and the ledger's spare story, both earned by the same act, say the opposite thing.

**NC-04 (A) Bilge-Stalker spared: it slips back under the hulls, and it crouches at the roadside.**
- "It slips back under the hulls. The town will feed it a stranger before it starves." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2090@f06fcd50 BilgeStalker.mercyLines.spare -->`
- "Spared, it crouched at the roadside and did not run." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2114@f06fcd50 BilgeStalker.mercyEntry.body -->`
- Why: same spare, two different destinations.

**NC-05 (A) Quay-Crab spared: under the quay, and "not to the quays".**
- "It lets go of the mud and backs under the quay. It will find something else to hold." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2031@f06fcd50 QuayCrab.mercyLines.spare -->`
- "Spared, it went back to that hollow and not to the quays" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2057@f06fcd50 QuayCrab.mercyEntry.body -->`
- Why: same spare, contradictory place.

**NC-06 (A) The Half-Taken spared: sits back down to wait as told, and chooses the keep.**
- "He sits back down on the causeway to wait for the tide, as his father told him to, because no one has ever told him he may stop." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1494@f06fcd50 TideGate.mercyLines.spare -->`
- "Then he looked at the keep itself. He chose the keep. It was the first time in his life anyone had let him choose." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1488@f06fcd50 TideGate.mercyEntry.body -->` / `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1489@f06fcd50 TideGate.mercyEntry.body -->`
- Why: one says he cannot stop waiting, the other that he made his first free choice and left.

**NC-07 (A) "No one else has climbed to it in years", yet the warden climbs the tower every night.**
- "He goes on up the path with his lantern, late to a dark tower whose glass still wants sweeping. No one else has climbed to it in years." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1565@f06fcd50 Lamplighter.mercyLines.spare -->`
- "The warden of the tower is Enoch Marrable and he climbs it at dusk every night of the year." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:673@f06fcd50 BW_NODE_SCENES.scene.before.lines -->`
- Why: the next node the player reaches proves the spare line false.

**NC-08 (A) Three named, speaking men all become one identical, wordless "Death Beholder".**
- "Silas Penhallow, the Beaconward, keeps the stone gate. ... He asks you, Have you seen him." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1033@f06fcd50 BC_ENCOUNTER_FOES.bc-15.description -->`
- "Obadiah Strand, the Creditor, holds the debt of every lamp in the land." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1157@f06fcd50 LD_ENCOUNTER_FOES.ld-16.description -->`
- "The Death Beholder" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:617@f06fcd50 DeathBeholder.name -->` with "It does not blink. It has nothing left to close." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:621@f06fcd50 DeathBeholder.description -->`
- Why: the narrator card names the Collier, the Beaconward and the Creditor, then the same foe with the same name, stages and description appears three times; the ledger lists one entry for three men.

**NC-09 (A) Two "lamplighters": the Breakwater foe, and the narrator who is "the last lamplighter".**
- "The Lamplighter" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1513@f06fcd50 Lamplighter.name -->`; "He came to the tower as a boy to sweep and was never more than that." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1545@f06fcd50 Lamplighter.journalEntry.body -->`
- "That man is me, and the pole is mine. ... I was the last lamplighter. I was paid to let the Lamp down" `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1217@f06fcd50 ldDeepStair.entries.payload.lines -->`
- Why: the reveal's key word already names a different man in chapter 1, who also "stood aside" while a lamp went down; a reader cannot tell whether they are one person, and the foe's own journal says he never lit anything.

**NC-10 (A) The lighthouse-path arrival card announces the warden, then the fight is someone else, and the warden is alive at the next node.**
- "Each dusk the warden climbs this path to log a light that is not there, and strange ships steer for it onto the reef. He climbs looking at his feet." `<!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:50@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-l4 -->` (last panel, before the fight)
- "The warden of the tower is Enoch Marrable and he climbs it at dusk every night of the year." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:673@f06fcd50 BW_NODE_SCENES.scene.before.lines -->`
- Why: the card in front of the fight reads as "you are about to fight the warden"; the foe is the Lamplighter or the Wrecker, and then the warden gives you a quest.

**NC-11 (A) How the harbour lamp left the tower: on a chain, on men's shoulders, or carried over the causeway.**
- "He forged the chain the lamp went away on, and the town paid him for every link." `<!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:36@f06fcd50 BLACKSMITH_SMITH_LINES.bw-t4 -->`
- "He was on the stair the evening the lamp went down past him on the shoulders of paid men." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1547@f06fcd50 Lamplighter.journalEntry.body -->`
- "He had it carried across the causeway at the ebb" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1747@f06fcd50 SaintBeneath.journalEntry.body -->`
- Why: a thumb-length splinter needs no forged chain "for every link", and the chain echoes the great Lamp's 400 links, inviting the reader to confuse the two lamps.

**NC-12 (A) Where the Collier's daughter lies: the rock chapel, or the burying ground.**
- "A chapel cut into the rock. The Collier's daughter lies here." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:872@f06fcd50 CW_ENCOUNTER_FOES.cw-16.description -->`
- "The burners' wood grew from a burying ground, and Absalom Tarr, the Collier, saw it so by his piece. His daughter lay in that ground." `<!-- axiomancer-mechanics/src/Story/story-beats.ts:117@f06fcd50 STORY_BEATS.body -->`
- Why: two burial places for one girl.

**NC-13 (A) The Failing Ledge, played at the Tower Switchbacks, is about toll men who are not there.**
- "The toll men chalked a tally of the fallen on the rock, by the week, and laid wagers on the count. The chalk is fresh." `<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:159@f06fcd50 HAZARD_LIBRARY.intro -->`
- "Six men went up these switchbacks with a season's stores. The path remembers no one coming down." `<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:149@f06fcd50 breakwaterLayout.nodes.description -->`
- Why: the toll men belong to the high pass ("Men waited at the hut and asked a toll", `content.ts:753`); the switchbacks lead to an abandoned watchtower no one came down from, so "the chalk is fresh" cannot be true there.

**NC-14 (A) The Rising Water, played at The Wreck, has a stair the reef does not.**
- "Black water comes up the stair faster than you climb it." `<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:174@f06fcd50 HAZARD_LIBRARY.scenario -->`
- "The swell runs in through the gap where the tooth is gone and lifts the boat and drops her, and the weed on the reef goes out from under you like wet hide." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:457@f06fcd50 BREAKWATER_HAZARD_LINES.bw-h4 -->`
- Why: the player is on an open reef in the swell, not on a stair.

**NC-15 (A) The Creeping Rot, played at The Foothills, is a marsh fever on a dry scree path.**
- "The marsh breathes out a fever older than the road." `<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:238@f06fcd50 HAZARD_LIBRARY.scenario -->`
- "The scree goes out from under you where the cairns stood." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:455@f06fcd50 BREAKWATER_HAZARD_LINES.bw-p1 -->`
- Why: the node's own hazard line and the puzzle's scenario describe different ground.

**NC-16 (A) Seven men or eight at the fishermen's camp.**
- "Seven men sit about a fire of wreckwood far back under the overhang ... and the eighth sits apart with his back to it. That is Abel Corse" `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:595@f06fcd50 BW_NODE_SCENES.scene.before.lines -->`
- "You found seven men under an overhang where the sea could not see their fire. Abel Corse had been master of the boat for forty years." `<!-- axiomancer-mechanics/src/Story/story-beats.ts:81@f06fcd50 STORY_BEATS.body -->`
- Why: the recap drops the master from the count without saying why; if the master is dead ("Tell her the master is not", `content.ts:288`), neither line says so plainly.

**NC-17 (A) The Saint's eyes: open in the fight, shut when he kills you.**
- "His eyes open. Thirty years he kept them shut upon what he bought, and now he looks" `<!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:52@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-k2 -->`
- "He lays you out among his drowned, whole, in the rows, and looks upon you with his eyes shut." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1765@f06fcd50 SaintBeneath.causeLines.brutal -->`
- Why: the arrival card makes his opened eyes the turn of the fight; the defeat screen reverses it.

**NC-18 (A) Beacon toll gate: climbers "never came", yet every climber goes by the gate.**
- "Its keepers sat out a winter in there for climbers who never came." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1018@f06fcd50 BC_ENCOUNTER_FOES.bc-10.description -->`
- "Where are you bound. To the gate, then. They all are." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1064@f06fcd50 BC_FALLS_LINE -->`; "Every climber goes round by the gate now." `<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:82@f06fcd50 beaconCragsLayout.nodes.description -->`
- Why: the same road is both deserted and the only road everyone takes.

**NC-19 (A) Coralback's mercy places the fire-pan post at the pier end; the post stands on the harbour light pier.**
- "...to the harbour and the pier and the cold iron post at the pier end." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2175@f06fcd50 Coralback.mercyEntry.body -->`
- "On the pier stands an iron post with a fire pan at its head" `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:544@f06fcd50 BW_NODE_SCENES.scene.before.lines -->` (node: The Harbour Light Pier; "The Pier End" is a separate node, `breakwater.layout.ts:124`)
- Why: the map has a node called the Pier End with no post; a small slip, but on a named place.

**NC-20 (A) Who paid the key: "the Breakwater", or those who took the lamp.**
- "The key the Breakwater paid for its lamp would fit nothing here." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1197@f06fcd50 ldVaultDoor.entries.payload.lines -->`
- "They paid me a key when they took the lamp. I have not used it." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:295@f06fcd50 QUEST_NODES.bw-l5.turnInLine -->`
- Why: the town was the seller, paid in coin; the key came from the buyer's side, so "the Breakwater paid" reverses who paid whom.

## B: timeline and order

**NC-21 (B) The narrator "never" came up from the Deep, yet stood in a room that has existed only thirty years.**
- "Nine hundred and twelve steps to the floor. I have counted them going down and never coming up." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1137@f06fcd50 ldArrival.lines -->`
- "The lamplighters came down these stairs behind the Lamp and none climbed back." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1165@f06fcd50 LD_CAMP_NODES.ld-17 -->`
- "I have stood in that room. I will not tell you when." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:716@f06fcd50 BW_NODE_SCENES.scene.before.lines -->` (the Saint's room, where the lamp has lain since the sale 30 years ago)
- Why: if he followed the Lamp down and never climbed back, he cannot have stood beside the harbour lamp in the keep, nor "walked it both ways" on the river bridge (`content.ts:829`), unless those came before the fall, which the sale's date forbids.

**NC-22 (B) The beacon is lit for fire on the stair, but it was lit the night you crossed a river far below.**
- "Its glass is turned down into the mountain, to tell what lies under it that someone is on the stair with fire." `<!-- axiomancer-mechanics/src/World/Continents/Northern-Continent/beacon-crags.ts:38@f06fcd50 beaconCrags.description -->`
- "It was lit the night you crossed the bridge. It was lit for you." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1009@f06fcd50 BC_ENCOUNTER_FOES.bc-2.description -->`
- Why: on the night of the bridge the player is a whole chapter away from the stair, so the rule the map states does not explain the lighting.

**NC-23 (B) "No one could tell you what the light was for", after the map already told you.**
- "The largest piece of the Lamp hangs over a giant that sleeps only while it burns, and the light is failing." `<!-- axiomancer-mechanics/src/World/Continents/Northern-Continent/lantern-deep.ts:39@f06fcd50 lanternDeep.description -->` (the map's description, read on arrival)
- "No one could tell you what the light was for, only what it cost." `<!-- axiomancer-mechanics/src/Story/story-beats.ts:147@f06fcd50 STORY_BEATS.body -->` (told on entering the Lantern Deep)
- Why: the Creditor beat then presents the same fact as a discovery ("In his books you read what the light was for", `story-beats.ts:153`), after the player has known it since arrival.

**NC-24 (B) The story beat told on entering the Beacon Crags narrates the monastery before you can reach it.**
- *(told on entering the Beacon Crags)* "A house of brothers on that mountain kept its rule in the dark and would not buy a light, and they would have had you stay. The road went on past their door." `<!-- axiomancer-mechanics/src/Story/story-beats.ts:129@f06fcd50 STORY_BEATS.body -->`
- The monastery is a separate node: "Brother Aldous says, We do not buy light. Put down what you carry and stay." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1041@f06fcd50 BC_CAMP_NODES.bc-6 -->`
- Why: on the Story page this is past tense about a visit that has not happened, and may never happen.

**NC-25 (B) "At the mine mouth I had told you the galleries before you saw them", but the galleries are never seen.**
- "At the mine mouth I had told you the galleries before you saw them too." `<!-- axiomancer-mechanics/src/Story/story-beats.ts:141@f06fcd50 STORY_BEATS.body -->`
- "Three galleries down, a hall, and a great light hanging at the bottom. The mouth is still ahead." `<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:76@f06fcd50 beaconCragsLayout.nodes.description -->`
- Why: the mine has no scene and the road leaves by the glacier shrine, so the player never sees the galleries the recap says they saw.

**NC-26 (B) "On leaving the Lantern Deep" cannot happen: the deep stair is terminal; and the Breakwater has no chapter-complete card.**
- *(on leaving the Lantern Deep)* "THE LANTERN DEEP" `<!-- axiomancer-mobile/state/presenters/chapter-complete.copy.ts:12@f06fcd50 CHAPTER_COMPLETE_CHAPTER_NAMES.lantern-deep -->`
- *(sealed terminal scene, no travel follows)* "Past the ruined city the floor of the Deep breaks off, and a stair goes down into the dark" `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1216@f06fcd50 ldDeepStair.entries.payload.lines -->`
- Why: one chapter card is unreachable and the first chapter has none, so the four chapters close unevenly.

**NC-27 (B) The Saint's story beat waits for "spared or finished", which a boss never offers.**
- *(told once the Saint Beneath is beaten, spared or finished)* "The Saint Beneath" `<!-- axiomancer-mechanics/src/Story/story-beats.ts:98@f06fcd50 STORY_BEATS.title -->`
- *(on victory, only if no spare or finish was answered (a boss never asks the mercy check) ...)* `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1760@f06fcd50 SaintBeneath.finalBlowLines.brutal -->`
- Why: two of the three triggers can never fire; and the narrator's "Every one you spared ... I saw" never covers the bosses.

**NC-28 (B) Up the southern cliff to the northern continent.**
- "A stair is cut up through the southern cliff, four hundred and eighty steps" `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:942@f06fcd50 cwStairCave.entries.payload.prompt -->`
- "CONTINENT · NORTHERN" `<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:61@f06fcd50 beaconCragsLayout.continent -->`
- Why: the map heading and the stair point opposite ways; a reader drawing the journey cannot place the crags.

## C: tone and purpose

**NC-29 (C) Player-visible ledger text breaks off mid-sentence.**
- "...the mark of who owed it, and the mark was his. He had counted himself in to make" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1270@f06fcd50 TitheCollector.mercyEntry.body -->` (entry ends there)
- "He has never forgiven himself for standing aside, and so he" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1549@f06fcd50 Lamplighter.journalEntry.body -->` (entry ends there)
- Why: both are earned rewards; may be an extraction artefact, but as read they are broken.

**NC-30 (C) Lines out of the voice.**
- "His will went from him many moons ago, but the collecting did not." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1223@f06fcd50 TitheCollector.description -->`
- "Caves lie in the south where many have entered only to exit as a shadow of who they once were." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:881@f06fcd50 CW_ENCOUNTER_FOES.cw-19.description -->`
- "Plunder the corpses left by the previous patrons" `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:58@f06fcd50 CAVE_CACHE_ACTIONS.item -->`
- "The hymn is heard but ignored by those who know better." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1297@f06fcd50 CaveChoir.description -->`
- Why: stock phrases and a modern, jokey register in a text otherwise plain, concrete and grave.

**NC-31 (C) The East Cave's foe card puts it "in the south".**
- "The East Cave" `<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:92@f06fcd50 charcoalWoodLayout.nodes.label -->` vs "Caves lie in the south" `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:881@f06fcd50 CW_ENCOUNTER_FOES.cw-19.description -->`
- Why: the line names a direction the map contradicts and reads as a generic placeholder.

**NC-32 (C) Placed foes have moves shown as bare names with no text.**
- "Stagnant" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1886@f06fcd50 STAGNANT.name -->`, "Hush" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:216@f06fcd50 HUSH.name -->`, "The Pews" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:316@f06fcd50 THE_PEWS.name -->`, "Rope" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:442@f06fcd50 ROPE.name -->`, "Static Bloom" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1815@f06fcd50 STATIC_BLOOM.name -->`, "Settle" `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:190@f06fcd50 SETTLE.name -->`
- Why: if the screen shows these as written, the player sees a move with no explanation; the Choir's "Antiphon" text also points at "The Pews", which says nothing.

**NC-33 (C) Two hazard texts for one node.**
- "The river has been over the meadow and gone back. ... the ground is soft as gruel and takes you to the knee." `<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:454@f06fcd50 BREAKWATER_HAZARD_LINES.bw-m2 -->`
- *(played at The River Meadow)* "Dogs on both ridges, every rib showing." `<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:222@f06fcd50 HAZARD_LIBRARY.scenario -->`
- Why: silt and starving dogs on ridges are two different dangers in a flat flood meadow; the same pattern makes NC-13 to NC-15.

**NC-34 (C) Two hazard cards with flavour but no name.**
- "Half-fall, half-fly across the gap." `<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:51@f06fcd50 HAZARD_DECK.flavor -->`; "Momentum is the only thing holding you up." `<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:52@f06fcd50 HAZARD_DECK.flavor -->`
- Why: every other hazard card has a name; these read as orphaned.

**NC-35 (C) The Saint's motive given two ways.**
- "He bought the harbour's lamp and sat down beside it to keep it safe." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1697@f06fcd50 SaintBeneath.description -->`
- "...and he sat down beside it to see what a man looked like who cast no shadow." `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1749@f06fcd50 SaintBeneath.journalEntry.body -->`
- Why: guardian or gazer; the story beat takes the second, the phase card the first. Compatible, but the text never ties them.

**NC-36 (C) A large block of written lines is unreachable per its own tags.**
- Seven foes tagged "not placed in the game: no player reads this": Gallows Crow, Crane-Hook, Lamprey-Knot, Curfew-Ringer, Wreck-Picker, Smokehouse Gutter, the Toll-Keeper (e.g. `<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:679@f06fcd50 GallowsCrow.name -->`); both continent blurbs (`starting-world.ts:20`, `:24`); the default village keeper lines (`village.copy.ts:28`, `:31`, `:37`); the inn rest line (`rest.copy.ts:28`); the remove-a-card line (`village.copy.ts:114`); the dev puzzle screens.
- Why: some of the best Breakwater writing (the toll-keeper's 411 marks, the crane that dipped a swimmer, the curfew bell) is never read, while placed nodes (the Crane Quay, the High Pass) point at it.

## Fact ledger (by entity)

Each claim with its source. `ct` = `axiomancer-mechanics/src/World/MapEvents/content.ts`, `el` = `axiomancer-mechanics/src/Enemy/enemy.library.ts`, `sb` = `axiomancer-mechanics/src/Story/story-beats.ts`, `bl` = `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts`; all `@f06fcd50`.

### People and powers
- **Narrator**: knows the count of the links (ct:503); stood under the Lamp young (ct:831); walked the river bridge both ways (ct:829); has stood in the Saint's room (ct:716); counted 480 steps (ct:942), 160 planks (ct:1047), 912 steps "going down and never coming up" (ct:1137); is near (ct:1139); last lamplighter, paid, turned the winch (ct:1217); keeps the book of every piece and copy (ct:1218); witnessed every spare and finish, forgives nothing (ct:1219); wants the pieces, cannot carry them down (ct:1220-1221); has a shadow (ct:1216); counts the next pilgrim (game-over.copy.ts:9).
- **Ann Greave**: at the windmill, brother on the boat (ct:506); "the miller's widow" (bl:108); at the rail with her brother at the end (ct:779).
- **Abel Corse**: master 40 years, steered for a white light (ct:596); grandson 11 called rocks twice (ct:597); "Seven living ... the master is not" (ct:288).
- **Enoch Marrable**: climbs nightly, logs a false light 30 years (ct:673-674); 4 shillings a week; charts inland (ct:675); paid a key, never used (ct:295); "lost overboard" (ct:294).
- **Serjeant Dunmore**: orders (ct:700); son in at 16, shadow 4 winters, bread through grate (ct:701); "Tell him nothing. Pass." (ct:302).
- **The Saint Beneath**: bought the harbour lamp 30 years ago (ct:544, el:1697); windowless room (el:1748); fed the drowned through the sea door (el:1752); eyes shut 30 years (ct:715, arrival-lines.ts:52); prayed to as the Saint Beneath (ct:649).
- **Tolliver Pease**: keeps the chain, bought (ct:740); penny in the shilling (ct:308); chain slack when the lord dies (ct:309).
- **Osric Kell**: forged the chain the lamp went away on (blacksmith.copy.ts:36). **Hob Lathe** (ct:623), **Verity Scole** (ct:624).
- **Absalom Tarr, the Collier**: piece in the oldest kiln (ct:877); daughter in the rock chapel (ct:872) or the burying ground (sb:117).
- **Silas Penhallow, the Beaconward**: stone gate, master never seen (ct:1033); broke the keystone (ct:1023); takes tallow and lambs (ct:1039).
- **Obadiah Strand, the Creditor**: debt of every lamp, pledge piece, empty eye (ct:1157); books in an old fine hand (sb:153).
- **The Lamplighter (Breakwater foe)**: swept the tower as a boy (el:1545); stood aside on the stair (el:1547); pays for his flame weekly (el:1557).
- **The Death Beholder**: boss of cw-17, bc-15, ld-16 (el tag at 2483); three men, three pieces (el:659).
- **The giant**: sleeps under the largest piece while it burns, no shadow (ct:1173, lantern-deep.ts:39).
- **The Owed**: the Lamp's forbidden shadows, in the sea (ct:503); in the shallows by the causeway (ct:688).

### Places
- **Breakwater**: map i of iv, Coastal (bl:96, 99); lamp sold 30 years ago (Coastal-Village/breakwater-chapter.ts:114); keep west of town (ct:636), river east (ct:610).
- **Charcoal Wood**: map ii of iv, Coastal (charcoal-wood.layout.ts:63, 66); a wood from a burying ground (charcoal-wood.ts:38).
- **Beacon Crags**: map iii of iv, Northern (beacon-crags.layout.ts:61, 64); reached by the southern cliff stair (ct:942).
- **Lantern Deep**: map iv of iv, Northern (lantern-deep.layout.ts:66, 69); a city under the mountain (lantern-deep.ts:39).
- **The lighthouse**: 206 steps, the 7th from the top loose (ct:661, bl:144).

### Objects
- **The Lamp**: 400 links, no oil or tending, no shadows (ct:503); let down, broken, sold (ct:504); lowered by the narrator (ct:1217).
- **Harbour lamp / splinter**: in the tower, flame kindled at the pier (ct:544); went away on a chain (blacksmith.copy.ts:36), on shoulders (el:1547), across the causeway (el:1747); on the keep floor (ct:714); a splinter no longer than your thumb (ct:777).
- **Collier's piece** (ct:877), **Beaconward's piece** (sb:135), **Creditor's pledge** (ct:1157), **largest piece** over the giant (ct:1173).
- **The Paid Key**: iron, never turned, paid to Marrable for the harbour lamp (breakwater-chapter.questline.ts:47-48); fits the keep gate (questline.ts:134); fits nothing in the Deep (ct:1197).
- **The town's book**: on the hulk, tithe column (ct:570-571).

### Numbers
400 links (ct:503, sb:63, ct:1218). 30 years (ct:544, ct:674, ct:715, questline.ts:125). 31 shadows (ct:520). 206 steps (ct:661). 40 years, 11 years, 9 fathom (ct:596-597). 7 living (ct:288). 16 years, 4 winters (ct:701). 4 shillings a week (ct:675). 2 years without herring (ct:622, village.copy.ts:66). 6 men, 3 years of log (ct:728). 5 boats (el:1932). 212 paces (ct:829). 480 steps (ct:942). 1,000 feet (ct:1046). 160 planks, 109th gone (ct:1047). 104 paces (ct:1058). 7, Tamsin (ct:1014). 912 steps (ct:1137). 41 of 42 poles (ct:1165). Cradle 2006 (blacksmith.copy.ts:44). 411 marks (el:1414, unplaced).
