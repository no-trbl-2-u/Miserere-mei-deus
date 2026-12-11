# Miserere Mei, Deus: every line a player sees

**Status:** HISTORICAL (a dated snapshot of every line the player sees on main, 2026-12-08; it is not kept current)

Collected 2026-12-08 from main (dfd8ed0ae) by three Haiku agents; text quoted verbatim, sources in comments. Not committed.

# Part 1: World, map and quests

# Narrative text, World and NPCs (verbatim)

Source: `axiomancer-mechanics/src/World/` and `axiomancer-mechanics/src/NPCs/` in the repo at `C:/Users/notrb/Workspace/.claude/Miserere-mei-deus/adoring-bardeen-680f93`. Read-only. Strings are quoted as the rendered text (TypeScript escapes such as `\'` shown as `'`). Template strings keep their `${...}` expressions. Entries marked "(placeholder)" carry a `[content]` prefix or are an obvious stand-in.

Order: the way a player meets the text. Opening blurbs first, then the Breakwater (chapter 1) map in story order, the quest chain, the later Act 1 maps, the shared hazard minigame, the Aporia labyrinth, the village and shop counters, and endings last.

Skipped on purpose: tests, mocks, IDs, numeric tuning, code logic, and file-header comments (not shown in game). The one exception is the Breakwater puzzle candidate labels in `Hazard/puzzle/hazard-puzzle.candidates.ts`, which are mechanics, not story. The `NPCs/` folder holds only dialogue helper code and no authored lines.

## Chapter opening: continent blurbs

<!-- axiomancer-mechanics/src/World/starting-world.ts:73 -->
- Coastal continent catalogue blurb: "The coastal continent is a landmass bordered by the sea to the east and west. It is home to a variety of biomes, including forests, mountains, and plains."

<!-- axiomancer-mechanics/src/World/starting-world.ts:77 -->
- Northern continent catalogue blurb: "The northern continent begins underground. Iron caverns climb toward the first city; a river runs on from there. Nobody arrives by daylight."

## The Breakwater: map, gates and held roads

<!-- axiomancer-mechanics/src/Continents/Coastal-Village/breakwater-chapter.ts:114 -->
<!-- axiomancer-mechanics/src/World/Continents/Coastal-Village/breakwater-chapter.ts:114 -->
- Map description: "[content] The Breakwater." (placeholder)

<!-- axiomancer-mechanics/src/World/Continents/Coastal-Village/breakwater-chapter.ts:105 -->
- Keep gate reason (shown when the keep gate is shut): "The keep gate is barred and the serjeant has his orders."

<!-- axiomancer-mechanics/src/World/Continents/Coastal-Village/breakwater-chapter.ts:108 -->
- River bridge reason (shown when the bridge is shut): "The chain is drawn across the bridge while the lord of the keep lives."

## The Breakwater: node names (place names per node)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:209-253 -->
- bw-w1: "Windmill"
- bw-w2: "Gallows crossroads"
- bw-w3: "Field road"
- bw-w4: "West cliff road"
- bw-w5: "Keep causeway"
- bw-k1: "Keep gate"
- bw-k2: "Sea keep"
- bw-h1: "Quay end"
- bw-h2: "Crane quay"
- bw-h3: "Harbour light pier"
- bw-h4: "The wreck"
- bw-h5: "Moored ship"
- bw-h6: "Sea cave mouth"
- bw-h7: "Long pier"
- bw-h8: "Pier end"
- bw-c0: "Cave face"
- bw-c1: "Sea cave"
- bw-c2: "Fishermen's camp"
- bw-t1: "Harbour steps"
- bw-t2: "Bridge approach"
- bw-t3: "Town gate"
- bw-t4: "Harbour town"
- bw-t5: "Back lanes"
- bw-t6: "Upper town"
- bw-b1: "River bridge"
- bw-b2: "Far bank"
- bw-l1: "Cliff crossroads"
- bw-l2: "Clifftop chapel"
- bw-l3: "Cliff road"
- bw-l4: "Lighthouse path"
- bw-l5: "Lighthouse"
- bw-d1: "Fishing hamlet"
- bw-d2: "Boat sheds"
- bw-d3: "Hamlet rise"
- bw-d4: "Tower switchbacks"
- bw-d5: "Old watchtower"
- bw-m1: "South fork"
- bw-m2: "River meadow"
- bw-m3: "Riverbank"
- bw-m4: "Manor road"
- bw-m5: "Walled manor"
- bw-p1: "Foothills"
- bw-p3: "High pass"

## The Breakwater: arrival lines (encounter cards)

<!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:28-33 -->
<!-- The line is generated as "[content] <place>." for every fight, elite and boss node. -->
- bw-w2: "[content] Gallows crossroads." (placeholder)
- bw-w3: "[content] Field road." (placeholder)
- bw-w5: "[content] Keep causeway." (placeholder)
- bw-h1: "[content] Quay end." (placeholder)
- bw-h2: "[content] Crane quay." (placeholder)
- bw-h3: "[content] Harbour light pier." (placeholder)
- bw-h7: "[content] Long pier." (placeholder)
- bw-k2: "[content] Sea keep." (placeholder)
- bw-t1: "[content] Harbour steps." (placeholder)
- bw-t2: "[content] Bridge approach." (placeholder)
- bw-t3: "[content] Town gate." (placeholder)
- bw-t6: "[content] Upper town." (placeholder)
- bw-c1: "[content] Sea cave." (placeholder)
- bw-l1: "[content] Cliff crossroads." (placeholder)
- bw-l4: "[content] Lighthouse path." (placeholder)
- bw-d1: "[content] Fishing hamlet." (placeholder)
- bw-d3: "[content] Hamlet rise." (placeholder)
- bw-m1: "[content] South fork." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:83-88 -->
- Elite road line, only appended to an approved (non-placeholder) arrival card. Generated text, none is shown today: "Holds the road to <place>", with the place being Keep gate (bw-w5), Fishermen's camp (bw-c1) and Lighthouse (bw-l4).

## The Breakwater: hazard node descriptions

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:401 -->
- Hazard node description pattern (shown on each Breakwater hazard node, the place name filled in): "[content] <place>." (placeholder). Resolves to: "[content] The wreck." (bw-h4); "[content] River meadow." (bw-m2); "[content] Foothills." (bw-p1); "[content] Manor road." (bw-m4); "[content] Back lanes." (bw-t5); "[content] Clifftop chapel." (bw-l2); "[content] Tower switchbacks." (bw-d4). (placeholder)

## The Breakwater: rests and their dreams

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:402 -->
- Rest description pattern: "[content] <place>." (placeholder). Resolves to "[content] West cliff road." (bw-w4); "[content] Moored ship." (bw-h5); "[content] Cliff road." (bw-l3). (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:421-425 -->
- bw-w4 dream: "[content] A dream of the West cliff road." (placeholder)
- bw-h5 dream: "[content] A dream of the Moored ship." (placeholder)
- bw-l3 dream: "[content] A dream of the Cliff road." (placeholder)

## The Breakwater: loot caches

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:63-71 -->
<!-- Node mapping (LOOT_NODES, line 288): bw-h8 = cache 0, bw-d2 = cache 1, bw-m3 = cache 2, bw-d5 = cache 3, bw-p3 = cache 4 -->
- Cache at bw-h8 (Pier end): "A purse of shillings snagged in the netting, its owner long gone."
- Cache at bw-d2 (Boat sheds): "A waterlogged strongbox wedged under the pilings."
- Cache at bw-m3 (Riverbank): "Loose shillings spill from a cracked jar in the rocks."
- Cache at bw-d5 (Old watchtower): "[content] A coin box behind the watchtower's fallen stair." (placeholder)
- Cache at bw-p3 (High pass): "[content] A traveller's purse caught in the rocks of the high pass." (placeholder)
- Cache card and item action lines (all Breakwater caches): "[content]" for both (placeholder)

## The Breakwater: travel prompts

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:291-304 -->
- bw-h6 (Sea cave mouth): "[content] The sea cave runs under the cliff, down to a cove." (placeholder)
- bw-c0 (Cave face): "[content] The cave runs back up toward the harbour." (placeholder)
- bw-b2 (Far bank, travel to the Charcoal Wood): "The bridge has a toll-house and no keeper. Across it, the road runs into a wood full of smoke."

## The Breakwater: villages

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:152-160 -->
<!-- The villages are named by their node place names; the Anvil line is shared (see the Anvil section). -->
- bw-t4 village name: "Harbour town"
- bw-m5 village name: "Walled manor"

## The Breakwater: scenes (played before each node's own event)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:445-734 -->
<!-- Every scene is a cutscene with scene key "windmill-headland" unless noted; the lines are one panel each. -->

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:447 (bw-w1 windmill, the chapter opening; gives quest step 1) -->
- bw-w1, panel 1: "Before the roads there was one lamp over all this country. It hung from a chain of four hundred links and burned without oil or tending, and whatever stood beneath it cast no shadow, neither man nor beast nor standing stone. I know the count of the links. The shadows it forbade did not perish. They went into the sea, and the folk of this coast call them the Owed."
- bw-w1, panel 2: "Then the lamp was let down and broken, and the pieces were carried off like the relics of a murdered saint to the houses of those who could pay. You come to the coast in the age that followed, on foot, through fields gone to thistle and dock and the grey stalks of a grain no one has sown in living memory. The sea beyond is black from shore to rim."
- bw-w1, panel 3: "A windmill stands on the headland with its sails lashed and its stones still. Below it lies a walled harbour built against a reef that curves out of the surf pale and toothed, and on the far head a tower with no fire in it. A woman waits in the door of the mill."
- bw-w1, panel 4: "Ann Greave says, You are going down. Am I wrong. I am not. A boat of ours did not come in last night and my brother is in her, and who in that town has an hour to walk the shore and look. No one. So it is you. She looks at your hands and then at the road. Find her men, she says, and she does not say it twice."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:463 -->
- bw-w2, panel 1: "At the crossroads stands a frame of grey oak with an iron cresset hung from its arm, to bring walkers in off the heath. When the fires failed the walkers yet came, in snow and in fog, and they lie under the cairns along the ditch where the frost found them."
- bw-w2, panel 2: "Their shadows did not lie down with them. On a clear night you may see those yet upon the heath, thirty one, walking in file toward a fire that is not there."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:476 -->
- bw-h1, panel 1: "After dusk the harbour goes on working. Men coil line by the feel of it and step from gunwale to gunwale with no lantern among them. You go down among the tarred hulls and the stacked creels and the nets hung like the cerements of some drowned order, and no one calls out. Beyond the mole the sea heaves under the stars and gives none of them back."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:488 -->
- bw-h3, panel 1: "On the pier stands an iron post with a fire pan at its head, where a flame was kindled each dusk from the lamp in the tower. Thirty years gone the council sat one evening and sold that lamp to the lord of the keep by a show of hands. Each house that raised a hand was paid in coin, and no word of it was sent to the ships."
- bw-h3, panel 2: "That night the sea came up the harbour steps as far as the third stair and stood there until morning, black and without wave, and went down again."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:501 -->
- bw-h4 (the wreck), panel 1: "She lies on the outer reef with her back broken across it. At the ebb you can see the sockets, each wider than a well, and the boat lies in the gap where a tooth is gone, and the swell goes in and out of her like breath. Her nets are aboard and her oars are shipped and there is no one in her."
- bw-h4, panel 2: "Whatever owned this jaw was dead before the sea was salt. The town calls it the Gape and fishes in its lee."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:514 -->
- bw-h5 (moored ship), panel 1: "A hulk lies chained at the inner mole and in her great cabin the town keeps its book. Each wreck has a page. The shares are set down by household, and the custom is written at the head of every leaf, that no swimmer is to be taken from the water until the cargo is in."
- bw-h5, panel 2: "They hold to it. When the cargo is ashore the children are let down among the drowned before any grown man, that they may have first choice of the boots, and the mothers stand at the rail and call down which to take. The drowned, when the boots are off them, are rowed by night to the sea door of the keep. The book calls this the tithe and has a column for it."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:527 -->
- bw-c0 (cave face), panel 1: "The cave lets you out beneath the cliff into a cove no boat could find. The water lies still as poured lead. Where the swell turns the weed a cold fire wakes in it and runs and goes out, green and without heat, and by that light you see your own shadow on the shingle. It lies as a shadow should. You stand a while and look at it."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:539 -->
- bw-c2 (fishermen's camp), panel 1: "Seven men sit about a fire of wreckwood far back under the overhang, where the sea cannot see it, and the eighth sits apart with his back to it. That is Abel Corse, who was master of the boat. He does not turn."
- bw-c2, panel 2: "Abel Corse says, Wind north and east, backing. Nine fathom on the lead and shoaling. Forty years the master has brought her in by the feel of the bottom. That night there was a light on the head, white, and nothing in the boat cast a shadow by it, and the master put the helm over and stood in for it like a man going home."
- bw-c2, panel 3: "He says, The boy was in the bow to call the rocks. Eleven years old, the master's daughter's son. He called them. He called them twice. The master said, Hush, it is lit. The sea gave the boy back on the second tide and the men put him under stones above the wrack, and they keep a watch on the stones."
- bw-c2, panel 4: "He has the boy's bow line in his lap. He has coiled it and shaken it out and coiled it again since they came ashore, and he is coiling it now."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:554 -->
- bw-t2 (bridge approach), panel 1: "The river comes down to the sea east of the town and one bridge crosses it, with a chain drawn across at the height of your chest. On the far bank the country lies low and wooded and a smoke stands over it from end to end like a second and lower sky. No bird crosses in either direction. The water runs clear to midstream and beyond midstream it runs grey, and the two do not mingle."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:566 -->
- bw-t4 (harbour town, the village), panel 1: "The herring did not come this year nor the year before. What the nets bring up now is black and boneless and is put back with a prayer. The town sits to its supper behind closed shutters, and the bowls are shallow and the children quiet, and the old go early to bed that they may be hungry in their sleep and not in company."
- bw-t4, panel 2: "Hob Lathe keeps the inn. He says very low, You will want a bed. It is the quiet season. It has been the quiet season some while. He sets the bowl before you as if it might wake."
- bw-t4, panel 3: "Verity Scole keeps the shop. She says, Salt, a peck, two shillings. Line, the fathom, a penny. Talk is a shilling the quarter hour and you have had a third of one. Across the lane Osric Kell stands at a cold forge and looks at the iron you carry. He says, Poor, and goes back in."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:580 -->
- bw-t6 (upper town), panel 1: "Above the lanes the houses are tall and built of dressed stone. Every window in the street looks west along the shore toward the keep, and in each a chair is set, and at evening the chairs are filled. There is not one pane in all that hill of glass that faces the sea."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:592 -->
- bw-l2 (clifftop chapel), panel 1: "The chapel on the cliff was built to face the rising sun. The town drew it round on rollers in one summer to look upon the keep. The priest who would not carry the altar across was put out on the cliff road in January, and the one who came after was paid."
- bw-l2, panel 2: "Where the altar lamp hung they have hung a glass float filled with seawater from under the keep, and at night it is very faintly white. They kneel beneath it to the lord of that house and call him the Saint Beneath."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:605 -->
- bw-l3 (cliff road), panel 1: "The road runs along the cliff top through thrift and short grass and the wind comes clean off the water. Ahead the tower stands unlit against the sky. It is a single bone, hollowed, and the stair winds up inside it where the marrow was. Two hundred and six steps to the lamp room. You did not ask. The seventh from the top is loose and was loose before any lamp was carried up it."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:617 -->
- bw-l5 (lighthouse), panel 1: "The warden of the tower is Enoch Marrable and he climbs it at dusk every night of the year. He trims no wick, for there is none. He stands his watch beside the empty mount and at dawn he comes down and writes in the log."
- bw-l5, panel 2: "He turns the book that you may see it. Enoch Marrable says, Fourteenth of the month. Wind south west, fresh. Lit at the sixth hour, burned clear, doused at dawn. Thirty years and no entry missed. Remark the hand."
- bw-l5, panel 3: "The town pays him four shillings a week to write it. Each quarter the log goes inland to the men who draw the charts, and the charts yet show a light on this head, and the masters of strange ships yet steer for it with their crews asleep below. He is proud of the hand."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:631 -->
- bw-w5 (keep causeway, elite), panel 1: "A causeway of fitted stone runs out to the keep and the tide covers it twice in a day. Along the wrack line the town has left what it leaves. Loaves gone green, a bell with no tongue, a comb, a christening spoon."
- bw-w5, panel 2: "Beyond these the Owed stand in the shallows in their hundreds, in the shapes of men and of cattle, facing the keep, and the tide goes through them."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:644 -->
- bw-k1 (keep gate), panel 1: "The gate of the keep is oak banded in iron and a serjeant stands before it in a coat too heavy for the season. Serjeant Dunmore says, None to pass without the key. None to pass without the key. Those are the orders and I have them by heart."
- bw-k1, panel 2: "There is a grate low in the gate. Each evening he kneels and puts bread through it and something on the other side takes the bread. His son went in at sixteen to serve the lord of the place. The boy's shadow came out again the same evening, alone, and it has stood at the foot of the serjeant's bed every night for four winters."
- bw-k1, panel 3: "Dunmore says, He was a talker. You could not get your word in. None to pass without. He stops there. Behind the gate something breathes, slow and wet, and the serjeant brushes the crumbs from his knee."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:658 -->
- bw-k2 (sea keep, the chapter boss room), panel 1: "The stair goes down and not up. Under the keep is a round room with one door to the sea, shut now, and the lamp of the harbour burns on the bare floor, white and soundless. You look for your shadow and there is the floor and the light upon it."
- bw-k2, panel 2: "The lord of the place lies beyond the lamp. Thirty years in that light have taken the edges from him, and he is grown long and pale and scaled, with an old man's face still set in the front of him, its eyes shut. About him on the floor lie the tithes of all those years, laid out in rows, and not one of them has been let to rot."
- bw-k2, panel 3: "He turns toward you what serves him for a face. I have stood in that room. I will not tell you when."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:672 -->
- bw-d5 (old watchtower), panel 1: "The tower on the north head was manned against a fleet that was said to be coming. Six men and stores for a season. The relief was to follow in the spring. The log is still on the table and the entries go on for three years in a smaller and smaller hand, and the last of them say only fog, and fog, and wind north, and fog."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:684 -->
- bw-b1 (river bridge), panel 1: "At the bridge head a small man sits on a stool beside the chain with a pot of something warm. Tolliver Pease says, Sit, sit. You want across. Everyone wants across. What will you give me to lift it. No, keep it, I cannot be bought. I have been bought already and the man was prompt."
- bw-b1, panel 2: "He says, While he sits in that house the chain stays drawn, and I would not cross if I were you, and I am not, thank God. Look at that smoke. Does that look like a country. He laughs and the river goes on under him in its two colours, bearing nothing."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:697 -->
- bw-p3 (high pass), panel 1: "The pass is the one road inland and there is a hut of stones at the top of it. In the hungry years families walked up from the coast with what they could carry. Men waited at the hut and asked a toll in coin of people who had only ever been paid in fish. Those who could not pay were relieved of their cooking pot. They turned back."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:709 -->
- bw-m5 (walled manor, the village), panel 1: "The manor stands inside its own wall and there are candles in the windows, tallow, bought dear from inland. No one at the gate asks your name or your road. A fire is lit for you and you sit before it, and for one night the dark is a thing that stands outside a wall."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:721 -->
- bw-b2 (far bank, the chapter's exit), panel 1: "From the far bank you look back. The keep is dark and the tower is dark. What you carried out of that room is a splinter no longer than your thumb, white and cold to hold. The town has watched you go."
- bw-b2, panel 2: "At nightfall they come out along the cliff with timber and pitch. You watch them build the fire with their own hands on the head above the reef. Then they go down to the rail and stand in a row with their children before them and wait, and someone has brought the book. Beyond the reef the black water has begun to move toward the fire."
- bw-b2, panel 3: "I have seen it done on other coasts. Inland a mountain you had taken for cloud shows one point of fire near its summit, and it was not there at dusk."

## The Breakwater: quest chain (questline "The Breakwater")

<!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:36-41 -->
<!-- Questline name: "The Breakwater" (line 109). Step quest names are the quest log keys below. -->

<!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:112-120 -->
- Step 1 quest name: "The Boat on the Rocks". Given at the windmill (bw-w1). Quest description: "A town boat went onto the outer reef in the night. Her men are not aboard and the town will not look. Find them."
- Step 1 objective line: "[content] Find the fishermen." (placeholder)

<!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:121-129 -->
- Step 2 quest name: "The Light He Saw". Taken at the fishermen's camp (bw-c2), paid on arrival. Quest description: "Abel Corse steered for a light on the head. No lamp has burned in that tower for thirty years. Ask its warden who lit it."
- Step 2 objective line: "[content] Reach the lighthouse." (placeholder)

<!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:130-139 -->
- Step 3 quest name: "The Paid Key". Taken at the lighthouse (bw-l5). Quest description: "No one lit the tower. A sea door stands open under the keep on certain nights, and the light is there. The key Marrable was paid fits the keep gate."
- Step 3 objective line: "[content] Bring the keep key." (placeholder)

<!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:140-150 -->
- Step 4 quest name: "The Saint Beneath". Taken at the keep gate (bw-k1), turned in at the river bridge (bw-b1). Quest description: "The lamp of the harbour burns under the keep, and the lord who bought it sits beside it. Go down."
- Step 4 objective line: "[content] Beat the sea keep's master." (placeholder)

<!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:44-50 -->
- Keep key item name: "The Paid Key". Item description: "An iron key, never turned. Enoch Marrable was paid it for the lamp of the harbour."

## The Breakwater: quest nodes (givers, lines, refusals)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:256-260 -->
- Quest node bw-c2 (step 1 turn-in, step 2 offer). Giver: "Abel Corse". Description: "Abel Corse says, Ask the man in the tower who lit it. The master would know that much."
- bw-c2 turn-in line: "Abel Corse says, Seven living. Tell her that her brother is one of the seven. Tell her the master is not."
- bw-c2 locked line (before step 1 is taken): "The men by the fire look past you. You were not sent, and they have nothing for one who was not sent."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:264-270 -->
- Quest node bw-l5 (step 2 turn-in, step 3 offer). Giver: "Enoch Marrable". Description: "Enoch Marrable says, Take it. I will enter it as lost overboard."
- bw-l5 turn-in line: "Enoch Marrable says, Entered as lit. It was not lit. Your man saw the sea door under the keep, standing open, and the light of it laid along the head. They paid me a key when they took the lamp. I have not used it."
- bw-l5 locked line: "Enoch Marrable is at his log and does not lift his head. He has no word for one who brings him no question."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:271-276 -->
- Quest node bw-k1 (step 3 turn-in, step 4 offer). Giver: "Serjeant Dunmore". Description: "[content] The keep gate, barred from the inside." (placeholder)
- bw-k1 turn-in line: "Serjeant Dunmore says, None to pass without the key. That is the key. Then those are the orders. If he knows you in there, tell him. No. Tell him nothing. Pass."
- bw-k1 locked line: "The serjeant does not move from the gate. None to pass without the key, he says, and you have no key."

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:278-283 -->
- Quest node bw-b1 (step 4 turn-in). Giver: "Tolliver Pease". Description: "[content] The River Bridge." (placeholder)
- bw-b1 turn-in line: "Tolliver Pease says, Well. He is done, then. I heard it in the chain, it has gone slack as a widow's purse. Cross. No charge. There is no one left to charge it to."
- bw-b1 locked line: "Tolliver Pease pats the chain as he would a dog. Not while he sits in that house, he says, and offers you the stool."

## The Breakwater: quest-node scene text (the windmill and the quest givers)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1105 -->
<!-- The Breakwater cutscenes above are the authored scene slots; the quest node lines are played from the node itself. -->

## Charcoal Wood (Act 1, map 2)

<!-- axiomancer-mechanics/src/World/Continents/Coastal-Village/charcoal-wood.ts:38 -->
- Map description: "[content] The Charcoal Wood." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:771-776 -->
- Arrival over the river bridge (cw-1 scene): "[content] The River Bridge." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:812-814 -->
- cw-9 camp (rest): "[content] The Hunting Lodge." (placeholder)
- cw-11 camp (rest): "[content] The Stilt Cottage." (placeholder)
- cw-15 camp (rest): "[content] The Woodcutters’ Camp." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:817-819 -->
- cw-3 hazard: "[content] The Ruined Shrine." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:821-826 -->
- cw-2 loot cache: "[content] The Ruined Tower." (placeholder)
- cw-6 loot cache (West Cave, the one cache with written action lines): "[content] The West Cave." (placeholder)
  - Card action line: "Read the runes inside the cave"
  - Item action line: "Plunder the corpses left by the previous patrons"
- cw-13 loot cache: "[content] The Hermit’s Hut." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:839-841 -->
- cw-20 stair cave travel prompt (door to the Beacon Crags): "[content] The Stair Cave." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:145-156 (ANVIL_LINE at 146) -->
- cw-18 village "The Well" (Anvil counter), with the Anvil line: "A lean-to forge, coals still breathing. The smith looks up from the anvil and nods at your dice."
- cw-18 village name: "The Well"

## Beacon Crags (Act 1, map 3)

<!-- axiomancer-mechanics/src/World/Continents/Northern-Continent/beacon-crags.ts:38 -->
- Map description: "[content] The Beacon Crags." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:892-896 -->
- bc-1 arrival scene: "[content] The Top Pass." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:913-917 -->
- bc-4 camp (rest): "[content] The Shepherds’ Village." (placeholder)
- bc-6 camp (rest): "[content] The Cliff Monastery." (placeholder)
- bc-14 camp (rest): "[content] The Mountain Inn." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:919-922 -->
- bc-3 hazard: "[content] The Hanging Lake." (placeholder)
- bc-9 hazard: "[content] The Rope Bridge." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:924-927 -->
- bc-5 loot cache: "[content] The Crag Castle." (placeholder)
- bc-16 loot cache: "[content] The Tunnel Bridge." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:941 -->
- bc-17 glacier shrine travel prompt (door to the Lantern Deep): "[content] The Glacier Shrine." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:152-156 -->
- bc-12 village "The Falls" (Anvil counter), using the shared Anvil line: "A lean-to forge, coals still breathing. The smith looks up from the anvil and nods at your dice."
- bc-12 village name: "The Falls"

## Lantern Deep (Act 1, map 4)

<!-- axiomancer-mechanics/src/World/Continents/Northern-Continent/lantern-deep.ts:119 -->
- Map description: "[content] The Lantern Deep." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:996-999 -->
- ld-1 arrival scene: "[content] The Surface Stair." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1020-1022 -->
- ld-2 camp (rest): "[content] The Ferry Landing." (placeholder)
- ld-10 camp (rest): "[content] The Market Grotto." (placeholder)
- ld-17 camp (rest): "[content] The East Stairs." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1025-1028 -->
- ld-4 hazard: "[content] The North Aqueduct." (placeholder)
- ld-9 hazard: "[content] The Sleeping Giant." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1031 -->
- ld-6 loot cache: "[content] The West Tunnel." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1043-1044 -->
- ld-15 vault door (sealed scenery, the Labyrinth's door): "[content] The Vault Door." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1059-1060 -->
- ld-18 deep stair (sealed, terminal): "[content] The Deep Stair." (placeholder)

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:152-156 -->
- ld-14 village "The Forge" (Anvil counter), using the shared Anvil line: "A lean-to forge, coals still breathing. The smith looks up from the anvil and nods at your dice."
- ld-14 village name: "The Forge"

## Shared village and shop counters

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:82-88 -->
- Village name fallback when no name is set: "The Smithy" (placeholder fallback; every authored Act 1 village has its own name)

<!-- axiomancer-mechanics/src/World/Village/village.engine.ts:58-60 -->
- Short-purse refusal (any village price): "you can't cover the <price> it costs"

<!-- axiomancer-mechanics/src/World/Village/village.engine.ts:86-87 -->
- Village rest refusals: "you have rested here this visit"; "your VITAE is already full"

<!-- axiomancer-mechanics/src/World/Village/village.engine.ts:198-199 -->
- Village card-shop refusals: "that card is not on offer here"; "sold this visit"

<!-- axiomancer-mechanics/src/World/Village/village.engine.ts:272-275 -->
- Village equipment refusals: "that piece is not on offer here"; "sold this visit"; "you already carry it"

## Anvil (blacksmith)

<!-- axiomancer-mechanics/src/World/Blacksmith/blacksmith.engine.ts:77-94 -->
- Anvil verb HONE, title: "THE EDGE TAKES". Body: "The hammer finds the die's dead weight and draws it out true. A miss face gives way to live mana."
- Anvil verb TEMPER, title: "TEMPERED IN THE DARK". Body: "Quenched and folded, a mana face hardens into something that pays: a new special, and the Conviction it carries."
- Anvil verb SWAP, title: "RE-GEARED". Body: "The old fitting comes off cold; the new one seats with a click the anvil seems to approve of."
- Anvil verb UPGRADE, title: "WORKED SHARPER". Body: "The smith lays the card flat on the anvil and works it until its numbers bite deeper."

<!-- axiomancer-mechanics/src/World/Blacksmith/blacksmith.engine.ts:159-160 -->
- Anvil refusal card title: "THE ANVIL REFUSES". Body: "The smith sets the hammer down. "<reason>.""

<!-- axiomancer-mechanics/src/World/Blacksmith/blacksmith.engine.ts:265 -->
- Anvil temper refusal reason: "no mana face to upgrade"

<!-- axiomancer-mechanics/src/World/Blacksmith/blacksmith.engine.ts:308-311 -->
- Anvil card-upgrade refusal reasons: "one card a visit, and that one is done"; "nothing you carry can take another upgrade"; "you can't cover the <price> it costs"

<!-- axiomancer-mechanics/src/World/RestChoice/restchoice.engine.ts:59 -->
- Rest-choice disabled reason: "no card in the deck can take another upgrade"

<!-- axiomancer-mechanics/src/World/Blacksmith/blacksmith.content.ts:12-13 -->
<!-- No witness variants are authored today (the variant was retired), so no variant text is shown. -->

## Loot cache action fallbacks

<!-- axiomancer-mechanics/src/World/MapEvents/types.ts:169-175 -->
- Placeholder cache action lines, shown on any cache without written action lines: card "[content]" (placeholder); item "[content]" (placeholder)

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.pools.ts:85-107 -->
<!-- Used by the Aporia default pool; see the labyrinth section. -->

## Shared hazard minigame: keywords and rewards

<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:28-38 -->
- Keyword SURGE: "Drop a matching-colour die on this card for its stronger, lower effect."
- Keyword FORCE: "Brawn against the rock — fills the FORCE meter."
- Keyword ESCAPE: "Speed across the gap — fills the ESCAPE meter."
- Keyword CONVERT: "Turn hostile ✕-dice into wild GOLD dice. Minor turns one; major turns them all."
- Keyword DRAW: "Pull more cards into your hand — more ways to cross."
- Keyword RE-CAST: "Re-roll all your unspent dice into fresh faces."
- Keyword GILDED: "Yellow cards are rare. They give a major effect for free; apply a yellow die to add their numbers."
- Keyword SALVAGE: "Drag this card to the bin to scrap it for a lesser benefit instead of playing it."
- Keyword CRACK: "Dead weight. This card does nothing and cannot be powered. It only clogs your hand."

<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:108-112 -->
- Reward Shillings, label "Shillings": "+${HAZARD_TUNING.rewards.shillings} shillings." (template; the number comes from tuning)
- Reward Shillings (risk), label "Shillings": "+${HAZARD_TUNING.rewards.riskShillings} shillings." (template)
- Reward Restored Vitae, label "Restored Vitae": "Recover ${HAZARD_TUNING.rewards.vitae} VITAE as the danger passes." (template)

<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:114-118 -->
- Consequence "Dead Weight": "A useless CRACK card is shuffled into your deck."
- Consequence "Scarred": "−${HAZARD_TUNING.rewards.maxhpScar} Maximum Vitae until you next rest." (template)
- Consequence "Bleeding": "Lose ${HAZARD_TUNING.rewards.minhpLoss} Vitae immediately." (template)

## Shared hazard minigame: cards

<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:47-79 -->
<!-- Card name, then flavour line. The first sixteen are live; the five tagged puzzle-only are shown only in hazard puzzles. -->
- DEAD-MAN HAUL: "Drag yourself up by rope and will."
- IRON GRIP: "Hands like a closing vise."
- SCRAMBLE: "Half-fall, half-fly across the gap."
- CLIFFRUNNER: "Momentum is the only thing holding you up."
- FAITH LEAP: "Close your eyes. Trust the far side."
- SURE FOOTING: "Read the ledge, then send your eyes ahead."
- READ THE WIND: "Let the valley turn the hostile gust to your back."
- BALANCE POLE: "Weight in both hands; shake the dice loose and begin again."
- UNBROKEN OATH: "You will not fall. You refuse — and the path answers."
- PILGRIM'S BLESSING: "Something older than the cliff steadies your hand."
- WAYFARER'S TITHE (puzzle-only): "Pay the road a little, and it shows you more of itself."
- TURN THE STONES (puzzle-only): "Pry the loose rocks over. Something steadier lies beneath."
- PAWNED BREATH (puzzle-only): "Spend the air you have not drawn yet. The cliff keeps the ledger."
- BREAKNECK HAUL (puzzle-only): "Up the rope faster than your legs can follow."
- HEADLONG DIVE (puzzle-only): "Throw yourself at the far side and leave your grip behind."
- CRACK (consequence card, dead weight): "The flaw travels with you now."

## Shared hazard minigame: the six hazards

<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:155-170 -->
- Hazard "CRACKED CLIFF PATH". Scenario: "The ledge fails underfoot. A shrine cache glints across the split." Intro: "The ledge sheds itself into the dark a stone at a time. Below, the valley is paved with pilgrims who trusted this path. You will join them — the cliff has already decided. Unless…" Board headline: "THE SPLIT WIDENS". Safe board note: "reach the passage mark to cross". Risk board note: "clear both meters to cross". Safe route name: "LEDGE CRAWL". Risk route name: "THE LEAP". Safe route description: "One combined meter — any progress counts. Forgiving, but the prize is plain." Risk route description: "Two meters, both required each round — split your hand between FORCE and ESCAPE." Reward labels: "Normal reward" (safe), "More shillings" (risk).

<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:172-186 -->
- Hazard "FLOODED UNDERCROFT". Scenario: "Black water climbs the crypt stairs. Something below is still breathing." Intro: "Black water swallows the stairs faster than you can climb them. The cold has your legs. The dark has the rest. No one drowns slowly here. The crypt keeps what it fills. Unless…" Board headline: "THE WATER RISES". Safe board note: "wade the long gallery before it fills". Risk board note: "dive the drowned shortcut — both meters". Safe route name: "THE LONG GALLERY". Risk route name: "THE DROWNED DOOR". Safe route description: "One combined meter — slow, cold, survivable. The water takes its toll either way." Risk route description: "Force the door and out-swim the surge. Both meters, every round." Reward labels: "Normal reward" (safe), "More shillings" (risk).

<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:188-202 -->
- Hazard "ASHFALL CROSSING". Scenario: "The burning field exhales. Each gust strips the path a little barer." Intro: "The ash falls warm as breath and does not stop. It fills your bootprints behind you, then your lungs. The field has buried armies without slowing. It will not even notice you. Unless…" Board headline: "THE ASH FALLS". Safe board note: "hold the cinder ridge to the far side". Risk board note: "run the ashfall flat — both meters". Safe route name: "CINDER RIDGE". Risk route name: "THE ASH RUN". Safe route description: "One combined meter — keep to the high stones and grind it out." Risk route description: "A dead sprint under falling ash. Both meters, and the last round is the worst." Reward labels: "Normal reward" (safe), "More shillings" (risk).

<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:204-218 -->
- Hazard "THE FAMINE MARCH". Scenario: "The road outlasted the rations days ago. The next well is a rumor." Intro: "Three days since the last crust. Your body has begun eating itself — politely, quietly, the way starvation always does. The road ahead is long and the road behind is longer. You die walking. Unless…" Board headline: "THE HUNGER DEEPENS". Safe board note: "forage the long way and keep moving". Risk board note: "force-march the dry flats — both meters". Safe route name: "THE FORAGE TRAIL". Risk route name: "THE DRY FLATS". Safe route description: "One combined meter — grub roots, drink dew, keep your feet moving. Slow starvation against slow progress." Risk route description: "March straight through on an empty belly. Both meters, every round, or the road keeps you." Reward labels: "Normal reward" (safe), "More shillings" (risk).

<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:220-234 -->
- Hazard "HUNTED BY BANDITS". Scenario: "Whistles on both ridges. The road behind is already closed." Intro: "They have your scent, your pace, and your road. Bandits do not chase — they herd, and the gully ahead is the pen. Whatever they leave of you will not need burying. Unless…" Board headline: "THE NOOSE TIGHTENS". Safe board note: "go to ground and slip the cordon". Risk board note: "break through the ambush — both meters". Safe route name: "GO TO GROUND". Risk route name: "BREAK THE LINE". Safe route description: "One combined meter — ditch, double back, wade the stream. Lose them slowly or not at all." Risk route description: "Run straight at the thinnest point of the cordon. Both meters, every round — hesitate and they close." Reward labels: "Normal reward" (safe), "More shillings" (risk).

<!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:236-250 -->
- Hazard "THE CREEPING ROT". Scenario: "The marsh air carries the fever. It has already found the cut on your arm." Intro: "The fever came in with the marsh water. It is already past your elbow, drawing black lines toward the heart. Bigger bodies than yours have died of half this. You have a day, perhaps less. Unless…" Board headline: "THE FEVER CLIMBS". Safe board note: "sweat it out at the hermit fires". Risk board note: "cut for the dry hills — both meters". Safe route name: "THE HERMIT FIRES". Risk route name: "THE DRY HILLS". Safe route description: "One combined meter — boil the wound, burn the chill, endure. The slow cure costs all the same." Risk route description: "Outrun the rot to clean air and high ground. Both meters, every round, on failing legs." Reward labels: "Normal reward" (safe), "More shillings" (risk).

## Aporia (labyrinth continent): the three acts

<!-- axiomancer-mechanics/src/World/Labyrinth/maps.ts:61 -->
<!-- Each act's map description is the act title: "Act I — The Colonnade", "Act II — The Archive", "Act III — The Proof" (content/act1, act2, act3 `title`). -->

### Act I, The Colonnade

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:16-22 -->
- Act title: "Act I — The Colonnade"
- Riddle (gate and act): "Name the only road that cannot mislead you."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:29-34 -->
- Gate at ap1-6 (The Gate of Assent): refusal lines, cycled in turn: "Painted words. You brought me paint."; "Right words, wrong feet. Order is an argument too."; "Guess freely. I keep the guesses. They keep, better than you would think."
- Gate success line: "The door swings without sound. The house assents."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:39-45 -->
- ap1-1 "The Narthex" (display 1). Scene: "a cold porch of pale stone. Three doors ahead, each lintel carved with one word. The left door (4) reads GATE. The middle (7) reads DOOR. The right (9) reads ARCH. A brazier, unlit. A stone bench worn smooth in one seat only."
- ap1-1 narration: "So. Another argument walks in on two legs. Hear the terms of the house. Anything here may be a clue. Not every clue is honest. Neither am I. You will want the road out. There is exactly one that cannot mislead you — name it at the gate below, and the gate will assent. The others lead where gates and arches lead: around. I have watched them go around for a very long time."
- ap1-1 Bench: "Worn by one sitter. The rest never stayed long enough."
- ap1-1 Brazier: "Cold. Fire is honest and was not wanted here."
- ap1-1 Door 4 (GATE): "A gate promises a wall. Walls promise an inside. Promises, promises."
- ap1-1 Door 7 (DOOR): "It says nothing else. How unlike everyone."
- ap1-1 Door 9 (ARCH): "An arch is a doorway that gave up on doors."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:79-84 -->
- ap1-2 "The Colonnade Proper" (display 7). Scene: "a roofless avenue of columns marching into painted dark. Every column bears a small carved plaque. One column, mid-row, wears a leather strap at shoulder height. Doors: back to 1, ahead to 11, a low side door to 6."
- ap1-2 narration: "The builders raised these columns to hold up nothing. It is the most honest work in the house. Count what cannot be divided, and you will not be misled. The rest is masonry."
- Strapped column: "Someone bound it so it could not wander. It is a column. Where would it go."
- Plaques: "Small words hold up large stones. Carved, every one. The maze carves. It does not paint. Should you meet paint, remember whose habit that is."
- Low side door (6): "The long way is popular. Popularity is not an argument."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:110-115 -->
- ap1-3 "The Hall of Plinths" (display 11). Scene: "a hall of empty pedestals, statues gone. One plinth at the center is intact. It bears nothing but a carved word. The rest are cracked, their inscriptions defaced."
- ap1-3 narration: "They carried the statues off to the last continent, or so the story runs. Stories run. Stone stays. Of the many that stood here, only one kept its footing — the unbroken one. Its fellows split three ways, four ways, six."
- Intact plinth: "One. Indivisible. It needed no statue to mean something."
- Defaced plinths: "Split things say split things. Ignore them."
- Door to 13: "Down. The house thinks with its bones."
- Door to 4: "That way smells of rainwater and repetition."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:147-151 -->
- ap1-4 "The Undercroft" (display 13). Scene: "a low vaulted cellar. FOUR visible doors: back up to 11, and onward to 8, 9, and 6. Along the blank south wall, a row of oil lamps. Five lamps, all burning. The wall beneath the fifth shows no door at all, only a shallow relief of a stair. A floor drain. Barrels gone soft."
- ap1-4 narration: "Thirteen, they said, is an unlucky count, and hurried. They counted four ways out of this cellar. I have kept house here longer than they were alive. I count five."
- Lamp row: "Lamps are lit where someone will walk. The house does not waste oil."
- Relief of a stair: "Decorative, surely. The mason carved a stair going up on a wall with nothing behind it. Masons are such dreamers."
- Drain: "Even the rain leaves this room eventually. Follow something that leaves."
- Doors 8 / 9 / 6: "Eight is twice four. Nine is thrice three. Six is friendly with both. What good company they keep. Note the hinges — set to swing one way, like most convictions."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:184-188 -->
- ap1-5 "The Lamplit Stair" (display 17). Scene: "a narrow stair rising behind the Undercroft wall, lamps at every seventh step. A landing with a lead-glass mirror, clouded. A small door to 23 tucked under the stair. The stair tops out at 19."
- ap1-5 narration: "You found the wall's other opinion. Good. Few meet the stair. Fewer meet the one climbing it. Look, there — in the glass. The only companion who takes every step you take, and forgives none."
- Clouded mirror: "It shows the climber. It has never once shown anyone else."
- Under-stair door (23): "A cell for the man who shod the walkers. Tradesmen keep the truest ledgers."
- Lamps: "Every seventh step. The house is showing off now."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:214-218 -->
- ap1-6 "The Gate of Assent" (display 19). Scene: "a single great door of black wood, no handle, no keyhole. A lectern before it with four empty carved sockets in a row. Above the door: "SAY THE ROAD.""
- ap1-6 narration: "Here the house asks its question back. Name the only road that cannot mislead you. Lay the words in their walking order. It will know a forgery — it always knows. So do I, but I charge."
- Sockets: "Four beds for four words. The house sleeps poorly until they lie right."
- The black door: "It has no lock because it has no doubt."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:238-242 -->
- ap1-7 "The Shoemaker's Cell" (display 23). Scene: "a monk-narrow cell. A cobbler's bench, an iron last, and one pair of boots soled through to the welt. A tally wall: strokes in fours, crossed by fifths."
- ap1-7 narration: "He mended boots for everyone the maze ate. He kept count on the wall and kept his opinions in the leather. When his own soles wore through, he did the sensible thing. He kept going."
- Worn boots: "Worn is a word for proven."
- Tally wall: "He counted walkers, not winners. There is no column for winners."
- Bench: "Tools of a man who fixed the means and let the ends fix themselves."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:267-271 -->
- ap1-8 "The Doorwarden's Antechamber" (display 29, the quest room). Scene: "a vestry hung with hinges — hundreds, oiled and labeled in an alphabet nobody reads. A ledger stand (the act quest board). The far door (31) stands ajar exactly the width of a hand."
- ap1-8 narration: "Past that door waits the Doorwarden, who loved openings so much he became one. He will not let you pass, of course. First, the house requires its paperwork. Everything here is somebody's ledger."
- Hinge wall: "Every door that ever shut in this house is remembered here. The ones that opened need no memorial."
- Ledger stand: "Sign nothing you have not read. Read nothing you cannot survive."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:291-295 -->
- ap1-15 "The Hinge Shrine" (display 31, the boss room). Scene: "a round chapel whose walls are doors. Dozens, frames mortared shut. At the center a figure of jointed bronze kneels in prayer: the Doorwarden. After the fight one floor hatch stands open where the altar stood. The descent to Act II."
- ap1-15 narration: "He asked the house to make him useful, and the house, which has a sense of humor, obliged. He is every door you did not choose. He holds it against you."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:301-306 -->
- ap1-9 "The Peristyle" (display 4, loop room). Scene: "a rain-worn courtyard circling a dry fountain. A ring of keys nailed above an alcove, every key snapped at the shoulder. An alcove plaque, paint glistening."
- ap1-9 narration: "The courtyard is beloved. It brings everyone back to it, which they mistake for affection. Note the keys. The house collects them from optimists."
- Broken keys: "A key is a promise about a lock. The house makes no such promises."
- Alcove plaque: "Fresh paint. In a house of carvers."
- Fountain: "Dry. Circulation is not nourishment."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:333-338 -->
- ap1-10 "The Mirror Walk" (display 9, loop room). Scene: "a corridor doubled by facing mirrors. Signs hang reversed in the glass. One reads correctly only in reflection: a painted word on a card tucked into a frame."
- ap1-10 narration: "Walk it as long as you like. It is generous with itself. The signs read backwards. Some people find that profound. It is glass, doing what glass does."
- Reversed signs: "The house carves what it means. What is merely reflected, it lets lie."
- Tucked card: "Paint again. The painter follows you, I think."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:359-364 -->
- ap1-11 "The Long Gallery" (display 6, loop room). Scene: "portrait frames the length of a tithe barn, all empty but one. A gilt frame holds a painted crown on a cushion. No head beneath it."
- ap1-11 narration: "The gallery of everyone who mastered the house. Notice the abundance. The one finished portrait is of the prize itself — they never did find anyone to wear it."
- Gilt frame: "Painted, cushion and all. The house has never crowned anything."
- Empty frames: "Reserved. Optimism, again."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:385-390 -->
- ap1-12 "The Cistern Walk" (display 8, loop room). Scene: "a walkway over black water. Three openings. Two honest arches (4, 6). One low brick chute (22), breathing cold air upward, its lip worn glass-smooth."
- ap1-12 narration: "Mind the fourth opening. It is the house's throat, and the house swallows without chewing. I mention this because no one listens, and I enjoy being right."
- Chute lip (22): "Smooth as a lie told twice. Things go down it. Count what comes back up."
- Black water: "Deep enough. For what, it declines to say."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:411-415 -->
- ap1-13 "The Oubliette Vestibule" (display 22, trap room). Scene: "the chute's landing room. Scuffed floor, tallow stubs, one archway onward (24). The chute overhead is a smooth ceiling mouth no ladder reaches."
- ap1-13 narration: "Welcome to the underside of your decision. The way you came does not exist from this side — the house is strict about tenses. There is a room ahead with a bed in it. I will wait."
- Ceiling mouth: "You may address complaints to it. It has heard them all."
- Tallow stubs: "Others sat here adjusting to the new arrangement."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act1.content.ts:435-439 -->
- ap1-14 "The Chamber of Rest" (display 24, trap room). Scene: "a made bed, impossibly clean. A night-table with a painted card leaning on a carafe. A long stair (the Long Stair) climbing into dark toward 4."
- ap1-14 narration: "The house provides. A bed, a word, a stair. The bed is real, I grant it — rest is the one counterfeit everyone forgives. The stair is long and the stair is honest, which is more than I can say for the furniture's literature."
- Painted card: "REST, it says. Paint. On the softest lie in the building."
- The Long Stair (4): "Every step of it earned. Up you go — poorer, wiser, and in that order."
- Bed: "Sleep if you must. The house charges nothing. The house already has what it wanted."

### Act II, The Archive

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:10-35 -->
- Act title: "Act II — The Archive"
- Riddle: "What does the true argument stand on?"
- Gate at ap2-7 (The Gate of Assent): refusal lines, cycled in turn: "The catalogue has no such holding."; "Right words, wrong shelving."; "Still keeping your guesses. The pile grows characterful."
- Gate success line: "The slate door pivots. The Archive files your answer under TRUE."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:40-43 -->
- ap2-1 "The Deposit Desk" (display 33). Scene: "A counter of black oak under a rotunda. Behind it, pigeon holes to the ceiling. Each has a brass ring where a tag once hung. Every ring is empty. Three ways out: iron 35 over a broad arch, iron 34 under a clerestory, iron 36 past the desk. A bell on the counter, its clapper removed."
- ap2-1 narration: "The Archive. Every argument surrendered at the door is shelved here, catalogued, and quietly corrected. Mind the shelving. It closes behind readers the way minds do. You will be asked, below, what the true argument stands on. The holdings are extensive. The answer is not on display. Also — my colleague the forger works these halls now. He carves nicely. Ask the catalogue what it owns."
- Empty pigeon holes: "Receipts for every surrendered certainty. Redeemable never."
- Clapperless bell: "For assistance. The house removed the part that assists."
- Iron numbers: "Set by the masons when the walls were young. Nothing hung. Remember the difference."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:69-72 -->
- ap2-2 "Stacks West" (display 35). Scene: "Stacks in long ranks, spines out, all blank. A brass turnstile fills the far arch under iron 39 — oiled, silent, plainly one-directional. A reading stand holds a single open folio. Exits: back to 33, sideways to 34, and the turnstile."
- ap2-2 narration: "Blank spines. The Archive does not advertise. The turnstile ahead turns one way, like most of the decisions that matter. Through it lies the Catalogue, which is the building's memory and the only honest gossip in the house."
- Open folio: "Shelf-mark XI.iv. The word is carved into the stand beneath it. Someone meant it to outlast the paper."
- Turnstile: "It will not object to your going. It objects to regret."
- Blank spines: "The titles are inside. Commitment is required."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:100-104 -->
- ap2-3 "The Catalogue" (display 39). Scene: "A vaulted hall filled by one piece of furniture. A card catalogue the size of a granary, drawers labelled I through XVII. A standing ledger chained to a lectern. Iron 41 beyond. An open stair arch under iron 40."
- ap2-3 narration: "The Catalogue. Seventeen stacks, listed and loved. The Archive remembers its own — ask it before you believe anything carved in this wing. I will wait. Reading has always been the fastest way to slow a person down."
- Chained ledger: "Stack XI: dicta and definite articles. Stack XIV: cartography, honest and otherwise. Stack XVII: atlases of nowhere. Returned, it says. Returned whence, it does not say."
- Lectern base: "RESTS, carved into the lectern base, shelf-mark XIV.ii. In the ledger: honest work."
- Drawer XVII: "Empty. Catalogued, beloved, and not on the floor. A room can be misfiled as easily as a book."
- Stair arch: "The Stair of Returns. Everything in this building comes back eventually except time."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:138-141 -->
- ap2-4 "The Misfiled Wing" (display 41). Scene: "A wing of rolling stacks on floor rails, numbered in iron I through XVI. Sixteen stacks. The rails run PAST stack XVI and under the end wall. A return slot gapes there at knee height (44). A side door under iron 37."
- ap2-4 narration: "Sixteen stacks. The catalogue is rarely wrong and never modest. Do the arithmetic yourself. Mind the slot in the end wall. The Archive takes returns seriously and questions later."
- Floor rails: "Rails do not run to walls for nothing. Things roll. Walls, occasionally, are rolled to."
- Stack XVI: "The last stack, allegedly. It sits on its rails like a guilty man sits on a secret."
- Return slot: "One-way, like confession. I would not."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:167-171 -->
- ap2-5 "The Map Room" (display 37). Scene: "Chart tables. A globe worn bald at the equator by fingers. A wall of maps whose coastlines do not agree. One map is framed in iron rather than wood."
- ap2-5 narration: "Cartography, honest and otherwise. Stack fourteen's overflow. Maps are arguments drawn badly on purpose — every one of them stands somewhere it cannot show."
- Iron-framed map: "Shelf-mark IX.i. A map of the Aporia itself, drawn by someone who clearly never left this room. The word is carved into the frame."
- Bald globe: "Rubbed to the plaster by people checking whether the world was still there. Results inconclusive."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:190-195 -->
- ap2-6 "The Restorer's Bench" (display 43). Scene: "Stack XVII's hidden bay, repurposed: a long bench of tools for mending books — knives, paste, gold leaf, a press. On the press, a repaired folio titled ATLASES OF NOWHERE, its shelf-mark XVII.i stamped fresh. Beyond, an honest iron 45."
- ap2-6 narration: "The restorer worked where no one could ask him questions. Sensible man. He mended what the Archive would not admit was broken. Every spine in this room was once a lie with a loose cover."
- Repaired folio: "Atlases of Nowhere, XVII.i. Under the title, carved into the press itself, the restorer left his opinion of what such an atlas depicts."
- Gold leaf: "Gilding is honest about being decoration. Rare virtue."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:215-220 -->
- ap2-7 "The Gate of Assent" (display 45). Scene: "A door of stacked slate, no handle. A lectern with FOUR carved sockets. Above: "SAY THE GROUND.""
- ap2-7 narration: "The house asks again. What does the true argument stand on? You have been in its library. You have seen what it keeps and what it will not shelve. Lay the words in walking order. Forgeries will be checked against the catalogue. Everything is, eventually."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:228-233 -->
- ap2-8 "The Index's Antechamber" (display 46, the quest room). Scene: "A copying room. One desk, one chair, one lamp. Ten thousand slips of paper pinned to every surface, each bearing one crossed-out word. A ledger stand (the act quest board). The far door (47) has no number. Its iron was pried off."
- ap2-8 narration: "Beyond that door the Index is compiling. It has been compiling since before I came, and it is nearly up to the letter A. The house requires its paperwork first. It always does."
- Crossed-out slips: "Entries the Index rejected. Note the quantity. It has standards, just not mercy."
- Pried-off number: "The Index filed the number under N. This is what thoroughness does to a building."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:252-257 -->
- ap2-9 "The Spine" (display 47, the boss room). Scene: "The Archive's structural core. A shaft of galleries around a column of clasped ledgers, rising out of sight. Coiled around the column, reading, a golem of misfiled truths. The Index. Card drawers for ribs, a spine of actual spines."
- ap2-9 narration: "The Index. Every fact that was filed where it did not belong, given legs and a grudge. It knows where everything is, which is not the same as knowing anything. Do not let it cite you."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:264-267 -->
- ap2-10 "The Periodicals Rotunda" (display 34, loop room). Scene: "A round reading room, racks of broadsheets on poles, all dated the same day. A carved plinth by the window with a stone sample bolted to it."
- ap2-10 narration: "The news, preserved at the moment it stopped being true. The rotunda connects to everything, which is how it avoids arriving anywhere. Readers loved it here. Note the tense."
- Stone sample: "Carved, and carving STONE into stone shows a certain wit. Shelf-mark III.ix, it claims. Claims want checking."
- Same-dated broadsheets: "Circulation. The word does all its own work here."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:292-296 -->
- ap2-11 "The Scriptorium" (display 36, loop room). Scene: "Rows of copy desks, ink dried in the wells to little black mirrors. One desk's writing slope is carved with a heavy word and a neat mark. The copyists' stools all face it like a pulpit."
- ap2-11 narration: "Where the Archive made its copies, and its copies made mistakes, and the mistakes were archived. Genealogy in this house is complicated. The desk they all face carved its opinion loudly. Loud is not shelved."
- Carved slope: "STANDS, mark V.v. A verb, pretending to be load-bearing. The catalogue has never heard of it."
- Dried ink wells: "Every argument here ran dry mid-sentence. There is a lesson in that I decline to copy out."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:316-320 -->
- ap2-12 "The Stair of Returns" (display 40, loop room). Scene: "A switchback stair from the rotunda up to the Catalogue. Its iron 40 is bolted to the newel. Over the arch somebody has HUNG a painted plaque reading 45, on new rope. On the landing, a lectern carved with a word and a mark."
- ap2-12 narration: "The Stair of Returns, where everything comes back. Someone has hung it a flattering new number. Iron was set by the masons. Rope arrives later, like opinions. Climb by the iron."
- Hung plaque: "New rope, old trick. The gate is not a thing you stumble into on a stair."
- Carved lectern: "FAITH, mark XIII.iii. Movingly carved. The catalogue is unmoved."
- Iron 40: "Bolted before your grandmother argued her first point. Trust the bolted."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:348-352 -->
- ap2-13 "The Bindery" (display 42, loop room). Scene: "Sewing frames, glue pots gone amber, a guillotine for trimming text blocks. A gilded word shines on the spine of a display binding, mark stamped beneath."
- ap2-13 narration: "Where loose pages were made to agree. The tools are persuasive. The display copy is the forger's masterwork — gold on the spine and nothing sewn behind it."
- Display binding: "UPON, mark VIII.viii, tooled in gold deep enough to pass for carving. A preposition with delusions of grandeur. Open it. Blank. Bindings are promises. Contents are arguments."
- Guillotine: "For trimming overhang. The Archive dislikes margins wider than their meaning."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:375-379 -->
- ap2-14 "The Unshelved Corridor" (display 48, loop room). Scene: "A service corridor stacked with unprocessed crates. At the end, a freight hatch (38) propped open by a crate corner — its counterweight rope plainly cut. A crate lid leans against the wall, a word chalked-then-chiseled into it."
- ap2-14 narration: "Backlog. The Archive's conscience, in crates. The hatch at the end goes down to the weighing room. It has not come back up since the rope was cut. I mention the rope because no one looks up. No one ever looks up."
- Freight hatch: "Counterweightless. A one-way argument if I ever heard one."
- Chiseled crate lid: "PROOF, it says. No mark at all — the forger was rushed, or honest for once, which for him is the same feeling."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:400-404 -->
- ap2-15 "The Weight of Volumes" (display 38, trap room). Scene: "The weighing room below: a floor-scale big enough for a cart, heaped with water-swollen books being weighed against iron ingots. The freight hatch is a smooth ceiling square, ropeless."
- ap2-15 narration: "They weighed the holdings here, when the Archive briefly believed truth had mass. The finding was inconclusive and the hatch rope was cut in the ensuing dispute. Scholarship. The way out is the way returns go — through the slot, eventually."
- Floor-scale: "Four hundredweight of certainty on the left, iron on the right. Iron is winning."
- Ceiling hatch: "File your objection with the crates."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act2.content.ts:423-427 -->
- ap2-16 "The Return Slot" (display 44, trap room). Scene: "The receiving room of the return chute from the Misfiled Wing. A canvas-lined hopper. A sorting table. A service stair climbing long and dark toward the rotunda (34), its door hinged outward only."
- ap2-16 narration: "Returns are received, inspected, and released with a warning. The stair is long and minds its own business. Up you go — the rotunda has missed you, the way round things miss everything."
- Canvas hopper: "Everything the Wing rejected arrives here soft. Consider the courtesy."
- Sorting table: "Sorted: damaged, doubtful, dangerous. The third pile is the largest. It always is."
- Service stair: "Outward hinges. The Archive forgives, in one direction."

### Act III, The Proof

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:18-24 -->
- Act title: "Act III — The Proof"
- Riddle: "What argument has no first premise?"
- Gate at ap3-7 (The Foundation): refusal lines, cycled in turn: "Furniture."; "Right words, wrong walking."; "The house has watched every step. It knows a forged one."
- Gate success line: "The thirteen words lie true. Somewhere below, something very old exhales."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:57-62 -->
- ap3-1 "The First Waystone" (display 49, waystone rest). Scene: "a rough chamber where masonry gives way to living rock. In the center, a milestone of grey granite, waist-high, its top worn into a hollow by centuries of resting hands. The number 49 is carved into the bedrock lintel of each door. Cold air rises from everywhere at once."
- ap3-1 narration: "Below the shelving, below the memory. The house keeps its foundations where it keeps its doubts. You are in both. Rest your hand on the stone. The house will remember you stood here, and return you here if you settle. Two warnings, given freely, which should worry you. First: down here, trust only what bears weight. The rest is furniture. Second: the house numbers its bones once. If two rooms argue over a name, the one arguing is lying."
- Milestone: "A true Waystone. It asks for nothing and holds you anyway. Note the workmanship: none."
- Bedrock lintels: "Numbers carved where no one could hang them. That is what honesty costs."
- Rising cold: "The house breathes up from the Foundation. It has been holding that breath a long time."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:85-91 -->
- ap3-2 "The Stair of Unsaying" (display 51). Scene: "a stair descending in half-turns. Every other tread is carved with a word struck through. One tread, mid-flight, stands unstruck. The walls are scraped, as if something wide was dragged up long ago."
- ap3-2 narration: "The philosophers who came down took things back with every step. Retraction is the only cargo that gets lighter as you carry it. One word on this stair was never taken back. Stand on it."
- Unstruck tread: "IT. Small, load-bearing, and past retraction. Like the best of us."
- Struck-through treads: "CERTAINLY. OBVIOUSLY. NATURALLY. All retracted, and the stair stands better for it."
- Scraped walls: "Something wide went up. Nothing wide comes down. Draw your conclusions narrowly."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:115-119 -->
- ap3-3 "The Hall of Withdrawn Statues" (display 53). Scene: "a long hall of empty niches. The statues were withdrawn, not stolen. Each nameplate has been folded shut like a closed book. One keystone in the vault overhead is carved with a word. It is visibly holding the ceiling."
- ap3-3 narration: "The Archive above keeps what was said. This hall keeps what was unsaid. Every doctrine the house outgrew stood here once, in stone. Each was helped down gently. The vault stands regardless. Look up. What the ceiling rests on was never withdrawn."
- Keystone: "IS. The one verb the house never managed to retire."
- Folded nameplates: "Retired arguments. The house does not mock them. I do, but quietly."
- Empty niches: "Absence, arranged respectfully. The house has manners about its dead."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:143-147 -->
- ap3-4 "The Second Waystone" (display 55, waystone rest). Scene: "a granite milestone twin to the first, in a round chamber of undressed rock. Its flank bears a single carved word, worn soft. Bedrock lintels read 55. A ring of old bootprints in the dust, all facing the stone."
- ap3-4 narration: "The second stone. Rest your hand. The house will hold your place. The travellers who made these prints stood a long time. Deciding, I imagine, whether going back was defeat. The stone has an opinion. Read it."
- Milestone flank: "WALKED. Past tense, weight-bearing, and the only epitaph this house respects."
- Bootprints: "All arrivals. No two pairs pointing the same way out. Good sign, if you can bear it."
- Bedrock 55: "Carved in the bone. Should a room upstairs dispute the name, you know the rule."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:172-176 -->
- ap3-5 "The Gallery of Premises" (display 57). Scene: "a vaulted gallery hung with framed axioms in gilt lettering. GIVEN THAT. IT FOLLOWS. AS ALL AGREE. Their frames are bolted to the walls. Three doors wear bedrock numbers (55, 59). One arch at the gallery's end is bare. No number, no plaque, no frame. Dressed stone only, older than the gallery around it."
- ap3-5 narration: "The gallery of premises. Everything here hangs on the wall, and the wall hangs on nothing anyone framed. They counted three doors out of this room. I have counted four since before there were frames. The fourth had nothing to say for itself, which in this house is the highest recommendation."
- Framed axioms: "Bolted down. Premises usually are. It saves them from the indignity of being carried."
- The bare arch: "No number. Every door in the house tells you where it goes — except the one that goes where the house began."
- Bedrock 55 / 59 doors: "Named exits, for the label-minded. Both true. Neither first."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:199-204 -->
- ap3-6 "The Third Waystone" (display 59, waystone rest). Scene: "the deepest milestone, in a chamber so quiet the lamps burn without flutter. The stone's top hollow holds a palmful of clear water that never evaporates. One word is carved on its flank. Bedrock lintels read 59."
- ap3-6 narration: "The last stone. Past here the house stops offering to remember you. The water in the hollow is its one extravagance. It keeps it for the hands of people who almost turned back. Read the flank. The stone is blunt, this deep."
- Milestone flank: "NOT. The load-bearing word. Every argument worth keeping has one somewhere."
- Water hollow: "Drink or do not. The stone will not judge. The stone has seen everything and judged twice, total."
- Quiet lamps: "Still air. The Foundation is close. The house holds its breath here, remember."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:227-233 -->
- ap3-7 "The Foundation" (display 61, the gate room). Scene: "the oldest room. Stones carved and fitted before the maze had a shape. Passages of natural rock. On every face, primitive signs. Wind and water, hills and planets, carved by hands that predate numbers. At the floor's centre, a threshold stone with a word worn almost to a shine. Facing it, a blank door of undressed rock and THIRTEEN carved sockets in a long arc. Above the door, no inscription at all."
- ap3-7 narration: "The Foundation. They carved wind and water down here before anyone thought to carve WHY. You have read the house's question on every gate: it asks it plainly now, once, in its oldest voice. WHAT ARGUMENT HAS NO FIRST PREMISE? Thirteen beds. Lay what you carried, in walking order. And mind your pocket — my colleague has been generous with you, I am sure."
- Threshold stone: "WON, worn nearly away. The masons carved it, then thought better of leaving it legible. Stand on it. It bears weight. It is the last thing here that does."
- Primitive signs: "Wind, water, hills, planets. The house's first vocabulary. No verbs. Verbs came later and caused all this."
- The thirteen sockets: "The house's memory of your walking. It will know forged steps. It has watched every one."
- The blank door: "No number, no name, no lock. It has been unlocked since before locks. That was never the obstacle."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:262-268 -->
- ap3-8 "The Sophist's Study" (display 65, the quest room). Scene: "a small, warm, terribly ordinary room. A desk, a good chair, a bad chair. Three ledgers laid out with the care of relics: the First, Second, and Third. Their signatures are visible. "P.", "Pro-", "-tas." A fourth ledger lies open and blank. A ledger stand."
- ap3-8 narration: "My study. Yes, mine. I signed your paperwork in thirds. You carried my name through the house without feeling the weight. That is how names prefer to travel. The house requires one more ledger before the door. The blank one. It is yours. I only witness."
- Three signed ledgers: "P. Pro. Tas. Assemble it if you like. I was called it when asking was still my trade."
- The blank fourth ledger: "Yours. Blank is the most expensive state a page can be in."
- The good chair: "Mine."
- The bad chair: "Everyone else's. The house's one honest joke."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:294-298 -->
- ap3-9 "The Threshold of the Unfounded" (display 63, the boss room). Scene: "a passage of natural rock opening onto a stone jamb with no door in it. The Unfounded Door. An empty doorway full of weather from somewhere else. Warm air, salt, a light that is not lamplight. Between the player and the doorway stands the Sophist, visible at last. The scene shows only his shadow, thrown long and horned by the light of the far country."
- ap3-9 narration: "Here is the shame I mentioned. I came down these same stairs with a mind like a locked archive. The house asked me its question. I would not lay a single word down. I had carried my premises too far to admit they were furniture. So I stayed. Warden, narrator, cautionary footnote. You, though. You turned back eleven times. I counted. I always count. Prove the walking one last time. Through me, or past me. There is a third way, if you kept your receipts."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:305-309 -->
- ap3-10 "The Anteroom of Almost" (display 50, loop room). Scene: "a comfortable room that resembles the Narthex closely enough to unsettle. A bench, unworn. A brazier, lit. A gilt side table whose drawer-front is carved with a word."
- ap3-10 narration: "The house rebuilt its own front porch down here, from memory, flatteringly. People sit. It is always almost time to decide. The bench is unworn. Do the arithmetic on that."
- Gilt side table: "GIVEN. Carved into a drawer-front, which is to say: into furniture. Open the drawer. Empty. Things GIVEN usually are."
- Lit brazier: "Fire at last, and it warms a waiting room. The house spends comfort where it costs the most."
- Unworn bench: "Nobody rests here. They only sit."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:333-337 -->
- ap3-11 "The Corridor of Therefore" (display 52, loop room). Scene: "a corridor whose floor tiles are inscribed alternately SO and THUS, polished by pacing. A wheeled lectern (its casters worn to flats) bears a carved word on its slope."
- ap3-11 narration: "The corridor where conclusions pace. Back, forth, therefore, back. The lectern has wheels, note. Arguments that travel on furniture arrive exactly where the furniture is pushed."
- Wheeled lectern: "BUILT. Carved handsomely into a thing with casters. Weight-bearing? Push it and see."
- SO/THUS tiles: "Two words taking turns agreeing with each other. The house calls this corridor its metronome."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:356-360 -->
- ap3-12 "The Chamber of the Settled" (display 54, loop room). Scene: "a firelit chamber of deep armchairs. Each has a small brass plate naming its last occupant, first names only. A massive carved chest sits where a hearth should be, its lid bearing a word. Four ways out. One under a bedrock 55. One under an IRON-LOOKING 58 whose mortar is suspiciously fresh. Beyond it, glimpsed, a milestone-shaped silhouette."
- ap3-12 narration: "The settled. They chose a chair and the chair agreed with them, and that was that. Two doors ahead claim stones. One of them I built no part of. You recall the rule about rooms that argue."
- Carved chest: "EARNED. On a lid. Lids lift. Earnings should not."
- Brass plates: "First names only. The settled travel light, eventually."
- The fresh-mortared 58: "New masonry imitating old bone. The house numbers its bones once — and 55 is already spoken for, three rooms east. Someone here is arguing."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:385-389 -->
- ap3-13 "The Doubtless Hall" (display 56, loop room). Scene: "a proud hall lined with completed proofs under glass, QED after QED, all signed. A freestanding ornate plinth carries a carved word. At the far end a service door stands ajar on blackness, a draft pulling inward. Its hinges are on the OUTSIDE."
- ap3-13 narration: "The hall of finished arguments. Glass over all of them, you notice — finished things need protecting from the air in this house. The far door pulls. Doors that pull are hungry. Hinges on the outside, mind. Nothing in that room ever needed to open it from within."
- Display plinth: "FOUND. Freestanding. You could carry it off, word and all, which tells you what the word is worth."
- Glass-cased proofs: "Signed and settled. The house keeps them the way the Archive keeps the news: at the moment they stopped."
- The pulling door (58): "The short way to the resting stone, says the draft. Drafts lie with total sincerity."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:415-419 -->
- ap3-14 "The False Waystone" (display 58, trap room). Scene: "at first glance, a Waystone chamber. A milestone, lamps, a number 58 in aged iron. But the milestone is an ALTAR. Worked, polished, stepped, with cushions before it and a donation bowl. The room's inner door (64) stands wide and welcoming. The way back to 54 remains open behind."
- ap3-14 narration: "Ah. The house's understudy. Study it: a stone with STEPS, cushions for the knees, a bowl for your gratitude. The true stones ask for a hand and give you back your place. This one asks for worship and gives you the door it wants you through. It is furniture pretending to be bone. You may still leave the way you came. I have watched very few do it."
- The altar-stone: "Polished. Stepped. Upholstered. Weight-bearing it is not — it is BORNE, by cushions and credulity."
- Donation bowl: "Empty. Even the forger's patrons had second thoughts, at the end."
- The welcoming inner door (64): "Wide open, like all the best mouths."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:442-446 -->
- ap3-15 "The Still Room" (display 64, trap room). Scene: "a small round room, felt-lined and lamplit. One perfect chair faces a lectern. On it rests a book titled THE COMPLETE ARGUMENT. The door behind has shut without a sound and has no handle on this side. In the floor, a smooth-lipped oculus breathes cold air (60)."
- ap3-15 narration: "The still room. Everything a settled mind requires. One chair, one book, no exits worth the name. The book is blank past page one. Page one is very reassuring. When you tire of it, the floor is the only door left that will have you. The house is patient."
- THE COMPLETE ARGUMENT: "Page one: 'It is settled.' The remaining pages trust you to stop reading. Everyone does."
- The perfect chair: "It fits. That is a property of traps, not of truths."
- The oculus (60): "Down, then. The house returns what it cannot digest."

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:470-475 -->
- ap3-16 "The Oubliette of the Settled Mind" (display 60, trap room, ejects to the last waystone). Scene: "a smooth stone gullet, utterly dark but for a coin of light far above. No doors at all. The fall is broken by a great drift of things. Cushions, chair-legs, gilt frames, altar cloth. A century of confiscated furniture."
- ap3-16 narration: "The oubliette. French for the polite version of what the house does here. It does not keep prisoners. It keeps FURNITURE, and it has never once mistaken a walker for a chair. Up you go. The house is returning you to your last stone. It does this exactly as gently as you deserve, which I am told varies."

### Aporia: room-level text shared by all acts (engine and pools)

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.pools.ts:58 -->
- Act I vignette (rolled random line): "Someone before you chalked an arrow on the floor here. Someone after them scrubbed it out. I remember both, and which of them left."
- Act I gather item: "Tallow Stub". Description: "Candle-end from a colonnade sconce. The house does not waste oil; neither should you."

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.pools.ts:68 -->
- Act II vignette (rolled random line): "The Archive once catalogued its own catalogue. The entry is filed under itself. Nobody has found it since, which the librarians insist is correct behavior."
- Act II gather item: "Vellum Scrap". Description: "A margin torn from a retired argument. Blank, which is the most useful state of vellum."

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.pools.ts:78 -->
- Act III vignette (rolled random line): "This deep, the house stops decorating. What is left is what was always underneath: stone, and the question, and whichever of you outlasts the other."
- Act III gather item: "Waystone Chip". Description: "A flake of true granite. It bears weight even in a pocket."

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.pools.ts:88-113 -->
- Aporia random hazard description: "The building fights you."
- Aporia random cache description: "Something a previous walker will not be coming back for." (cache actions: "[content]" both, placeholder)
- Aporia gleaning cache description: "The maze grows little. Take what it grows." (cache actions: "[content]" both, placeholder)
- Aporia random rest description: "A corner the house forgot to make uncomfortable."

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.pools.ts:164 -->
- Aporia waystone rest description pattern: "${room.name}. Rest your hand on the stone; the house will hold your place." (template; for ap3-1 and ap3-4 and ap3-6 this resolves to e.g. "The First Waystone. Rest your hand on the stone; the house will hold your place.")

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.pools.ts:198-205 -->
- Trap clue hazard (a baited POI): "The clue was bait. The building fights you."
- Trap clue encounter (a baited POI): "The clue was bait. Something kept it."

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.engine.ts:233 -->
- Gate already open: "The way is already open."

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.engine.ts:257 -->
- Gate fallback refusal (no authored line): "The door declines."

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.engine.ts:332-335 -->
- Hint tier 1 (by realm of the room): path: "You are not wasting your time. That is all I will say for this price."; loop: "You have been making excellent time in a circle."; trap: "The house has swallowed. You are past the teeth."

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.engine.ts:343-349 -->
- Hint tier 2, when the room has a secret door: "This room has one more way out than you have counted. Ask the <secret POI label, lower case>."
- Hint tier 2, when the room has an honest word: "The <honest POI label, lower case> carries a word worth carrying."
- Hint tier 2, when the room has a counterfeit word: "The word in this room is my colleague's work. Buy it a frame if you like."
- Hint tier 2, when none apply: "Nothing here but architecture and consequences. Keep walking."

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.engine.ts:361-364 -->
- Hint tier 3, pointing to the next door: "You want the door to <next room display name>. There. I have done your thinking; the bill reflects it."
- Hint tier 3, standing at the gate room: "You are standing at the question. The first word is <first answer word>. The rest you will buy separately."
- Hint tier 3, otherwise: "You are already where you need to be. That knowledge is free; the next one will not be."

## Endings

<!-- axiomancer-mechanics/src/World/MapEvents/content.ts:721-733 -->
<!-- Chapter 1 ends on the far bank (bw-b2); the scene is the last Breakwater scene above. -->
- Breakwater chapter close (far bank, bw-b2): see the last three panels above, beginning "From the far bank you look back." The chapter's exit to the Charcoal Wood is the bridge (bw-b2 travel prompt above).

<!-- axiomancer-mechanics/src/World/Labyrinth/labyrinth.engine.ts:420-431 -->
<!-- The finale naming fork has no authored text in World: it is a rule on which boss outcomes were "exploited"; the spoken name check uses the constant "PROTAS" (code, not shown). -->

<!-- axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts:298 -->
- Threshold of the Unfounded, the last scene before the finale choice: see ap3-9 narration above ("Here is the shame I mentioned...").

## Notes on what was not collected

- `World/map.library.ts`, `World/Continents/Coastal-Village/breakwater-puzzles.ts`, `World/Continents/Northern-Continent/*.ts` headers and `World/Village/village.content.ts`: comments and numbers only, nothing a player sees (the Coastal-Village and Northern-Continent `description` fields are the placeholders listed above).
- `World/Labyrinth/content/act*.content.ts` gate `answer` arrays: solution words, mechanics, not reproduced. The words a player finds are on the POIs' remarks, which are quoted above.
- `World/Hazard/puzzle/hazard-puzzle.candidates.ts` candidate labels (for example "every die has a wrong card"): puzzle mechanics, not story.
- Blacksmith and village refusal reasons that come from `Character/dieGear.reducer` or `Cards/*` are outside `World/` and not collected.
- Breakwater arrival lines: the header comment of `MapEvents/content.ts` says 19 encounter nodes; the node table gives 18 (14 fights, 3 elites, 1 boss). Recorded as the table gives them.
- Charcoal Wood, Beacon Crags and Lantern Deep landmark names appear only in file-header comments; the in-game names are the ones quoted above.
- No ending text exists in `World/` beyond the Breakwater far-bank scene and the Aporia finale rooms and gate successes.


# Part 2: Screens (phone app)

# Miserere Mei, Deus: phone app, player-visible narrative text (screens)

Source: `C:/Users/notrb/Workspace/.claude/Miserere-mei-deus/adoring-bardeen-680f93/axiomancer-mobile` (read-only). Paths below are repo-relative to the repo root (`axiomancer-mobile/...`). Line numbers are the line each string literal starts on.

Conventions:
- Text is quoted exactly as the source writes it. Dynamic strings keep their template (`${name}`) so the shape is visible. Typography (`—`, `·`, `›`, `−`, `♥`, `→`, `×`, `’`) is kept as written.
- `(placeholder)` marks text that contains `[content]`, TODO, TEMP or lorem.
- Pure UI labels (buttons, eyebrows, section headings, stat labels), accessibility-only strings and dev-only surfaces are skipped here. They are listed by name in the appendix so none is lost.
- Narrative text that is authored in engine content (cutscene lines, narrator lines, merchant and keeper lines, aftermath and victory and defeat headlines, quest giver lines, event and dialogue bodies, map-chapter beats) is NOT in this repo's `axiomancer-mobile` tree. It lives in `axiomancer-mechanics` content and is not collected here. See "Not collected" at the end.

## Title screen

<!-- axiomancer-mobile/state/presenters/title.engine.ts:24 -->
"Miserere Mei, Deus" (wordmark, `TITLE_COPY.wordmark`)

<!-- axiomancer-mobile/state/presenters/title.engine.ts:25 -->
"Have mercy upon me, O God, according to thy lovingkindness." (psalm line, `TITLE_COPY.psalm`)

<!-- axiomancer-mobile/state/presenters/title.engine.ts:26 -->
"psalm 51" (psalm citation, `TITLE_COPY.psalmSource`)

<!-- axiomancer-mobile/state/presenters/title.engine.ts:27 -->
"Your path begins on the coast, at a windmill above the breakwater." (footer under EMBARK, `TITLE_COPY.footer`)

<!-- axiomancer-mobile/components/TitleScreen.tsx:137 -->
Not rendered as text: `TITLE_COPY.plateLabel` is an image accessibility label only (see title.engine.ts:30, skipped).

## Opening and cutscenes

<!-- axiomancer-mobile/assets/images/cutscenes/index.ts:25 -->
"THE BREAKWATER" (chapter name drawn top left on the Breakwater cutscenes)

<!-- axiomancer-mobile/assets/images/cutscenes/index.ts:26 -->
"THE CHARCOAL WOOD" (chapter name drawn top left on the Charcoal Wood arrival cutscene)

<!-- axiomancer-mobile/app/cutscene/index.tsx:166 -->
"Nothing here. The road went on." (shell shown for a frame while the router unwinds, `cutscene-inactive`)

Cutscene lines themselves are not in this repo. `app/cutscene/index.tsx` draws `beat.line` from `cutsceneView` (`state/presenters/event.engine.ts:186-198`). The scene's `lines` come from the event content, and the narrator is one figure for every cutscene. The page count `1 of 2` is numeric and skipped.

## Exploration map: Breakwater place names and node descriptions

Each block is one map node: its name, then the line the node carries (`description`). These are real authored lines, not placeholders.

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:106 -->
"The Windmill": "Sails lashed down. The sea is loud below."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:107 -->
"The Gallows Crossroads": "The town paid its hangman by the neck. He was never short of work."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:108 -->
"The Field Road": "The barley rotted in the ear this wet year. Nobody has come to cut it."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:109 -->
"The West Cliff Road": "A ledge out of the wind, above water that has never once been still."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:110 -->
"The Keep Causeway": "Under water twice a day. Some who crossed on the turn are on it still."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:112 -->
"The Keep Gate": "The gate keeps its hours by the book. The book forgets those within."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:113 -->
"The Sea Keep": "The harbour's lamp on a bare floor. Thirty years of it wore him thin." (source writes the apostrophe as `\'`; shown here unescaped)

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:115 -->
"The Quay End": "Men coil line in the dark by feel. Two of them lost fingers to the winter."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:116 -->
"The Crane Quay": "Cargo cranes over black mud. Something under it moves."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:117 -->
"The Harbour Light Pier": "Each house that voted took its share. They drink to the sale each year."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:118 -->
"The Wreck": "Kelp has taken her. Mind the hull."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:119 -->
"The Moored Ship": "The hulk where the town keeps its tally. Cargo first, then the swimmers."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:120 -->
"The Sea Cave Mouth": "The sea runs into the cliff, and does not always bring back what it took."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:121 -->
"The Long Pier": "The pier keeps one rule, cargo first. The town comes out to watch."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:122 -->
"The Pier End": "What the pier lets go washes up here. Mothers look, and do not stay."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:124 -->
"The Cave Face": "Still water under the cliff. Its fishermen went down with their pots."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:125 -->
"The Sea Cave": "The tide comes in faster than you leave."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:126 -->
"The Fishermen’s Camp": "The camp tallies its drowned on a board. Each winter it runs short."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:128 -->
"The Harbour Steps": "Steps worn hollow by the town going down to see what the sea has brought."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:129 -->
"The Bridge Approach": "The bridge is shut with a chain. Those who waited for it sleep under it."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:130 -->
"The Town Gate": "The gate stands open. A year of poor wrecks left nothing to keep out."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:131 -->
"The Harbour Town": "Warm, loud, and paid for in advance."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:132 -->
"The Back Lanes": "Lanes behind the shutters. The hungry here are polite about it."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:133 -->
"The Upper Town": "Good houses, every window turned to the keep. None looks at the sea."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:135 -->
"The River Bridge": "A toll-house with no keeper. Across it, a wood full of smoke."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:136 -->
"The Far Bank": "The lighthouse is still dark. You did all this, and nothing changed."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:138 -->
"The Cliff Crossroads": "Three ways over the cliff. The wind takes the same one every time."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:139 -->
"The Clifftop Chapel": "An empty chapel over the sea."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:140 -->
"The Cliff Road": "The dark tower ahead. Men have rested here for the cold and not got up."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:141 -->
"The Lighthouse Path": "The path to a tower whose lamp was sold. Someone walks it with a lantern."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:142 -->
"The Lighthouse": "The light still turns. Mind the stair."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:144 -->
"The Fishing Hamlet": "Fish dry on the racks. Nobody is watching them."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:145 -->
"The Boat Sheds": "Boats turned keel up for winter. Some wait on men the sea has kept."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:146 -->
"The Hamlet Rise": "A rise above the hamlet. The whole coast below, and nothing moving on it."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:147 -->
"The Tower Switchbacks": "The path doubles back up to the tower. Rain has taken the edge in places."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:148 -->
"The Old Watchtower": "The tower watched for a relief that never came. Its log ends in weather."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:150 -->
"The South Fork": "The road forks for river and manor. The sign went for firewood one winter."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:151 -->
"The River Meadow": "Each spring the river floods here and takes the lambs that cannot climb."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:152 -->
"The Riverbank": "The river gives up what it carried here. Sometimes a man from upstream."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:153 -->
"The Manor Road": "A walled road to lit windows. A candle costs a week of bread."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:154 -->
"The Walled Manor": "A bell rings in the yard. Nobody is at service."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:156 -->
"The Foothills": "The foothills climb to the pass. The men at the top keep fee and boots."

<!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:157 -->
"The High Pass": "The toll men keep a tally of the boots they took, read aloud at feasts."

## Exploration map: other chapters' node names (placeholder descriptions)

Every line here is a node name with a `[content]` description (placeholder). The name itself is authored and is shown on the map.

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:68 -->
"The Top Pass" (placeholder: "[content] The Top Pass.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:70 -->
"The Summit Beacon" (placeholder: "[content] The Summit Beacon.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:71 -->
"The Hanging Lake" (placeholder: "[content] The Hanging Lake.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:72 -->
"The Shepherds’ Village" (placeholder: "[content] The Shepherds’ Village.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:74 -->
"The Crag Castle" (placeholder: "[content] The Crag Castle.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:75 -->
"The Cliff Monastery" (placeholder: "[content] The Cliff Monastery.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:76 -->
"The Mine Entrance" (placeholder: "[content] The Mine Entrance.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:78 -->
"The Ruined Chapel" (placeholder: "[content] The Ruined Chapel.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:79 -->
"The Rope Bridge" (placeholder: "[content] The Rope Bridge.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:80 -->
"The Toll Gate" (placeholder: "[content] The Toll Gate.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:82 -->
"The Arch Bridge" (placeholder: "[content] The Arch Bridge.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:83 -->
"The Gorge Falls" (placeholder: "[content] The Gorge Falls.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:84 -->
"The Quarry" (placeholder: "[content] The Quarry.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:86 -->
"The Mountain Inn" (placeholder: "[content] The Mountain Inn.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:87 -->
"The Stone Gate" (placeholder: "[content] The Stone Gate.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:88 -->
"The Tunnel Bridge" (placeholder: "[content] The Tunnel Bridge.")

<!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:90 -->
"The Glacier Shrine" (placeholder: "[content] The Glacier Shrine.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:70 -->
"The River Bridge" (placeholder: "[content] The River Bridge.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:72 -->
"The Ruined Tower" (placeholder: "[content] The Ruined Tower.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:73 -->
"The Ruined Shrine" (placeholder: "[content] The Ruined Shrine.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:74 -->
"The Watermill" (placeholder: "[content] The Watermill.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:75 -->
"The Gibbet" (placeholder: "[content] The Gibbet.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:76 -->
"The West Cave" (placeholder: "[content] The West Cave.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:78 -->
"The Stone Circle" (placeholder: "[content] The Stone Circle.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:79 -->
"The Great Tree" (placeholder: "[content] The Great Tree.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:80 -->
"The Hunting Lodge" (placeholder: "[content] The Hunting Lodge.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:81 -->
"The Footbridge" (placeholder: "[content] The Footbridge.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:83 -->
"The Stilt Cottage" (placeholder: "[content] The Stilt Cottage.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:84 -->
"The Root Graveyard" (placeholder: "[content] The Root Graveyard.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:85 -->
"The Hermit’s Hut" (placeholder: "[content] The Hermit’s Hut.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:86 -->
"The Charcoal Clearing" (placeholder: "[content] The Charcoal Clearing.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:88 -->
"The Woodcutters’ Camp" (placeholder: "[content] The Woodcutters’ Camp.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:89 -->
"The Rock Chapel" (placeholder: "[content] The Rock Chapel.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:90 -->
"The Wayside Cross" (placeholder: "[content] The Wayside Cross.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:91 -->
"The Well" (placeholder: "[content] The Well.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:92 -->
"The East Cave" (placeholder: "[content] The East Cave.")

<!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:94 -->
"The Stair Cave" (placeholder: "[content] The Stair Cave.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:73 -->
"The Surface Stair" (placeholder: "[content] The Surface Stair.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:75 -->
"The Ferry Landing" (placeholder: "[content] The Ferry Landing.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:76 -->
"The Drowned Temple" (placeholder: "[content] The Drowned Temple.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:77 -->
"The North Aqueduct" (placeholder: "[content] The North Aqueduct.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:78 -->
"The Cathedral" (placeholder: "[content] The Cathedral.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:80 -->
"The West Tunnel" (placeholder: "[content] The West Tunnel.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:81 -->
"The Crystal Grotto" (placeholder: "[content] The Crystal Grotto.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:82 -->
"The Central Aqueduct" (placeholder: "[content] The Central Aqueduct.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:83 -->
"The Sleeping Giant" (placeholder: "[content] The Sleeping Giant.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:85 -->
"The Market Grotto" (placeholder: "[content] The Market Grotto.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:86 -->
"The Mushroom Forest" (placeholder: "[content] The Mushroom Forest.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:87 -->
"The Ossuary" (placeholder: "[content] The Ossuary.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:89 -->
"The Fortress Gate" (placeholder: "[content] The Fortress Gate.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:90 -->
"The Forge" (placeholder: "[content] The Forge.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:91 -->
"The Vault Door" (placeholder: "[content] The Vault Door.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:93 -->
"The Ruined City" (placeholder: "[content] The Ruined City.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:94 -->
"The East Stairs" (placeholder: "[content] The East Stairs.")

<!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:96 -->
"The Deep Stair" (placeholder: "[content] The Deep Stair.")

## Exploration: quest tracker and node panel

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:64 -->
"+{n} more" (tracker overflow line, `trackerMoreLine`: `` `+${n} more` ``)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:50 -->
"Ready to turn in" (tracker row once every objective is filled, `TRACKER_READY_LINE`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:68 -->
"THE ROAD IS SHUT" (node confirm panel head over a shut road, `SHUT_ROAD_HEAD`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:72 -->
"Held by: ${questName}" (node confirm panel line under a shut road, `shutRoadQuestLine`)

<!-- axiomancer-mobile/state/presenters/node-confirm.copy.ts:8 -->
"PURSE ${purse} SHILLINGS" (node panel purse line, `nodePurseLine`)

<!-- axiomancer-mobile/state/presenters/node-confirm.copy.ts:13 -->
" · the smith's cheapest work costs ${cheapestWork} SHILLINGS" (appended to the purse line at the anvil when the purse cannot pay for any work, `anvilShortLine`)

## Travel

<!-- axiomancer-mobile/state/presenters/travel.copy.ts:10 -->
"Move to ${destination}?" (question over the scene line, `TRAVEL_COPY.question`)

<!-- axiomancer-mobile/state/presenters/travel.copy.ts:16 -->
"The way is shut." (shown in place of the question while the way is shut, `TRAVEL_COPY.shut`)

<!-- axiomancer-mobile/state/presenters/travel.copy.ts:18 -->
"the far side" (place name used when a map has no drawn name, `TRAVEL_COPY.unnamedPlace`)

<!-- axiomancer-mobile/state/presenters/travel.copy.ts:20 -->
"You cross into ${region}." (toast on a crossing to another map, `TRAVEL_COPY.crossedToast`)

## Quest screen

<!-- axiomancer-mobile/app/quest/index.tsx:128 -->
"No one is waiting here." (shell shown for a frame while the router unwinds, `quest-inactive`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:8 -->
"[content] Someone here has work for the willing." (placeholder; giver's line when the node's payload carries none, `QUEST_GIVER_FALLBACK`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:10 -->
"[content] Not yet. Finish the work you were given first." (placeholder; locked-quest line, `QUEST_LOCKED_LINE`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:19 -->
"+${amount} XP" (reward line on the paid ledger and the card, `questXpLine`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:24 -->
"${parts.join(' · ')}" (ledger line above the next card, e.g. "+40 XP · Ruby Signet", `questPaidLine`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:28 -->
"+${amount} SHILLINGS" (reward line, `questShillingsLine`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:32 -->
"A card of your choosing" (one card pick, `questCardPickLine`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:32 -->
"A pick of ${count} cards" (several card picks, `questCardPickLine`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:36 -->
"The card ${name}" (reward card line, `questCardLine`)

<!-- axiomancer-mobile/state/presenters/quest.copy.ts:46 -->
"Bring: ${itemName}" (a `carry` objective's line, `questBringLine`)

## Village hub (the settlement)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:10 -->
"[content] Roofs and smoke, and shillings welcome. What will it be?" (placeholder; the host's line when the event carries no description, `VILLAGE_HOST_LINE`, used at `state/presenters/village.engine.ts:281`)

<!-- axiomancer-mobile/app/village/index.tsx:87 -->
"No settlement here. Only the road." (shell shown for a frame while the router unwinds, `village-inactive`)

Merchant names and merchant lines on the hub (`vm.merchants`) come from event content and are not in this repo.

## Village: rest counter (innkeeper)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:24 -->
"A BED FOR THE NIGHT" (counter heading, `VILLAGE_REST_LABEL`, used as the screen title in `app/village/rest.tsx:52`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:25 -->
"[content] A room above the tavern, and the noise of it." (placeholder; the counter's description line, `VILLAGE_REST_LINE`, used in `app/village/rest.tsx:65`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:28 -->
"[content] A bed, a bowl, and a door that bolts. Pay up front." (placeholder; innkeeper's spoken line, `VILLAGE_INNKEEPER_LINE`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:63 -->
"restores ${heal} VITAE" (rest effect line; zero heal reads "restores nothing: VITAE is full", `villageRestEffect`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:63 -->
"restores nothing: VITAE is full" (rest effect line when VITAE is full, `villageRestEffect`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:73 -->
"${what} for ${spent} shillings." (note left after a used counter, e.g. "Rested for 15 shillings.", `villageCounterNote`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:83 -->
"Refused: ${refusal}." (note left after a refused counter, `villageRefusalNote`)

## Village: shop (shopkeeper)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:32 -->
"THE SHOP" (screen title, `VILLAGE_SHOP_TITLE`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:34 -->
"[content] Look all you like. Touching is extra." (placeholder; shopkeeper's line, `VILLAGE_SHOPKEEPER_LINE`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:38 -->
"[content] Five cards laid out on the counter. The same five, whenever you come." (placeholder; card shop line, `VILLAGE_CARD_SHOP_LINE`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:44 -->
"[content] Gear laid out on the counter, whatever you do not already carry." (placeholder; equipment counter line, `VILLAGE_EQUIPMENT_LINE`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:52 -->
"One card, gone for the run. The price climbs every time." (card removal line, `VILLAGE_REMOVE_LINE`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:53 -->
"Tap the card to remove it." (card removal hint, `VILLAGE_REMOVE_PICK_HINT`)

<!-- axiomancer-mobile/state/presenters/village.copy.ts:68 -->
"${price} SHILLINGS, THE NEXT ${nextPrice}" (removal price line with the escalation preview, `villageRemovePriceLine`)

## Village: blacksmith (the Anvil)

Card-upgrade lines for the Anvil live in the blacksmith and card-upgrade copy files below. The Anvil's die verbs are in `state/presenters/blacksmith.engine.ts` (not in scope).

<!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:9 -->
"one card a visit, its numbers up" (upgrade screen effect line, `BLACKSMITH_CARD_UPGRADE_EFFECT`)

<!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:14 -->
"The smith works one card a visit, for ${price} shillings." (anvil price line above the upgrade list, `blacksmithCardUpgradePriceLine`)

<!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:19 -->
"UPGRADED: ${fromName} → ${toName}" (result and ledger chip, `blacksmithUpgradedChip`)

<!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:27 -->
"[content] Set them on the anvil." (placeholder; the smith's line over the buttons, `BLACKSMITH_SMITH_LINE`)

<!-- axiomancer-mobile/state/presenters/card-upgrade.copy.ts:14 -->
"UPGRADE ${step} OF ${limit}" (step label on the shared upgrade screen, e.g. "UPGRADE 1 OF 3", `cardUpgradeStepLabel`; used by the Anvil, the rest site and the elite reward)

## Rest site (campfire): two doors and the night

<!-- axiomancer-mobile/state/presenters/rest.copy.ts:9 -->
"TWO DOORS, ONE STEP THROUGH" (choice screen title, `REST_CHOICE_TITLE`)

<!-- axiomancer-mobile/state/presenters/rest.copy.ts:17 -->
"Sleep where you stand. Free." (description of the REST offer at a camp, `REST_CHOICE_OFFER_DESC.rest`)

<!-- axiomancer-mobile/state/presenters/rest.copy.ts:18 -->
"No sleep tonight. Work one card sharper instead." (description of the UPGRADE offer, `REST_CHOICE_OFFER_DESC.upgrade`)

<!-- axiomancer-mobile/state/presenters/rest.copy.ts:26 -->
"A bed for the night, on the house." (REST description at an inn, `REST_INN_OFFER_DESC`)

<!-- axiomancer-mobile/state/presenters/rest.copy.ts:46 -->
"${base} Restores ${Math.round(healed)} VITAE." (REST description with the heal it pays appended, `restOfferDesc`; `base` is the camp or inn line above)

<!-- axiomancer-mobile/state/presenters/rest.copy.ts:60 -->
"+${healed} VITAE" (dawn heal chip, `restOutcomeHealChip`)

<!-- axiomancer-mobile/state/presenters/rest.copy.ts:71 -->
"The ${foeName.replace(/^The /, '')} is back at ${place}." (one line per elite the night brings back, `restEliteReturnLine`; example: "The Green Jelly is back at The North Pier.")

<!-- axiomancer-mobile/state/presenters/rest.copy.ts:81 -->
"${fromName} upgraded" (dawn line after an upgrade, `restDawnUpgradedChip`)

<!-- axiomancer-mobile/state/presenters/rest.copy.ts:86 -->
"DUSK" / "NIGHT" / "DAWN" (stage words of the night, `REST_NIGHT_STAGE_WORD`)

## Cache (loot cache choice)

<!-- axiomancer-mobile/state/presenters/cache.copy.ts:12 -->
"TWO WAYS TO LEAVE IT" (choice screen title, `CACHE_CHOICE_TITLE`)

<!-- axiomancer-mobile/state/presenters/cache.copy.ts:15 -->
"TAKE A CARD" (choice label, card side, `CACHE_CHOICE_OFFER_LABEL.card`)

<!-- axiomancer-mobile/state/presenters/cache.copy.ts:16 -->
"TAKE THE GOODS" (choice label, goods side, `CACHE_CHOICE_OFFER_LABEL.item`)

<!-- axiomancer-mobile/state/presenters/cache.copy.ts:30 -->
"+ ${itemName.toUpperCase()}" (outcome item chip, `cacheOutcomeItemChip`)

<!-- axiomancer-mobile/state/presenters/cache.copy.ts:34 -->
"+${currency} SHILLINGS" (outcome currency chip, `cacheOutcomeCurrencyChip`)

<!-- axiomancer-mobile/state/presenters/cache.copy.ts:39 -->
"Heal ${heal} VITAE" (a potion's line in the inventory's terms, `cacheGoodHealLine`)

<!-- axiomancer-mobile/state/presenters/cache.copy.ts:40 -->
"Heal ${heal} VITAE · ${belowHalf} below half VITAE" (potion line when the heal counts below half VITAE, `cacheGoodHealLine`)

## Item reward eyebrows (where a relic came from)

<!-- axiomancer-mobile/state/presenters/relic-source.copy.ts:8 -->
"QUEST REWARD: ${questName.toUpperCase()}" (eyebrow for an item a completed quest pays, `questRewardSource`) (placeholder: file header marks these words as plain placeholders for T to rewrite)

<!-- axiomancer-mobile/state/presenters/relic-source.copy.ts:13 -->
"SPARED: ${foeName.toUpperCase()}" (eyebrow for the piece a spared foe's mercy pays, `spareGearSource`) (placeholder: same file note)

<!-- axiomancer-mobile/state/presenters/relic-source.copy.ts:18 -->
"DROPPED BY ${eliteName.toUpperCase()}" (eyebrow for the relic a won elite fight drops, `eliteDropSource`) (placeholder: same file note)

## Combat: boss and elite reveal

<!-- axiomancer-mobile/components/combat/encounter/reveal.copy.ts:7 -->
"Chapter 1 boss" (the held boss title card's second line, `BOSS_CARD_SUBTITLE`)

<!-- axiomancer-mobile/components/combat/encounter/reveal.copy.ts:10 -->
"tap to face it" (tap hint under the held boss title card, `BOSS_CARD_HINT`)

<!-- axiomancer-mobile/components/combat/encounter/reveal.copy.ts:17 -->
"Holds the road to ${place}" (the elite's held-road line, `heldRoadLine`)

Boss name, place and eyebrow are passed in as props from the encounter (event content), not literals here.

## Combat: mercy check (the blow that would fell a foe)

<!-- axiomancer-mobile/state/presenters/mercy-check.copy.ts:10 -->
"It lies still." (prompt title, `MERCY_CHECK_PROMPT.title`)

<!-- axiomancer-mobile/state/presenters/mercy-check.copy.ts:11 -->
"It is yours to end." (prompt sub-line, `MERCY_CHECK_PROMPT.sub`)

<!-- axiomancer-mobile/state/presenters/mercy-check.copy.ts:24 -->
"+${amount} shillings" (shillings result on the spared end screen, `spareShillingsValue`)

<!-- axiomancer-mobile/state/presenters/mercy-check.copy.ts:29 -->
"${fromName} becomes ${toName}" (upgrade or transform result, `spareCardValue`, e.g. "Thin Hymn becomes The Long Lent")

## Combat: spoils (post-combat card draft)

<!-- axiomancer-mobile/state/presenters/combat-reward.copy.ts:9 -->
"Add a card to your deck" (draft title, `SPOILS_OFFER_TITLE`)

<!-- axiomancer-mobile/state/presenters/combat-reward.copy.ts:26 -->
"chance picked ${cardName}" (note under the elite upgrade button, `eliteUpgradeNote`)

## Combat: victory screen

<!-- axiomancer-mobile/state/presenters/fight-end.copy.ts:16 -->
"LEVEL ${level}" (level panel's line after a level-up, `fightEndLevelLine`)

<!-- axiomancer-mobile/state/presenters/fight-end.copy.ts:21 -->
"${xpOwed} XP to level ${nextLevel}" (level panel's settled line with no level-up, `fightEndXpToLevelLine`)

<!-- axiomancer-mobile/state/presenters/fight-end.copy.ts:26 -->
"Shillings ${shillings}" (purse in the victory screen's top band, `fightEndPurseLine`)

The victory headline, the paid line's values, and the foe's one aftermath line are engine output and content (see "Not collected"). `components/combat/encounter/VictoryScreen.tsx:41` only gives the headline as an example comment.

## Combat: defeat (the summary panel)

<!-- axiomancer-mobile/components/combat/encounter/combat-summary.copy.ts:16 -->
"[content] VITAE reached 0." (placeholder; defeat cause line when VITAE ran out, `DEFEAT_CAUSE_LINES.vitae`)

<!-- axiomancer-mobile/components/combat/encounter/combat-summary.copy.ts:17 -->
"[content] The turn limit ran out." (placeholder; defeat cause line when the turn limit ran out, `DEFEAT_CAUSE_LINES['turn-limit']`)

<!-- axiomancer-mobile/components/combat/encounter/CombatSummaryModal.tsx:75 -->
"No status effects contributed." (shown in the damage table when no card contributed)

<!-- axiomancer-mobile/components/combat/encounter/CombatSummaryModal.tsx:76 -->
"POWER a status card with a die each turn — DoT wears the enemy down and control skips its turns. Basic strikes alone will not close it." (coaching line under the empty damage table)

The defeat headline and a foe's brutal cause line come from engine output and content (see "Not collected").

## Death: the return moment

<!-- axiomancer-mobile/state/presenters/death-return.copy.ts:8 -->
"YOU FELL" (title of the return moment, `DEATH_RETURN_TITLE`)

<!-- axiomancer-mobile/state/presenters/death-return.copy.ts:10 -->
"[content] You come back to the road with a thread of breath. The way you came is still open." (placeholder; body line, `DEATH_RETURN_BODY`)

<!-- axiomancer-mobile/state/presenters/death-return.copy.ts:13 -->
"[content] What you carried is still yours. Only the breath is spent." (placeholder; what is kept, `DEATH_RETURN_KEPT`)

## Game over

<!-- axiomancer-mobile/state/presenters/game-over.copy.ts:7 -->
"GAME OVER" (title, `GAME_OVER_TITLE`)

<!-- axiomancer-mobile/state/presenters/game-over.copy.ts:9 -->
"[content] The run is over. What you learned stays with you; the road begins again with someone new." (placeholder; body, `GAME_OVER_BODY`)

## Chapter complete

<!-- axiomancer-mobile/state/presenters/chapter-complete.copy.ts:6 -->
"CHAPTER COMPLETE" (title, `CHAPTER_COMPLETE_TITLE`)

<!-- axiomancer-mobile/state/presenters/chapter-complete.copy.ts:7 -->
"THE BREAKWATER" (chapter name, `CHAPTER_COMPLETE_CHAPTER_NAME`)

The run's stat rows are labels (appendix) and figures from the engine. The file header states "no narration lives here".

## Dialogue and event: consequence chips

Each chip is produced from an event consequence. A `flag` consequence prints nothing (`consequence-copy.ts:24`).

<!-- axiomancer-mobile/state/presenters/consequence-copy.ts:18 -->
"-${amount} VITAE" (damage chip)

<!-- axiomancer-mobile/state/presenters/consequence-copy.ts:19 -->
"+${amount} VITAE" (heal chip)

<!-- axiomancer-mobile/state/presenters/consequence-copy.ts:20 -->
"+${amount} shilling" / "+${amount} shillings" (currency chip, singular when the amount is 1)

<!-- axiomancer-mobile/state/presenters/consequence-copy.ts:21 -->
"${item label}" (item chip; falls back to "item")

<!-- axiomancer-mobile/state/presenters/consequence-copy.ts:29 -->
"new errand · ${quest title}" / "a new errand" (quest-start chip)

<!-- axiomancer-mobile/state/presenters/consequence-copy.ts:33 -->
"errand · ${quest title}" / "an errand advances" (quest-progress chip)

<!-- axiomancer-mobile/state/presenters/consequence-copy.ts:37 -->
"new card · ${card title}" / "a new card" (card-learn chip)

<!-- axiomancer-mobile/app/dialogue/index.tsx:87 -->
"+${overflow} more" (overflow chip count on the choice's consequence row)

## Dialogue screen

<!-- axiomancer-mobile/state/presenters/dialogue.copy.ts:7 -->
"No one is waiting. The words are done." (shell shown once no one is left to speak, `DIALOGUE_INACTIVE_TEXT`, used at `app/dialogue/index.tsx:209`)

Dialogue bodies, choice labels and choice descriptions are event content (see "Not collected").

## Hazard puzzle nodes (player-facing)

Only the player-facing hazard puzzle copy is listed. The demo and candidate lists and the move log in the same file are dev-only and are excluded (see appendix).

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:43 -->
"drop dice to power cards — CONFIRM resolves the round" (board foot line, `HAZARD_PUZZLE_RESOLVE_HINT`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:47 -->
"Your stats unlock nothing here." (`HAZARD_PUZZLE_NO_UNLOCKS`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:50 -->
"${HAZARD_PUZZLE_BAND_LABEL[band]} ON THE RISK ROUTE" (band chip, e.g. "HARD ON THE RISK ROUTE", `hazardPuzzleBandChip`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:64 -->
"1 CARD IN RESERVE" / "${count} CARDS IN RESERVE" (`hazardPuzzleReserve`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:69 -->
"${band} · ${seconds} S" (route panel badge, e.g. "HARD · 60 S", `hazardPuzzleRouteBadge`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:74 -->
"XP and a find; clear it for +${shillings} shillings" (route panel reward chip, `hazardPuzzleRouteReward`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:79 -->
"up to −${vitae}♥" (route panel fail chip, `hazardPuzzleRoutePenalty`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:92 -->
"FORCE + ESCAPE ${goal} in one round" (goal, combined meter on the safe route, `hazardPuzzleStakesGoal`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:93 -->
"FORCE ${goal[0]} and ESCAPE ${goal[1]} in one round" (goal, both meters on the risk route, `hazardPuzzleStakesGoal`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:98 -->
"Goal: Force + Escape ${goal}" (stakes card goal line, `hazardPuzzleStakesGoalLine`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:99 -->
"Goal: Force ${goal[0]} | Escape ${goal[1]}" (stakes card goal line, risk route, `hazardPuzzleStakesGoalLine`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:104 -->
"Time: ${seconds} secs" (stakes card time line, `hazardPuzzleStakesTimeLine`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:108 -->
"${seconds} seconds on the clock" (`hazardPuzzleStakesClock`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:112 -->
"Up to −${vitae} VITAE, by how far short" (stakes card fail line 1, `hazardPuzzleStakesFail`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:112 -->
"Under half the goal: −${scar} max VITAE" (stakes card fail line 2, `hazardPuzzleStakesFail`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:116 -->
"XP and a find; a full clear adds +${shillings} shillings" (stakes card clear line, `hazardPuzzleStakesClear`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:124 -->
"Your stats unlock: ${parts.join('; ')}." (unlock line, `hazardPuzzleUnlockLine`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:128 -->
"+1 ${die word} die (${STAT} ${min})" (unlock line for a die, `hazardPuzzleUnlockDie`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:132 -->
"${card name} joins the hand (${STAT} ${min})" (unlock line for a card, `hazardPuzzleUnlockCard`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:136 -->
"blank dice turn ${die word} (${STAT} ${min})" (unlock line for blank dice, `hazardPuzzleUnlockBlank`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:139 -->
"CLEARED" (outcome stamp, `HAZARD_PUZZLE_CLEARED`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:140 -->
"FELL SHORT" (outcome stamp, `HAZARD_PUZZLE_SHORT`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:141 -->
"TIME RAN OUT" (outcome stamp, `HAZARD_PUZZLE_TIME_UP`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:144 -->
"${percent}% OF THE GOAL" (`hazardPuzzleReached`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:148 -->
"+${xp} XP" (XP chip, `hazardPuzzleXpChip`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:152 -->
"+ ${name.toUpperCase()}" (item chip, `hazardPuzzleItemChip`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:156 -->
"+${shillings} SHILLINGS" (shillings chip, `hazardPuzzleShillingsChip`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:160 -->
"-${vitae} VITAE" (VITAE loss chip, `hazardPuzzleVitaeChip`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:164 -->
"SCARRED: -${scar} MAX VITAE UNTIL YOU REST" (scar chip, `hazardPuzzleScarChip`)

<!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:169 -->
"Nothing lost." (`HAZARD_PUZZLE_NO_PENALTY`)

<!-- axiomancer-mobile/state/presenters/hazard-rules.copy.ts:12 -->
"[content] How it plays, line 1." (placeholder; stakes card rule line 1, `HAZARD_RULES_CARD`)

<!-- axiomancer-mobile/state/presenters/hazard-rules.copy.ts:13 -->
"[content] How it plays, line 2." (placeholder; stakes card rule line 2, `HAZARD_RULES_CARD`)

<!-- axiomancer-mobile/state/presenters/hazard-rules.copy.ts:14 -->
"[content] How it plays, line 3." (placeholder; stakes card rule line 3, `HAZARD_RULES_CARD`)

<!-- axiomancer-mobile/state/presenters/hazard-rules.copy.ts:19 -->
"[content] The board rule." (placeholder; the board's foot rule, `HAZARD_RULES_BOARD`)

## Appendix A: skipped pure UI labels (by file and line)

Kept out of the blocks above because they are labels, buttons or eyebrows. Accessibility-only strings are in Appendix B.

- `state/presenters/title.engine.ts:29` "Embark on your journey" is an accessibility label, see Appendix B. The visible EMBARK scroll art carries no string here.
- `state/presenters/death-return.copy.ts:14` "CONTINUE"; `:17` "VITAE" (figure label)
- `state/presenters/game-over.copy.ts:10` "NEW CHARACTER"
- `state/presenters/chapter-complete.copy.ts:8` "CONTINUE"; `:13-20` stat labels: "LEVEL REACHED", "VITAE", "NODES RESOLVED", "FIGHTS WON", "QUEST STEPS", "SHILLINGS", "CARDS IN DECK", "RELICS ACQUIRED"
- `state/presenters/dialogue.copy.ts:6` "◉ WORDS" (eyebrow)
- `state/presenters/fight-end.copy.ts:8` "Shillings" and `:10` "XP" (paid line labels); `:12` " · " (separator); `:30` "CONTINUE"
- `state/presenters/combat-reward.copy.ts:10` "TAKE NOTHING"; `:11` "TAKE CARD"; `:21` "UPGRADE INSTEAD"; `:22` "BACK TO THE CARDS"
- `components/combat/encounter/combat-summary.copy.ts:3` "Shillings:"; `:26` "CONTINUE"
- `components/combat/encounter/CombatSummaryModal.tsx:71` "DAMAGE BY CARD"; `:94` "Direct damage:"; `:132`, `:136` "CONTINUE"
- `components/combat/encounter/reveal.copy.ts:13` "ELITE" (tier chip)
- `state/presenters/mercy-check.copy.ts:12` "Spare"; `:13` "Finish"; `:17` "Mercy pays:"; `:20` "Journal:"
- `state/presenters/card-upgrade.copy.ts:10` "HOLD"
- `state/presenters/cache.copy.ts:19` "SETTLED"; `:20` "MOVE ON"; `:22` "TAKE"
- `state/presenters/blacksmith.copy.ts:7` "YOUR CARDS"; `:8` "UPGRADE A CARD"; `:10` "NOT THIS ONE"
- `state/presenters/rest.copy.ts:12` "REST"; `:13` "UPGRADE A CARD"; `:49` "PURSE"; `:50` "FREE"; `:53` "NOT THIS ONE"; `:56` "SETTLED"; `:57` "MOVE ON"; `:91` "Skip the night"
- `state/presenters/village.copy.ts:8` "SETTLEMENT"; `:9` "THE HOST"; `:11` "VOICES OF THE PLACE"; `:12` "TAKE THE ROAD"; `:15` "REST"; `:16` "SHOP"; `:17` "BLACKSMITH"; `:20` "BACK TO THE VILLAGE"; `:21` "LEAVE THE SHOP"; `:27` "THE INNKEEPER"; `:29` "REST"; `:33` "THE SHOPKEEPER"; `:37` "THE CARD SHOP"; `:39` "BUY"; `:40` "SOLD"; `:43` "WEAPONS AND ARMOR"; `:47` "CARDS"; `:48` "GEAR"; `:51` "REMOVE A CARD"; `:54` "KEEP THEM ALL"
- `state/presenters/village.copy.ts:57` "${index + 1} of ${count}" (counter figure); `:78` "${currency} SHILLINGS · VITAE ${health}/${maxHealth}" (purse figure)
- `state/presenters/travel.copy.ts:12` "MOVE"; `:14` "STAY"
- `state/presenters/quest.copy.ts:12` "PAID" (card stamp); `:14` "ACCEPT"; `:15` "TURN IN"; `:16` "LEAVE"; `:41` "n/m" counter figure
- `state/presenters/hazard-puzzle.copy.ts:40` "CONFIRM"; `:41` "RESOLVE"; `:44` "CLAIM AND LEAVE ›"; `:46` "ROUND I / I"; `:86` "THE GOAL"; `:87` "FALLING SHORT COSTS"; `:88` "CLEARING PAYS"; `:120` "TAKE ${routeName} ›" (route button); `:167` "GAINED"; `:168` "LOST"
- `app/death-return/index.tsx:76-84` "CONTINUE" button and `components/village/*` / `app/village/*` button labels are the same strings listed above.
- `components/exploration/QuestTracker.tsx` has no literal copy beyond `trackerMoreLine` above.

## Appendix B: accessibility-only and hint strings (not shown as text)

- `state/presenters/title.engine.ts:28` "begin the pilgrimage" (EMBARK hint); `:29` "Embark on your journey"; `:30` the title plate's image alt text (Doré engraving description)
- `app/cutscene/index.tsx:196` "End the scene" / "Reveal the next line"; `:232` "Skip the scene"
- `app/death-return/index.tsx` "Continue to the map" (`death-return.engine.ts:41`)
- `state/presenters/fight-end.copy.ts:33` "Tap to skip to the end"; `:37` `${foeName}, fallen`
- `state/presenters/combat-reward.copy.ts:6` "Tap to choose; tap again to read it in full" (tile hint, accessibility); `:12`, `:13` "Take nothing — keep the deck lean", "Take the selected card"
- `state/presenters/card-upgrade.copy.ts:29` "Turns the wheel to bring this card to the centre."; `:40` "Keep holding until the ring closes. Letting go early upgrades nothing."; the rest are screen reader labels
- `state/presenters/rest.copy.ts:54` "Back to the fire without upgrading a card"
- `components/exploration/QuestTracker.tsx:41` "Open the quest list"
- `components/quest/QuestCard.tsx` "Under way", "Done"; `components/quest/QuestBeads.tsx` "Step n of N"
- `components/village/ShopCarousel.tsx` "Previous ware", "Next ware"

## Appendix C: dev-only and excluded surfaces

- `state/presenters/hazard-puzzle.copy.ts:18-26` (HAZARD PUZZLES list, DEMOS, CANDIDATES and their intros, "None authored yet.", BACK, "Dev tools are off in this build."), `:53-61` (candidate group headings and details), `:171-204` (MOVE LOG and its feedback lines). Dev menu only.
- `state/presenters/hazard-puzzle.copy.ts:10-16` die words, `:28-38` band and stat labels: labels only.
- `state/presenters/engine-id-copy.ts` and `state/presenters/content-placeholders.ts`: no player text (id humanising and a placeholder-slot list).
- `state/dev/story-catalog.ts`: dev, excluded.
- `state/presenters/dialogue.copy.ts`, `state/presenters/cutscene-pages.ts`, `state/presenters/consequence-copy.ts`: included above except the pure function plumbing.
- `state/presenters/death-return.engine.ts:41` (accessibility label) and the death-return VITAE line "VITAE 1 / N" (`:39`, a figure line).
- `state/death-return.ts`: no text.
- Tests under `__tests__/`, `state/e2e/` and `*.test.*` excluded.

## Not collected (narrative text outside this repo tree)

These screens draw narrative text that is authored in engine content, not in `axiomancer-mobile`. They need collecting from `axiomancer-mechanics` (content and events):
- Cutscene line text (`event.lines`) and the cutscene scene-to-picture map beyond the chapter names above.
- Dialogue bodies, choice labels and descriptions; event bodies and consequence labels that come through content (`consequenceLabel` uses `c.label`).
- The victory headline, the paid line, each foe's aftermath lines (`finalBlowLines`, `mercyLines`, `causeLines`), and the defeat headline.
- Quest giver names and lines (`vm.giverLine`, `vm.giver.name`), quest step names and objective text, and quest titles from the quest library.
- Merchant names and merchant lines on the village hub; event descriptions when they replace `VILLAGE_HOST_LINE`.
- Boss names, places and eyebrows passed as props to the boss title card; elite names.
- Hazard puzzle engine failure and reward strings (`HAZARD_PUZZLE_FAILURE`, `HAZARD_PUZZLE_REWARDS`, `HAZARD_PUZZLE_URGENT_SECONDS`) that live in `hazard-puzzle.engine.ts`, not in the copy file.
- The Anvil die verbs in `blacksmith.engine.ts`, the card-program copy (`PROGRAM_COPY`) and the rest-site engine words.

## Count

Blocks above: 233 (each opens with one `<!-- path:line -->` comment). Skipped UI labels and accessibility strings are in Appendices A and B.


# Part 3: Enemies and items

# Narrative text: enemies and items (verbatim)

Source repo: `C:/Users/notrb/Workspace/.claude/Miserere-mei-deus/adoring-bardeen-680f93` (read-only). Paths below are repo-relative.

Files read: `axiomancer-mechanics/src/Enemy/enemy.library.ts`, `axiomancer-mechanics/src/Items/relic.library.ts`, `axiomancer-mechanics/src/Items/equipment.library.ts`, `axiomancer-mechanics/src/Items/consumable.library.ts`. Also `axiomancer-mechanics/src/World/MapEvents/content.ts` (for Chapter 1 staging) and `axiomancer-mechanics/src/CLI/chapter1-enemies.cli.ts`.

Notes on method:
- Quoted text is the runtime string value. Where the source concatenates string pieces, the pieces are joined with no added characters. Where the source uses a template literal, the text is shown rendered with the values actually used (noted in the bullet).
- Line numbers are in square brackets, e.g. `[L477]`. The `<!-- path:line -->` comment above each block gives the line of the foe's or item's own definition.
- Chapter 1 set is derived from `BW_ENCOUNTER_FOES` (content.ts:331), `BW_ELITE_DRAWS` (content.ts:360), the boss node in `BREAKWATER_CHAPTER_KINDS` (content.ts:209, `bw-k2`), and the enemy library's own Chapter 1 comments. Chapter 1 normals are listed in the order their slugs first appear in `BW_ENCOUNTER_FOES`; elites in `BW_ELITE_DRAWS` order; then the boss.
- Chapter 1 has 13 foes: 5 normals, 7 elites, 1 boss. The 10 foes the library names as cut from Chapter 1 are listed under "Not in Chapter 1". The `sandbag-01` test fixture (enemy.library.ts:1477) is skipped.
- Move texts (the `text` field of each telegraphed move) are included as enemy prose. Item descriptions are all mechanical rules text (numbers and keywords) apart from the three consumables; per instruction they are kept verbatim anyway so none is lost, and no entry is tagged as rules-only.
- Placeholder check: no string in these four files contains `[content]`, `TODO`, `TEMP` or `lorem`, so no entry is marked "(placeholder)". Code comments in the enemy file do mark some prose as a draft or a ballot pick. Those are tagged "(draft, per code comment)" or "(ballot draw, per code comment)" in the entry, since the source itself calls them drafts.
- `chapter1-enemies.cli.ts` holds only report-generation strings (tables and headings for a tuning report), not player-visible narrative, so it contributed no entries.

Entry count: 48 total. Enemies 23 (Chapter 1: 13; not in Chapter 1: 10). Items 25 (relics 12, weapons 5, armor 5, consumables 3).

---

## Chapter 1 (Breakwater): normals

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1390 -->
### Quay-Crab
- Chapter 1 staging (orientation only): `bw-w2` Gallows crossroads (L2), `bw-m1` South fork (L2), `bw-h2` Crane quay (L3). [content.ts:333, 335, 338]
- Description [L1394-1397]: "It works the mud under the gallows and the mud under the quays, and it is not particular. What came down from the last rope came down to it. Nothing on this coast lets go of a thing once it has hold." (draft, per code comment [enemy.library.ts:1116-1119])
- Mercy spare [L1404]: "It lets go of the mud and backs under the quay. It will find something else to hold." (ballot pick, per code comment [L1403])
- Mercy finish [L1405]: "The claw opens at last. The quay men will not miss it, only find the mud fuller." (ballot pick, per code comment [L1403])
- Phase 1 move "Pincer" [L1278]: "7 damage. Your GUARD counts half against it."
- Phase 1 move "Shell Up" [L1283]: "WARD 10. UNBROKEN: BARNACLE 1."
- Phase 1 move "Grip" [L1288]: "SEIZED: your body die sits out your next roll."
- Phase 2 danger "Clamp Down" [L1293]: "10 damage. If you are under half VITAE: 16 damage, and it MENDs 4."
- Phase 2 moves: "Pincer", "Shell Up", "Grip" (same texts as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1444 -->
### Coralback
- Chapter 1 staging (orientation only): `bw-w3` Field road (L2), `bw-t1` Harbour steps (L4), `bw-t6` Upper town (L5). [content.ts:334, 342, 346]
- Description [L1448-1451]: "It climbs the harbour steps toward the upper town, where every window faces the keep. Its crown is the colour of fire, but warms nothing. The hard winters take the old ones at those windows, still looking at the keep." (draft, per code comment [L1116-1119])
- Mercy spare [L1458]: "It climbs on toward the good houses. They will take it in for the crown." (ballot pick, per code comment [L1457])
- Mercy finish [L1459]: "The crown goes grey. Someone in the upper town will have it on a mantel by morning." (ballot pick, per code comment [L1457])
- Phase 1 move "Coral Spur" [L1300]: "6 damage. If it gets through your GUARD: BARNACLE."
- Phase 1 move "Crown Down" [L1305]: "WARD 15. The next status you put on it lasts 1 turn longer."
- Phase 1 move "Polyp" [L1310]: "A BARNACLE Curse goes into your hand."
- Phase 2 danger "Coral Grows Over" [L1315]: "3 damage per Curse in your hand, deck and discard. With none, a BARNACLE Curse goes into your hand instead."
- Phase 2 moves: "Coral Spur", "Crown Down", "Polyp" (same texts as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:673 -->
### Net-Mender
- Chapter 1 staging (orientation only): `bw-h1` Quay end (L3), `bw-h3` Harbour light pier (L3), `bw-d1` Fishing hamlet (L6). [content.ts:337, 339, 349]
- Description [L677-678]: "The harbour works in the dark, and so does he. He mends by feel as the living do along the quay, and he has not noticed that he went down with the last net he mended. The knots are still good."
- Mercy spare [L684]: "He goes back to his net. It will not hold."
- Mercy finish [L685]: "The net comes loose at last, and he goes with it."
- Phase 1 move "Cast Net" [L94]: "5 damage and TANGLE 1."
- Phase 1 move "Haul In" [L99]: "6 damage. If you are TANGLED: 11 damage, and the tangle ends."
- Phase 1 move "Mend the Net" [L104]: "MEND 6 and it SCOURs one status off itself."
- Phase 1 move "Gill-hook" [L109]: "A BARNACLE Curse goes into your hand."
- Phase 2 danger "The Whole Catch" [L692-694]: "3 damage per card in your hand, then TANGLE 2."
- Phase 2 moves: "Cast Net", "Haul In" (same texts as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:736 -->
### Brine-Widow
- Chapter 1 staging (orientation only): `bw-h7` Long pier (L4), `bw-t3` Town gate (L5). [content.ts:341, 345]
- Description [L740-741]: "The pier keeps one rule: the cargo comes in before any man in the water. The night her husband went over the side, she held the rope and kept to the rule. She walks the pier yet, and every swimmer she meets is him."
- Mercy spare [L747]: "She opens her fist. The salt falls, and she waits on."
- Mercy finish [L748]: "Her fist stays shut. No one comes back for her."
- Phase 1 move "Salt the Wound" [L139]: "5 damage, doubled if you carry any status."
- Phase 1 move "Keening" [L145, rendered with BRINE 3]: "4 damage and BRINE 3."
- Phase 1 move "Black Veil" [L148]: "WARD 6. While veiled, your HEAL is halved."
- Phase 1 move "Mourning" [L153]: "You are VULNERABLE 25% for 2 turns."
- Phase 2 danger "Throw the Salt" [L755-756]: "Strips your THORNS, REFLECT and INFERNO, then 3 damage for each one stripped."
- Phase 2 moves: "Salt the Wound", "Keening" [rendered with BRINE 5]: "4 damage and BRINE 5.", "Black Veil", "Mourning".

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1417 -->
### Bilge-Stalker
- Chapter 1 staging (orientation only): `bw-t2` Bridge approach (L5), `bw-l1` Cliff crossroads (L6), `bw-d3` Hamlet rise (L6). [content.ts:344, 348, 350]
- Description [L1421-1424]: "It came up out of the hulls the town drags ashore. This has been a year of poor wrecks, and the town is thin and polite about it. This thing is neither. It hunts the roads to the chained bridge." (draft, per code comment [L1116-1119])
- Mercy spare [L1431]: "It slips back under the hulls. The town will feed it a stranger before it starves." (ballot pick, per code comment [L1430])
- Mercy finish [L1432]: "It goes down in the bilge water. Nobody behind the shutters opens one to look." (ballot pick, per code comment [L1430])
- Phase 1 move "Quick Claws" [L1322]: "3 damage, 2 hits. Each hit that gets through steals 1 Conviction."
- Phase 1 move "Into the Dark" [L1327]: "WARD 8. If you do not hit it this turn, its next attack gains +3."
- Phase 1 move "Stagnant" [L1332]: "BRINE 2."
- Phase 2 danger "Drag Under" [L1337]: "Next turn you can play at most 2 cards."
- Phase 2 moves: "Quick Claws", "Into the Dark", "Stagnant" (same texts as phase 1).

---

## Chapter 1 (Breakwater): elites

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:933 -->
### The Cave Choir
- Chapter 1 staging (orientation only): `bw-c1` Sea cave (L5), one of three elite draws. [content.ts:362-366]
- Description [L937-938]: "The sea took them as they rowed home from the chapel on the cliff, the whole congregation in one boat in one squall. Under the cliff they hold the service still. The hymn is heard but ignored by those who know better."
- No mercy, final-blow or cause lines.
- Phase 1 move "Hymn" [L313]: "3 damage, 2 hits. +1 VERSE."
- Phase 1 move "The Pews" [L318]: "WARD 10."
- Phase 1 move "Hush" [L218]: "TANGLE 2."
- Phase 2 danger "Toll for the Drowned" [L947-949]: "SEIZED on 2 dice, then 8 damage."
- Phase 2 moves: "Crescendo" [L323]: "One hit of 2 damage per VERSE."; "Hymn" (as phase 1); "Sea-Water Psalm" [L328]: "2 BARNACLE Curses into your hand."
- Phase 3 danger "Amen" [L955-958]: "Spends every VERSE: 3 damage per VERSE, and it MENDs the same."
- Phase 3 moves: "Antiphon" [L333]: "Answers your last turn. If you attacked, The Pews. If you guarded, a Hymn worth +2 VERSE."; "Crescendo" (as above).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:896 -->
### The Tithe-Collector
- Chapter 1 staging (orientation only): `bw-c1` Sea cave (L5), one of three elite draws. [content.ts:363-364]
- Description [L900-901]: "Every light on this coast is owed for, and someone must call to collect. He no longer remembers why he must. His will went from him many moons ago, but the collecting did not."
- No mercy, final-blow or cause lines.
- Phase 1 move "Assess" [L272, rendered for phase 1]: "6 damage, +3 for each card you scrapped this turn."
- Phase 1 move "Garnish" [L286, rendered for phase 1]: "6 damage and takes 2 Conviction. With none to take: +4 damage."
- Phase 1 move "Ledger Shield" [L294]: "WARD equal to twice your Conviction."
- Phase 2 danger "Audit" [L912-914]: "3 damage per LEDGER, then the LEDGER clears."
- Phase 2 moves: "Lien" [L299]: "A Lien (a BARNACLE Curse) goes into your hand. His attacks gain +2 for each Lien in your hand."; "Assess" [rendered for phase 2+]: "6 damage, +4 for each card you scrapped this turn and +2 for each Lien in your hand."; "Garnish" [rendered for phase 2+]: "6 damage and takes 2 Conviction. With none to take: +4 damage. +2 for each Lien in your hand."
- Phase 3 danger "Foreclose" [L921-922]: "Takes all your Conviction, then 2 damage and WARD 2 for each point taken."
- Phase 3 moves: "Seize Goods" [L304]: "5 damage. Takes the top card of your discard until he dies."; "Assess" [rendered for phase 2+] (as above).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1344 -->
### Saltwick Swarm
- Chapter 1 staging (orientation only): `bw-c1` Sea cave (L5), one of three elite draws. [content.ts:365]
- Description [L1348-1351]: "The cold glow in the cove weed, risen off the water. Fishermen once set their pots by it on nights the harbour showed no lamp. The cove took the pots and the men in a winter of storms." (draft, per code comment [L1116-1119])
- No mercy, final-blow or cause lines.
- Phase 1 move "Many Stings" [L1251]: "1 damage, 5 hits."
- Phase 1 move "Drift Apart" [L1256]: "WARD 8. UNBROKEN: SHOCK 1."
- Phase 1 move "Static Bloom" [L1261]: "SHOCK 2."
- Phase 2 danger "Drown in Light" [L1266-1268]: "3 damage per card in your hand, then TANGLE 2."
- Phase 3 danger "The Whole Bloom" [L1271-1273]: "DEAL 2, once per card in your discard. No minimum."
- Phase 2 and 3 moves: "Many Stings", "Drift Apart", "Static Bloom" (same texts as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1038 -->
### The Lamplighter
- Chapter 1 staging (orientation only): `bw-l4` Lighthouse path (L7), one of two elite draws. [content.ts:368]
- Description [L1042-1043]: "He climbs the lighthouse path each night with a lantern, as though the tower were lit and he were late to it. He swept the lamp room before the lamp was sold, and the winters since have taken all of him but the habit."
- No mercy, final-blow or cause lines.
- Phase 1 move "Wick-Lash" [L397]: "6 damage. If Lit, INFERNO 2 on you."
- Phase 1 move "Shutter" [L402]: "Goes Dark, WARD 12."
- Phase 1 move "Glare" [L407]: "VULNERABLE 25% for 1 turn. Lit only."
- Phase 2 danger "Lure Light" [L1052-1054]: "TANGLE 3, MEND 8, and it goes Lit."
- Phase 2 moves: "Wick-Lash" [L412]: "6 damage, +3 while Dark. If Lit, INFERNO 2 on you."; "Shutter" [L417]: "WARD 12. Goes Dark every other time, and Lit the time between."; "Glare" (as phase 1).
- Phase 3 danger "The Lamp Goes Out" [L1060-1062]: "Dark for the rest of the fight."
- Phase 3 moves: "Wick-Lash" [L423]: "9 damage, +3 while Dark."; "Shutter" [L428]: "WARD 12. The lamp stays out."

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1073 -->
### The Wrecker
- Chapter 1 staging (orientation only): `bw-l4` Lighthouse path (L7), one of two elite draws. [content.ts:368]
- Description [L1077-1078]: "The town has lived on what the rocks bring in for longer than it has had a name. Out on the lighthouse path that living has taken a shape of its own, and it walks the cliff and watches the sea for sails."
- No mercy, final-blow or cause lines.
- Phase 1 move "Wrecker's Bait" [L434]: "Reads your turn end. With GUARD up it takes WARD 14. Without, 12 damage."
- Phase 1 move "Cudgel" [L439]: "7 damage. If it gets through your GUARD, BARNACLE."
- Phase 1 move "Rope" [L444]: "TANGLE 2."
- Phase 2 danger "Onto the Rocks" [L1087-1089]: "4 damage per card in your hand."
- Phase 2 moves: "Wrecker's Bait" (as phase 1); "Salvage Hook" [L449]: "6 damage and steals a banked die."; "Wrecker's Bait" (as phase 1).
- Phase 3 danger "Strip the Wreck" [L1094-1097]: "Takes your banked dice and 4 Conviction, WARD 4 per thing taken."
- Phase 3 moves: "Cudgel" [L454]: "10 damage. If it gets through your GUARD, BARNACLE."; "Salvage Hook" [L459]: "9 damage and steals a banked die."; "Wrecker's Bait" (as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1367 -->
### The Wreckmaster
- Chapter 1 staging (orientation only): `bw-w5` Keep causeway (L8), one of two elite draws. [content.ts:370]
- Description [L1371-1374]: "The sea gives back what it takes, and not as it took it. He came ashore on the keep causeway with his orders still in him. He stands among the offerings on the tide line as though they were left for him." (draft, per code comment [L1116-1119])
- No mercy, final-blow or cause lines.
- Phase 1 move "Sabre and Pistol" [L1224]: "7 damage, +4 if you played 3+ cards this turn."
- Phase 1 move "Riposte" [L1229]: "WARD 10. UNBROKEN: DEAL 4 twice."
- Phase 1 move "Press-Ganged" [L1234]: "Steals one banked die. With none banked: TANGLE 2."
- Phase 2 danger "Reload Under Fire" [L1239]: "TANGLE 3 and 2 BARNACLE."
- Phase 2 moves: "Sabre and Pistol", "Riposte", "Press-Ganged" (same texts as phase 1).
- Phase 3 danger "Take the Colours" [L1244]: "Takes up to 4 Conviction, WARD 4 per Conviction taken. BARNACLE 1."
- Phase 3 moves: "Sabre and Pistol", "Riposte", "Press-Ganged" (same texts as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1003 -->
### The Half-Taken
- Chapter 1 staging (orientation only): `bw-w5` Keep causeway (L8), one of two elite draws. [content.ts:370]
- Description [L1007-1008]: "He was left on the tide line as an offering for the one in the keep, and the sea came for him and took only half. It comes back each tide for the rest. He waits on the causeway to be finished."
- No mercy, final-blow or cause lines.
- Phase 1 move "Wash Over" [L368]: "4 damage + TIDE."
- Phase 1 move "Sluice" [L373]: "WARD 3 per TIDE."
- Phase 1 move "Undertow" [L378]: "SEIZED on 1 die."
- Phase 2 danger "Spring Tide" [L1017-1019]: "TIDE jumps to 5, then 3 damage per TIDE."
- Phase 2 moves: "Wash Over" [L383]: "4 damage + TIDE. Hits twice at TIDE 4+."; "Sluice" (as phase 1).
- Phase 3 danger "The Gate Opens" [L1025-1027]: "TIDE to 0 and 18 damage, then it is VULNERABLE 50% for 2 turns."
- Phase 3 moves: "Wash Over" [L388]: "4 damage + TIDE. Hits twice at TIDE 4+. TIDE now rises 2 a turn."

---

## Chapter 1 (Breakwater): boss

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1149 -->
### The Saint Beneath
- Chapter 1 staging (orientation only): `bw-k2` Sea keep, the chapter boss (L8). [content.ts:216]
- Description [L1153-1156]: "He bought the harbour's lamp and sat down beside it to keep it safe. Thirty years have done to him what the sea does to anything left in it. The town still prays to him. They no longer remember his name, and neither does he." (draft, per code comment [L1116-1119])
- Journal entry, title "The Saint Beneath" [L1199-1201], body [L1202-1212]: "He was lord of the sea keep and no worse than the lords before him. When the council of the town came to sell the lamp from the tower he paid what they asked. He had it carried across the causeway at the ebb and set on the floor of a room with no window, and he sat down beside it to see what a man looked like who cast no shadow. He did not get up. The light took the edges from him year by year. It took his hands first and then his name, and it lengthened him and paled him and set scale upon him as the sea does with what it is given. The town fed him its drowned through the sea door and he kept each one whole, laid out in rows, and looked upon them with his eyes shut. They called him a saint because the ships still came. He never asked for anything. He never refused anything either." (journal approved by T per code comment [L1198])
- No mercy, final-blow or cause lines (a boss is never spared, per [L1120-1122]).
- Phase 1 move "Communion" [L1127]: "2 damage per Curse in your hand, deck and discard. With none, a BARNACLE Curse goes into your hand instead."
- Phase 1 move "The Faithful Gather" [L1134]: "MEND 10 and it SCOURs one status off itself."
- Phase 1 move "Hear Me" [L1142]: "SEIZED: your heart and mind dice sit out your next roll."
- Phase 2 entry, name "THE SEA REMEMBERS HIM" [L1169]: "The tide comes up through the floor at his call, as it came for everything he was given." (ballot draw, per code comment [L1168]; T's verdict replaces it)
- Phase 2 danger "Swell" [L1171-1172]: "2 BARNACLE, then TANGLE 1 per card in your hand."
- Phase 2 moves: "Communion", "The Faithful Gather", "Hear Me" (same texts as phase 1).
- Phase 3 entry, name "THE ROWS STIR" [L1179]: "The drowned he kept laid out in rows turn their faces toward you." (ballot draw, per code comment [L1178]; T's verdict replaces it)
- Phase 3 danger "Tithe of the Drowned" [L1181-1182]: "2 BARNACLE, then 3 damage per card in your hand."
- Phase 3 moves: "Communion", "The Faithful Gather", "Hear Me" (same texts as phase 1).
- Phase 4 entry, name "WHAT HE BOUGHT" [L1189]: "He bought the light to keep it safe. He will not let it go, and he takes you down with it." (ballot draw, per code comment [L1188]; T's verdict replaces it)
- Phase 4 danger "Pull Under" [L1191-1192]: "16 damage. If you are under half VITAE: 24 damage, and it MENDs 12."
- Phase 4 moves: "Communion", "The Faithful Gather", "Hear Me" (same texts as phase 1).

---

## Not in Chapter 1

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:472 -->
### Float-Eye
- Out of Chapter 1 (the later Act 1 maps stage it; the file header [L4-5] and the roster note [L1517-1518] say so).
- Description [L476]: "An eye that outlived its head. It has watched so long it has developed opinions, and one of them is about you."
- Mercy spare [L482]: "It closes. Its opinion of you stays open."
- Mercy finish [L483]: "The eye goes dull, still looking at you."
- Final blow brutal [L503]: "The eye closes for the first time in its long career, and does not reopen."
- Final blow quiet [L504]: "It blinks once — a thing it had been saving — and settles into the dark."
- Final blow ironic [L505]: "It watched the blow arrive from very far away, and disagreed with it to the end."
- Cause brutal [L508]: "It saw the opening before you made it. It had seen it for some time."
- Cause broken [L509]: "You cannot outlast a thing whose whole vocation is waiting."
- Cause quiet [L510]: "You look at it a moment too long, and it wins the exchange of looking."
- Phase 1 move "Long Look" [L54]: "6 damage, +2 for each card you leave unplayed in your hand."
- Phase 1 move "Afterimage" [L59]: "5 damage. If your GUARD blocks all of it, the eye copies your GUARD as its own WARD."
- Phase 1 move "Shut Lid" [L64]: "WARD 8. While shut it cannot see: the next status you put on it lasts 1 turn longer."
- Phase 1 move "Stare" [L69]: "You are VULNERABLE 25% for 1 turn."
- Phase 2 danger "The Long Career" [L491-492]: "Hits back for half the damage you dealt it last turn."
- Phase 2 moves: "Long Look" [L497]: "6 damage, +3 for each card you leave unplayed in your hand."; "Afterimage" (as phase 1); "Stare" (as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:639 -->
### Gallows Crow
- Out of Chapter 1 (staged by no map; [L1514-1516]).
- Description [L643]: "Lives on the crossroads gibbet, collecting what the hanged still owed."
- Mercy spare [L649]: "It flies back to the gibbet. You still owe."
- Mercy finish [L650]: "Feathers settle at the crossroads. Nothing is collected."
- Phase 1 move "Peck the Debt" [L73]: "3 damage, 2 hits. Each hit that gets through steals 1 Conviction."
- Phase 1 move "Carrion Dive" [L78]: "8 damage. If you are under half VITAE: 12 damage, and the crow MENDs 4."
- Phase 1 move "Take Wing" [L83]: "WARD 6. If you do not hit it this turn, its next attack gains +3."
- Phase 1 move "Shiny Thing" [L88]: "Steals one banked die. With none banked: TANGLE 1."
- Phase 2 danger "Murder of Crows" [L656-658]: "One 2-damage hit per 2 cards in your discard (at least 3 hits)."
- Phase 2 moves: "Peck the Debt" [L663]: "3 damage, 3 hits. Each hit that gets through steals 1 Conviction."; "Carrion Dive", "Take Wing", "Shiny Thing" (as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:705 -->
### Crane-Hook
- Out of Chapter 1 (staged by no map; [L1514-1516]).
- Description [L709]: "An iron dock crane that swings on its own and lifts whatever is owed."
- Mercy spare [L715]: "The hook swings away, empty."
- Mercy finish [L716]: "The iron stops. What it was lifting comes down."
- Phase 1 move "Swing" [L115]: "8 damage. Your GUARD counts half against it."
- Phase 1 move "Counterweight" [L131, rendered with 6 later]: "4 damage now, 6 more next turn unless you deal 10+ to it this turn."
- Phase 1 move "Lock the Brake" [L120]: "WARD 10."
- Phase 1 move "Hoist" [L125]: "SEIZED: your body die is lifted out of your next roll."
- Phase 2 danger "Drop the Load" [L722-724]: "15 damage. If you block all of it, the crane is VULNERABLE 50% for 2 turns."
- Phase 2 moves: "Swing" (as phase 1); "Counterweight" [rendered with 9 later]: "4 damage now, 9 more next turn unless you deal 10+ to it this turn."; "Lock the Brake", "Hoist" (as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:516 -->
### Green Jelly
- Out of Chapter 1 (Act 1 region staging only; [L1514-1516] and the Chapter 1 fallback note at content.ts:398 is dead code while every elite node has a draw row).
- Description [L520-522]: "A green clot of jelly the size of a cart, clear enough to read through. Things it has eaten hang in it, half gone, still facing the way they faced. It is in no hurry. Neither were they."
- Mercy spare [L528]: "It settles, slow as cooling wax, and lets you go."
- Mercy finish [L529]: "It runs out across the stone and keeps nothing."
- Journal entry, title "The Face Broker" [L550], body [L551-555]: "Every bargain she has struck is recorded in a face she keeps and cannot wear. She does not want your death. She wants a reflection that stops flinching. The tide pays its debts in other people's features."
- Final blow brutal [L558]: "The stolen reflections leave her all at once, a spring tide of other people's faces."
- Final blow quiet [L559]: "She wades out past her depth, and for once nothing in the water looks back."
- Final blow ironic [L560]: "She reached for your reflection and found your resolve wearing it."
- Cause brutal [L563]: "She holds up the face you make at the end, and keeps it."
- Cause broken [L564]: "Bargain by bargain, you trade away the parts of you that were winning."
- Cause quiet [L565]: "You catch your reflection in her tide pool and it does not follow you home."
- Phase 1 move "Engulf" [L180, rendered with 1 card]: "5 damage. The next card you play is HELD inside it until it dies or its DANGER fires."
- Phase 1 move "Show You Your Face" [L187]: "Deals what you dealt it last turn, up to 10."
- Phase 1 move "Settle" [L192]: "WARD 8."
- Phase 1 move "Reflection" [L197]: "Copies the last status you put on it back onto you."
- Phase 2 danger "Spit It Out" [L537-539]: "Every HELD card drops into your discard, 4 damage per card."
- Phase 2 moves: "Engulf" [rendered with 2 cards]: "5 damage. The next 2 cards you play are HELD inside it until it dies or its DANGER fires."; "Show You Your Face", "Settle", "Reflection" (as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:575 -->
### The Death Beholder
- Out of Chapter 1 (the region boss of Lantern Deep; "every region's door fight"). Staged at `lantern-deep` [L585].
- Description [L579-582]: "An eye that outlived its seeing. The sockets are empty, and the gaze comes out of them anyway, heavier for having nothing left to look through. It does not blink. It has nothing left to close."
- Stage at 75% VITAE, name [L595]: "EVERY DOOR HE REMEMBERS"; text [L596]: "He shuts one more. You did not know it was open until you heard it."
- Stage at 50% VITAE, name [L602]: "THE HINGES TURN INWARD"; text [L603]: "He turns the room on its pins. Every way out now opens toward him." (draft, per code comment [L601])
- Stage at 25% VITAE, name [L608]: "WHAT SHUTS, STAYS SHUT"; text [L609]: "He kneels lower. Bronze finds the seam of the room and the room stops having a far side."
- No mercy lines (a boss is never spared).
- Final blow brutal [L615]: "The hinge-priest comes apart at every joint at once. Ten thousand doors, unheld, swing open somewhere."
- Final blow quiet [L616]: "He folds shut along his own seams, the way a door closes on an empty room, and stays closed."
- Final blow ironic [L617]: "He remembered every door that ever shut. He had no doctrine for one that simply walked through him."
- Cause brutal [L620]: "The threshold arrives at you, all bronze and precedent, and closes."
- Cause broken [L621]: "Room by room he narrows the argument until the only door left open is the one behind you."
- Cause quiet [L622]: "You pause to knock. In his chapel, knocking is consent to the terms of the house."
- Journal entry, title "The Hinge-Priest" [L626], body [L627-633]: "The house needed something to believe in its doors, so it built a believer. He was assembled from the hinges of every argument that ever closed — each joint a refusal, oiled and kept. His liturgy is short: what shuts, stays shut. He kneels because a kneeling thing is a door at rest, and he has been at rest, facing the entrance, for a very long time."
- No move texts (the boss keeps its deck, [L28]).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:830 -->
### Wreck-Picker
- Out of Chapter 1 (staged by no map; [L1514-1516]).
- Description [L834]: "A cliff scavenger who strips what the sea brings in, and what you carry."
- Mercy spare [L840]: "They drop what they took and go back to the rocks."
- Mercy finish [L841]: "The sea will strip this one too."
- Phase 1 move "Pick Over" [L226, rendered with 1 card]: "5 damage. Takes a random card from your discard into its hoard."
- Phase 1 move "Hurl Flotsam" [L233]: "3 damage per card in its hoard."
- Phase 1 move "Hide in the Hoard" [L238]: "WARD 3 per hoarded card."
- Phase 1 move "Gull-call" [L243]: "SEIZED on a random die."
- Phase 2 danger "Everything Washes Up" [L847-849]: "4 damage per hoarded card, then the cards go back to your hand."
- Phase 2 moves: "Pick Over" [rendered with 2 cards]: "5 damage. Takes 2 random cards from your discard into its hoard."; "Hurl Flotsam", "Hide in the Hoard", "Gull-call" (as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:861 -->
### Smokehouse Gutter
- Out of Chapter 1 (staged by no map; [L1514-1516]).
- Description [L865]: "Something gutted and hung on the hamlet's smoking racks, still working."
- Mercy spare [L871]: "It goes back up on its rack, still working."
- Mercy finish [L872]: "The racks hold one less. The smoke does not notice."
- Phase 1 move "Smoke Lash" [L249]: "6 damage. Adds the INFERNO on it to the hit and gains that much WARD."
- Phase 1 move "Gut Hook" [L254]: "7 damage. If it gets through your GUARD: BARNACLE."
- Phase 1 move "Hang to Cure" [L259]: "MEND 8, but it is VULNERABLE 25% next turn."
- Phase 1 move "Choking Smoke" [L264]: "TANGLE 2."
- Phase 2 danger "Light the Racks" [L878-880]: "INFERNO 4 on both sides."
- Phase 2 moves: "Smoke Lash" (as phase 1); "Gut Hook" [L886]: "7 damage and a BARNACLE Curse, always."; "Hang to Cure", "Choking Smoke" (as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:799 -->
### Curfew-Ringer
- Out of Chapter 1 (staged by no map; [L1514-1516]).
- Description [L803]: "Rings the town to bed. Anyone still out after the bell is fair game."
- Mercy spare [L809]: "The bell stays quiet. Tonight you may walk."
- Mercy finish [L810]: "The rope goes slack. The town is not told to sleep."
- Phase 1 move "Toll" [L203, rendered with 0 Toll rung]: "4 damage, +2 for every Toll already rung this fight (the count shows)."
- Phase 1 move "Clapper" [L208]: "7 damage, +4 if you played 3+ cards this turn."
- Phase 1 move "Bar the Door" [L213]: "WARD 8."
- Phase 1 move "Hush" [L218]: "TANGLE 2."
- Phase 2 danger "Curfew" [L816-818]: "Next turn you can play at most 2 cards."
- Phase 2 moves: "Toll" (as phase 1), "Clapper", "Bar the Door", "Hush" (as phase 1).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:969 -->
### The Toll-Keeper
- Out of Chapter 1 (staged by no map; [L1514-1516]).
- Description [L973]: "Nobody crosses the causeway without paying. He has never once been paid in coin."
- No mercy, final-blow or cause lines.
- Phase 1 move "Levy" [L342]: "5 damage + TOLL."
- Phase 1 move "Strongbox" [L347]: "WARD 10."
- Phase 1 move "Writ" [L352]: "A Writ (BARNACLE) Curse into your hand."
- Phase 2 danger "Compound Interest" [L982-984]: "4 damage per Curse in your hand, deck and discard."
- Phase 2 moves: "Levy" (as phase 1); "Distrain" [L357]: "4 damage and takes a random card from your hand until you pay the TOLL."
- Phase 3 danger "Seize the Causeway" [L990-992]: "TOLL doubles, then 2 damage per TOLL."
- Phase 3 moves: "Levy" [L362, the double-TOLL version]: "5 damage + double TOLL."; "Distrain" (as phase 2).

<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:768 -->
### Lamprey-Knot
- Out of Chapter 1 (staged by no map; [L1514-1516]).
- Description [L772]: "A ball of lampreys knotted round a pier pile, feeding on the tide line."
- Mercy spare [L778]: "The knot slides off the pile and waits for the tide."
- Mercy finish [L779]: "It comes undone, mouth by mouth."
- Phase 1 move "Latch" [L159]: "4 damage and LEECH 2 on you: it heals what you lose."
- Phase 1 move "Writhe" [L165, rendered with 3 hits]: "2 damage, 3 hits."
- Phase 1 move "Knot Up" [L168]: "WARD 5 and MEND 4."
- Phase 1 move "Mouthful" [L173]: "LEECH 3 on you."
- Phase 2 danger "Unravel" [L785-787]: "4 damage per turn of LEECH left on you, then it lets go."
- Phase 2 moves: "Latch" (as phase 1); "Writhe" [rendered with 4 hits]: "2 damage, 4 hits."; "Knot Up", "Mouthful" (as phase 1).

---

## Relics

<!-- axiomancer-mechanics/src/Items/relic.library.ts:6 -->
### Suppliant's Ring
- Description [L9]: "Grants The Open Hand: MERCY on the foe. It heals that much, and its MERCY grows by that much. When the clock runs out, MERCY bursts for twice its total."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:18 -->
### Crimson Circlet
- Description [L21]: "+5 Body and +20 max VITAE while worn. Your next SACRIFICE heals you instead of costing VITAE; it still counts as a SACRIFICE."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:30 -->
### Ruby Signet
- Description [L33]: "+5 Heart while worn. Your next SACRIFICE also gives the foe LEECH equal to the VITAE paid."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:42 -->
### Bleeding Signet
- Description [L45]: "+5 Mind while worn. HEAL 5, then trigger the foe's LEECH."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:54 -->
### Elementalist's Signet
- Description [L57]: "+5 Heart and +20 max VITAE while worn. Clear your INFERNO, then trigger the foe's STORM."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:66 -->
### Elementalist's Brooch
- Description [L69]: "+5 Mind while worn. Turn the foe's own INFERNO into STORM; INFERNO that burns you too stays."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:78 -->
### Elementalist's Belt
- Description [L81]: "+5 Body while worn. Turn all BLIZZARD into STORM."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:90 -->
### Thornback Signet
- Description [L93]: "+5 Heart and +20 max VITAE while worn. Gain THORNS equal to your GUARD."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:102 -->
### Mirror Brooch
- Description [L105]: "+5 Mind while worn. Gain REFLECT 50%."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:114 -->
### Carapace Belt
- Description [L117]: "+5 Body while worn. Your GUARD isn't lost at the end of the foe's next turn."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:126 -->
### Brimming Locket
- Description [L129]: "+5 Mind while worn. This turn, healing past your max VITAE becomes GUARD."

<!-- axiomancer-mechanics/src/Items/relic.library.ts:138 -->
### Penitent's Brooch
- Description [L141]: "+5 Mind while worn. Remove all your debuffs, then HEAL 2 for each."

---

## Equipment: weapons

<!-- axiomancer-mechanics/src/Items/equipment.library.ts:189 -->
### Opening Blade
- Description [L192]: "Your first DEAL each turn deals +2. Your special pays +2 Conviction."

<!-- axiomancer-mechanics/src/Items/equipment.library.ts:215 -->
### Siphoning Blade
- Description [L218]: "HEAL 3 on each card DEAL. Your special heals 4."

<!-- axiomancer-mechanics/src/Items/equipment.library.ts:241 -->
### Stormcaller Staff
- Description [L244]: "Your DEALs deal +2 while the foe has any weather on it. Your special lays INFERNO 2 on the foe."

<!-- axiomancer-mechanics/src/Items/equipment.library.ts:267 -->
### Bulwark Mace
- Description [L270]: "Your DEALs deal +2 while your GUARD holds. Your special gives GUARD 6."

<!-- axiomancer-mechanics/src/Items/equipment.library.ts:293 -->
### Humbling Rod
- Description [L296]: "Your DEALs deal +2 while the foe is above half VITAE. Your special lays VULNERABLE on the foe for a turn."

---

## Equipment: armor

<!-- axiomancer-mechanics/src/Items/equipment.library.ts:202 -->
### Bracing Coat
- Description [L205]: "Your first GUARD each turn gives +2. A miss on the gold die becomes a hit."

<!-- axiomancer-mechanics/src/Items/equipment.library.ts:228 -->
### Bloodward Mail
- Description [L231]: "Each SACRIFICE gives you GUARD 2. One hit on the red die becomes a special."

<!-- axiomancer-mechanics/src/Items/equipment.library.ts:254 -->
### Flame Guard
- Description [L257]: "+1 Conviction each time you lay INFERNO. +1 hit on the blue die."

<!-- axiomancer-mechanics/src/Items/equipment.library.ts:280 -->
### Scavenger's Coat
- Description [L283]: "Each time you pay by discarding, draw 1. +1 hit on the purple die."

<!-- axiomancer-mechanics/src/Items/equipment.library.ts:306 -->
### Mending Vestments
- Description [L309]: "Each HEAL gives you GUARD 2. One hit on the blue die becomes a special."

---

## Consumables

<!-- axiomancer-mechanics/src/Items/consumable.library.ts:379 -->
### Healing Potion
- Description [L382]: "A clean clay flask of red liquid. Restores moderate VITAE — more when drunk on the edge of death."

<!-- axiomancer-mechanics/src/Items/consumable.library.ts:389 -->
### Minor Healing Potion
- Description [L391]: "A small flask, half the strength of a true healing draught. Restores a little VITAE, more to those who need it most."

<!-- axiomancer-mechanics/src/Items/consumable.library.ts:398 -->
### Greater Healing Potion
- Description [L400]: "A deep crimson draught in cut crystal. Restores a great deal of VITAE, and a great deal more to the badly wounded."
