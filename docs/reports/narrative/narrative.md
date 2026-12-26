# Miserere Mei, Deus: every line a player can read

Generated from the shipping source at main `f06fcd50` (2026-12-20) by `scripts/narrative-extract.mjs`, then ordered by hand in the order a player meets each line. Every line is verbatim. The comment after it names its source as `file:line@sha symbol`. An italic tag before a line names the condition it shows under. `{name}` marks a value the game fills in. Nothing here is summary or commentary.

Sections: 1. The Breakwater. 2. The Charcoal Wood, the Beacon Crags and the Lantern Deep. 3. Foes and signatures. 4. Screens, villages, the Story page and the world.

## 1. The Breakwater

### The Breakwater (map screen)

*(map screen)* CONTINENT · COASTAL <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:96@f06fcd50 breakwaterLayout.continent -->

*(map screen)* Map i of iv <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:99@f06fcd50 breakwaterLayout.regionProgress -->

*(the map's description)* A harbour walled against a reef, a tower with no fire in it, and a keep out on the water. Thirty years ago the town sold its light to the keep, and it has lived since on what the rocks bring in. <!-- axiomancer-mechanics/src/World/Continents/Coastal-Village/breakwater-chapter.ts:114@f06fcd50 breakwaterChapter.description -->

*(the questline's name)* The Breakwater <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:110@f06fcd50 BREAKWATER_CHAPTER_QUESTLINE.name -->

### The Windmill

*(node name on the map)* The Windmill <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:108@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Sails lashed, stones still. The miller's widow waits in the door for a boat that did not come. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:108@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Windmill <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:238@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-w1.place -->

*(scene, once a run, before the node's own event)* Before the roads there was one Lamp over all this country. It hung above a mountain inland from a chain of four hundred links and burned without oil or tending, and whatever stood beneath it cast no shadow, neither man nor beast nor standing stone. I know the count of the links. The shadows it forbade did not perish. They went into the sea, and the folk of this coast call them the Owed. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:503@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Then the Lamp was let down and broken, and the pieces were carried off like the relics of a murdered saint to the houses of those who could pay. You come to the coast in the age that followed, on foot, through fields gone to thistle and dock and the grey stalks of a grain no one has sown since the Lamp came down. The sea beyond is black from shore to rim. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:504@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* A windmill stands on the headland with its sails lashed and its stones still. Below it lies a walled harbour built against a reef that curves out of the surf pale and toothed, and on the far head a tower with no fire in it. A woman waits in the door of the mill. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:505@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Ann Greave says, You are going down. Am I wrong. I am not. A boat of ours did not come in last night and my brother is in her, and who in that town has an hour to walk the shore and look. No one. So it is you. She looks at your hands and then at the road. Find her men, she says, and she does not say it twice. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:506@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(quest name)* The Boat on the Rocks <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:38@f06fcd50 BREAKWATER_CHAPTER_STEPS.fishermen -->

*(quest log text)* A town boat went onto the outer reef in the night. Her men are not aboard and the town will not look. Find them. <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:116@f06fcd50 BREAKWATER_CHAPTER_QUESTLINE.steps.quest -->

*(quest objective)* Find the men of the boat that did not come in. Ann Greave's brother is one of them. <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:117@f06fcd50 BREAKWATER_CHAPTER_QUESTLINE.steps.quest.description -->

### The Gallows Crossroads

*(node name on the map)* The Gallows Crossroads <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:109@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The frame was the old gallows. They hung a cresset on it when its law was forgotten. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:109@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Gallows crossroads <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:239@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-w2.place -->

*(scene, once a run, before the node's own event)* At the crossroads stands a frame of grey oak with an iron cresset hung from its arm, to bring walkers in off the heath. When the fires failed the walkers yet came, in snow and in fog, and they lie under the cairns along the ditch where the frost found them. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:519@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Their shadows did not lie down with them. On a clear night you may see those yet upon the heath, thirty one, walking in file toward a fire that is not there. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:520@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(arrival card, last panel, before the fight)* Under the frame the ditch mud stirs, and something armoured comes up out of it sideways, as it has for every walker since the last rope rotted through. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:35@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-w2 -->

### The Field Road

*(node name on the map)* The Field Road <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:110@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* No one has sown these fields since the Lamp came down. The grain comes up grey regardless. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:110@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Field road <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:240@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-w3.place -->

*(arrival card, last panel, before the fight)* Between the grey fields lie the old who walked out to glean one hungry winter and sat down. Something is moving among them, and it is coming your way. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:36@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-w3 -->

### The West Cliff Road

*(node name on the map)* The West Cliff Road <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:111@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* A ledge out of the wind. Below it the drowned are rowed to the keep by night. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:111@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* West cliff road <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:241@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-w4.place -->

*(camp rest)* A ledge below the cliff road, out of the wind. Across the water the keep stands black and not one of its windows is lit, though something in it is burning. You sleep with your back to it. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:465@f06fcd50 BREAKWATER_REST_LINES.bw-w4 -->

*(dream while the night passes)* You dream of the walkers on the heath going in file toward the cresset, and of snow filling their tracks so that none who came after could follow, and none did. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:472@f06fcd50 BREAKWATER_REST_DREAMS.bw-w4 -->

### The South Fork

*(node name on the map)* The South Fork <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:152@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The road forks for river and manor. The sign went for firewood one winter. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:152@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* South fork <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:274@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-m1.place -->

*(arrival card, last panel, before the fight)* At the fork the ditch water lies black and still, and then it does not. Whatever lives in this coast's mud has come inland for you. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:37@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-m1 -->

### The Quay End

*(node name on the map)* The Quay End <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:117@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Men coil line in the dark by feel. Two of them lost fingers to the winter. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:117@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Quay end <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:245@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-h1.place -->

*(scene, once a run, before the node's own event)* After dusk the harbour goes on working. Men coil line by the feel of it and step from gunwale to gunwale with no lantern among them. You go down among the tarred hulls and the stacked creels and the nets hung like the cerements of some drowned order, and no one calls out. Beyond the mole the sea heaves under the stars and gives none of them back. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:532@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(arrival card, last panel, before the fight)* One man on the quay goes on mending as you pass, and the rest will not look at him. They split his share the week he drowned. He has not noticed. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:38@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-h1 -->

### The Keep Causeway

*(node name on the map)* The Keep Causeway <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:112@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Under water twice a day. Some who crossed on the turn are on it still. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:112@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Keep causeway <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:242@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-w5.place -->

*(scene, once a run, before the node's own event)* A causeway of fitted stone runs out to the keep and the tide covers it twice in a day. Along the wrack line the town has left what it leaves. Loaves gone green, a bell with no tongue, a comb, a christening spoon. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:687@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Beyond these the Owed stand in the shallows in their hundreds, in the shapes of men and of cattle, facing the keep, and the tide goes through them. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:688@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(arrival card, last panel, before the fight)* One shape in the shallows has turned from the keep to face you. The tide goes round it and not through. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:39@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-w5 -->

### The River Meadow

*(node name on the map)* The River Meadow <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:153@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Each spring the river floods here and takes the lambs that cannot climb. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:153@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* River meadow <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:275@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-m2.place -->

*(hazard)* The river has been over the meadow and gone back. It left a grey silt washed down off the far bank, and under it the ground is soft as gruel and takes you to the knee. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:454@f06fcd50 BREAKWATER_HAZARD_LINES.bw-m2 -->

### The Foothills

*(node name on the map)* The Foothills <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:158@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The foothills climb to the pass. The men at the top keep fee and boots. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:158@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Foothills <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:279@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-p1.place -->

*(hazard)* In the hungry years the toll men pulled down the cairns on the foothill path, so that none found the way up but by their guiding. The scree goes out from under you where the cairns stood. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:455@f06fcd50 BREAKWATER_HAZARD_LINES.bw-p1 -->

### The Crane Quay

*(node name on the map)* The Crane Quay <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:118@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The crane that swings the wrecks' cargo ashore. It has never once swung a man. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:118@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Crane quay <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:246@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-h2.place -->

*(arrival card, last panel, before the fight)* What the town's book cannot price goes over the quay edge, and the children carry it down. The mud under the crane is fat on it, and so is what lives there. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:40@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-h2 -->

### The Keep Gate

*(node name on the map)* The Keep Gate <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:114@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* A serjeant keeps the gate by his orders. His son is on the other side of it. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:114@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Keep gate <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:243@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-k1.place -->

*(scene, once a run, before the node's own event)* The gate of the keep is oak banded in iron and a serjeant stands before it in a coat too heavy for the season. Serjeant Dunmore says, None to pass without the key. None to pass without the key. Those are the orders and I have them by heart. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:700@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* There is a grate low in the gate. Each evening he kneels and puts bread through it and something on the other side takes the bread. His son went in at sixteen to serve the lord of the place. The boy's shadow came out again the same evening, alone, and it has stood at the foot of the serjeant's bed every night for four winters. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:701@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Dunmore says, He was a talker. You could not get your word in. None to pass without. He stops there. Behind the gate something breathes, slow and wet, and the serjeant brushes the crumbs from his knee. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:702@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(shown when you try the road down to the sea keep while it is shut, until the key is turned in)* The keep gate is barred and the serjeant has his orders. <!-- axiomancer-mechanics/src/World/Continents/Coastal-Village/breakwater-chapter.ts:106@f06fcd50 KEEP_GATE_REASON -->

*(refusal, if you reach it before the earlier quest is taken)* The serjeant does not move from the gate. None to pass without the key, he says, and you have no key. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:303@f06fcd50 QUEST_NODES.bw-k1.lockedLine -->

*(once the earlier quest is ready to turn in, or turned in)* Serjeant Dunmore says, None to pass without the key. That is the key. Then those are the orders. If he knows you in there, tell him. No. Tell him nothing. Pass. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:302@f06fcd50 QUEST_NODES.bw-k1.turnInLine -->

*(the giver's line)* Serjeant Dunmore says, The stair goes down. Keep to the wall. Do not look into the light. Do not. He draws the bar and does not watch you go. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:301@f06fcd50 QUEST_NODES.bw-k1.description -->

*(the giver's name)* Serjeant Dunmore <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:304@f06fcd50 QUEST_NODES.bw-k1.giver.name -->

*(quest name)* The Saint Beneath <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:41@f06fcd50 BREAKWATER_CHAPTER_STEPS.boss -->

*(quest log text)* The lamp of the harbour burns under the keep, and the lord who bought it sits beside it. Go down. <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:144@f06fcd50 BREAKWATER_CHAPTER_QUESTLINE.steps.quest -->

*(quest objective)* Go down under the keep to the lord the town feeds its drowned to, and take what he bought. <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:145@f06fcd50 BREAKWATER_CHAPTER_QUESTLINE.steps.quest.description -->

### The Harbour Steps

*(node name on the map)* The Harbour Steps <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:130@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Steps worn hollow by the town going down to see what the sea has brought. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:130@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Harbour steps <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:256@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-t1.place -->

*(arrival card, last panel, before the fight)* The harbour steps are worn hollow. Something is on them with you, slow, the way the old go down to see what the sea has brought. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:41@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-t1 -->

### The Riverbank

*(node name on the map)* The Riverbank <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:154@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The river gives up what it carried here. Sometimes a man from upstream. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:154@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Riverbank <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:276@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-m3.place -->

*(loot cache)* A jar wedged among the stones where the river drops what it carries. The town sends its children along the bank after each flood to turn out the pockets of what comes down, and they missed this. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:78@f06fcd50 COAST_LOOT_CACHES.description -->

*(cache choice: the card)* Read the flood marks scored into the bank stones <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:79@f06fcd50 COAST_LOOT_CACHES.actions.card -->

*(cache choice: the item)* Empty the jar the river kept <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:79@f06fcd50 COAST_LOOT_CACHES.actions.item -->

### The Manor Road

*(node name on the map)* The Manor Road <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:155@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* A walled road to lit windows. A candle costs a week of bread. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:155@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Manor road <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:277@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-m4.place -->

*(hazard)* A walled road toward the lit windows of the manor. The light does not reach the road. The ruts are axle deep and black with standing water, and the walls give you nothing to hold. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:456@f06fcd50 BREAKWATER_HAZARD_LINES.bw-m4 -->

### The High Pass

*(node name on the map)* The High Pass <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:159@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The toll men keep a tally of the boots they took, read aloud at feasts. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:159@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* High pass <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:280@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-p3.place -->

*(scene, once a run, before the node's own event)* The pass is the one road inland and there is a hut of stones at the top of it. In the hungry years families walked up from the coast with what they could carry. Men waited at the hut and asked a toll in coin of people who had only ever been paid in fish. Those who could not pay were relieved of their cooking pot. They turned back. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:753@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(loot cache)* A purse jammed deep in a cleft below the toll hut. A mother hid it there from the toll men and then could not trust them with it, and took her children back down the mountain. It held the whole toll. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:88@f06fcd50 COAST_LOOT_CACHES.description -->

*(cache choice: the card)* Read the names scratched into the toll hut wall <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:89@f06fcd50 COAST_LOOT_CACHES.actions.card -->

*(cache choice: the item)* Take what she would not trust the toll men with <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:89@f06fcd50 COAST_LOOT_CACHES.actions.item -->

### The Harbour Light Pier

*(node name on the map)* The Harbour Light Pier <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:119@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Each house that voted took its share. They drink to the sale each year. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:119@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Harbour light pier <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:247@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-h3.place -->

*(scene, once a run, before the node's own event)* On the pier stands an iron post with a fire pan at its head, where a flame was kindled each dusk from the lamp in the tower. Thirty years gone the council sat one evening and sold that lamp to the lord of the keep by a show of hands. Each house that raised a hand was paid in coin, and no word of it was sent to the ships. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:544@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* That night the sea came up the harbour steps as far as the third stair and stood there until morning, black and without wave, and went down again. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:545@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(arrival card, last panel, before the fight)* By the iron post a drowned man is mending. He raised his hand the night the lamp was sold. His share bought new nets. This is the last of them. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:42@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-h3 -->

### The Sea Keep

*(node name on the map)* The Sea Keep <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:115@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The harbour's lamp on a bare floor. Thirty years of it wore him thin. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:115@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Sea keep <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:244@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-k2.place -->

*(scene, once a run, before the node's own event)* The stair goes down and not up. Under the keep is a round room with one door to the sea, shut now, and the lamp of the harbour burns on the bare floor, white and soundless. You look for your shadow and there is the floor and the light upon it. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:714@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* The lord of the place lies beyond the lamp. Thirty years in that light have taken the edges from him, and he is grown long and pale and scaled, with an old man's face still set in the front of him, its eyes shut. About him on the floor lie the tithes of all those years, laid out in rows, and not one of them has been let to rot. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:715@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* He turns toward you what serves him for a face. I know what was paid for this room, and by whom, to the shilling. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:716@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(arrival card, last panel, before the fight)* His eyes open. Thirty years he kept them shut upon what he bought, and now he looks, and what he sees is a thief come down his stair in wet boots. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:52@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-k2 -->

### The Bridge Approach

*(node name on the map)* The Bridge Approach <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:131@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The bridge is shut with a chain. Those who waited for it sleep under it. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:131@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Bridge approach <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:257@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-t2.place -->

*(scene, once a run, before the node's own event)* The river comes down to the sea east of the town and one bridge crosses it, with a chain drawn across at the height of your chest. On the far bank the country lies low and wooded and a smoke stands over it from end to end like a second and lower sky. No bird crosses in either direction. The water runs clear to midstream and beyond midstream it runs grey, and the two do not mingle. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:610@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(arrival card, last panel, before the fight)* From under the bridge arch something the town dragged ashore in a hull looks up at you. Then it is coming up the bank. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:43@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-t2 -->

### The Walled Manor

*(node name on the map)* The Walled Manor <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:156@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Candles in every window, tallow bought dear from inland. No one at the gate asks your name. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:156@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Walled manor <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:278@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-m5.place -->

*(scene, once a run, before the node's own event)* The manor stands inside its own wall and there are candles in the windows, tallow, bought dear from inland. No one at the gate asks your name or your road. A fire is lit for you and you sit before it, and for one night the dark is a thing that stands outside a wall. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:765@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(the host's line on the village hub)* The manor was built before the lamp was sold, when a wall was only for the wind. Its gate stands open still, and every candle in its windows is marked down the side. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:172@f06fcd50 BREAKWATER_HOST_LINES.bw-m5 -->

*(the innkeeper on the paid rest screen)* The steward lights you up the stair and asks nothing of you, not your name nor your road. He sets the candle down as if it were the last one. <!-- axiomancer-mobile/state/presenters/village.copy.ts:71@f06fcd50 VILLAGE_KEEPER_LINES.bw-m5.innkeeper -->

*(the bed on the paid rest screen)* A bed under the manor roof, and a candle ringed with marks. The steward notes how far it burns each night and sends the sum to the keep. The guest is not told. <!-- axiomancer-mobile/state/presenters/village.copy.ts:72@f06fcd50 VILLAGE_KEEPER_LINES.bw-m5.rest -->

*(the shopkeeper on the shop screen)* The manor sells what it can spare on a long table under the candles. Nothing on it came off the rocks, and the steward tells you so before you ask. <!-- axiomancer-mobile/state/presenters/village.copy.ts:73@f06fcd50 VILLAGE_KEEPER_LINES.bw-m5.shopkeeper -->

*(the smith at the Anvil)* The smith forged the grate at the keep gate for the town's shilling. A serjeant passes bread through it to his son each night now. The smith names no price, and keeps his eyes on his hands. <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:38@f06fcd50 BLACKSMITH_SMITH_LINES.bw-m5 -->

### The Wreck

*(node name on the map)* The Wreck <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:120@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The town's own boat on the outer reef, her nets aboard and no one in her. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:120@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* The wreck <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:248@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-h4.place -->

*(scene, once a run, before the node's own event)* She lies on the outer reef with her back broken across it. At the ebb you can see the sockets, each wider than a well, and the boat lies in the gap where a tooth is gone, and the swell goes in and out of her like breath. Her nets are aboard and her oars are shipped and there is no one in her. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:557@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Whatever owned this jaw was dead before the sea was salt. The town calls it the Gape and fishes in its lee. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:558@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(hazard)* The ebb is short. The swell runs in through the gap where the tooth is gone and lifts the boat and drops her, and the weed on the reef goes out from under you like wet hide. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:457@f06fcd50 BREAKWATER_HAZARD_LINES.bw-h4 -->

### The River Bridge

*(node name on the map)* The River Bridge <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:137@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Tolliver Pease keeps the chain. Across the bridge, a wood full of smoke. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:137@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* River bridge <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:262@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-b1.place -->

*(scene, once a run, before the node's own event)* At the bridge head a small man sits on a stool beside the chain with a pot of something warm. Tolliver Pease says, Sit, sit. You want across. Everyone wants across. What will you give me to lift it. No, keep it, I cannot be bought. I have been bought already and the man was prompt. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:740@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* He says, While he sits in that house the chain stays drawn, and I would not cross if I were you, and I am not, thank God. Look at that smoke. Does that look like a country. He laughs and the river goes on under him in its two colours, bearing nothing. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:741@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(shown when you try the bridge while it is shut, until the boss quest is turned in)* The chain is drawn across the bridge while the lord of the keep lives. <!-- axiomancer-mechanics/src/World/Continents/Coastal-Village/breakwater-chapter.ts:109@f06fcd50 BRIDGE_GATE_REASON -->

*(refusal, if you reach it before the earlier quest is taken)* Tolliver Pease pats the chain as he would a dog. Not while he sits in that house, he says, and offers you the stool. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:310@f06fcd50 QUEST_NODES.bw-b1.lockedLine -->

*(once the earlier quest is ready to turn in, or turned in)* Tolliver Pease says, Well. He is done, then. I heard it in the chain, it has gone slack as a widow's purse. Cross. No charge. There is no one left to charge it to. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:309@f06fcd50 QUEST_NODES.bw-b1.turnInLine -->

*(the giver's line)* Tolliver Pease says, Is he done. No, I would feel it in the chain. The far bank pays the keep across this bridge and a penny in the shilling stops with me, so I will not hurry you, and you will not hurry me. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:308@f06fcd50 QUEST_NODES.bw-b1.description -->

*(the giver's name)* Tolliver Pease <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:311@f06fcd50 QUEST_NODES.bw-b1.giver.name -->

### The Town Gate

*(node name on the map)* The Town Gate <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:132@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The gate stands open. A year of poor wrecks left nothing to keep out. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:132@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Town gate <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:258@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-t3.place -->

*(arrival card, last panel, before the fight)* A widow in a veil stiff with salt stands in the open gate. She has stood there so long the town goes round her, and no one remembers whose she was. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:44@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-t3 -->

### The Moored Ship

*(node name on the map)* The Moored Ship <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:121@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The hulk where the town keeps its tally. Cargo first, then the swimmers. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:121@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Moored ship <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:249@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-h5.place -->

*(scene, once a run, before the node's own event)* A hulk lies chained at the inner mole and in her great cabin the town keeps its book. Each wreck has a page. The shares are set down by household, and the custom is written at the head of every leaf, that no swimmer is to be taken from the water until the cargo is in. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:570@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* They hold to it. When the cargo is ashore the children are let down among the drowned before any grown man, that they may have first choice of the boots, and the mothers stand at the rail and call down which to take. The drowned, when the boots are off them, are rowed by night to the sea door of the keep. The book calls this the tithe and has a column for it. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:571@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(camp rest)* You sleep in a corner of the hulk's hold, among salvage chalked with the names of the houses it is owed to. The sea boots by your head are chalked with a child's name, in a child's hand. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:466@f06fcd50 BREAKWATER_REST_LINES.bw-h5 -->

*(dream while the night passes)* You dream of the drowned being rowed out to the keep's sea door by night, and they sit up in the boats in their bare feet and look back at the town. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:473@f06fcd50 BREAKWATER_REST_DREAMS.bw-h5 -->

### The Far Bank

*(node name on the map)* The Far Bank <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:138@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The keep is dark and the chain gone slack. The black water moves toward the fire. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:138@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Far bank <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:263@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-b2.place -->

*(scene, once a run, before the node's own event)* From the far bank you look back. The keep is dark and the tower is dark. What you carried out of that room is the whole of the harbour's lamp, a splinter of the Lamp no longer than your thumb, white and cold to hold. The town has watched you go. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:777@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* At nightfall they come out along the cliff with timber and pitch. You watch them build the fire with their own hands on the head above the reef. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:778@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Then they go down to the rail and stand in a row with their children before them and wait, and someone has brought the book. Ann Greave stands at the rail with her brother beside her and holds his sleeve. Beyond the reef the black water has begun to move toward the fire. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:779@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Other coasts have built the same fire, and I have each one entered, and what came to it. Inland a mountain you had taken for cloud shows one point of fire near its summit, and it was not there at dusk. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:780@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(travel prompt)* Behind you Tolliver Pease keeps a chain gone slack. Ahead the road runs into a wood full of smoke. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:330@f06fcd50 TRAVEL.bw-b2.prompt -->

*(toast on crossing into another map)* You cross into {region}. <!-- axiomancer-mobile/state/presenters/travel.copy.ts:20@f06fcd50 TRAVEL_COPY.crossedToast -->

### The Harbour Town

*(node name on the map)* The Harbour Town <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:133@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Shutters drawn at supper. The bowls are shallow and the children quiet. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:133@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Harbour town <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:259@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-t4.place -->

*(scene, once a run, before the node's own event)* The herring did not come this year nor the year before. What the nets bring up now is black and boneless and is put back with a prayer. The town sits to its supper behind closed shutters, and the bowls are shallow and the children quiet, and the old go early to bed that they may be hungry in their sleep and not in company. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:622@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Hob Lathe keeps the inn. He says very low, You will want a bed. It is the quiet season. It has been the quiet season some while. He sets the bowl before you as if it might wake. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:623@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Verity Scole keeps the shop. She says, Salt, a peck, two shillings. Line, the fathom, a penny. Talk is a shilling the quarter hour and you have had a third of one. Across the lane Osric Kell stands at a cold forge and looks at the iron you carry. He says, Poor, and goes back in. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:624@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(the host's line on the village hub)* The harbour town keeps one lane lit for strangers, with the inn, the shop and the forge on it, and shutters on the rest. Behind the shutters the town counts your coin through the gap and lays wagers on the sum. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:171@f06fcd50 BREAKWATER_HOST_LINES.bw-t4 -->

*(the innkeeper on the paid rest screen)* Hob Lathe says, The bed is aired and the bolt is good. Sleep. If you hear feet in the lane after dark, it is only the town going down to the rocks. <!-- axiomancer-mobile/state/presenters/village.copy.ts:65@f06fcd50 VILLAGE_KEEPER_LINES.bw-t4.innkeeper -->

*(the bed on the paid rest screen)* A room over the taproom, the blanket worn thin. The herring have not come two years running, and the inn smells of nothing cooking. <!-- axiomancer-mobile/state/presenters/village.copy.ts:66@f06fcd50 VILLAGE_KEEPER_LINES.bw-t4.rest -->

*(the shopkeeper on the shop screen)* Verity Scole says, All of it came in off the rocks. Looking is free. Asking is a penny, and you have asked. <!-- axiomancer-mobile/state/presenters/village.copy.ts:67@f06fcd50 VILLAGE_KEEPER_LINES.bw-t4.shopkeeper -->

*(the smith at the Anvil)* Osric Kell says, Set it down. He does not look up. He forged the chain the lamp went away on, and the town paid him for every link. <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:36@f06fcd50 BLACKSMITH_SMITH_LINES.bw-t4 -->

### The Back Lanes

*(node name on the map)* The Back Lanes <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:134@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Lanes behind the shutters. The hungry here are polite about it. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:134@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Back lanes <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:260@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-t5.place -->

*(hazard)* The back lanes run steep and unlit, and no lamp hangs at any corner, for a lamp is owed for. The cobbles are greased with fish oil. The shutters stay closed whatever you call out. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:458@f06fcd50 BREAKWATER_HAZARD_LINES.bw-t5 -->

### The Sea Cave Mouth

*(node name on the map)* The Sea Cave Mouth <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:122@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The sea runs into the cliff, and does not always bring back what it took. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:122@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Sea cave mouth <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:250@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-h6.place -->

*(travel prompt)* The sea cave runs under the cliff to a cove no boat could find. The men of the lost boat could walk up it to the town in an hour. They have not. The master will not go, and they will not leave him. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:322@f06fcd50 TRAVEL.bw-h6.prompt -->

*(travel screen, over the scene line, at every travel node)* Move to {destination}? <!-- axiomancer-mobile/state/presenters/travel.copy.ts:10@f06fcd50 TRAVEL_COPY.question -->

*(travel screen, in place of the question while the way is shut)* The way is shut. <!-- axiomancer-mobile/state/presenters/travel.copy.ts:16@f06fcd50 TRAVEL_COPY.shut -->

*(travel screen, only for a destination with no drawn name)* the far side <!-- axiomancer-mobile/state/presenters/travel.copy.ts:18@f06fcd50 TRAVEL_COPY.unnamedPlace -->

### The Long Pier

*(node name on the map)* The Long Pier <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:123@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The pier keeps one rule, cargo first. The town comes out to watch. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:123@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Long pier <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:251@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-h7.place -->

*(arrival card, last panel, before the fight)* At the end of the long pier a figure in black holds a coil of rope and watches the water for a swimmer. Any swimmer will do. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:45@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-h7 -->

### The Upper Town

*(node name on the map)* The Upper Town <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:135@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Good houses, every window turned to the keep. None looks at the sea. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:135@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Upper town <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:261@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-t6.place -->

*(scene, once a run, before the node's own event)* Above the lanes the houses are tall and built of dressed stone. Every window in the street looks west along the shore toward the keep, and in each a chair is set, and at evening the chairs are filled. There is not one pane in all that hill of glass that faces the sea. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:636@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(arrival card, last panel, before the fight)* In one window the chair is empty. That house put its grandmother out in the hard winter to save the fire, and she has come back up the hill changed. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:46@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-t6 -->

### The Cave Face

*(node name on the map)* The Cave Face <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:126@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Still water under the cliff, and a cold glow in the weed that is nobody's light. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:126@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Cave face <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:253@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-c0.place -->

*(scene, once a run, before the node's own event)* The cave lets you out beneath the cliff into a cove no boat could find. The water lies still as poured lead. Where the swell turns the weed a cold fire wakes in it and runs and goes out, green and without heat, and by that light you see your own shadow on the shingle. It lies as a shadow should. You stand a while and look at it. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:583@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(travel prompt)* The cave runs back up under the cliff to the harbour, where the town waits on what the sea brings in. Behind you the cold light in the weed wakes and goes out. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:326@f06fcd50 TRAVEL.bw-c0.prompt -->

### The Pier End

*(node name on the map)* The Pier End <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:124@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* What the pier lets go washes up here. Mothers look, and do not stay. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:124@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Pier end <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:252@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-h8.place -->

*(loot cache)* A purse of shillings snagged in the netting at the pier end. Its owner went into the water in a winter gale, and the tide brought back only this. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:68@f06fcd50 COAST_LOOT_CACHES.description -->

*(cache choice: the card)* Read the knots the drowned man tied in the netting <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:69@f06fcd50 COAST_LOOT_CACHES.actions.card -->

*(cache choice: the item)* Cut the purse free and say nothing, as the town does <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:69@f06fcd50 COAST_LOOT_CACHES.actions.item -->

### The Cliff Crossroads

*(node name on the map)* The Cliff Crossroads <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:140@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Three roads part on the cliff. From here you see the dark tower and the keep at once. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:140@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Cliff crossroads <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:264@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-l1.place -->

*(arrival card, last panel, before the fight)* Three roads part here, and I can tell you where each goes. The thing coming out of the gorse took none of them. It came up out of a hull. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:47@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-l1 -->

### The Sea Cave

*(node name on the map)* The Sea Cave <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:127@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The cave holds its breath at the ebb. What drowned under the cliff comes in on the flood. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:127@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Sea cave <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:254@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-c1.place -->

*(arrival card, last panel, before the fight)* The fishermen's children dare each other into this cave at the ebb, and the town lets them, for whatever comes out with them is salvage. What comes now is not. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:48@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-c1 -->

### The Clifftop Chapel

*(node name on the map)* The Clifftop Chapel <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:141@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The chapel was turned on rollers to face the keep. The town kneels there. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:141@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Clifftop chapel <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:265@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-l2.place -->

*(scene, once a run, before the node's own event)* The chapel on the cliff was built to face the rising sun. The town drew it round on rollers in one summer to look upon the keep. The priest who would not carry the altar across was put out on the cliff road in January, and the one who came after was paid. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:648@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Where the altar lamp hung they have hung a glass float filled with seawater from under the keep, and at night it is very faintly white. They kneel beneath it to the lord of that house and call him the Saint Beneath. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:649@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(hazard)* The chapel sits crooked on its old footings where the town rolled it round, and the floor has opened along the seam. Under the cracks the cliff drops straight to the sea. You cross it on your knees, as the town does. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:459@f06fcd50 BREAKWATER_HAZARD_LINES.bw-l2 -->

### The Cliff Road

*(node name on the map)* The Cliff Road <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:142@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The dark tower ahead. Men have rested here for the cold and not got up. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:142@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Cliff road <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:266@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-l3.place -->

*(scene, once a run, before the node's own event)* The road runs along the cliff top through thrift and short grass and the wind comes clean off the water. Ahead the tower stands unlit against the sky. It is a single bone, hollowed, and the stair winds up inside it where the marrow was. Two hundred and six steps to the lamp room. You did not ask. The seventh from the top is loose and was loose before any lamp was carried up it. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:661@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(camp rest)* You sleep in the lee of a stone hut built for the tower's men. The town took its door and its roof slates the year the lamp was sold, there being no further need. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:467@f06fcd50 BREAKWATER_REST_LINES.bw-l3 -->

*(dream while the night passes)* You dream of the tower lit. Its light lies on the water and the water is full of boats coming home, and not one casts a shadow, and not one comes any nearer. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:474@f06fcd50 BREAKWATER_REST_DREAMS.bw-l3 -->

### The Fishing Hamlet

*(node name on the map)* The Fishing Hamlet <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:146@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Fish dry on racks nobody watches. Every house here raised a hand to sell the lamp. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:146@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Fishing hamlet <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:269@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-d1.place -->

*(arrival card, last panel, before the fight)* Nets hang drying between the hamlet's doors, and one man is still at his, mending by feel in the dark, though the net is rotten and so is he. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:49@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-d1 -->

### The Fishermen’s Camp

*(node name on the map)* The Fishermen’s Camp <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:128@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* A fire of wreckwood under the overhang, where the sea cannot see it. The master sits apart. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:128@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Fishermen's camp <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:255@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-c2.place -->

*(scene, once a run, before the node's own event)* Seven men sit about a fire of wreckwood far back under the overhang, where the sea cannot see it, and the eighth sits apart with his back to it. That is Abel Corse, who was master of the boat. He does not turn. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:595@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* Abel Corse says, Wind north and east, backing. Nine fathom on the lead and shoaling. Forty years the master has brought her in by the feel of the bottom. That night there was a light on the head, white, and nothing in the boat cast a shadow by it, and the master put the helm over and stood in for it like a man going home. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:596@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* He says, The boy was in the bow to call the rocks. Eleven years old, the master's daughter's son. He called them. He called them twice. The master said, Hush, it is lit. The sea gave the boy back on the second tide and the men put him under stones above the wrack, and they keep a watch on the stones. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:597@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* He has the boy's bow line in his lap. He has coiled it and shaken it out and coiled it again since they came ashore, and he is coiling it now. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:598@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(refusal, if you reach it before the earlier quest is taken)* The men by the fire look past you. You were not sent, and they have nothing for one who was not sent. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:289@f06fcd50 QUEST_NODES.bw-c2.lockedLine -->

*(once the earlier quest is ready to turn in, or turned in)* Abel Corse says, Seven living. Tell her that her brother is one of the seven. The master lives too. Tell her the master will not come home. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:288@f06fcd50 QUEST_NODES.bw-c2.turnInLine -->

*(the giver's line)* Abel Corse says, Ask the man in the tower who lit it. The master would know that much. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:287@f06fcd50 QUEST_NODES.bw-c2.description -->

*(the giver's name)* Abel Corse <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:290@f06fcd50 QUEST_NODES.bw-c2.giver.name -->

*(quest name)* The Light He Saw <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:39@f06fcd50 BREAKWATER_CHAPTER_STEPS.lighthouse -->

*(quest log text)* Abel Corse steered for a light on the head. No lamp has burned in that tower for thirty years. Ask its warden who lit it. <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:125@f06fcd50 BREAKWATER_CHAPTER_QUESTLINE.steps.quest -->

*(quest objective)* The boy is under stones above the wrack. Climb to the dark tower and ask its warden who lit the light. <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:126@f06fcd50 BREAKWATER_CHAPTER_QUESTLINE.steps.quest.description -->

### The Lighthouse Path

*(node name on the map)* The Lighthouse Path <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:143@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The path to a tower whose lamp was sold. Someone walks it with a lantern. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:143@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Lighthouse path <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:267@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-l4.place -->

*(arrival card, last panel, before the fight)* The charts inland still show a light on this head, and strange ships steer for it onto the reef. Something keeps this path at night, between the dark tower and the sea. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:50@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-l4 -->

### The Boat Sheds

*(node name on the map)* The Boat Sheds <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:147@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Boats turned keel up for winter. Some wait on men the sea has kept. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:147@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Boat sheds <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:270@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-d2.place -->

*(loot cache)* A strongbox under the pilings of the boat sheds. The hamlet hides here what it strips from the drowned before the town's book can count it, and at the year's end they draw lots for it over supper. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:73@f06fcd50 COAST_LOOT_CACHES.description -->

*(cache choice: the card)* Read the lots chalked under the lid <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:74@f06fcd50 COAST_LOOT_CACHES.actions.card -->

*(cache choice: the item)* Take what the hamlet hid. Leave the wedding ring. Someone comes down at night to look for it <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:74@f06fcd50 COAST_LOOT_CACHES.actions.item -->

### The Hamlet Rise

*(node name on the map)* The Hamlet Rise <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:148@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* From the rise the whole coast lies dark. Not one lamp burns on it that anyone can see. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:148@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Hamlet rise <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:271@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-d3.place -->

*(arrival card, last panel, before the fight)* From the rise the whole coast lies dark below you, the keep, the tower, the town. Something has followed you up from the hamlet. <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:51@f06fcd50 BREAKWATER_ARRIVAL_LINES.bw-d3 -->

### The Lighthouse

*(node name on the map)* The Lighthouse <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:144@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The lamp room is dark. Mind the stair. The seventh from the top is loose. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:144@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Lighthouse <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:268@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-l5.place -->

*(scene, once a run, before the node's own event)* The warden of the tower is Enoch Marrable and he climbs it at dusk every night of the year. He trims no wick, for there is none. He stands his watch beside the empty mount and at dawn he comes down and writes in the log. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:673@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* He turns the book that you may see it. Enoch Marrable says, Fourteenth of the month. Wind south west, fresh. Lit at the sixth hour, burned clear, doused at dawn. Thirty years and no entry missed. Remark the hand. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:674@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(scene, once a run, before the node's own event)* The town pays him four shillings a week to write it. Each quarter the log goes inland to the men who draw the charts, and the charts yet show a light on this head, and the masters of strange ships yet steer for it with their crews asleep below. He is proud of the hand. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:675@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(refusal, if you reach it before the earlier quest is taken)* Enoch Marrable is at his log and does not lift his head. He has no word for one who brings him no question. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:296@f06fcd50 QUEST_NODES.bw-l5.lockedLine -->

*(once the earlier quest is ready to turn in, or turned in)* Enoch Marrable says, Entered as lit. It was not lit. Your man saw the sea door under the keep, standing open, and the light of it laid along the head. They paid me a key when they took the lamp. I have not used it. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:295@f06fcd50 QUEST_NODES.bw-l5.turnInLine -->

*(the giver's line)* Enoch Marrable says, Take it. I will enter it as lost overboard. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:294@f06fcd50 QUEST_NODES.bw-l5.description -->

*(the giver's name)* Enoch Marrable <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:297@f06fcd50 QUEST_NODES.bw-l5.giver.name -->

*(quest name)* The Paid Key <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:40@f06fcd50 BREAKWATER_CHAPTER_STEPS.keep -->

*(quest log text)* No one lit the tower. A sea door stands open under the keep on certain nights, and the light is there. The key Marrable was paid fits the keep gate. <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:134@f06fcd50 BREAKWATER_CHAPTER_QUESTLINE.steps.quest -->

*(quest objective)* Carry the key Enoch Marrable was paid to the keep gate. No one has ever turned it. <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:135@f06fcd50 BREAKWATER_CHAPTER_QUESTLINE.steps.quest.description -->

*(only once the quest The Light He Saw is paid, on reaching the lighthouse: the key, its name)* The Paid Key <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:47@f06fcd50 BREAKWATER_KEEP_KEY.name -->

*(the key, its description)* An iron key, never turned. Enoch Marrable was paid it for the lamp of the harbour. <!-- axiomancer-mechanics/src/World/breakwater-chapter.questline.ts:48@f06fcd50 BREAKWATER_KEEP_KEY.description -->

### The Tower Switchbacks

*(node name on the map)* The Tower Switchbacks <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:149@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* Six men went up these switchbacks with a season's stores. The path remembers no one coming down. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:149@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Tower switchbacks <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:272@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-d4.place -->

*(hazard)* The path doubles back up the face of the head, and rain has taken its edge in bites. Where it is gone you go on hands and knees, with the sea working at the rock below. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:460@f06fcd50 BREAKWATER_HAZARD_LINES.bw-d4 -->

### The Old Watchtower

*(node name on the map)* The Old Watchtower <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:150@f06fcd50 breakwaterLayout.nodes.label -->

*(node description on the map)* The tower watched for a relief that never came. Its log ends in weather. <!-- axiomancer-mobile/state/exploration-maps/breakwater.layout.ts:150@f06fcd50 breakwaterLayout.nodes.description -->

*(place name in the chapter's node list)* Old watchtower <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:273@f06fcd50 BREAKWATER_CHAPTER_KINDS.bw-d5.place -->

*(scene, once a run, before the node's own event)* The tower on the north head was manned against a fleet that was said to be coming. Six men and stores for a season. The relief was to follow in the spring. The log is still on the table and the entries go on for three years in a smaller and smaller hand, and the last of them say only fog, and fog, and wind north, and fog. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:728@f06fcd50 BW_NODE_SCENES.scene.before.lines -->

*(loot cache)* The men of the watch put their pay in a box against the spring, to stand the relief a drink when it came. The box is under the fallen stair, and it is all there. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:83@f06fcd50 COAST_LOOT_CACHES.description -->

*(cache choice: the card)* Read the last page of the watch's log <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:84@f06fcd50 COAST_LOOT_CACHES.actions.card -->

*(cache choice: the item)* Take the pay they saved for the relief <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:84@f06fcd50 COAST_LOOT_CACHES.actions.item -->



## 2. The Charcoal Wood, the Beacon Crags and the Lantern Deep

### The Charcoal Wood

*(map heading)*

CONTINENT · COASTAL <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:63@f06fcd50 charcoalWoodLayout.continent -->

*(map heading)*

The Charcoal Wood <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:64@f06fcd50 charcoalWoodLayout.region -->

*(map heading)*

Map ii of iv <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:66@f06fcd50 charcoalWoodLayout.regionProgress -->

*(map description)*

A wood that grows out of a burying ground, felled by the burners and stacked in clamps and sold back to the living as fire, by the night. <!-- axiomancer-mechanics/src/World/Continents/Coastal-Village/charcoal-wood.ts:38@f06fcd50 charcoalWood.description -->

#### The River Bridge <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:70@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

Two hundred and twelve paces from the chain into the smoke. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:70@f06fcd50 charcoalWoodLayout.nodes.description -->

*(plays on arriving at the River Bridge, the first node)*

The bridge is two hundred and twelve paces from the chain to the far bank. I walked it both ways before ever a chain was drawn across it. At the middle the water under you turns from clear to grey. The smoke that stood over this country all down the coast comes to meet you, and it smells of wet sod and of what lies under the sod. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:829@f06fcd50 cwArrival.lines -->

*(plays on arriving at the River Bridge, the first node)*

Clearings cut in rings. Clamps smoking under sod. The burners are black to the eyes and they do not look up. Each mound breathes at a seam where the turf is cut back, and a man sits by every one with a rake across his knees and will sit there until morning, and in the morning he will be paid. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:830@f06fcd50 cwArrival.lines -->

*(plays on arriving at the River Bridge, the first node)*

There was no fire to sell in this country once, for the Lamp hung over it and that was light enough for any man. I stood under it. I looked down and there was nothing at my feet, no shadow, and I did not think it strange. I was young and supposed it would hang there always. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:831@f06fcd50 cwArrival.lines -->

#### The Ruined Tower <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:72@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

Its stair went to the kilns. Its warden had stopped needing it the winter before. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:72@f06fcd50 charcoalWoodLayout.nodes.description -->

*(cache)*

A roofless watch tower with an empty iron cradle at its crown. One winter its warden sat beside the cradle with nothing to burn, and the cold took him there. The burners have since pulled its beams for the kilns. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:914@f06fcd50 CW_LOOT_NODES.cw-2.description -->

*(cache action: the choice for a card)*

Climb the bare wall to the cradle and see what the warden watched for <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:901@f06fcd50 CW_TOWER_CACHE_ACTIONS.card -->

*(cache action: the choice for goods)*

Search the warden’s coat where he sat down beside the cradle <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:902@f06fcd50 CW_TOWER_CACHE_ACTIONS.item -->

#### The Ruined Shrine <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:73@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

A shrine to the Lamp. Its niche stands empty and has been swept. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:73@f06fcd50 charcoalWoodLayout.nodes.description -->

*(hazard)*

Before the shrine the bowls hold charcoal where a pilgrim once left bread, for here even prayer is paid in fire. The flags are laid thin over the old kiln pits, and they give under you. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:896@f06fcd50 CW_HAZARD_NODES.cw-3 -->

#### The Watermill <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:74@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

The burners pay the miller to grind what they dig from the root ground. It seals their kilns. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:74@f06fcd50 charcoalWoodLayout.nodes.description -->

#### The Gibbet <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:75@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

An empty cage at the wood’s edge. The smoke moves around it and not through it. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:75@f06fcd50 charcoalWoodLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

The gibbet’s cage hangs empty and turns on its chain with no wind to turn it. A thing risen with the smoke looks at you as if you were a light. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:853@f06fcd50 CW_ENCOUNTER_FOES.cw-5.description -->

#### The West Cave <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:76@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

A bed of stone by the night, paid at dawn. Some stayed on past the hour. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:76@f06fcd50 charcoalWoodLayout.nodes.description -->

*(cache)*

The burners let this cave by the night to those who cannot buy fire, and collect at dawn. Whoever could not pay is here yet. Their nights are tallied in charcoal over runes older than the Lamp, and the dead are still charged. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:919@f06fcd50 CW_LOOT_NODES.cw-6.description -->

*(cache action: the choice for a card)*

Read the runes inside the cave <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:57@f06fcd50 CAVE_CACHE_ACTIONS.card -->

*(cache action: the choice for goods)*

Plunder the corpses left by the previous patrons <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:58@f06fcd50 CAVE_CACHE_ACTIONS.item -->

#### The Stone Circle <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:78@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

A ring of standing stones. Nothing grows inside it to be cut. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:78@f06fcd50 charcoalWoodLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

Stones older than the Lamp stand in a ring, and the burners go around it. Under the Lamp they cast no shadow. I stood among them and saw it. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:858@f06fcd50 CW_ENCOUNTER_FOES.cw-7.description -->

#### The Great Tree <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:79@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

The one tree the burners never cut. Their children lie under it. Milk is left at its root. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:79@f06fcd50 charcoalWoodLayout.nodes.description -->

#### The Hunting Lodge <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:80@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

A lodge shut for the season. Its porch is dry and out of the smoke. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:80@f06fcd50 charcoalWoodLayout.nodes.description -->

*(camp: a place to rest)*

The hunting lodge is barred and you sleep on its porch under the antlers nailed there. Under the Lamp no one hunted, for nothing could hide, and so nothing ran. I remember the deer standing in the open like cattle. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:890@f06fcd50 CW_CAMP_NODES.cw-9 -->

#### The Footbridge <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:81@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

Planks gone soft with the thaw. Charcoal in the water beneath, still roped in its sacks. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:81@f06fcd50 charcoalWoodLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

The footbridge went soft in the thaw and a burner’s handcart went through it with the load still roped on. He did not let go of the shafts. Something watches you from the water. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:862@f06fcd50 CW_ENCOUNTER_FOES.cw-10.description -->

#### The Stilt Cottage <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:83@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

Built high on stilts over the flood ground. The ladder is down. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:83@f06fcd50 charcoalWoodLayout.nodes.description -->

*(camp: a place to rest)*

A cottage stands on stilts above the flood ground, and whoever built it left the ladder down for the next one. You climb and pull it up after you and sleep above the water, and nothing below can reach. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:891@f06fcd50 CW_CAMP_NODES.cw-11 -->

#### The Root Graveyard <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:84@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

Graves under every root. The burners cut here first, where the growth is best. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:84@f06fcd50 charcoalWoodLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

The burying ground the wood grows from. The burners fell what roots in the graves and sell it to the mourners as fire by the night. Something green keeps the rest. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:867@f06fcd50 CW_ENCOUNTER_FOES.cw-12.description -->

#### The Hermit’s Hut <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:85@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

A hut with a hearth laid and never lit. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:85@f06fcd50 charcoalWoodLayout.nodes.description -->

*(cache)*

A hermit lived in this hut without fire, by his own choosing, and kept a hearth laid that he never once lit. The kindling is dry yet. He is gone, and he did not say where. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:923@f06fcd50 CW_LOOT_NODES.cw-13.description -->

*(cache action: the choice for a card)*

Sit at the cold hearth and read what the hermit scratched above it <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:907@f06fcd50 CW_HERMIT_CACHE_ACTIONS.card -->

*(cache action: the choice for goods)*

Take what the hermit left on his shelf, and leave the kindling be <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:908@f06fcd50 CW_HERMIT_CACHE_ACTIONS.item -->

#### The Charcoal Clearing <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:86@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

Each household’s night of fire chalked on a board. Those who owe sit outside the ring and watch. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:86@f06fcd50 charcoalWoodLayout.nodes.description -->

#### The Woodcutters’ Camp <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:88@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

The burners’ fire, kept by their reeve. He will tell you the price. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:88@f06fcd50 charcoalWoodLayout.nodes.description -->

*(camp: a place to rest)*

Caleb Sowerby, the burners’ reeve, gives the price before he gives his name. He says, The first night at the fire is free. That is how the second is sold. Then he says, Evening, and makes room for you on the log. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:892@f06fcd50 CW_CAMP_NODES.cw-15 -->

#### The Rock Chapel <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:89@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

A chapel hewn in the rock. The Collier sat on its step each evening and never went in. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:89@f06fcd50 charcoalWoodLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

A chapel cut into the rock. The Collier’s daughter lies here. He sold the fire that would have kept her through that winter. Her shoes are still on the step. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:872@f06fcd50 CW_ENCOUNTER_FOES.cw-16.description -->

#### The Well <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:91@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

The one water in the wood that no one sells. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:91@f06fcd50 charcoalWoodLayout.nodes.description -->

*(village hub: the host's line)*

The village stands round a well, the one water in the wood the burners do not sell by the bucket. Hester Coyle keeps it. She says, It will not warm you. It will not light. It is only water, and it is free. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:928@f06fcd50 CW_WELL_LINE -->

*(village rest counter: the innkeeper)*

Japheth Rook says, An hour yet to full dark. The bed is yours till first light, and the fire under it till the coals go grey. That is the night, no more. <!-- axiomancer-mobile/state/presenters/village.copy.ts:77@f06fcd50 VILLAGE_KEEPER_LINES.cw-18.innkeeper -->

*(village rest counter: the bed)*

A cot over a banked fire. The warmth comes up through the boards and fails in the small hours, and you wake cold, as the whole wood wakes cold. <!-- axiomancer-mobile/state/presenters/village.copy.ts:78@f06fcd50 VILLAGE_KEEPER_LINES.cw-18.rest -->

*(village shop: the shopkeeper)*

Dorcas Fell says, This came out of the root ground by the third ring, and it was a miller's. That one I could not place. The unplaced are cheaper. <!-- axiomancer-mobile/state/presenters/village.copy.ts:79@f06fcd50 VILLAGE_KEEPER_LINES.cw-18.shopkeeper -->

*(village anvil: the smith)*

Amos Wray says, Good heat. He works your iron on the burners' charcoal and pays them by the sack, and he has never once asked what they cut to make it. <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:40@f06fcd50 BLACKSMITH_SMITH_LINES.cw-18 -->

#### The East Cave <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:92@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

Warm air breathes out of it in the cold months. Fewer come out than go in. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:92@f06fcd50 charcoalWoodLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

Caves lie in the south where many have entered only to exit as a shadow of who they once were. They went in to wait out the cold. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:881@f06fcd50 CW_ENCOUNTER_FOES.cw-19.description -->

#### The Wayside Cross <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:90@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

The oldest kiln, under the cross. What he buried in its ash is yours to carry out. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:90@f06fcd50 charcoalWoodLayout.nodes.description -->

*(door fight: shown on the narrator card before the foe is revealed, then as the foe's own description; the foe is a boss)*

Under the wayside cross the oldest kiln is banked over the piece Absalom Tarr, the Collier, buried there. Each night he covered it so as not to see, and each night he uncovered it to look. Now only the looking is left. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:877@f06fcd50 CW_ENCOUNTER_FOES.cw-17.description -->

#### The Stair Cave <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:94@f06fcd50 charcoalWoodLayout.nodes.label -->

*(node blurb on the map)*

A cave mouth, and a stair inside it climbing toward the beacon. <!-- axiomancer-mobile/state/exploration-maps/charcoal-wood.layout.ts:94@f06fcd50 charcoalWoodLayout.nodes.description -->

*(the exit: taking this stair travels to the next map)*

A stair is cut up through the southern cliff, four hundred and eighty steps. I counted them before the Lamp came down. In your coat the harbour’s splinter and the Collier’s piece will not lie quiet together. Above the last step the beacon burns. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:942@f06fcd50 cwStairCave.entries.payload.prompt -->

### The Beacon Crags

*(map heading)*

CONTINENT · NORTHERN <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:61@f06fcd50 beaconCragsLayout.continent -->

*(map heading)*

The Beacon Crags <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:62@f06fcd50 beaconCragsLayout.region -->

*(map heading)*

Map iii of iv <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:64@f06fcd50 beaconCragsLayout.regionProgress -->

*(map description)*

The beacon burns for no one in the valley. Its glass is turned down into the mountain, to tell what lies under it that someone is on the stair with fire. <!-- axiomancer-mechanics/src/World/Continents/Northern-Continent/beacon-crags.ts:38@f06fcd50 beaconCrags.description -->

#### The Top Pass <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:68@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

The stair comes out on the crag road. Above, the fire you saw from the coast. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:68@f06fcd50 beaconCragsLayout.nodes.description -->

*(plays on arriving at the Top Pass, the first node)*

The stair comes out of the cliff at last onto a road cut along the face of the crag, and the wind is waiting there. Below and behind you the wood smokes in its rings, and past it the coast lies grey at the rim of the world. You did not count the steps. I did. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:997@f06fcd50 bcArrival.lines -->

*(plays on arriving at the Top Pass, the first node)*

Above you on the summit the beacon burns. It is the one point of fire you saw from the far bank of the river, on a mountain you had taken for cloud, and it is close now. It burns in an iron house, and the house is built with its back to the valley. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:998@f06fcd50 bcArrival.lines -->

*(plays on arriving at the Top Pass, the first node)*

The valley lies below in the dark from wall to wall and not one light shows in it, not a farm, not a ford, not a shepherd’s lamp. Whatever the beacon warns, it does not warn them. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:999@f06fcd50 bcArrival.lines -->

*(the arrival scene's one-line description)*

The crag road at the head of the stair, under a beacon that burns with its back to the valley. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1001@f06fcd50 bcArrival.description -->

#### The Summit Beacon <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:70@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

Snow to the eaves of an iron house, and a fire inside that faces down. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:70@f06fcd50 beaconCragsLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

The beacon's glass is turned down a shaft into the mountain, and frost has rimed the eyes that watch it. It was lit the night you carried the harbour's piece over the bridge, onto the road to the stair. It was lit for you. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1009@f06fcd50 BC_ENCOUNTER_FOES.bc-2.description -->

#### The Hanging Lake <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:71@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

Ice in a bowl of rock, over nothing. The valley below shows no light. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:71@f06fcd50 beaconCragsLayout.nodes.description -->

*(hazard)*

A lake hangs in a bowl of rock above a drop of a thousand feet, frozen from shore to lip. The beacon’s spill lies on the ice. Below, in all the valley, not one light answers it. The ice is thin at the lip. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1046@f06fcd50 BC_HAZARD_NODES.bc-3.description -->

#### The Shepherds’ Village <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:72@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

Folds on the high grass, and no fire in any house. Their fat goes up the mountain. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:72@f06fcd50 beaconCragsLayout.nodes.description -->

*(camp: a place to rest)*

You sleep in the fold among the ewes, for the shepherds keep no fire to share. They pay the beacon in tallow by the head of the flock. The Beaconward takes it, and in a thin year he takes the lambs. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1039@f06fcd50 BC_CAMP_NODES.bc-4 -->

#### The Crag Castle <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:74@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

Snow in the hall, and an empty bracket on the wall where a light hung. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:74@f06fcd50 beaconCragsLayout.nodes.description -->

*(cache)*

A castle on the crag stands with its gate open to the wind. Its lord sold his lamp to the city below to pay what he owed, and then he left. Nothing is in it but what he could not carry. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1053@f06fcd50 BC_LOOT_NODES.bc-5.description -->

*(cache action: the choice for a card)*

Read the bill of sale nailed beside the empty bracket <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1054@f06fcd50 BC_LOOT_NODES.bc-5.actions.card -->

*(cache action: the choice for goods)*

Take what was too heavy for him to carry <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1054@f06fcd50 BC_LOOT_NODES.bc-5.actions.item -->

#### The Cliff Monastery <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:75@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

A house that will not buy a light. Its dead are read aloud each night. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:75@f06fcd50 beaconCragsLayout.nodes.description -->

*(camp: a place to rest)*

The brothers keep the dark by rule and each night read out those who froze rather than buy fire. The novices say them back, the youngest name last. Brother Aldous says, We do not buy light. Put down what you carry and stay. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1041@f06fcd50 BC_CAMP_NODES.bc-6 -->

#### The Mine Entrance <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:76@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

Three galleries down, a hall, and a great light hanging at the bottom. The mouth is still ahead. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:76@f06fcd50 beaconCragsLayout.nodes.description -->

#### The Ruined Chapel <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:78@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

A roofless chapel for the climbers who took the beacon for the Lamp. Some were small. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:78@f06fcd50 beaconCragsLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

The climbers who took the beacon for the Lamp were brought here when the mountain had done with them, and laid in the font for want of ground. Something green and patient keeps them. Tamsin was seven. Her mitten is on the rim. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1014@f06fcd50 BC_ENCOUNTER_FOES.bc-8.description -->

#### The Rope Bridge <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:79@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

Planks lashed with gut over the gorge. One is missing, and you will know which. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:79@f06fcd50 beaconCragsLayout.nodes.description -->

*(hazard)*

A rope bridge spans the gorge, its planks grey and lashed with gut. I count them for you as you go, a hundred and sixty, and the hundred and ninth is gone. The gap is where I said. The wind swings the bridge under you. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1047@f06fcd50 BC_HAZARD_NODES.bc-9.description -->

#### The Toll Gate <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:80@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

A bar across the stair and a booth with its shutter down. Someone is inside. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:80@f06fcd50 beaconCragsLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

A toll gate across the stair, the bar down and the booth shut. Its keepers sat out a winter in there for climbers who never came. They are in it still, the cash box between them. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1018@f06fcd50 BC_ENCOUNTER_FOES.bc-10.description -->

#### The Arch Bridge <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:82@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

The old road down, broken at its keystone. Every climber goes round by the gate now. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:82@f06fcd50 beaconCragsLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

An old stone arch carried the road down the gorge by the easy way. The Beaconward broke out its keystone so that every climber must pass his gate. He did it in the hungry month, with the valley’s grain on the far side. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1023@f06fcd50 BC_ENCOUNTER_FOES.bc-11.description -->

#### The Gorge Falls <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:83@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

The last roofs on the way down. The falls drown out the stair. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:83@f06fcd50 beaconCragsLayout.nodes.description -->

*(village hub: the host's line)*

The village sits under the falls, and the water is loud enough to sleep by. Ruth Ancell keeps the door. She says, Where are you bound. To the gate, then. They all are. Sit first. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1064@f06fcd50 BC_FALLS_LINE -->

*(village rest counter: the innkeeper)*

Gil Thorne says, Sleep. The water keeps the wind out. It keeps the stair out too. <!-- axiomancer-mobile/state/presenters/village.copy.ts:83@f06fcd50 VILLAGE_KEEPER_LINES.bc-12.innkeeper -->

*(village rest counter: the bed)*

A bed in reach of the spray, the blanket damp at the hem. Climbers sleep here the night before the stair. The sill is worn where they set their boots, and fewer come down than go up. <!-- axiomancer-mobile/state/presenters/village.copy.ts:84@f06fcd50 VILLAGE_KEEPER_LINES.bc-12.rest -->

*(village shop: the shopkeeper)*

Mags Prowse says, Every bit of this came down the stair without its owner. That rope was Red Boots. Do not ask me the price twice, I laugh at it every time. <!-- axiomancer-mobile/state/presenters/village.copy.ts:85@f06fcd50 VILLAGE_KEEPER_LINES.bc-12.shopkeeper -->

*(village anvil: the smith)*

Jory Hale says, Twelve nails to a boot and three to the heel. The cold is my best customer. I shod a lad for the stair last week. I knew, and I charged him the full count. <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:42@f06fcd50 BLACKSMITH_SMITH_LINES.bc-12 -->

#### The Quarry <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:84@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

Every block marked with what it pays. The stone goes down to the city. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:84@f06fcd50 beaconCragsLayout.nodes.description -->

*(fight: shown on the narrator card before the foe is revealed, then as the foe's own description)*

Debtors cut the quarry by the block, each block chalked with the sum it pays. The stone goes down the mountain to the city that holds the debt. The overseers keep a book on which cutter will clear his account first. No one has collected. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1027@f06fcd50 BC_ENCOUNTER_FOES.bc-13.description -->

#### The Mountain Inn <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:86@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

An inn with no innkeeper. The door is on the latch for whoever is still climbing. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:86@f06fcd50 beaconCragsLayout.nodes.description -->

*(camp: a place to rest)*

The inn stands empty with its door on the latch. On the hearth a fire is laid, and the coin for it is on the mantel, left by someone who meant to come back. You light it. No one comes. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1042@f06fcd50 BC_CAMP_NODES.bc-14 -->

#### The Tunnel Bridge <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:88@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

A bridge that goes into the mountain and comes out again. No wind inside. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:88@f06fcd50 beaconCragsLayout.nodes.description -->

*(cache)*

The bridge runs into the cliff and through it and out again over the gorge. For a hundred and four paces the wind cannot find you. Someone rested here before you and left a pack against the wall. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1058@f06fcd50 BC_LOOT_NODES.bc-16.description -->

*(cache action: the choice for a card)*

Read the names scratched into the tunnel wall <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1059@f06fcd50 BC_LOOT_NODES.bc-16.actions.card -->

*(cache action: the choice for goods)*

Open the pack left against the wall <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1059@f06fcd50 BC_LOOT_NODES.bc-16.actions.item -->

#### The Stone Gate <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:87@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

The Beaconward’s gate. He has kept it for a master he has never once seen. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:87@f06fcd50 beaconCragsLayout.nodes.description -->

*(door fight: shown on the narrator card before the foe is revealed, then as the foe's own description; the foe is a boss)*

Silas Penhallow, the Beaconward, keeps the stone gate. He has watched the stair until his eyes emptied and lit the beacon for every fire that came up it. He never saw the one he lit it for. He asks you, Have you seen him. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1033@f06fcd50 BC_ENCOUNTER_FOES.bc-15.description -->

#### The Glacier Shrine <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:90@f06fcd50 beaconCragsLayout.nodes.label -->

*(node blurb on the map)*

A shrine in the glacier. Behind its altar the stair goes down, and warm air breathes up. <!-- axiomancer-mobile/state/exploration-maps/beacon-crags.layout.ts:90@f06fcd50 beaconCragsLayout.nodes.description -->

*(the exit: taking this stair travels to the next map)*

A stair goes down under the ice behind the shrine. At the bottom the great light hangs on its chain over the giant, and you hear him breathe before you see him. Slow. I should not know that. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1078@f06fcd50 bcGlacierShrine.entries.payload.prompt -->

### The Lantern Deep

*(map heading)*

CONTINENT · NORTHERN <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:66@f06fcd50 lanternDeepLayout.continent -->

*(map heading)*

The Lantern Deep <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:67@f06fcd50 lanternDeepLayout.region -->

*(map heading)*

Map iv of iv <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:69@f06fcd50 lanternDeepLayout.regionProgress -->

*(map description)*

Under the mountain a city lives in the light it owes for. The largest piece of the Lamp hangs over a giant that sleeps only while it burns, and the light is failing. <!-- axiomancer-mechanics/src/World/Continents/Northern-Continent/lantern-deep.ts:39@f06fcd50 lanternDeep.description -->

#### The Surface Stair <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:73@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

The stair comes down through the cavern roof, and far below a light hangs over something vast. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:73@f06fcd50 lanternDeepLayout.nodes.description -->

*(plays on arriving at the Surface Stair, the first node)*

The stair from under the ice comes out through the roof of a cavern and goes down the rock face with no rail. Far below a light hangs on a chain in the dark, low and yellow, and under it lies something so large you take it for country. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1136@f06fcd50 ldArrival.lines -->

*(plays on arriving at the Surface Stair, the first node)*

Nine hundred and twelve steps to the floor. I counted them once, going down, and I have not climbed them since. I am near now. The pieces in your coat shift against each other as you descend, as dogs will turn toward a house they know. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1137@f06fcd50 ldArrival.lines -->

*(the arrival scene's one-line description)*

The surface stair comes down through the cavern roof. Far below, a light hangs over something too large to be country, and I am near now. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1139@f06fcd50 ldArrival.description -->

#### The Ferry Landing <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:75@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

Walter Marl rows the black water for the Creditor's penny. The rope has parted twice this year. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:75@f06fcd50 lanternDeepLayout.nodes.description -->

*(camp: a place to rest)*

Walter Marl says, The fee is a penny and it is the Creditor's. The water is black and slow and keeps what it takes. Twice this year the rope wore through halfway over. You sleep on the landing beside the bundles no one came back to claim. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1163@f06fcd50 LD_CAMP_NODES.ld-2 -->

#### The Drowned Temple <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:76@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

The sea's drowned stand in the nave facing an altar under water. This is where they were going. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:76@f06fcd50 lanternDeepLayout.nodes.description -->

#### The North Aqueduct <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:77@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

The Creditor bricked the sluice when the district missed a quarter. The channel is dry and rotten. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:77@f06fcd50 lanternDeepLayout.nodes.description -->

*(hazard)*

The north aqueduct runs dry along its whole length. When the district it fed missed one quarter's payment the Creditor had the sluice bricked shut, and the district drank what it could find. The lining has rotted to sponge underfoot. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1172@f06fcd50 LD_HAZARD_NODES.ld-4.description -->

#### The Cathedral <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:78@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

Its windows face up, to the great light. Once nothing in this nave cast a shadow. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:78@f06fcd50 lanternDeepLayout.nodes.description -->

#### The West Tunnel <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:80@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

Debtors dig the tunnel by the foot. A dead man's feet pass to his children. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:80@f06fcd50 lanternDeepLayout.nodes.description -->

*(cache)*

Debtors dig this tunnel by the foot and chalk each foot on the wall. When a digger dies his feet pass to his children, and the smallest are sent to the narrow end. The columns are ruled in an old and careful hand. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1183@f06fcd50 LD_LOOT_NODES.ld-6.description -->

*(cache action: the choice for a card)*

Read the ruled columns, foot by foot, in that old fine hand <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1178@f06fcd50 LD_TUNNEL_CACHE_ACTIONS.card -->

*(cache action: the choice for goods)*

Go through the picks the dead diggers left, and the small ones beside them <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1179@f06fcd50 LD_TUNNEL_CACHE_ACTIONS.item -->

#### The Crystal Grotto <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:81@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

Crystals that hold no light of their own. In them you see yourself, and no one sees you. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:81@f06fcd50 lanternDeepLayout.nodes.description -->

#### The Central Aqueduct <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:82@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

A Breakwater man, lost before the town boat, hangs in the water. His coat's elbow is darned. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:82@f06fcd50 lanternDeepLayout.nodes.description -->

#### The Sleeping Giant <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:83@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

The giant sleeps under the largest piece and casts no shadow. When the light dims, it stirs. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:83@f06fcd50 lanternDeepLayout.nodes.description -->

*(hazard)*

The giant lies asleep under the largest piece of the Lamp, which hangs on its chain above it and gutters. The giant casts no shadow on the rock. When the light dims it turns in its sleep, and the floor turns with it. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1173@f06fcd50 LD_HAZARD_NODES.ld-9.description -->

#### The Market Grotto <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:85@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

Light is sold here by the hour and candles weighed like flour. Everyone who buys it is thin. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:85@f06fcd50 lanternDeepLayout.nodes.description -->

*(camp: a place to rest)*

In the market grotto light is sold by the hour and candles are weighed like flour. Everyone is thin. You sleep beside a stall whose keeper sold her last stub at dusk and sits on in the dark. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1164@f06fcd50 LD_CAMP_NODES.ld-10 -->

#### The Mushroom Forest <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:86@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

Pale mushrooms that need no light. The only things in the Deep that owe nothing. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:86@f06fcd50 lanternDeepLayout.nodes.description -->

#### The Ossuary <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:87@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

The Creditor stacks the bones of those who died owing, sorted by account, so the sum still reads. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:87@f06fcd50 lanternDeepLayout.nodes.description -->

#### The Fortress Gate <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:89@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

The Creditor's gate. Every lamp's debt in the land lies behind it, and the gate does not care. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:89@f06fcd50 lanternDeepLayout.nodes.description -->

#### The Forge <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:90@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

Lamp cradles cast for the Creditor and stamped with their debt before they cool. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:90@f06fcd50 lanternDeepLayout.nodes.description -->

*(village hub: the host's line)*

The forge casts cradles for the Creditor's lamps and stamps each with its debt while still red. The apprentices are stamped too, on the hand. Temperance Vosk says, You owe the Creditor for the stair and the bed. It is not my doing. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1169@f06fcd50 LD_FORGE_LINE -->

*(village rest counter: the innkeeper)*

Ned Carrow says, The bed is against the forge wall, the warmest in the Deep. Warmth is the one thing down here the Creditor has not thought to count. Do not tell him. <!-- axiomancer-mobile/state/presenters/village.copy.ts:89@f06fcd50 VILLAGE_KEEPER_LINES.ld-14.innkeeper -->

*(village rest counter: the bed)*

A cot against the forge wall. The brick gives off its heat all night. The last one to sleep here lay too close and woke with the wall burned into his back. <!-- axiomancer-mobile/state/presenters/village.copy.ts:90@f06fcd50 VILLAGE_KEEPER_LINES.ld-14.rest -->

*(village shop: the shopkeeper)*

Sabine Orme says, One lantern, brass, pledged in the second year, not redeemed. She turns the next ticket. Not redeemed. They all read the same. <!-- axiomancer-mobile/state/presenters/village.copy.ts:91@f06fcd50 VILLAGE_KEEPER_LINES.ld-14.shopkeeper -->

*(village anvil: the smith)*

Ivo Bask says, Two thousand and six. That is the cradle on the anvil. He stamps each one for the Creditor while it is still soft, so the number can never be filed away. <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:44@f06fcd50 BLACKSMITH_SMITH_LINES.ld-14 -->

#### The Vault Door <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:91@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

A vault door with no keyhole. The key the Breakwater was paid would fit nothing here. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:91@f06fcd50 lanternDeepLayout.nodes.description -->

*(sealed door scene, nothing opens)*

A door is set in the rock, older than the city, and it has no keyhole and no handle and no seam you can find with your nails. The key the Breakwater was paid for its lamp would fit nothing here. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1197@f06fcd50 ldVaultDoor.entries.payload.lines -->

*(sealed door scene, nothing opens)*

No air comes under it and no sound. Whatever is behind it is not for this road, and not for this year. I will tell you when. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1198@f06fcd50 ldVaultDoor.entries.payload.lines -->

*(the scene's one-line description)*

A sealed vault door in the rock with no keyhole. The key the Breakwater was paid for its lamp would fit nothing here, and the door is not yet yours to open. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1200@f06fcd50 ldVaultDoor.entries.payload.description -->

#### The East Stairs <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:94@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

The lamplighters' poles lean by the door. Forty one. There were forty two. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:94@f06fcd50 lanternDeepLayout.nodes.description -->

*(camp: a place to rest)*

The lamplighters came down these stairs behind the Lamp and none climbed back. Their poles lean by the door, a glass cloth knotted at each hook. Forty one. There were forty two. You sleep beside them, and I do not count them again. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1165@f06fcd50 LD_CAMP_NODES.ld-17 -->

#### The Ruined City <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:93@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

The Creditor's counting house. He took a piece of the Lamp in pledge, and it has read him. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:93@f06fcd50 lanternDeepLayout.nodes.description -->

*(door fight: shown on the narrator card before the foe is revealed, then as the foe's own description; the foe is a boss)*

Obadiah Strand, the Creditor, holds the debt of every lamp in the land. He took a piece of the Lamp in pledge and read it like an account, until it had read him down to an empty eye. His pen stands in the ink. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1157@f06fcd50 LD_ENCOUNTER_FOES.ld-16.description -->

#### The Deep Stair <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:96@f06fcd50 lanternDeepLayout.nodes.label -->

*(node blurb on the map)*

The head of the deep stair. Someone sits on the top step, and he has waited long. <!-- axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:96@f06fcd50 lanternDeepLayout.nodes.description -->

*(sealed terminal scene, no travel follows)*

Past the ruined city the floor of the Deep breaks off, and a stair goes down into the dark, so steep it is more ladder than stair. At its head an old man sits on the top step with a lamplighter's pole across his knees. He is very thin. He has a shadow, and he has been waiting a long time. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1216@f06fcd50 ldDeepStair.entries.payload.lines -->

*(sealed terminal scene, no travel follows)*

That man is me, and the pole is mine. I have told you this road from the windmill down, and told it true, and I have left out one thing. I was the last lamplighter. We kept the Lamp's chain and its glass, and the others called me the Keeper, for I kept the count. I was paid to let the Lamp down, and I took the coin, and I turned the winch. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1217@f06fcd50 ldDeepStair.entries.payload.lines -->

*(sealed terminal scene, no travel follows)*

Four hundred links. I knew the count at the windmill because I counted them going. Then I kept the tally of what came after, every piece and every copy, who bought it and for how much, ruled in columns in my own hand. The debtors in the west tunnel chalk in my columns. That is how I knew the tower's steps and the bridge's planks before you trod them. The Creditor only holds the debts. The book is mine. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1218@f06fcd50 ldDeepStair.entries.payload.lines -->

*(sealed terminal scene, no travel follows)*

I kept one more column. Every one you spared in the dark, where you thought no eye was left, I saw. Every one you finished, I saw. I wrote them both down. You came all this way to stand in a light and be seen and forgiven. You are seen. I am the one witness left, and I forgive nothing. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1219@f06fcd50 ldDeepStair.entries.payload.lines -->

*(sealed terminal scene, no travel follows)*

The pieces in your coat have not lain quiet together since the Wood. They want to be whole. So do I. The light over the giant is failing, and when it goes out the giant wakes. I cannot carry the pieces down this stair. I have tried. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1220@f06fcd50 ldDeepStair.entries.payload.lines -->

*(sealed terminal scene, no travel follows)*

So I ask it of you. Give them to me, the harbour's splinter and the Collier's piece and the Beaconward's and the Creditor's pledge. I hold out my hands. The palms are scored across where the chain ran through them, and the left thumbnail is split, from the winch. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1221@f06fcd50 ldDeepStair.entries.payload.lines -->

*(the scene's one-line description)*

At the head of the deep stair I wait for you in the flesh. I was paid to let the Lamp down, I kept the tally of every light and every mercy, and I ask you for the pieces. <!-- axiomancer-mechanics/src/World/MapEvents/content.ts:1223@f06fcd50 ldDeepStair.entries.payload.description -->


## 3. Foes and signatures

### Quay-Crab <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2020@f06fcd50 QuayCrab.name -->

*(normal foe; Breakwater: Gallows crossroads, Crane quay and South fork)*

*(description; shown in the Foes ledger once you have met it)*

It works the mud under the gallows and the mud under the quays, and it is not particular. What came down from the last rope came down to it. Nothing on this coast lets go of a thing once it has hold. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2022@f06fcd50 QuayCrab.description -->

*(move)*

- Pincer <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1832@f06fcd50 PINCER.name -->
- 7 damage. Your GUARD counts half against it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1833@f06fcd50 PINCER.text -->

*(move)*

- Shell Up <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1837@f06fcd50 SHELL_UP.name -->
- WARD 10. UNBROKEN: BARNACLE 1. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1838@f06fcd50 SHELL_UP.text -->

*(move)*

- Grip <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1842@f06fcd50 GRIP.name -->
- SEIZED: your body die sits out your next roll. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1843@f06fcd50 GRIP.text -->

*(move)*

- Clamp Down <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1847@f06fcd50 CLAMP_DOWN.name -->
- 10 damage. If you are under half VITAE: 16 damage, and it MENDs 4. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1848@f06fcd50 CLAMP_DOWN.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

It lets go of the mud and backs under the quay. It will find something else to hold. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2031@f06fcd50 QuayCrab.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

The claw opens at last. The quay men will not miss it, only find the mud fuller. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2032@f06fcd50 QuayCrab.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

The shell parts along a seam the winters opened years ago, and the claw keeps its hold on nothing. The tide comes in over it as the tide came in over all it fed on. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2064@f06fcd50 QuayCrab.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

It was old past the age of its kind, and hungry, for the gallows has stood idle longer than anyone remembers. It sinks into the mud it worked and the mud does not tell it from the rest. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2065@f06fcd50 QuayCrab.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

So small a blow, and it lets go. Age had loosened the grip long before you came, and the claw opens on a buckle it carried up from the gallows road. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2066@f06fcd50 QuayCrab.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

It takes you at the ankle and draws you under the quay where the light never reaches, and it is not particular. Your other boot stays on the steps, and the quay men step round it in the morning. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2069@f06fcd50 QuayCrab.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

It does not hurry. It fed on what the rope let fall a little at a time for an age, and it takes you so. You keep waiting for someone on the quay to look down. Nobody does. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2070@f06fcd50 QuayCrab.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

It is a small grip, no worse than the ones before it, and you are the one who lets go. It never has. It carries a button from your coat to its hollow and sets it down in order. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2071@f06fcd50 QuayCrab.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Quay-Crab <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2042@f06fcd50 QuayCrab.journalEntry.title -->

It was a common crab once, no bigger than a hand, and it lived as its kind live, on what the tide left. Then the gallows at the crossroads had work, and the work went on for an age, and what fell from the rope the rains carried down the ditch to the mud. It grew on that. It grew past the size of its kind and past their sense. When the last rope rotted through it went looking for what had fed it, and it found the quays, where the town keeps a custom that serves it as well. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2044@f06fcd50 QuayCrab.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Quay-Crab <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2053@f06fcd50 QuayCrab.mercyEntry.title -->

It keeps a place in the mud under the crane quay, a hollow scraped clean, and it lays there the things it has held longest. A buckle off the gallows road. A boot heel. A finger bone it will not eat. Spared, it backed under the quay to that hollow, and turned each thing over in its claw, and set them down again in their order. It was never taught to count. It counts. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2055@f06fcd50 QuayCrab.mercyEntry.body -->

### Coralback <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2139@f06fcd50 Coralback.name -->

*(normal foe; Breakwater: Field road, Harbour steps and Upper town)*

*(description; shown in the Foes ledger once you have met it)*

It climbs the harbour steps toward the upper town, where every window faces the keep. Its crown is the colour of fire, but warms nothing. The hard winters take the old ones at those windows, still looking at the keep. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2141@f06fcd50 Coralback.description -->

*(move)*

- Coral Spur <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1854@f06fcd50 CORAL_SPUR.name -->
- 6 damage. If it gets through your GUARD: BARNACLE. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1855@f06fcd50 CORAL_SPUR.text -->

*(move)*

- Crown Down <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1859@f06fcd50 CROWN_DOWN.name -->
- WARD 15. The next status you put on it lasts 1 turn longer. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1860@f06fcd50 CROWN_DOWN.text -->

*(move)*

- Polyp <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1864@f06fcd50 POLYP.name -->
- A BARNACLE Curse goes into your hand. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1865@f06fcd50 POLYP.text -->

*(move)*

- Coral Grows Over <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1869@f06fcd50 CORAL_GROWS_OVER.name -->
- 3 damage per Curse in your hand, deck and discard. With none, a BARNACLE Curse goes into your hand instead. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1870@f06fcd50 CORAL_GROWS_OVER.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

It turns on the step and looks back down at the harbour a long while. By morning it is climbing again. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2150@f06fcd50 Coralback.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

The crown goes grey. Someone in the upper town will have it on a mantel by morning. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2151@f06fcd50 Coralback.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

The crown breaks from its back and rolls down and lies on the bottom step, still the colour of the last fire it ever saw. The steps are older than the town and take no notice. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2183@f06fcd50 Coralback.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

It goes still on the steps with its crown lifted toward the good houses, toward any flame. None of them is lit for it. The night comes down the steps and settles over it as over the stone. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2184@f06fcd50 Coralback.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A small blow is enough. It spent its life climbing toward a fire, and carried one on its back the whole way, and that one never warmed it either. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2185@f06fcd50 Coralback.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

You followed it up the steps because its crown was the one bright thing in the town. It turns at the top and bears you down. Your blood on the step is the same red. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2188@f06fcd50 Coralback.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

It wears you down a step at a time. You fall on the steps under the good houses. At a window an old woman faces the keep. She has not turned her head in days. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2189@f06fcd50 Coralback.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

It is only a graze of coral, no worse than a cold morning. You sit down on the step to rest and look up at its crown, and it is the colour of fire, and you think you are warm. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2190@f06fcd50 Coralback.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Coralback <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2161@f06fcd50 Coralback.journalEntry.title -->

It grew under the harbour light pier when there was still a light there. Each dusk the flame in the fire pan fell across the water, and the coral on its back reached up toward it as weed reaches toward the sun. Then the council sold the lamp and the pan went cold. The crown kept the colour of the last fire it saw. It has climbed ever since toward any house that might hold a flame, and every house it reaches faces the keep. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2163@f06fcd50 Coralback.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Coralback <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2172@f06fcd50 Coralback.mercyEntry.title -->

Let go, it did not climb on. It turned on the step and looked down the way it had come, to the harbour light pier and the cold iron post that stands on it. It held there a long while. Then it went down and not up, and laid its crown against the foot of the post as it lay once beneath the flame, and stayed until the tide came for it. By morning it was climbing again. It does not remember that it stopped. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2174@f06fcd50 Coralback.mercyEntry.body -->

### Net-Mender <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:750@f06fcd50 NetMender.name -->

*(normal foe; Breakwater: Quay end, Harbour light pier and Fishing hamlet)*

*(description; shown in the Foes ledger once you have met it)*

The harbour works in the dark, and so does he. He mends by feel as the living do along the quay, and he has not noticed that he went down with the last net he mended. The knots are still good.<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:752@f06fcd50 NetMender.description -->

*(move)*

- Cast Net <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:92@f06fcd50 CAST_NET.name -->
- 5 damage and TANGLE 1. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:93@f06fcd50 CAST_NET.text -->

*(move)*

- Haul In <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:97@f06fcd50 HAUL_IN.name -->
- 6 damage. If you are TANGLED: 11 damage, and the tangle ends. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:98@f06fcd50 HAUL_IN.text -->

*(move)*

- Mend the Net <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:102@f06fcd50 MEND_THE_NET.name -->
- MEND 6 and it SCOURs one status off itself. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:103@f06fcd50 MEND_THE_NET.text -->

*(move)*

- Gill-hook <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:107@f06fcd50 GILL_HOOK.name -->
- A BARNACLE Curse goes into your hand. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:108@f06fcd50 GILL_HOOK.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

He goes back to his net. It will not hold. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:758@f06fcd50 NetMender.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

The net comes loose at last, and he goes with it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:759@f06fcd50 NetMender.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

The blow takes him off the bollard and into the harbour, and the water closes over him without a sound. The net stays on the stones. The knots are as sound as the day he tied them. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:799@f06fcd50 NetMender.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

He lays the net across his knees and his hands go still on the cord. The tide comes up the harbour steps to the first stair tonight, and no farther. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:800@f06fcd50 NetMender.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

It takes very little. Most of him went the night the water reached the third stair, and only the habit of dusk had kept the rest at the bollard. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:801@f06fcd50 NetMender.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

His net closes over you knot by knot, and every knot holds. The men coiling line on the quay were his boys once. He taught them this knot. They do not look up. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:804@f06fcd50 NetMender.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

He works at you as he worked a torn net, one mesh at a time through the whole dusk, never hurried. By full dark there is nothing left of you to mend. He folds the net across his knees. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:805@f06fcd50 NetMender.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One cord across the throat, no thicker than mending twine. You go down at his bollard, where he went down. In the morning the town will find the net and take it home. It is good work. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:806@f06fcd50 NetMender.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Net-Mender <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:777@f06fcd50 NetMender.journalEntry.title -->

He mended for the boats of the inner mole all his life, at the same bollard, and his hands could tie a sound knot in a gale without his eyes. The night the sea came up the harbour steps to the third stair he was at his bollard with a net across his knees. When the water went down he was not there and the net was. The town took the net, for it was good work and no one would waste it. He came for it the next dusk and has come every dusk since. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:779@f06fcd50 NetMender.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Net-Mender <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:788@f06fcd50 NetMender.mercyEntry.title -->

Spared, he sat down at his bollard and held the net out, the way he used to hold it out to the boys who came to learn. He showed the knot once, slowly, and his fingers went through the cord and the cord did not mind them. He has shown it to no one in thirty years. The boys he taught are the men who coil line on the quay in the dark, and they do not look his way. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:790@f06fcd50 NetMender.mercyEntry.body -->

### Brine-Widow <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:881@f06fcd50 BrineWidow.name -->

*(normal foe; Breakwater: Long pier and Town gate)*

*(description; shown in the Foes ledger once you have met it)*

The pier keeps one rule: the cargo comes in before any man in the water. The night her husband went over the side, she held the rope and kept to the rule. She walks the pier yet, and every swimmer she meets is him.<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:883@f06fcd50 BrineWidow.description -->

*(move)*

- Salt the Wound <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:137@f06fcd50 SALT_THE_WOUND.name -->
- 5 damage, doubled if you carry any status. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:138@f06fcd50 SALT_THE_WOUND.text -->

*(move)*

- Keening <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:143@f06fcd50 keening.name -->
- 4 damage and BRINE {brine}. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:143@f06fcd50 keening.text -->

*(move)*

- Black Veil <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:146@f06fcd50 BLACK_VEIL.name -->
- WARD 6. While veiled, your HEAL is halved. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:147@f06fcd50 BLACK_VEIL.text -->

*(move)*

- Mourning <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:151@f06fcd50 MOURNING.name -->
- You are VULNERABLE 25% for 2 turns. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:152@f06fcd50 MOURNING.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

She opens her fist. The salt falls, and she waits on. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:889@f06fcd50 BrineWidow.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

Her fist stays shut. No one comes back for her. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:890@f06fcd50 BrineWidow.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

She goes over the pier edge the way he went, and the water takes her without a mark. The mooring rings sit cold along the planks. The pier is older than its rule and will outlast it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:929@f06fcd50 BrineWidow.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

She sits down on the planks with her shut fist in her lap. Below her the tide works at the piles, as it worked before there was a pier to stand on. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:930@f06fcd50 BrineWidow.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

She counts the blow in under her breath, as she once counted the casks in aloud. One. The tally comes out right this time. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:931@f06fcd50 BrineWidow.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

She takes you for him. She keeps to the rope as she kept to it that night, and the cargo comes in first. You go under within reach of the planks. She counts aloud. It is her turn. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:934@f06fcd50 BrineWidow.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

Hour on hour she wears you down along the long pier, patient as a wife on a rope. When you fall at last she kneels and studies your face a long while. It is not his. It never is. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:935@f06fcd50 BrineWidow.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One grain of salt too many, and you go down at the pier end. She hums over you the tune he used to sing. She never learned the words. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:936@f06fcd50 BrineWidow.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Brine-Widow <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:908@f06fcd50 BrineWidow.journalEntry.title -->

She married a pier hand in the year the herring ran so thick the boats came in low as coffins. He was a poor swimmer and a fine singer. The night he went over the side she was on the rope with the other wives, and the cargo was wine. They brought in every cask, and she counted them in aloud, for it was her turn to count. Afterward the book gave her his share and a widow's share both. She has spent neither. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:910@f06fcd50 BrineWidow.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Brine-Widow <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:918@f06fcd50 BrineWidow.mercyEntry.title -->

Let go, she looked at her own palm, where a rope burned across it once and left a mark gone white with age. She looked at it as though someone else had left it there. Then she walked to the pier end and sat with her feet over the water, as wives sit who wait for a boat and not for a man. She hummed under her breath a song with no words left in it. He was the singer. She only ever learned the tune. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:920@f06fcd50 BrineWidow.mercyEntry.body -->

### Bilge-Stalker <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2079@f06fcd50 BilgeStalker.name -->

*(normal foe; Breakwater: Bridge approach, Cliff crossroads and Hamlet rise)*

*(description; shown in the Foes ledger once you have met it)*

It came up out of the hulls the town drags ashore. This has been a year of poor wrecks, and the town is thin and polite about it. This thing is neither. It hunts the roads to the chained bridge. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2081@f06fcd50 BilgeStalker.description -->

*(move)*

- Quick Claws <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1876@f06fcd50 QUICK_CLAWS.name -->
- 3 damage, 2 hits. Each hit that gets through steals 1 Conviction. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1877@f06fcd50 QUICK_CLAWS.text -->

*(move)*

- Into the Dark <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1881@f06fcd50 INTO_THE_DARK.name -->
- WARD 8. If you do not hit it this turn, its next attack gains +3. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1882@f06fcd50 INTO_THE_DARK.text -->

*(move)*

- Stagnant <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1886@f06fcd50 STAGNANT.name -->

*(move)*

- Drag Under <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1891@f06fcd50 DRAG_UNDER.name -->
- Next turn you can play at most 2 cards. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1892@f06fcd50 DRAG_UNDER.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

It crouches in the ditch and watches the shuttered houses. The town would feed it a stranger before it let it starve. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2090@f06fcd50 BilgeStalker.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

It goes down in the bilge water. Nobody behind the shutters opens one to look. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2091@f06fcd50 BilgeStalker.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

It breaks open on the road and black water runs out of it, the water from the bottoms of hulls, where no light ever came. The road takes it as it takes the rain. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2124@f06fcd50 BilgeStalker.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

It lies down in the ditch it hunted from, facing the far bank and the smoke it took for cooking. It goes on facing that way after. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2125@f06fcd50 BilgeStalker.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A light blow fells it. It came up out of the dark of a hull to hunt the open road, and the open road was the end of it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2126@f06fcd50 BilgeStalker.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

It drags you into the ditch below the shuttered houses and eats. Up the hill a shutter opens a hand's width, and somebody sees, and the shutter closes. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2129@f06fcd50 BilgeStalker.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

It is patient and you are not. It follows you down the road nip by nip, until you sit down in sight of the chain and do not get up. You were nearly across. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2130@f06fcd50 BilgeStalker.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

A small bite at the heel, hardly worth the binding. You bind it with a strip of sailcloth from the ditch and walk on, and by evening you are slow, and it is not. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2131@f06fcd50 BilgeStalker.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Bilge-Stalker <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2101@f06fcd50 BilgeStalker.journalEntry.title -->

It began in the black water that lies in the bottom of a wreck, where no light comes and the drowned settle. The town drags its wrecks above the tide line to break them for timber, and for a season it lived in one such hull and ate what the breakers left. Then the wrecks grew poor and the breakers left nothing. It came out hungry onto the roads. It goes toward the chained bridge for the smoke on the far bank, which it takes for cooking. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2103@f06fcd50 BilgeStalker.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Bilge-Stalker <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2112@f06fcd50 BilgeStalker.mercyEntry.title -->

Spared, it crouched at the roadside and did not run. Close to, it is smaller than it seems in the leap, and its ribs go quick under the skin. It ate from the ditch, grass and a beetle and a strip of sailcloth, and watched the shuttered houses below with one round eye. Once a shutter opened a hand's width and a bowl was set out on the sill and the shutter closed. It did not go to the bowl. It has learned what the town puts out, and for whom. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2114@f06fcd50 BilgeStalker.mercyEntry.body -->

### The Cave Choir <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1295@f06fcd50 CaveChoir.name -->

*(elite; Breakwater, Sea cave: one of Cave Choir, Tithe-Collector or Saltwick Swarm, drawn at random with equal odds)*

*(description; shown in the Foes ledger once you have met it)*

The sea took them as they rowed home from the chapel on the cliff, the whole congregation in one boat in one squall. Under the cliff they hold the service still. The town has learned not to hear the hymn.<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1297@f06fcd50 CaveChoir.description -->

*(move; also used by Curfew-Ringer)*

- Hush <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:216@f06fcd50 HUSH.name -->

*(move)*

- Hymn <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:311@f06fcd50 HYMN.name -->
- 3 damage, 2 hits. +1 VERSE. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:312@f06fcd50 HYMN.text -->

*(move)*

- The Pews <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:316@f06fcd50 THE_PEWS.name -->

*(move)*

- Crescendo <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:321@f06fcd50 CRESCENDO.name -->
- One hit of 2 damage per VERSE. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:322@f06fcd50 CRESCENDO.text -->

*(move)*

- Sea-Water Psalm <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:326@f06fcd50 SEA_WATER_PSALM.name -->
- 2 BARNACLE Curses into your hand. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:327@f06fcd50 SEA_WATER_PSALM.text -->

*(move)*

- Antiphon <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:331@f06fcd50 ANTIPHON.name -->
- Answers your last turn. If you attacked, The Pews. If you guarded, a Hymn worth +2 VERSE. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:332@f06fcd50 ANTIPHON.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

They fall silent and let you go, and take up the hymn again behind you. They were taught it well, and they were taught nothing else. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1349@f06fcd50 CaveChoir.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

The two who led the singing go last, holding the church keys out to you as though you were the warden come to take them back. Not one of them could swim. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1350@f06fcd50 CaveChoir.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

The voices break off in the middle of a verse and the drowned go down among the rocks like hymnals dropped along a pew. The priest who taught them that verse was paid to teach it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1353@f06fcd50 CaveChoir.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

The hymn thins to two voices and then to none. Up on the cliff the chapel still faces the keep, where it was turned to face, and its door is shut on the sea side. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1354@f06fcd50 CaveChoir.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A small blow, and the hymn stops. The priest was paid to turn the altar and paid to teach the new words, and they paid for both with the whole boat. Nobody else paid anything. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1355@f06fcd50 CaveChoir.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

They close over you in the dark and sing you under, the new hymn, every word of it. You cannot swim either. Hardly anyone on this coast can. It was thought ill luck to learn. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1358@f06fcd50 CaveChoir.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

Verse by verse they wear you down until you breathe in time with them. By the last verse you know the words. You will sing them at the next service, for the lord beneath the keep. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1359@f06fcd50 CaveChoir.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One low note, and you go down among them on the wet stone. Someone presses a brass flower into your hand, as though you had rowed home from the altar with it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1360@f06fcd50 CaveChoir.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

The Cave Choir <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1326@f06fcd50 CaveChoir.journalEntry.title -->

In the year the chapel was turned to face the keep the shore folk went to worship by water, for the cliff road was long. On the first feast after the turning they rowed home together in one boat, singing the new hymn the paid priest had taught them, a hymn to the lord beneath the keep. The squall came off the land. Not one of them could swim, it being thought ill luck on this coast to learn. They took the new hymn down with them and they have it yet. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1328@f06fcd50 CaveChoir.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

The Cave Choir <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1337@f06fcd50 CaveChoir.mercyEntry.title -->

Spared, the two who led the singing fell silent, and the voices behind them in the dark fell silent one by one. They held out what they had carried home from the altar, a brass flower and a ring of church keys, as though the boat were just come in and the warden must take them back. No warden came. They set the things down on the wet stone. Then they sang the old hymn, the one to the rising sun, and they could not remember all of it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1339@f06fcd50 CaveChoir.mercyEntry.body -->

### The Tithe-Collector <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1221@f06fcd50 TitheCollector.name -->

*(elite; Breakwater, Sea cave: one of Cave Choir, Tithe-Collector or Saltwick Swarm, drawn at random with equal odds)*

*(description; shown in the Foes ledger once you have met it)*

Every light on this coast is owed for, and someone must call to collect. He was a clerk of the town's book once. He went down into this cave to make a count come right, and he is counting yet.<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1223@f06fcd50 TitheCollector.description -->

*(move)*

- Ledger Shield <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:292@f06fcd50 LEDGER_SHIELD.name -->
- WARD equal to twice your Conviction. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:293@f06fcd50 LEDGER_SHIELD.text -->

*(move)*

- Lien <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:297@f06fcd50 LIEN.name -->
- A Lien (a BARNACLE Curse) goes into your hand. His attacks gain +2 for each Lien in your hand. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:298@f06fcd50 LIEN.text -->

*(move)*

- Seize Goods <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:302@f06fcd50 SEIZE_GOODS.name -->
- 5 damage. Takes the top card of your discard until he dies. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:303@f06fcd50 SEIZE_GOODS.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

He waits in the wet to be paid, and nothing comes, and he goes on waiting. The cave fills and empties around him as it did before there was a town to owe. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1276@f06fcd50 TitheCollector.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

He goes without a sound, the way a sum closes. Once he made the count come right with his own mark, and you have only finished the work for him. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1277@f06fcd50 TitheCollector.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

He goes down on the cave floor and the tide fills the hollow where he fell. Water has come into this cave twice a day since before anyone kept a count of anything. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1280@f06fcd50 TitheCollector.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

He sits back against the cave wall with one hand inside his robe, over something folded small. The sea goes in and out at the cave mouth. It owes no one. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1281@f06fcd50 TitheCollector.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

So small a blow, after so long a sum. He goes down as a clerk sets down his pen at the end of the day, and the cave has no one to hand the page to. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1282@f06fcd50 TitheCollector.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

He writes you onto the page where the drowned go, in a hand that does not shake, and still the count does not come right. He will be down here until it does. He blots the line. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1285@f06fcd50 TitheCollector.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

He takes you a little at a time, a due here and a due there, as the town takes from each house. When nothing is left to take he marks you paid. It is the only kindness in him. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1286@f06fcd50 TitheCollector.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One small sum, and you are under. He bends and goes through your pockets with a clerk's care, and finds nothing, and writes that down too. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1287@f06fcd50 TitheCollector.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

The Tithe-Collector <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1253@f06fcd50 TitheCollector.journalEntry.title -->

He was a clerk on the hulk where the town keeps its book, and his was the hand that kept the column headed tithe. After each wreck he counted the drowned onto the page and saw them rowed by night to the sea door. One winter the count came short by one and the due could not be made. The council sent him down to the sea cave to find what the tide had hidden. He did not come up. Another hand keeps the column now, but the collecting is still his. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1255@f06fcd50 TitheCollector.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

The Tithe-Collector <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1264@f06fcd50 TitheCollector.mercyEntry.title -->

Spared, he stood and waited to be paid. It is the one thing left in him that knows how to wait. When nothing came he reached into his robe and drew out a page, folded small and gone brown, and held it out. It was the column for the winter he went down, in his own hand. The last line was not a name. It was the one owed, and beside it the mark of who owed it, and the mark was his. He had counted himself in to make the number. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1266@f06fcd50 TitheCollector.mercyEntry.body -->

### Saltwick Swarm <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1900@f06fcd50 SaltwickSwarm.name -->

*(elite; Breakwater, Sea cave: one of Cave Choir, Tithe-Collector or Saltwick Swarm, drawn at random with equal odds)*

*(description; shown in the Foes ledger once you have met it)*

The cold glow in the cove weed, risen off the water. Fishermen once set their pots by it on nights the harbour showed no lamp. The cove took the pots and the men in a winter of storms. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1902@f06fcd50 SaltwickSwarm.description -->

*(move)*

- Many Stings <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1805@f06fcd50 MANY_STINGS.name -->
- 1 damage, 5 hits. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1806@f06fcd50 MANY_STINGS.text -->

*(move)*

- Drift Apart <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1810@f06fcd50 DRIFT_APART.name -->
- WARD 8. UNBROKEN: SHOCK 1. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1811@f06fcd50 DRIFT_APART.text -->

*(move)*

- Static Bloom <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1815@f06fcd50 STATIC_BLOOM.name -->

*(move)*

- Drown in Light <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1820@f06fcd50 DROWN_IN_LIGHT.name -->
- 3 damage per card in your hand, then TANGLE 2. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1821@f06fcd50 DROWN_IN_LIGHT.text -->

*(move)*

- The Whole Bloom <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1825@f06fcd50 THE_WHOLE_BLOOM.name -->
- DEAL 2, once per card in your discard. No minimum. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1826@f06fcd50 THE_WHOLE_BLOOM.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

The five draw apart and hang over the still water where bow lanterns would hang. They keep watch for five boats the town never sent anyone out to look for. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1941@f06fcd50 SaltwickSwarm.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

You put out the five one by one, and no light keeps the places of the men now. A cork float from somebody's pot knocks against the rocks in the dark. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1942@f06fcd50 SaltwickSwarm.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

You beat the five down into the weed until the cove is black. The men who followed it had a better light once. A man in the keep bought it, and sits by it where no boat can see. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1945@f06fcd50 SaltwickSwarm.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

The lights sink into the weed one after another, in the order the boats went out. By spring the town had let their moorings to other men. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1946@f06fcd50 SaltwickSwarm.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

It takes so little. A touch, and the last of the five goes out. The council let a greater light go with a show of hands. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1947@f06fcd50 SaltwickSwarm.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

You follow the five out past the safe water as the shore men did. By their light you see your own shadow on the swell and you look at it, as they did, and not at the rocks. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1950@f06fcd50 SaltwickSwarm.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

The stings come and come, each no worse than nettle, and you are a long time going under. The five gather at the height of a man's chest and keep your place now, with the others. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1951@f06fcd50 SaltwickSwarm.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One small sting, cold, at the wrist. You put your hand in the water to ease it and the water is colder, and you do not take the hand out again. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1952@f06fcd50 SaltwickSwarm.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Saltwick Swarm <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1918@f06fcd50 SaltwickSwarm.journalEntry.title -->

While the lamp burned on the head no one looked twice at the glow in the cove, for there was a better light to look by. After the sale the shore fishermen learned to read the weed instead, and where it burned brightest the lobster crowded, and for one season they did well by it. The next season the glow rose off the water and drifted, and the men followed it out past where the cove is safe. By its light each man saw his own shadow on the water. They looked at that and not at the rocks. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1920@f06fcd50 SaltwickSwarm.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Saltwick Swarm <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1929@f06fcd50 SaltwickSwarm.mercyEntry.title -->

Spared, the five drew apart and hung over the still water at the height of a man's chest, each where a lantern would hang at the bow of a boat. Five boats went out from the cove that winter and none came in. The lights keep the places, bow and bow and bow, and go out on the ebb in their order and come in again on the flood. They have never set a pot. They do not know the boats are gone. They only know where the light should be. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1931@f06fcd50 SaltwickSwarm.mercyEntry.body -->

### The Glass-Boy <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1513@f06fcd50 Lamplighter.name -->

*(elite; Breakwater, Lighthouse path: one of Lamplighter or Wrecker, drawn at random with equal odds)*

*(description; shown in the Foes ledger once you have met it)*

He climbs the lighthouse path each night with a lantern, as though the tower were lit and he were late to it. He swept the lamp room before the lamp was sold, and the winters since have taken all of him but the habit.<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1515@f06fcd50 Lamplighter.description -->

*(move)*

- Wick-Lash <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:395@f06fcd50 WICK_LASH.name -->
- 6 damage. If Lit, INFERNO 2 on you. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:396@f06fcd50 WICK_LASH.text -->

*(move)*

- Shutter <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:400@f06fcd50 SHUTTER.name -->
- Goes Dark, WARD 12. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:401@f06fcd50 SHUTTER.text -->

*(move)*

- Glare <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:405@f06fcd50 GLARE.name -->
- VULNERABLE 25% for 1 turn. Lit only. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:406@f06fcd50 GLARE.text -->

*(move)*

- Wick-Lash <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:410@f06fcd50 WICK_LASH_2.name -->
- 6 damage, +3 while Dark. If Lit, INFERNO 2 on you. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:411@f06fcd50 WICK_LASH_2.text -->

*(move)*

- Shutter <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:415@f06fcd50 SHUTTER_2.name -->
- WARD 12. Goes Dark every other time, and Lit the time between. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:416@f06fcd50 SHUTTER_2.text -->

*(move)*

- Wick-Lash <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:421@f06fcd50 WICK_LASH_3.name -->
- 9 damage, +3 while Dark. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:422@f06fcd50 WICK_LASH_3.text -->

*(move)*

- Shutter <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:426@f06fcd50 SHUTTER_3.name -->
- WARD 12. The lamp stays out. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:427@f06fcd50 SHUTTER_3.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

He goes on up the path with his lantern, late to a dark tower whose glass still wants sweeping. The warden passes him on the stair each dusk and does not look up. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1565@f06fcd50 Lamplighter.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

You finish him and the lantern goes over, and out of his coat spill the receipts, a week to each, for flame carried up to a lamp that was gone. The wind takes them down the cliff. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1566@f06fcd50 Lamplighter.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

He goes down on the path and the lantern rolls to the edge and stops there, still lit. Above you the tower stands as it has always stood, a long dark shape against the dark. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1569@f06fcd50 Lamplighter.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

He sits on the step with the lantern between his knees and looks up the path. The tower is dark. It is no darker tonight than any night since the lamp came down the stair. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1570@f06fcd50 Lamplighter.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A small blow is enough. He stands aside for it, as he once stood aside on the stair, and lets it by. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1571@f06fcd50 Lamplighter.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

He stands aside on the path to let you fall, as he stood aside on the stair to let the lamp go by. He did not ask where it was going. He does not ask after you either. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1574@f06fcd50 Lamplighter.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

All the way up the path he wears at you, patient as a boy with a broom. By the top step there is little left of you, and he sweeps it aside as he swept the stair. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1575@f06fcd50 Lamplighter.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

A small flame, bought in the town, and it is enough. You go down on the loose step near the top. He holds the lantern over you a moment, as if to see who it was. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1576@f06fcd50 Lamplighter.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

The Glass-Boy <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1543@f06fcd50 Lamplighter.journalEntry.title -->

He came to the tower as a boy to sweep and was never more than that. The lamp wanted no oil and no trimming, so the work was all in the glass and the stair, and he did both and was glad of them. He was on the stair the evening the lamp went down past him on a short chain, in a paid man's fist. He stood aside to let it by. He did not think to ask where it was going. He has never forgiven himself for standing aside, and so he climbs. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1545@f06fcd50 Lamplighter.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

The Glass-Boy <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1554@f06fcd50 Lamplighter.mercyEntry.title -->

Spared, he held up his lantern to see who had let him go, as he held it up on the stair for the men going by. The flame in it is a common flame, bought in the town, and he pays for it every week, as every light on this coast is paid for. He has paid since the night of the sale and kept every receipt in his coat. Then he turned and went on up the path, late, and careful of the loose step near the top. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1556@f06fcd50 Lamplighter.mercyEntry.body -->

### The Wrecker <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1584@f06fcd50 Wrecker.name -->

*(elite; Breakwater, Lighthouse path: one of Lamplighter or Wrecker, drawn at random with equal odds)*

*(description; shown in the Foes ledger once you have met it)*

The town has lived on what the rocks bring in for longer than it has had a name. Out on the lighthouse path that living has taken a shape of its own, and it walks the cliff and watches the sea for sails.<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1586@f06fcd50 Wrecker.description -->

*(move)*

- Wrecker's Bait <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:432@f06fcd50 WRECKERS_BAIT.name -->
- Reads your turn end. With GUARD up it takes WARD 14. Without, 12 damage. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:433@f06fcd50 WRECKERS_BAIT.text -->

*(move)*

- Cudgel <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:437@f06fcd50 CUDGEL.name -->
- 7 damage. If it gets through your GUARD, BARNACLE. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:438@f06fcd50 CUDGEL.text -->

*(move)*

- Rope <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:442@f06fcd50 ROPE.name -->

*(move)*

- Salvage Hook <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:447@f06fcd50 SALVAGE_HOOK.name -->
- 6 damage and steals a banked die. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:448@f06fcd50 SALVAGE_HOOK.text -->

*(move)*

- Cudgel <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:452@f06fcd50 CUDGEL_3.name -->
- 10 damage. If it gets through your GUARD, BARNACLE. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:453@f06fcd50 CUDGEL_3.text -->

*(move)*

- Salvage Hook <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:457@f06fcd50 SALVAGE_HOOK_3.name -->
- 9 damage and steals a banked die. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:458@f06fcd50 SALVAGE_HOOK_3.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

It turns back to the sea and keeps its watch. Tomorrow the town will divide whatever comes in by household, as it always has, and thank no one. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1637@f06fcd50 Wrecker.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

You finish it at the cliff edge, and the low sound the wind made in it stops, a sound like a name no one in the town remembers. Below, a shutter stays closed. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1638@f06fcd50 Wrecker.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

It comes apart at the cliff edge like a lantern let fall, and the wind goes on through where it stood. In the morning the town goes down to the rocks regardless, and every house takes its share. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1641@f06fcd50 Wrecker.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

It sinks down at the cliff edge with its face still to the sea. Every house in the town made a little of it, and not one house comes up the path to look. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1642@f06fcd50 Wrecker.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A small blow empties it. There was little in it but what the town put there. The dark does its work now, and the town sleeps through the storms and counts the shares at breakfast. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1643@f06fcd50 Wrecker.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

It brings you in on the rocks as it brought in every sail, and by morning the town is down on the shingle with its sacks. Someone takes your boots. Someone is glad. It is a poor year. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1646@f06fcd50 Wrecker.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

Storm after storm it worked the cliff for this, and it works you the same way, without hurry, until nothing of you is left standing. Then it turns its face back to the sea. It has no other. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1647@f06fcd50 Wrecker.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

A little push at the cliff edge is all it takes. You go down to the rocks the town has lived on, and in the morning a child is sent down first, for the boots. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1648@f06fcd50 Wrecker.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

The Wrecker <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1614@f06fcd50 Wrecker.journalEntry.title -->

No one man made it. It was made a little at a time, by every family that went out on the cliff with a lantern on a night of storm and waited, and by every hand that was glad in the morning. The want of it gathered there as rain gathers in a hollow. When the lamp was sold the town needed no lanterns on the cliff, for the dark did the work. The want was left standing with nothing to hold. It took the shape of the one who held the lantern, and kept the shape, and left out the man. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1616@f06fcd50 Wrecker.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

The Wrecker <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1625@f06fcd50 Wrecker.mercyEntry.title -->

Spared, it did not go, for it was made for no road. It stood at the cliff edge with its face to the sea and the hollow in it where a man should be, and the wind came through that hollow with a low sound like a name called across water. Down in the town a shutter opened. Someone looked up at the cliff a long moment, as their grandfather did on nights of storm, and then the shutter closed. It waits for that, every night. It is all the thanks it was ever given. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1627@f06fcd50 Wrecker.mercyEntry.body -->

### The Wreckmaster <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1960@f06fcd50 Wreckmaster.name -->

*(elite; Breakwater, Keep causeway: one of Wreckmaster or Tide-Gate, drawn at random with equal odds)*

*(description; shown in the Foes ledger once you have met it)*

The sea gives back what it takes, and not as it took it. He came ashore on the keep causeway with his orders still in him. He stands among the offerings on the tide line as though they were left for him. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1962@f06fcd50 Wreckmaster.description -->

*(move)*

- Sabre and Pistol <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1778@f06fcd50 SABRE_AND_PISTOL.name -->
- 7 damage, +4 if you played 3+ cards this turn. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1779@f06fcd50 SABRE_AND_PISTOL.text -->

*(move)*

- Riposte <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1783@f06fcd50 RIPOSTE.name -->
- WARD 10. UNBROKEN: DEAL 4 twice. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1784@f06fcd50 RIPOSTE.text -->

*(move)*

- Press-Ganged <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1788@f06fcd50 PRESS_GANGED.name -->
- Steals one banked die. With none banked: TANGLE 2. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1789@f06fcd50 PRESS_GANGED.text -->

*(move)*

- Reload Under Fire <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1793@f06fcd50 RELOAD_UNDER_FIRE.name -->
- TANGLE 3 and 2 BARNACLE. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1794@f06fcd50 RELOAD_UNDER_FIRE.text -->

*(move)*

- Take the Colours <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1798@f06fcd50 TAKE_THE_COLOURS.name -->
- Takes up to 4 Conviction, WARD 4 per Conviction taken. BARNACLE 1. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1799@f06fcd50 TAKE_THE_COLOURS.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

He lowers the sabre and makes his report to the keep in signals, arm out and arm across. Up on the causeway road a family has come down to watch, as they do most tides, and the children copy him. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2001@f06fcd50 Wreckmaster.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

You finish him on the causeway with his report half made, his arm still out. Inland a woman still lays his place at table, because he wrote that he would make harbour by the third night. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2002@f06fcd50 Wreckmaster.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

You cut him down among the offerings with the sabre still in his fist. Up on the causeway road the family that comes down most tides to watch him goes home early, and complains of it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2005@f06fcd50 Wreckmaster.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

He goes down on the causeway at the full of the tide, the hour he struck. On the head the warden writes, as he writes every night, that the light burned, and a ship is steering for it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2006@f06fcd50 Wreckmaster.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A small blow ends him. He made the harbour by the third night as ordered, and the town had him in its book by the fourth, in the column for the tithe, beneath his own cargo. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2007@f06fcd50 Wreckmaster.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

He runs you through on the causeway and leaves you among the offerings on the tide line. You came here steering by a light as he did, and you made harbour as he did. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2010@f06fcd50 Wreckmaster.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

He fights by the drill, sabre then pistol then sabre, and he does not tire, for the sea took that out of him. You do. At the last you kneel on the wet stones and he salutes. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2011@f06fcd50 Wreckmaster.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

A last shot from the pistol, small, at the shoulder. You sit down among the offerings to rest. Someone left a cup of milk there for the lord in the keep, and the salt has got into it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:2012@f06fcd50 Wreckmaster.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

The Wreckmaster <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1978@f06fcd50 Wreckmaster.journalEntry.title -->

He was master of a strange ship, one of those that still steer for a light on this head because the charts inland say it burns. His orders were to make the harbour by the third night, and he made it, on the rocks under the tower at the full of the tide. The town had his cargo in by morning, as the custom is, and his men after, and him last. He went by night to the sea door with the rest of the tithe. The sea door gave him back. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1980@f06fcd50 Wreckmaster.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

The Wreckmaster <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1989@f06fcd50 Wreckmaster.mercyEntry.title -->

Spared, he lowered the sabre and stood straight on the causeway, as a master stands when the owners come aboard. Then he made his report. He gave it without a voice, in the old way of signals, the arm out and the arm across, and it told the course he held and the light he saw and the hour he struck. He has made that report to the keep every tide since. No one in the keep has ever sent down an answer, and he does not know he is dismissed. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1991@f06fcd50 Wreckmaster.mercyEntry.body -->

### The Half-Taken <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1442@f06fcd50 TideGate.name -->

*(elite; Breakwater, Keep causeway: one of Wreckmaster or Tide-Gate, drawn at random with equal odds)*

*(description; shown in the Foes ledger once you have met it)*

He was left on the tide line as an offering for the one in the keep, and the sea came for him and took only half. It comes back each tide for the rest. He waits on the causeway to be finished.<!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1444@f06fcd50 TideGate.description -->

*(move)*

- Wash Over <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:366@f06fcd50 WASH_OVER.name -->
- 4 damage + TIDE. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:367@f06fcd50 WASH_OVER.text -->

*(move)*

- Sluice <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:371@f06fcd50 SLUICE.name -->
- WARD 3 per TIDE. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:372@f06fcd50 SLUICE.text -->

*(move)*

- Undertow <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:376@f06fcd50 GATE_UNDERTOW.name -->
- SEIZED on 1 die. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:377@f06fcd50 GATE_UNDERTOW.text -->

*(move)*

- Wash Over <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:381@f06fcd50 WASH_OVER_HIGH.name -->
- 4 damage + TIDE. Hits twice at TIDE 4+. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:382@f06fcd50 WASH_OVER_HIGH.text -->

*(move)*

- Wash Over <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:386@f06fcd50 WASH_OVER_FLOOD.name -->
- 4 damage + TIDE. Hits twice at TIDE 4+. TIDE now rises 2 a turn. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:387@f06fcd50 WASH_OVER_FLOOD.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

You leave him the other half. He looks along the causeway to the town and then to the keep, and no one tells him which. He goes toward the keep. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1494@f06fcd50 TideGate.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

You finish him and he thanks you, as he thanked no one before, and the tide comes in over the loaves and takes the rest. No one goes up to tell the house that drew the lot. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1495@f06fcd50 TideGate.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

You finish what the sea began, and he does not lift a hand against it. In the town his father's door is shut, and the set of spoons on the shelf is one short. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1498@f06fcd50 TideGate.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

He goes down among the loaves and the spoons where his father set him, and the tide comes in past his waist and does not stop there this time. He was told to wait. He waited. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1499@f06fcd50 TideGate.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

So little is left of him that the smallest blow will do. His father walked him out here at the ebb, told him to wait and went home. Someone has come for him at last. It is you. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1500@f06fcd50 TideGate.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

He bears you down at the tide line among the loaves and the spoons and keeps you there for the sea, as he was set there for it. The water takes half of you. It will be back. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1503@f06fcd50 TideGate.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

Tide after tide he wears at you, patient as a son told to wait. By the last ebb you lie where his father set him down. No one walks out from the town to see. No one ever did. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1504@f06fcd50 TideGate.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

A small wave, no higher than your waist, and you go down among the offerings. He looks at you as his father looked at him once, before turning for home. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1505@f06fcd50 TideGate.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

The Half-Taken <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1472@f06fcd50 TideGate.journalEntry.title -->

He was a fisherman's grown son with no boat of his own and a debt on his father's. In a lean year, when the due to the keep fell short, the council drew lots for what the town would leave on the causeway, and the lot falls by household and not by name. His father drew it. His father walked him out at the ebb and set him down among the loaves and the spoons and told him to wait, and went home. He waited. The tide came in to his waist and went out again, and took what it took. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1474@f06fcd50 TideGate.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

The Half-Taken <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1483@f06fcd50 TideGate.mercyEntry.title -->

Spared, he thanked no one. He asked, in the plain voice of a young man who has been patient a long while, whether it would be the next tide. No answer came. He turned on his staff and looked along the causeway toward the town, where his father's house still stands and the lots are still drawn. Then he looked at the keep itself. He chose the keep. It was the first time in his life anyone had let him choose. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1485@f06fcd50 TideGate.mercyEntry.body -->

### The Saint Beneath <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1695@f06fcd50 SaintBeneath.name -->

*(boss; Breakwater, Sea keep, past the keep gate, which opens when the key is turned in)*

*(description; shown in the Foes ledger once you have met it)*

He bought the harbour's lamp and sat down beside it to keep it safe. Thirty years have done to him what the sea does to anything left in it. The town still prays to him. They no longer remember his name, and neither does he. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1697@f06fcd50 SaintBeneath.description -->

*(phase 2 entry, when its VITAE falls to 75%)*

THE SEA REMEMBERS HIM <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1712@f06fcd50 SaintBeneath.phases.entry.name -->

The tide comes up through the floor at his call, as it came for everything he was given. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1712@f06fcd50 SaintBeneath.phases.entry.text -->

*(phase 3 entry, when its VITAE falls to 50%)*

THE ROWS STIR <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1722@f06fcd50 SaintBeneath.phases.entry.name -->

The drowned he kept laid out in rows turn their faces toward you. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1722@f06fcd50 SaintBeneath.phases.entry.text -->

*(phase 4 entry, when its VITAE falls to 25%)*

WHAT HE BOUGHT <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1732@f06fcd50 SaintBeneath.phases.entry.name -->

He bought the light to keep it safe. He will not let it go, and he takes you down with it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1732@f06fcd50 SaintBeneath.phases.entry.text -->

*(move)*

- Communion <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1672@f06fcd50 COMMUNION.name -->
- 2 damage per Curse in your hand, deck and discard. With none, a BARNACLE Curse goes into your hand instead. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1673@f06fcd50 COMMUNION.text -->

*(move)*

- The Faithful Gather <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1679@f06fcd50 THE_FAITHFUL_GATHER.name -->
- MEND 10 and it SCOURs one status off itself. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1680@f06fcd50 THE_FAITHFUL_GATHER.text -->

*(move)*

- Hear Me <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1686@f06fcd50 HEAR_ME.name -->
- SEIZED: your heart and mind dice sit out your next roll. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1687@f06fcd50 HEAR_ME.text -->

*(on victory, only if no spare or finish was answered (a boss never asks the mercy check): shown when the felling hit does 20 or more damage)*

He comes down across the rows of his drowned and lies among them as one of them. The lamp burns on at his side, and nothing in its light has a shadow, not the rows and not him. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1760@f06fcd50 SaintBeneath.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered (a boss never asks the mercy check): shown when the felling hit does 10 to 19 damage)*

He sinks down where he sat beside it, eyes shut. You lift the light from the floor, and the room with no window goes dark around him. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1761@f06fcd50 SaintBeneath.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered (a boss never asks the mercy check): shown when the felling hit does under 10 damage)*

So small a blow, after thirty years. He bought the light to keep it safe, and he kept it safe, and a stranger carries it up the stair in one hand. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1762@f06fcd50 SaintBeneath.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

You came down here to stand in the light and be seen. He lays you out among his drowned and looks upon you with his eyes open, the first thing he has looked at in thirty years. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1765@f06fcd50 SaintBeneath.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

It is a long time in the light. The tide comes up through the floor and goes down, and your strength goes with it, a little each ebb, until you sit down beside the lamp as he did. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1766@f06fcd50 SaintBeneath.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

A small cold at the end, the sea come up to the ankle. You look down for your shadow out of old habit. There is the floor, and the light upon it, and your two feet. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1767@f06fcd50 SaintBeneath.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

The Saint Beneath <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1744@f06fcd50 SaintBeneath.journalEntry.title -->

He was lord of the sea keep and no worse than the lords before him. When the council of the town came to sell the lamp from the tower he paid what they asked. He had it carried across the causeway at the ebb and set on the floor of a room with no window, and he sat down beside it to see what a man looked like who cast no shadow. He did not get up. The light took the edges from him year by year. It took his hands first and then his name, and it lengthened him and paled him and set scale upon him as the sea does with what it is given. The town fed him its drowned through the sea door and he kept each one whole, laid out in rows, and looked upon them with his eyes shut. They called him a saint because the ships still came. He never asked for anything. He never refused anything either. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1746@f06fcd50 SaintBeneath.journalEntry.body -->

### Float-Eye <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:472@f06fcd50 FloatEye.name -->

*(normal foe; Charcoal Wood: nodes cw-5, cw-7, cw-10, cw-16, cw-19; Beacon Crags: bc-2, bc-10, bc-11, bc-13; Lantern Deep: ld-3, ld-5, ld-11, ld-12, ld-13)*

*(description; shown in the Foes ledger once you have met it)*

A lone eye adrift at the height of a face. It turns to any flame you carry and will not turn from it. Lights are few now and every one is owed for, and it means to miss none of them. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:474@f06fcd50 FloatEye.description -->

*(move)*

- Long Look <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:50@f06fcd50 LONG_LOOK.name -->
- 6 damage, +2 for each card you leave unplayed in your hand. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:51@f06fcd50 LONG_LOOK.text -->

*(move)*

- Afterimage <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:55@f06fcd50 AFTERIMAGE.name -->
- 5 damage. If your GUARD blocks all of it, the eye copies your GUARD as its own WARD. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:56@f06fcd50 AFTERIMAGE.text -->

*(move)*

- Shut Lid <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:60@f06fcd50 SHUT_LID.name -->
- WARD 8. While shut it cannot see: the next status you put on it lasts 1 turn longer. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:61@f06fcd50 SHUT_LID.text -->

*(move)*

- Stare <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:65@f06fcd50 STARE.name -->
- You are VULNERABLE 25% for 1 turn. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:66@f06fcd50 STARE.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

It turns from your flame to your face and holds there a moment. Then it drifts back into the dark, looking. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:482@f06fcd50 FloatEye.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

It drops and lies open, still turned to the flame you carry. It never once looked at your face. It would have, given time. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:483@f06fcd50 FloatEye.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

The eye goes like a struck lamp glass, and the dark it was watching comes in over the place where it hung. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:503@f06fcd50 FloatEye.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

The lid comes down at last. It hangs a moment longer, shut, and then it sinks to the ground and lies there. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:504@f06fcd50 FloatEye.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

So small a blow, and it saw it coming the whole way. Watching was all it was ever for. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:505@f06fcd50 FloatEye.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

It sees the opening before you do. You fall where it can watch you, and it watches, and that is all the witness you are given. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:508@f06fcd50 FloatEye.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

It does not tire and you do. You came all this way to be seen, and at the end the one thing looking at you cannot forgive anything. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:509@f06fcd50 FloatEye.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

A glancing touch, no more, and you go down. It lowers itself to look at your face and not your flame. The flame lies by your hand, still lit. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:510@f06fcd50 FloatEye.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Float-Eye <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:516@f06fcd50 FloatEye.journalEntry.title -->

Under the Lamp no one kept a watch, for there was nothing a watchman could see that the light had not seen before him. When it was lowered and cut up and sold, the seeing went out of the land with it. The eyes came after. No one asked from where. They gathered wherever a light was kept and turned to it and would not look away, and they wanted no wage and no sleep. Those who had paid for a piece of the Lamp were quick to see the use in that. They set the eyes along the roads and the stairs and over the lamps of those who owed, and the eyes kept watch for them. Nothing has looked at the eyes since the Lamp came down. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:518@f06fcd50 FloatEye.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Float-Eye <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:529@f06fcd50 FloatEye.mercyEntry.title -->

Spared, it did not follow the flame. For the first time since it came into the world it turned from a light to a face, and held there, and the face did not turn away. The lid came down halfway, slow, as on an eye near to sleep, and opened again. Whatever it had been before, something had looked back at it once, and it seemed to remember the shape of that. No one else was there to see it. Then it drifted off into the dark at the height it always kept, which is the height of a man standing. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:531@f06fcd50 FloatEye.mercyEntry.body -->

### Green Jelly <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:543@f06fcd50 GreenJelly.name -->

*(elite; Charcoal Wood: node cw-12; Beacon Crags: bc-8; Lantern Deep: ld-8)*

*(description; shown in the Foes ledger once you have met it)*

A green clot of jelly the size of a cart, clear enough to read through. Things it has eaten hang in it, half gone, still facing the way they faced. It is in no hurry. Neither were they. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:545@f06fcd50 GreenJelly.description -->

*(move)*

- Show You Your Face <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:185@f06fcd50 SHOW_YOU_YOUR_FACE.name -->
- Deals what you dealt it last turn, up to 10. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:186@f06fcd50 SHOW_YOU_YOUR_FACE.text -->

*(move)*

- Settle <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:190@f06fcd50 SETTLE.name -->

*(move)*

- Reflection <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:195@f06fcd50 REFLECTION.name -->
- Copies the last status you put on it back onto you. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:196@f06fcd50 REFLECTION.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

It settles, slow as cooling wax, and lets you go. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:552@f06fcd50 GreenJelly.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

It runs out across the ground and keeps nothing. What it kept is yours now to leave, and you leave it, face down where it fell. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:553@f06fcd50 GreenJelly.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

It parts around the blow and does not close again. What it held comes slowly down through it and lies on the bottom, still facing the way it faced. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:604@f06fcd50 GreenJelly.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

It slackens and spreads and goes thin as water in a dish. The dead in it settle to the bottom one by one, in no hurry. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:605@f06fcd50 GreenJelly.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A small blow, and it gives way all at once, the way a skin gives way on cooling milk. It had held everything else for years. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:606@f06fcd50 GreenJelly.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

It takes you in whole and turns you to face the way you were facing. You were looking back. You stay looking back. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:574@f06fcd50 GreenJelly.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

It takes a little of you with every blow you strike, and keeps it, and shows it to you. At the end there is more of you in it than out. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:575@f06fcd50 GreenJelly.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One small hold more, and you go under. It keeps you whole, as it keeps them all. Your lips stay parted on the thing you came to confess. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:576@f06fcd50 GreenJelly.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Green Jelly <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:582@f06fcd50 GreenJelly.journalEntry.title -->

It lay in the low places before there were graves, a clear thing that settled where water settles and took in whatever came down to it. Under the Lamp it held little, for little then was lost. After the Lamp came down the dead began to come to it, by the spade and by the fall and by the water. It took each one in and kept it whole and left it facing the way it faced when it came, and it let nothing take them after, not root nor rot nor tide. Those who had lost someone learned where to look. They came and stood at the edge and found the face they wanted, near enough to touch. It would not give it back. It does not know how to give. It keeps. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:584@f06fcd50 GreenJelly.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Green Jelly <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:595@f06fcd50 GreenJelly.mercyEntry.title -->

Let go, it drew in upon itself and settled lower in its bed, and the dead in it turned with it, slow, and came to rest facing the way they had faced. Nothing was dropped. Nothing was given up. There was no one at the edge to see it. Near the surface a hand hung open, held out the way a hand is held to be helped up a step, and it kept the hand so. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:597@f06fcd50 GreenJelly.mercyEntry.body -->

### The Death Beholder <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:617@f06fcd50 DeathBeholder.name -->

*(boss; the door fight of Charcoal Wood: node cw-17; Beacon Crags: bc-15; Lantern Deep: ld-16)*

*(description; shown in the Foes ledger once you have met it)*

An eye that outlived its seeing. The sockets are empty, and the gaze comes out of them anyway, heavier for having nothing left to look through. It does not blink. It has nothing left to close. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:619@f06fcd50 DeathBeholder.description -->

*(stage entry, the fight changes when its VITAE falls to 75%)*

EVERY DOOR HE REMEMBERS <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:633@f06fcd50 DeathBeholder.stages.name -->

*(stage entry, the fight changes when its VITAE falls to 50%)*

WHAT HE SAW THROUGH IT <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:638@f06fcd50 DeathBeholder.stages.name -->

*(stage entry, the fight changes when its VITAE falls to 25%)*

WHAT SHUTS, STAYS SHUT <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:643@f06fcd50 DeathBeholder.stages.name -->

*(on victory, only if no spare or finish was answered (a boss never asks the mercy check): shown when the felling hit does 20 or more damage)*

The gaze breaks off like a rope cut under load. What stares out of the sockets now is only the dark, the same dark that is everywhere else. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:669@f06fcd50 DeathBeholder.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered (a boss never asks the mercy check): shown when the felling hit does 10 to 19 damage)*

He settles, and the weight goes out of the gaze. You take up the piece he looked into so long, and you do not look into it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:670@f06fcd50 DeathBeholder.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered (a boss never asks the mercy check): shown when the felling hit does under 10 damage)*

A small blow ends it. He had looked so long at one light that he never saw the hand that came for it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:671@f06fcd50 DeathBeholder.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

The gaze comes down on you with all the weight of what he saw, and you are one more thing it looks at. You came to be seen. You are. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:649@f06fcd50 DeathBeholder.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

Door by door he turns you back, until you are too worn to lift what you came to take. It lies a reach away, and you look at it, as he did. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:650@f06fcd50 DeathBeholder.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

Something small gives out in you and you go down at his door. He does not look. Nothing you are is as bright as what he holds. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:651@f06fcd50 DeathBeholder.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

The Death Beholder <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:657@f06fcd50 DeathBeholder.journalEntry.title -->

Past the river three men held pieces of the Lamp, one buried in a kiln, one carried up a stair, one taken in pledge. A true piece shows what is there and leaves nothing in shadow. It showed each of them what his country stood on, and what he had done to stand there, and none of them could stop looking. Their people paid, as all people pay now, and never saw by it. Year on year the looking took the rest of them, the eyes first and then the men behind them. What was left kept the door. The penitent came through each door in turn and took the piece out of its keeping. The looking went on a while after, at the place where the piece had been. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:659@f06fcd50 DeathBeholder.journalEntry.body -->

### Not placed

#### Gallows Crow <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:679@f06fcd50 GallowsCrow.name -->

*(not placed in the game: no player reads this)*

*(description; shown in the Foes ledger once you have met it)*

It sits the arm of the crossroads gallows, last of a roost that fattened there when the law it served was still remembered. The last rope rotted through. Hunger has made it bold, and it looks at you as its kind looked at the hanged. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:681@f06fcd50 GallowsCrow.description -->

*(move)*

- Peck the Debt <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:71@f06fcd50 PECK_THE_DEBT.name -->
- 3 damage, 2 hits. Each hit that gets through steals 1 Conviction. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:72@f06fcd50 PECK_THE_DEBT.text -->

*(move)*

- Carrion Dive <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:76@f06fcd50 CARRION_DIVE.name -->
- 8 damage. If you are under half VITAE: 12 damage, and the crow MENDs 4. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:77@f06fcd50 CARRION_DIVE.text -->

*(move)*

- Take Wing <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:81@f06fcd50 TAKE_WING.name -->
- WARD 6. If you do not hit it this turn, its next attack gains +3. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:82@f06fcd50 TAKE_WING.text -->

*(move)*

- Shiny Thing <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:86@f06fcd50 SHINY_THING.name -->
- Steals one banked die. With none banked: TANGLE 1. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:87@f06fcd50 SHINY_THING.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

It flies up to the bare arm and settles where the rope was. The winter will finish what you would not. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:689@f06fcd50 GallowsCrow.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

You finish what the winters began. It was the last of its roost, and the arm stands empty over the road, worn smooth in one place where their feet held. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:690@f06fcd50 GallowsCrow.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

The blow takes it off the arm in a burst of black, and the feathers come down over the crossroads for a long time after. There is no one left of its kind to call. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:735@f06fcd50 GallowsCrow.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

It drops to the road and lies there light as a glove. Hunger had done most of the work before you came. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:736@f06fcd50 GallowsCrow.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A small blow, and enough. There was little left in it but feathers and the habit of waiting. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:737@f06fcd50 GallowsCrow.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

You came this road to be seen and forgiven. You lie under the old gallows, and the one eye that comes down to look at you is round and black, and it is only hungry. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:740@f06fcd50 GallowsCrow.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

It takes a little at each pass and you go on paying, as you have paid for everything since you set out. At last you kneel under the arm where the rope hung, and it collects. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:741@f06fcd50 GallowsCrow.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One peck, small as a coin. It is enough. You go down at the foot of the gallows with your hand still out, as though there were something left to pay. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:742@f06fcd50 GallowsCrow.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Gallows Crow <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:712@f06fcd50 GallowsCrow.journalEntry.title -->

Its roost came to the gallows when the gallows was new, and for an age the crossroads fed them. They grew many and loud, and at evening the arm was black with them. Then the law the gallows served went out of use, and no one could say when or why, and the ropes hung empty and greyed in the weather. The roost thinned by winters, the young first and then the old. One spring the last rope rotted through and what hung there came down into the ditch by itself, and the rains carried it off before the bird could reach it. It has not left the arm since. It does not know what else a crow is for. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:714@f06fcd50 GallowsCrow.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Gallows Crow <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:725@f06fcd50 GallowsCrow.mercyEntry.title -->

Spared, it went back up to the arm and walked the length of it to where the knot had been. It worked at the grey stub of rope with its beak, as the old birds taught it to work at a knot until the knot gave. The stub gave nothing. It is a hand of hemp gone hard as horn. The crow works at it each dusk all the same, and no one comes by the crossroads to see it at its work. In the morning there is a little more grey fibre on the road. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:727@f06fcd50 GallowsCrow.mercyEntry.body -->

#### Crane-Hook <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:814@f06fcd50 CraneHook.name -->

*(not placed in the game: no player reads this)*

*(description; shown in the Foes ledger once you have met it)*

An iron crane on the quay, raised to bring the cargo in before any swimmer. It swings of itself now. Its hook goes down into the dark water, and what comes up is what the man at its brake once chose. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:816@f06fcd50 CraneHook.description -->

*(move)*

- Swing <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:113@f06fcd50 SWING.name -->
- 8 damage. Your GUARD counts half against it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:114@f06fcd50 SWING.text -->

*(move)*

- Lock the Brake <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:118@f06fcd50 LOCK_THE_BRAKE.name -->

*(move)*

- Hoist <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:123@f06fcd50 HOIST.name -->
- SEIZED: your body die is lifted out of your next roll. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:124@f06fcd50 HOIST.text -->

*(move)*

- Counterweight <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:130@f06fcd50 counterweight.name -->
- 4 damage now, {later} more next turn unless you deal 10+ to it this turn. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:131@f06fcd50 counterweight.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

The hook swings out over the deep water and dips, and comes back empty. It learned that from the man at the brake. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:824@f06fcd50 CraneHook.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

The jib comes down across the quay and the hook goes slack in the water, where it once dipped a swimmer off. By morning the quay men have rigged it again for cargo. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:825@f06fcd50 CraneHook.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

The jib breaks at the pin and the hook goes into the harbour with all its chain behind it. The town will fish for that iron before it fishes for any man. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:866@f06fcd50 CraneHook.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

The brake catches and holds. The hook hangs still over the dark water, a little out from the quay, where the man at the brake once held it for a swimmer to let go. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:867@f06fcd50 CraneHook.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A light blow, and the iron stops. It was raised to lift what the town could sell, and you were never worth its weight. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:868@f06fcd50 CraneHook.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

The hook takes you under the arm and swings you out over the deep water, and dips once. You let go, as the swimmer did. On the quay the bales are dry. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:871@f06fcd50 CraneHook.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

Swing by swing it weighs you, and each time finds you lighter. At the last it lifts you as easily as a bale, and the town would rather have had the bale. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:872@f06fcd50 CraneHook.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

A small knock from the hook, no more than it gives a cask settling. You sit down on the quay stones, and the hook goes on swinging over you, looking for something worth the lift. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:873@f06fcd50 CraneHook.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Crane-Hook <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:844@f06fcd50 CraneHook.journalEntry.title -->

The town raised it on the quay in a fat year, with iron from inland paid for out of every household's share, so that a wreck's cargo might be ashore in one tide and not in three. A swimmer from one such wreck came in under the quay and took hold of the hook among the bales as it rose. The man at the brake looked to the quay master, and the quay master shook his head. The brake man swung the load out over the deep water and dipped it once, and the swimmer let go. Then he swung it home and set the bales on the stones, and they were dry. The crane has swung of itself since that night. It has never again brought a bale ashore. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:846@f06fcd50 CraneHook.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Crane-Hook <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:857@f06fcd50 CraneHook.mercyEntry.title -->

Let go, the hook went down into the water under the quay and stayed there, and the chain ran out until it was taut. It held so a long while, as a hand holds that has been told to let go and will not. Then it came up. There was nothing on it but weed and a twist of wet cloth gone the colour of the harbour. No one on the quay turned to look. The crane set the cloth down on the stones, carefully, where the bales go. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:859@f06fcd50 CraneHook.mercyEntry.body -->

#### Lamprey-Knot <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:944@f06fcd50 LampreyKnot.name -->

*(not placed in the game: no player reads this)*

*(description; shown in the Foes ledger once you have met it)*

Lampreys knotted round a pile at the harbour steps, where the town ties its drowned to wait for the night row to the keep. The knot has learned the hour of the tying. Children sit on the stair above to watch it feed. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:946@f06fcd50 LampreyKnot.description -->

*(move)*

- Latch <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:157@f06fcd50 LATCH.name -->
- 4 damage and LEECH 2 on you: it heals what you lose. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:158@f06fcd50 LATCH.text -->

*(move)*

- Writhe <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:163@f06fcd50 writhe.name -->
- 2 damage, {hits} hits. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:163@f06fcd50 writhe.text -->

*(move)*

- Knot Up <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:166@f06fcd50 KNOT_UP.name -->
- WARD 5 and MEND 4. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:167@f06fcd50 KNOT_UP.text -->

*(move)*

- Mouthful <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:171@f06fcd50 MOUTHFUL.name -->
- LEECH 3 on you. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:172@f06fcd50 MOUTHFUL.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

It slides off the pile into the black water to wait for dark and the next one made fast there. On the stair above, the children groan and go home. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:954@f06fcd50 LampreyKnot.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

It comes undone mouth by mouth and drifts off the steps in pieces. The pile is bare to the iron. Tonight a household will make its own drowned fast there, and go home, and sleep. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:955@f06fcd50 LampreyKnot.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

You tear it from the pile in one pull and it comes apart across the steps, the mouths still working at the stone. On the stair the children cheer, as they cheer the feeding. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:998@f06fcd50 LampreyKnot.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

It slackens and slides down the pile to the waterline and hangs there. A child on the stair throws a crust at it to see it move, and it does not. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:999@f06fcd50 LampreyKnot.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A small blow loosens it. A whole town fed it every night, and a stranger comes down the steps and takes it off the book. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1000@f06fcd50 LampreyKnot.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

It knots about you at the foot of the steps and holds you under at the pile, where the town makes its drowned fast. In the morning a child takes your boots, and is pleased with them. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1003@f06fcd50 LampreyKnot.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

Mouth by mouth it takes what it wants, and you go on climbing the harbour steps, and each stair is higher than the last. You sit down on one. The water comes up to it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1004@f06fcd50 LampreyKnot.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One more mouth finds you, no harder than a kiss. You lie down at the foot of the steps among the drowned waiting for dark. There is a rope by you, coiled ready. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1005@f06fcd50 LampreyKnot.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Lamprey-Knot <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:974@f06fcd50 LampreyKnot.journalEntry.title -->

They were common lampreys of the river mouth once, and came round to the harbour in a hungry year. It is the custom here that the drowned, once the boots are off them, are made fast to the pile at the foot of the harbour steps to wait for dark and the row to the keep. The water there is cold and keeps them. The lampreys learned the hour of the making fast. In time they knotted round that one pile and would not leave it. The book on the hulk began to enter a small deduction against the tithe, by the pound, and headed it the sea's share. The children who had first pick of the boots came down after with their bread, to sit on the steps and watch the knot at its supper. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:976@f06fcd50 LampreyKnot.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Lamprey-Knot <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:988@f06fcd50 LampreyKnot.mercyEntry.title -->

Let go, the knot slid from the pile and lay a while on the black water at the foot of the steps, each mouth working at nothing. Then the lampreys drew apart one from another, slowly, as if each had forgotten there were others. Some went out with the ebb. Some went back to the pile. One climbed the lowest stair on its belly as far as the water let it and lay with its mouth against the stone where the children sit. There was no one on the stair. It found the crumbs. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:990@f06fcd50 LampreyKnot.mercyEntry.body -->

#### Curfew-Ringer <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1013@f06fcd50 CurfewRinger.name -->

*(not placed in the game: no player reads this)*

*(description; shown in the Foes ledger once you have met it)*

He rings the town in at dusk, and the town goes in behind its shutters and draws the bar. No door opens after the bell. He kept that rule once against his wife's knocking. It is past the bell, and you are out. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1015@f06fcd50 CurfewRinger.description -->

*(move; also used by Toll-Keeper)*

- Toll <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:201@f06fcd50 TOLL.name -->
- 4 damage, +2 for every Toll already rung this fight (the count shows). <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:202@f06fcd50 TOLL.text -->

*(move)*

- Clapper <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:206@f06fcd50 CLAPPER.name -->
- 7 damage, +4 if you played 3+ cards this turn. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:207@f06fcd50 CLAPPER.text -->

*(move)*

- Bar the Door <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:211@f06fcd50 BAR_THE_DOOR.name -->

*(only if the mercy check appears at the killing blow and you spare it)*

The bell stays still in his hand. He goes home through the dark and sits on his own step, and does not knock. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1023@f06fcd50 CurfewRinger.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

The bell falls in the lane and rings once on the stones, and every bar in the street goes down. Nobody comes out to him. He taught them that. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1024@f06fcd50 CurfewRinger.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

You strike him down in the lane and the bell goes ringing down the hill. Behind the shutters every bar is already drawn. At his own door the bar is down, and no one is inside to lift it. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1066@f06fcd50 CurfewRinger.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

He sits down in the lane with the bell in his lap and covers its mouth with his hand, so that it will not ring for him. Then he is still. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1067@f06fcd50 CurfewRinger.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

A small blow, and he goes down as softly as a man knocking at a door he knows will not open. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1068@f06fcd50 CurfewRinger.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

The bell comes down on you and you fall against a door. You knock. Inside someone sets down a spoon, very carefully, so as not to be heard. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1071@f06fcd50 CurfewRinger.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

You go down the lane door by door with the bell behind you, and knock at each, and each house is at its supper. At the last you sit down with your back to the door. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1072@f06fcd50 CurfewRinger.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One stroke of the bell, no louder than the town at its supper. You lie down on a stranger's step. The bar behind the door has been down since dusk. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1073@f06fcd50 CurfewRinger.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Curfew-Ringer <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1043@f06fcd50 CurfewRinger.journalEntry.title -->

He was the town's bellman. The bell was first rung the winter the lamp was sold, by order of the council, so that no window would show toward the sea on a night a ship stood in. No one was to be on the shore to see what came of it. He rang it well and was proud of it. The rule was that no door opens after the bell, for any knocking. One evening his wife went down to the tide line for driftwood and the fog came in and she was late. He heard her at the door. He kept the bar down, because the street was listening and because it was his bell. In the morning she was sitting on the step with her back to the door and her apron full of wood. He burned the wood. It was a poor year and there was no other. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1045@f06fcd50 CurfewRinger.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Curfew-Ringer <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1057@f06fcd50 CurfewRinger.mercyEntry.title -->

Spared, he did not ring. He stood in the lane with the bell held against his coat and the clapper in his fist, and the dusk went on past its hour. In one house someone said a neighbour's name across the lane in an ordinary voice. Then he went home. He did not go in. He sat down on his own step with his back to his own door, and stayed there until it was light, to learn how cold the stone gets. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1059@f06fcd50 CurfewRinger.mercyEntry.body -->

#### Wreck-Picker <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1081@f06fcd50 WreckPicker.name -->

*(not placed in the game: no player reads this)*

*(description; shown in the Foes ledger once you have met it)*

Under the dark tower the rocks bring in what the sea lets go of, and she has picked them since she was small enough to be let down first. She has more hands now than she was born with, and all of them pick. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1083@f06fcd50 WreckPicker.description -->

*(move)*

- Hurl Flotsam <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:231@f06fcd50 HURL_FLOTSAM.name -->
- 3 damage per card in its hoard. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:232@f06fcd50 HURL_FLOTSAM.text -->

*(move)*

- Hide in the Hoard <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:236@f06fcd50 HIDE_IN_THE_HOARD.name -->
- WARD 3 per hoarded card. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:237@f06fcd50 HIDE_IN_THE_HOARD.text -->

*(move)*

- Gull-call <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:241@f06fcd50 GULL_CALL.name -->
- SEIZED on a random die. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:242@f06fcd50 GULL_CALL.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

She lets go of what she took and goes back down to the rocks. The sea has more to bring her than you ever will. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1091@f06fcd50 WreckPicker.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

You put her down on the rocks she taught the children to work. By the next low water they have her boots off, quick and sure, as she showed them. Nobody looks at her face. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1092@f06fcd50 WreckPicker.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

She goes down hard among the rocks and the tide comes in over her as it comes in over everything on this shore. The rocks were here before the town and they keep no count. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1133@f06fcd50 WreckPicker.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

She folds down in the weed with her hands still spread for whatever the sea brings next. The tide brings nothing. It is not obliged to. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1134@f06fcd50 WreckPicker.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

So small a blow, and she is only one more thing the tide brings in under the dark tower. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1135@f06fcd50 WreckPicker.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

She has the boots off you before you are cold, then the belt, then the pack, quick and sure. The tide comes for the rest. She does not look at your face. She was never taught to. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1138@f06fcd50 WreckPicker.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

Piece by piece she takes what you carry, until your hands are as empty as the boots on her ledge. You came down to the rocks like everyone on this coast. Everything comes in at last. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1139@f06fcd50 WreckPicker.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One small blow among the weed and you lie down. She is already at your laces. Somewhere above you a mother at a rail would once have called down which pair to take. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1140@f06fcd50 WreckPicker.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Wreck-Picker <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1111@f06fcd50 WreckPicker.journalEntry.title -->

She was let down among the drowned in her sixth year, the smallest on the rocks, and her mother called from the rail which boots to take. Her hands were quick and sure, and the book set a fuller share against her house for it. After that the mothers sent their children to her to learn the buckles. She taught them on the dead in the order the tide laid them, the best boots first, and never to look at a face, for a face slows the hands. She picked the rocks under the tower all her life. In a hungry spring she went down alone at low water and the sea came in over her. It gave her back on the next tide with hands enough to strip a wreck alone. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1113@f06fcd50 WreckPicker.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Wreck-Picker <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1124@f06fcd50 WreckPicker.mercyEntry.title -->

Let go, she went back down to the tide line under the dark tower and crouched in the weed with all her hands spread, as she taught the children to crouch. The sea brought her a boot with nothing in it. She worked the laces loose all the same, quick and sure, and set it on a ledge above the wrack beside the others. There are some hundreds on that ledge. Her own feet are bare. They always were. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1126@f06fcd50 WreckPicker.mercyEntry.body -->

#### Smokehouse Gutter <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1148@f06fcd50 SmokehouseGutter.name -->

*(not placed in the game: no player reads this)*

*(description; shown in the Foes ledger once you have met it)*

The hamlet's smokehouse has had no herring in two years and the racks hang empty in a thin smoke. Its gutter keeps the bench yet. His face has gone yellow and hard in that smoke like the fish he split, and his knife wants work. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1150@f06fcd50 SmokehouseGutter.description -->

*(move)*

- Smoke Lash <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:247@f06fcd50 SMOKE_LASH.name -->
- 6 damage. Adds the INFERNO on it to the hit and gains that much WARD. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:248@f06fcd50 SMOKE_LASH.text -->

*(move)*

- Gut Hook <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:252@f06fcd50 GUT_HOOK.name -->
- 7 damage. If it gets through your GUARD: BARNACLE. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:253@f06fcd50 GUT_HOOK.text -->

*(move)*

- Hang to Cure <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:257@f06fcd50 HANG_TO_CURE.name -->
- MEND 8, but it is VULNERABLE 25% next turn. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:258@f06fcd50 HANG_TO_CURE.text -->

*(move)*

- Choking Smoke <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:262@f06fcd50 CHOKING_SMOKE.name -->

*(only if the mercy check appears at the killing blow and you spare it)*

He goes back to his bench and his thin smoke. There will be no herring this year either, and the knife will keep. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1158@f06fcd50 SmokehouseGutter.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

He goes down by the fire he kept in all the hungry winter for whoever came in cold. No one feeds it now. By morning the hamlet's one warm room is cold, and his knife lies wiped on the bench. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1159@f06fcd50 SmokehouseGutter.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

You open him along the seam of his apron and there is nothing in him but smoke. Two hungry winters had the rest long before you came. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1206@f06fcd50 SmokehouseGutter.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

He sits down on his bench. The cold that came into the hamlet with the second winter comes into the smokehouse now, and the fire does not hold it off. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1207@f06fcd50 SmokehouseGutter.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

The smoke kept him through two winters with nothing to eat. It cannot keep him past so small a cut. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1208@f06fcd50 SmokehouseGutter.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

He opens you on the bench with the knife he kept sharp for herring that never came, and hangs you where the smoke is thickest. His racks have been empty two years. He is glad of the work. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1211@f06fcd50 SmokehouseGutter.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

The smoke gets into you turn by turn until you cannot tell your breath from his fire. You came in out of the cold like the rest of the hamlet. It is warm, at least. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1212@f06fcd50 SmokehouseGutter.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

A small cut, and you sit down by his fire because it is the only warm place on this shore. He wipes the knife on his apron. He does not hurry. There is no herring to get to. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1213@f06fcd50 SmokehouseGutter.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

Smokehouse Gutter <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1182@f06fcd50 SmokehouseGutter.journalEntry.title -->

He split herring at the smokehouse bench from the year he could hold a knife, and in a good season the racks hung so thick the smoke could not find the door. Then the herring stopped. The town keeps a book of wrecks with a share for every house, and the hamlet sent to ask to be written in. The council said the shares were set in their grandfathers' time and could not be cut again. That winter he kept the fire in on driftwood with nothing on the racks, because a cold smokehouse does not open again. On the hungriest night he lay down by the fire for its warmth and the smoke went on working. It kept him as it kept everything hung in it. In the morning he went back to the bench. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1184@f06fcd50 SmokehouseGutter.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

Smokehouse Gutter <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1196@f06fcd50 SmokehouseGutter.mercyEntry.title -->

Spared, he went back to the bench and laid his knife beside it, and wiped the board with the flat of his hand as though there were scales on it. There were none. He fed the fire from a stack of wreckwood and stood in the smoke where it was thickest and turned slowly, as the fish were turned on the racks, so that it would take him evenly. He does not eat. He keeps the fire in for whoever in the hamlet comes in cold. The door is propped open with an empty herring cask. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1198@f06fcd50 SmokehouseGutter.mercyEntry.body -->

#### The Toll-Keeper <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1368@f06fcd50 TollKeeper.name -->

*(not placed in the game: no player reads this)*

*(description; shown in the Foes ledger once you have met it)*

A hut of stones keeps the top of the one road inland, and he keeps the hut. He asks his toll in coin of a coast that never had any, and it rises while you stand there. No one has ever paid him in coin. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1370@f06fcd50 TollKeeper.description -->

*(move)*

- Levy <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:340@f06fcd50 LEVY.name -->
- 5 damage + TOLL. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:341@f06fcd50 LEVY.text -->

*(move)*

- Strongbox <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:345@f06fcd50 STRONGBOX.name -->

*(move)*

- Writ <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:350@f06fcd50 WRIT.name -->
- A Writ (BARNACLE) Curse into your hand. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:351@f06fcd50 WRIT.text -->

*(move)*

- Distrain <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:355@f06fcd50 DISTRAIN.name -->
- 4 damage and takes a random card from your hand until you pay the TOLL. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:356@f06fcd50 DISTRAIN.text -->

*(move)*

- Levy <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:360@f06fcd50 DOUBLE_LEVY.name -->
- 5 damage + double TOLL. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:361@f06fcd50 DOUBLE_LEVY.text -->

*(only if the mercy check appears at the killing blow and you spare it)*

He stands aside and lets the road go on inland. What you paid him he counts as paid, though it was never coin. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1400@f06fcd50 TollKeeper.mercyLines.spare -->

*(only if the mercy check appears at the killing blow and you finish it)*

You put him down in the door of the hut, under four hundred and eleven marks. The pots of the houses he turned back are stacked by the hearth, scoured clean. He never cooked in one. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1401@f06fcd50 TollKeeper.mercyLines.finish -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 20 or more damage)*

He comes apart in the door of the hut, plate from plate, and the wind off the pass goes through what is left. The road was here before any toll and it takes no notice. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1427@f06fcd50 TollKeeper.finalBlowLines.brutal -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does 10 to 19 damage)*

He sits down in the door of the hut with his sword across his knees, as he sat the winter the snow came. The pass is quiet. No one is coming up. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1428@f06fcd50 TollKeeper.finalBlowLines.quiet -->

*(on victory, only if no spare or finish was answered: shown when the felling hit does under 10 damage)*

He asked coin of everyone who came up the road and never once got it. A small blow settles the account, and that is not coin either. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1429@f06fcd50 TollKeeper.finalBlowLines.ironic -->

*(on death: the line the defeat screen shows, whatever the cause)*

You pay and pay and the toll is never met. He takes the last of you at the door of the hut and cuts your mark on the wall among the hundreds. Then he turns you back down the road. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1432@f06fcd50 TollKeeper.causeLines.brutal -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

Turn by turn the toll climbs past anything you carry. You pay it in blood because you have no coin, as no one on this coast ever had. He writes you down as one who could not pay. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1433@f06fcd50 TollKeeper.causeLines.broken -->

*(on death: not shown by the defeat screen, which reads only the brutal cause line)*

One small blow and you sit down in the snow below the hut, as the families sat who came up with their bedding on their backs. He does not watch you go. He never watched any of them. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1434@f06fcd50 TollKeeper.causeLines.quiet -->

*(journal entry; shown in the Foes ledger once you have beaten it, spared or felled)*

The Toll-Keeper <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1405@f06fcd50 TollKeeper.journalEntry.title -->

He was the youngest of the men who kept the hut at the top of the pass in the hungry years. Families came up from the coast with their bedding on their backs, and the men asked a toll in coin. Few had any. The coin went into the older men's purses, and he was given the cooking pots of those who could not pay, and cut a mark on the hut wall for each house turned back. The men laid wagers on how far down the road each house would get before it sat down. When no more came up the others went down with what they had taken. He stayed, for he had never been paid. The snow shut the door on him that winter. The marks come to four hundred and eleven. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1407@f06fcd50 TollKeeper.journalEntry.body -->

*(mercy entry; shown in the Foes ledger only once you have spared it)*

The Toll-Keeper <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1418@f06fcd50 TollKeeper.mercyEntry.title -->

Spared, he stood aside from the road, which he never once did in life, and held out his hand. What the fight had cost he counted as paid. He went into the hut and cut one more mark on the wall below the hundreds, the first mark there for anyone let by. Then he sat down in the door to wait for coin, with the sword across his knees and the hand still out. <!-- axiomancer-mechanics/src/Enemy/enemy.library.ts:1420@f06fcd50 TollKeeper.mercyEntry.body -->

### Signatures and the relics that grant them

#### Suppliant's Ring <!-- axiomancer-mechanics/src/Items/relic.library.ts:8@f06fcd50 SUPPLIANTS_RING.name -->

*(relic; dropped by elite foes)*

Grants The Open Hand: MERCY on the foe. It heals that much, and its MERCY grows by that much. When the clock runs out, MERCY bursts for twice its total. <!-- axiomancer-mechanics/src/Items/relic.library.ts:9@f06fcd50 SUPPLIANTS_RING.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

The Open Hand <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:59@f06fcd50 SIGNATURE_SKILLS.sig-disarming-plea.name -->

MERCY {mercy:{OPEN_HAND_MERCY}} on the foe: it heals {mercy:{OPEN_HAND_MERCY}}, and its MERCY grows by {mercy:{OPEN_HAND_MERCY}}. When the clock runs out, MERCY bursts for twice its total. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:60@f06fcd50 SIGNATURE_SKILLS.sig-disarming-plea.description -->

#### Crimson Circlet <!-- axiomancer-mechanics/src/Items/relic.library.ts:20@f06fcd50 CRIMSON_CIRCLET.name -->

*(relic; dropped by elite foes)*

+5 Body and +20 max VITAE while worn. Grants Debt Forgiven: your next SACRIFICE costs no VITAE. It heals you by the VITAE it would have cost, and it still counts as a SACRIFICE. <!-- axiomancer-mechanics/src/Items/relic.library.ts:21@f06fcd50 CRIMSON_CIRCLET.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Debt Forgiven <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:63@f06fcd50 SIGNATURE_SKILLS.sig-crimson-circlet.name -->

Your next SACRIFICE costs no VITAE. It heals you by the VITAE it would have cost, and it still counts as a SACRIFICE. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:64@f06fcd50 SIGNATURE_SKILLS.sig-crimson-circlet.description -->

#### Ruby Signet <!-- axiomancer-mechanics/src/Items/relic.library.ts:32@f06fcd50 RUBY_SIGNET.name -->

*(relic; a quest reward)*

+5 Heart while worn. Grants Owed in Blood: your next SACRIFICE also gives the foe LEECH equal to the VITAE it pays. <!-- axiomancer-mechanics/src/Items/relic.library.ts:33@f06fcd50 RUBY_SIGNET.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Owed in Blood <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:67@f06fcd50 SIGNATURE_SKILLS.sig-ruby-signet.name -->

Your next SACRIFICE also gives the foe LEECH equal to the VITAE it pays. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:68@f06fcd50 SIGNATURE_SKILLS.sig-ruby-signet.description -->

#### Bleeding Signet <!-- axiomancer-mechanics/src/Items/relic.library.ts:44@f06fcd50 BLEEDING_SIGNET.name -->

*(relic; dropped by elite foes)*

+5 Mind while worn. Grants Settle Up: HEAL 5, then trigger the foe's LEECH. It loses its LEECH now, you HEAL what it lost, and no LEECH turn passes. <!-- axiomancer-mechanics/src/Items/relic.library.ts:45@f06fcd50 BLEEDING_SIGNET.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Settle Up <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:71@f06fcd50 SIGNATURE_SKILLS.sig-bleeding-signet.name -->

HEAL {heal:{OPEN_VEIN_HEAL}}, then trigger the foe's LEECH: it loses its LEECH now, you HEAL what it lost, and no LEECH turn passes. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:72@f06fcd50 SIGNATURE_SKILLS.sig-bleeding-signet.description -->

#### Elementalist's Signet <!-- axiomancer-mechanics/src/Items/relic.library.ts:56@f06fcd50 ELEMENTALIST_SIGNET.name -->

*(relic; dropped by elite foes)*

+5 Heart and +20 max VITAE while worn. Grants Eye of the Storm: clear your INFERNO, then trigger the foe's STORM. It loses its STORM now, and the STORM does not grow. <!-- axiomancer-mechanics/src/Items/relic.library.ts:57@f06fcd50 ELEMENTALIST_SIGNET.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Eye of the Storm <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:75@f06fcd50 SIGNATURE_SKILLS.sig-elementalist-signet.name -->

Clear your INFERNO, then trigger the foe's STORM: it loses its STORM now, and the STORM does not grow. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:76@f06fcd50 SIGNATURE_SKILLS.sig-elementalist-signet.description -->

#### Elementalist's Brooch <!-- axiomancer-mechanics/src/Items/relic.library.ts:68@f06fcd50 ELEMENTALIST_BROOCH.name -->

*(relic; dropped by elite foes)*

+5 Mind while worn. Grants Kindle the Gale: turn the foe's own INFERNO into STORM. INFERNO that burns you too stays. <!-- axiomancer-mechanics/src/Items/relic.library.ts:69@f06fcd50 ELEMENTALIST_BROOCH.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Kindle the Gale <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:79@f06fcd50 SIGNATURE_SKILLS.sig-elementalist-brooch.name -->

Turn the foe's own INFERNO into STORM. INFERNO that burns you too stays. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:80@f06fcd50 SIGNATURE_SKILLS.sig-elementalist-brooch.description -->

#### Elementalist's Belt <!-- axiomancer-mechanics/src/Items/relic.library.ts:80@f06fcd50 ELEMENTALIST_BELT.name -->

*(relic; dropped by elite foes)*

+5 Body while worn. Grants Thaw into Thunder: turn all BLIZZARD into STORM. <!-- axiomancer-mechanics/src/Items/relic.library.ts:81@f06fcd50 ELEMENTALIST_BELT.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Thaw into Thunder <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:83@f06fcd50 SIGNATURE_SKILLS.sig-elementalist-belt.name -->

Turn all BLIZZARD into STORM. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:84@f06fcd50 SIGNATURE_SKILLS.sig-elementalist-belt.description -->

#### Thornback Signet <!-- axiomancer-mechanics/src/Items/relic.library.ts:92@f06fcd50 THORNBACK_SIGNET.name -->

*(relic; dropped by elite foes)*

+5 Heart and +20 max VITAE while worn. Grants Lee Shore: gain THORNS equal to your GUARD. <!-- axiomancer-mechanics/src/Items/relic.library.ts:93@f06fcd50 THORNBACK_SIGNET.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Lee Shore <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:87@f06fcd50 SIGNATURE_SKILLS.sig-defender-signet.name -->

Gain THORNS equal to your GUARD. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:88@f06fcd50 SIGNATURE_SKILLS.sig-defender-signet.description -->

#### Mirror Brooch <!-- axiomancer-mechanics/src/Items/relic.library.ts:104@f06fcd50 MIRROR_BROOCH.name -->

*(relic; a quest reward)*

+5 Mind while worn. Grants Borrowed Light: gain REFLECT 50% for 2 turns. It adds to any REFLECT you have. <!-- axiomancer-mechanics/src/Items/relic.library.ts:105@f06fcd50 MIRROR_BROOCH.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Borrowed Light <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:91@f06fcd50 SIGNATURE_SKILLS.sig-defender-brooch.name -->

Gain REFLECT 50% for 2 turns. It adds to any REFLECT you have. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:92@f06fcd50 SIGNATURE_SKILLS.sig-defender-brooch.description -->

#### Carapace Belt <!-- axiomancer-mechanics/src/Items/relic.library.ts:116@f06fcd50 CARAPACE_BELT.name -->

*(relic; dropped by elite foes)*

+5 Body while worn. Grants Stand the Tide: your GUARD isn't lost at the end of the foe's next turn. <!-- axiomancer-mechanics/src/Items/relic.library.ts:117@f06fcd50 CARAPACE_BELT.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Stand the Tide <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:95@f06fcd50 SIGNATURE_SKILLS.sig-defender-belt.name -->

Your GUARD isn't lost at the end of the foe's next turn. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:96@f06fcd50 SIGNATURE_SKILLS.sig-defender-belt.description -->

#### Brimming Locket <!-- axiomancer-mechanics/src/Items/relic.library.ts:128@f06fcd50 BRIMMING_LOCKET.name -->

*(relic; a quest reward)*

+5 Mind while worn. Grants Brim Over: this turn, healing past your max VITAE becomes GUARD. <!-- axiomancer-mechanics/src/Items/relic.library.ts:129@f06fcd50 BRIMMING_LOCKET.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Brim Over <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:99@f06fcd50 SIGNATURE_SKILLS.sig-merciful-locket.name -->

This turn, healing past your max VITAE becomes GUARD. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:100@f06fcd50 SIGNATURE_SKILLS.sig-merciful-locket.description -->

#### Penitent's Brooch <!-- axiomancer-mechanics/src/Items/relic.library.ts:140@f06fcd50 PENITENTS_BROOCH.name -->

*(relic; a quest reward)*

+5 Mind while worn. Grants Absolution: remove all your debuffs, then HEAL 2 for each. <!-- axiomancer-mechanics/src/Items/relic.library.ts:141@f06fcd50 PENITENTS_BROOCH.description -->

*(the signature this relic grants; cast with Conviction in a fight)*

Absolution <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:103@f06fcd50 SIGNATURE_SKILLS.sig-merciful-brooch.name -->

Remove all your debuffs, then HEAL {heal:{ABSOLUTION_HEAL_EACH}} for each. <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:104@f06fcd50 SIGNATURE_SKILLS.sig-merciful-brooch.description -->

#### Signature cast refused

*(shown when the cast is refused and spends nothing; a signature is cast without enough Conviction)*

Need {skill.cost} ◆ Conviction <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:138@f06fcd50 signatureCastBlock -->

*(shown when the cast is refused and spends nothing; Debt Forgiven: its next SACRIFICE already heals you)*

Your next SACRIFICE already heals you <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:143@f06fcd50 signatureCastBlock -->

*(shown when the cast is refused and spends nothing; Owed in Blood: its next SACRIFICE already adds LEECH)*

Your next SACRIFICE already adds LEECH <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:145@f06fcd50 signatureCastBlock -->

*(shown when the cast is refused and spends nothing; Eye of the Storm: no INFERNO on you and no STORM to trigger)*

No INFERNO on you and no STORM to trigger <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:149@f06fcd50 signatureCastBlock -->

*(shown when the cast is refused and spends nothing; Kindle the Gale: the foe has no INFERNO of its own)*

The foe has no INFERNO of its own to turn <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:151@f06fcd50 signatureCastBlock -->

*(shown when the cast is refused and spends nothing; Thaw into Thunder: no BLIZZARD to turn)*

No BLIZZARD to turn <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:153@f06fcd50 signatureCastBlock -->

*(shown when the cast is refused and spends nothing; Lee Shore: no GUARD to turn into THORNS)*

No GUARD to turn into THORNS <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:155@f06fcd50 signatureCastBlock -->

*(shown when the cast is refused and spends nothing; Stand the Tide: your GUARD is already held)*

Your GUARD is already held <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:159@f06fcd50 signatureCastBlock -->

*(shown when the cast is refused and spends nothing; Brim Over: you are already brimming)*

You are already brimming <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:161@f06fcd50 signatureCastBlock -->

*(shown when the cast is refused and spends nothing; Absolution: nothing on you to absolve)*

Nothing on you to absolve <!-- axiomancer-mechanics/src/Combat/combat.signature.ts:163@f06fcd50 signatureCastBlock -->

### Foes ledger

*(on a region tab with no foe placed)*

Not yet walked. <!-- axiomancer-mobile/state/presenters/foes.engine.ts:25@f06fcd50 FOES_LOCKED_LINE -->

*(foes row, when no foe has been met)*

No foe met yet. <!-- axiomancer-mobile/state/presenters/foes.engine.ts:26@f06fcd50 FOES_ROW_EMPTY_LINE -->

*(foes row, screen-reader hint)*

Open the Foes ledger <!-- axiomancer-mobile/state/presenters/foes.engine.ts:27@f06fcd50 FOES_ROW_HINT -->

*(foe number)*

No. {String(n).padStart(3, '0')} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:41@f06fcd50 foeNumberLabel -->

*(count line)*

SEEN {seen} / {total} · BEATEN {beaten} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:46@f06fcd50 foesCountLine -->

*(tile status of a foe never met)*

not yet met <!-- axiomancer-mobile/state/presenters/foes.engine.ts:110@f06fcd50 status -->

*(accessibilityLabel)*

{numberLabel}, {unmet ? 'unknown foe' : name}{rankLabel ? `, ${rankLabel.toLowerCase()}` : ''}, {status} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:124@f06fcd50 tileOf.accessibilityLabel -->

*(countLine)*

{r.name.toUpperCase()} · {count} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:143@f06fcd50 regionOf.countLine -->

*(accessibilityLabel)*

{r.name}, seen {r.seen} of {r.total}, beaten {r.beaten}{finished ? ', finished' : ''} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:148@f06fcd50 regionOf.accessibilityLabel -->

*(totalsLine)*

SEEN {bestiary.seen} · BEATEN {bestiary.beaten} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:161@f06fcd50 buildFoesLedger.totalsLine -->

*(totalsLine)*

SEEN {bestiary.seen} · BEATEN {bestiary.beaten} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:227@f06fcd50 totalsLine -->

*(place line of a foe never met)*

Not yet met. <!-- axiomancer-mobile/state/presenters/foes.engine.ts:237@f06fcd50 FOES_UNMET_PLACE_LINE -->

*(entry block not yet earned)*

Not yet told. <!-- axiomancer-mobile/state/presenters/foes.engine.ts:238@f06fcd50 FOES_NOT_TOLD -->

*(under the description block until the foe is met)*

Meet it to see it. <!-- axiomancer-mobile/state/presenters/foes.engine.ts:239@f06fcd50 FOES_DESCRIPTION_CONDITION -->

*(under the story block until the foe is beaten)*

Beat it to hear its story. <!-- axiomancer-mobile/state/presenters/foes.engine.ts:240@f06fcd50 FOES_STORY_CONDITION -->

*(under the mercy block until the foe is spared; only for a foe that has a mercy story)*

Spare it to hear the rest. <!-- axiomancer-mobile/state/presenters/foes.engine.ts:241@f06fcd50 FOES_MERCY_CONDITION -->

*(joins the places in a place line)*

{places.slice(0, -1).join(', ')} and {places[places.length - 1]} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:300@f06fcd50 joinPlaces -->

*(tally line)*

MET {t.met} · SPARED {t.spared} · FELLED {t.felled} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:316@f06fcd50 foeTallyLine -->

*(accessibilityLabel)*

{word}: {foeNumberLabel(e.number)}, {name} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:322@f06fcd50 stepOf.accessibilityLabel -->

*(position within the region)*

{at + 1} / {region.entries.length} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:341@f06fcd50 positionLabel -->

*(entry page heading)*

{numberLabel} · {positionLabel} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:352@f06fcd50 buildFoeEntry.heading -->

*(place line of a foe once met)*

Found at {joinPlaces(e.places)}. <!-- axiomancer-mobile/state/presenters/foes.engine.ts:359@f06fcd50 buildFoeEntry.placeLine -->

*(accessibilityLabel)*

{numberLabel}, {name}{rankLabel ? `, ${rankLabel.toLowerCase()}` : ''}, {positionLabel} <!-- axiomancer-mobile/state/presenters/foes.engine.ts:367@f06fcd50 buildFoeEntry.accessibilityLabel -->


## 4. Screens, villages, the Story page and the world

### Title screen

Miserere Mei, Deus <!-- axiomancer-mobile/state/presenters/title.engine.ts:24@f06fcd50 TITLE_COPY.wordmark -->

Have mercy upon me, O God, according to thy lovingkindness. <!-- axiomancer-mobile/state/presenters/title.engine.ts:25@f06fcd50 TITLE_COPY.psalm -->

Your road begins on the coast, at a windmill above the breakwater, where a woman waits in the door. <!-- axiomancer-mobile/state/presenters/title.engine.ts:27@f06fcd50 TITLE_COPY.footer -->

*(label on the embark button, read by a screen reader)*

Embark on your journey <!-- axiomancer-mobile/state/presenters/title.engine.ts:29@f06fcd50 TITLE_COPY.embarkLabel -->

*(hint on the embark button, read by a screen reader)*

begin the pilgrimage <!-- axiomancer-mobile/state/presenters/title.engine.ts:28@f06fcd50 TITLE_COPY.embarkHint -->

*(label on the title engraving, read by a screen reader)*

Dante alone in a dark wood, a lion on the rock before him, an engraving by Gustave Doré <!-- axiomancer-mobile/state/presenters/title.engine.ts:30@f06fcd50 TITLE_COPY.plateLabel -->

### The two continents

*(not placed in the game: no player reads this; stored on the world state, shown on no screen)*

The coast runs from the sea wall to the burners' wood, and every light on it was sold. The harbour burns its lamp where only the keep can see, and the wood is cut from a burying ground. <!-- axiomancer-mechanics/src/World/starting-world.ts:20@f06fcd50 COASTAL_CONTINENT_BLURB -->

The north is a mountain whose beacon faces down, and a deep beneath it where the largest light hangs over a sleeper. The cold on the stair keeps whoever it stops. <!-- axiomancer-mechanics/src/World/starting-world.ts:24@f06fcd50 NORTHERN_CONTINENT_BLURB -->

### Exploration screen

*(tap on the node you stand on, when it is not offered again)*

you stand here <!-- axiomancer-mobile/app/(tabs)/exploration/index.tsx:184@f06fcd50 onNodePress -->

*(tap on a sealed node)*

This path is sealed. I will not say for how long. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:39@f06fcd50 SEALED_NODE_TIP -->

#### Node confirm panel

*(on node kinds that can charge shillings)*

PURSE {purse} SHILLINGS <!-- axiomancer-mobile/state/presenters/node-confirm.copy.ts:8@f06fcd50 nodePurseLine -->

*(at the anvil, when the purse cannot pay for any work)*

 · the smith's cheapest work costs {cheapestWork} SHILLINGS <!-- axiomancer-mobile/state/presenters/node-confirm.copy.ts:13@f06fcd50 anvilShortLine -->

*(on a node whose road is shut by a quest)*

THE ROAD IS SHUT <!-- axiomancer-mobile/state/presenters/quest.copy.ts:64@f06fcd50 SHUT_ROAD_HEAD -->

Held by: {questName} <!-- axiomancer-mobile/state/presenters/quest.copy.ts:68@f06fcd50 shutRoadQuestLine -->

#### Event modal, fallback bodies

*(only when the node's event carries no description of its own)*

Something here has waited a long time for whoever came next. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:15@f06fcd50 EVENT_DEFAULT_BODIES.encounter -->

A place to lie down that no one is using. Use it. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:16@f06fcd50 EVENT_DEFAULT_BODIES.rest -->

Roofs and smoke, and someone at a door already naming a price. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:17@f06fcd50 EVENT_DEFAULT_BODIES.village -->

The ground here has taken others. I know how many. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:18@f06fcd50 EVENT_DEFAULT_BODIES.hazard -->

Goods someone meant to come back for. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:19@f06fcd50 EVENT_DEFAULT_BODIES.lootCache -->

The road goes on, and I know the count of it. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:20@f06fcd50 EVENT_DEFAULT_BODIES.travel -->

A door that was not open before. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:21@f06fcd50 EVENT_DEFAULT_BODIES.labyrinth -->

Someone is waiting on an answer. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:22@f06fcd50 EVENT_DEFAULT_BODIES.quest -->

#### Quest lines

*(quest reward: the player picks one card)*

A card of your choosing <!-- axiomancer-mobile/state/presenters/quest.copy.ts:28@f06fcd50 questCardPickLine -->

*(quest reward: a pick among several cards)*

A pick of {count} cards <!-- axiomancer-mobile/state/presenters/quest.copy.ts:28@f06fcd50 questCardPickLine -->

*(quest reward: a named card)*

The card {name} <!-- axiomancer-mobile/state/presenters/quest.copy.ts:32@f06fcd50 questCardLine -->

*(quest tracker row, when every objective is filled)*

Ready to turn in <!-- axiomancer-mobile/state/presenters/quest.copy.ts:46@f06fcd50 TRACKER_READY_LINE -->

#### Dialogue screen

*(shown for a frame when no dialogue is seated)*

No one is waiting. The words are done. <!-- axiomancer-mobile/state/presenters/dialogue.copy.ts:7@f06fcd50 DIALOGUE_INACTIVE_TEXT -->

### Hazard screens

#### THE RISING WATER

*(played at The Wreck; a hazard node of a later chapter may also draw it)*

THE RISING WATER <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:173@f06fcd50 HAZARD_LIBRARY.title -->

Black water comes in over the rock faster than you can climb it. The sea is in no hurry. What it takes it gives back, changed. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:174@f06fcd50 HAZARD_LIBRARY.scenario -->

The cold is at your knees, then your waist. The water does not rage. It rises as it has always risen, and it will be here when you are not. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:175@f06fcd50 HAZARD_LIBRARY.intro -->

THE WATER RISES <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:176@f06fcd50 HAZARD_LIBRARY.boardHeadline -->

#### THE LOOSED DOGS

*(played at The River Meadow; a hazard node of a later chapter may also draw it)*

THE LOOSED DOGS <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:221@f06fcd50 HAZARD_LIBRARY.title -->

Dogs on the high ground either side, every rib showing. No one has fed them in a long while, and they have learned to wait for what the low ground slows. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:222@f06fcd50 HAZARD_LIBRARY.scenario -->

They do not bark. They keep pace on the high ground and close by a little each time you look back. Hunger has made them patient. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:223@f06fcd50 HAZARD_LIBRARY.intro -->

THE PACK CLOSES <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:224@f06fcd50 HAZARD_LIBRARY.boardHeadline -->

#### THE CREEPING ROT

*(played at The Foothills; a hazard node of a later chapter may also draw it)*

THE CREEPING ROT <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:237@f06fcd50 HAZARD_LIBRARY.title -->

A fever older than the road has found a cut on your hand. It follows the vein up, unhurried. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:238@f06fcd50 HAZARD_LIBRARY.scenario -->

Black lines climb toward the elbow. The fever does not hate you. It does not know you are there. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:239@f06fcd50 HAZARD_LIBRARY.intro -->

THE FEVER CLIMBS <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:240@f06fcd50 HAZARD_LIBRARY.boardHeadline -->

#### THE ASHFALL

*(played at The Manor Road; a hazard node of a later chapter may also draw it)*

THE ASHFALL <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:189@f06fcd50 HAZARD_LIBRARY.title -->

Ash comes down warm out of a sky with no fire in it. Somewhere upwind they burn a great deal and sell the light, and the wind brings you the rest for nothing. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:190@f06fcd50 HAZARD_LIBRARY.scenario -->

It fills your tracks behind you and then your mouth. Every flake of it was a fire someone paid for, by the night. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:191@f06fcd50 HAZARD_LIBRARY.intro -->

THE ASH FALLS <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:192@f06fcd50 HAZARD_LIBRARY.boardHeadline -->

#### THE FAMINE MARCH

*(played at The Back Lanes and at The Clifftop Chapel; a hazard node of a later chapter may also draw it)*

THE FAMINE MARCH <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:205@f06fcd50 HAZARD_LIBRARY.title -->

Three days since the last crust. This road was walked hungry long before you, and it will be walked hungry after. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:206@f06fcd50 HAZARD_LIBRARY.scenario -->

Your body has begun to spend itself, quietly, a little at each step. The road does not shorten for it. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:207@f06fcd50 HAZARD_LIBRARY.intro -->

THE HUNGER DEEPENS <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:208@f06fcd50 HAZARD_LIBRARY.boardHeadline -->

#### THE FAILING LEDGE

*(played at The Tower Switchbacks; a hazard node of a later chapter may also draw it)*

THE FAILING LEDGE <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:157@f06fcd50 HAZARD_LIBRARY.title -->

The ledge sheds itself into the dark a stone at a time. It was cut for men who meant to come back down it. None did, and no one has mended it since. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:158@f06fcd50 HAZARD_LIBRARY.scenario -->

Rain has taken the edge in bites, and where it is gone the only hold is the rock face. The rock face is wet. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:159@f06fcd50 HAZARD_LIBRARY.intro -->

THE LEDGE GIVES <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:160@f06fcd50 HAZARD_LIBRARY.boardHeadline -->

#### The stakes card

FALLING SHORT COSTS <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:87@f06fcd50 HAZARD_PUZZLE_STAKES_FAIL_LABEL -->

*(goal line, when the goal is the two meters summed)*

FORCE + ESCAPE {goal} in one round <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:92@f06fcd50 hazardPuzzleStakesGoal -->

Goal: Force + Escape {goal} <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:98@f06fcd50 hazardPuzzleStakesGoalLine -->

*(goal line, when the goal is Force and Escape each)*

FORCE {goal[0]} and ESCAPE {goal[1]} in one round <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:93@f06fcd50 hazardPuzzleStakesGoal -->

Goal: Force {goal[0]} | Escape {goal[1]} <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:99@f06fcd50 hazardPuzzleStakesGoalLine -->

Time: {seconds} secs <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:104@f06fcd50 hazardPuzzleStakesTimeLine -->

{seconds} seconds on the clock <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:108@f06fcd50 hazardPuzzleStakesClock -->

Up to −{vitae} VITAE, by how far short <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:112@f06fcd50 hazardPuzzleStakesFail -->

Under half the goal: −{scar} max VITAE <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:112@f06fcd50 hazardPuzzleStakesFail -->

XP and a find; a full clear adds +{shillings} shillings <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:116@f06fcd50 hazardPuzzleStakesClear -->

*(rules, read before facing it)*

Cards you play add FORCE and ESCAPE toward the goal. <!-- axiomancer-mobile/state/presenters/hazard-rules.copy.ts:16@f06fcd50 HAZARD_RULES_CARD.text -->

A matching die powers a card. Yellow fits any, blank none. <!-- axiomancer-mobile/state/presenters/hazard-rules.copy.ts:18@f06fcd50 HAZARD_RULES_CARD.text -->

CONFIRM ends the round. There is only the one. <!-- axiomancer-mobile/state/presenters/hazard-rules.copy.ts:19@f06fcd50 HAZARD_RULES_CARD.text -->

#### The board

*(the clock running out)*

When time runs out, the board is confirmed as it stands. <!-- axiomancer-mobile/state/presenters/hazard-rules.copy.ts:25@f06fcd50 HAZARD_RULES_BOARD.text -->

drop dice to power cards — CONFIRM resolves the round <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:43@f06fcd50 HAZARD_PUZZLE_RESOLVE_HINT -->

ROUND I / I <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:46@f06fcd50 HAZARD_PUZZLE_ROUND_LABEL -->

1 CARD IN RESERVE <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:64@f06fcd50 hazardPuzzleReserve -->

{count} CARDS IN RESERVE <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:64@f06fcd50 hazardPuzzleReserve -->

*(under the board, when your stats unlock extras)*

Your stats unlock: {parts.join('; ')}. <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:124@f06fcd50 hazardPuzzleUnlockLine -->

+1 {dieWord} die ({HAZARD_PUZZLE_STAT_LABEL[stat]} {min}) <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:128@f06fcd50 hazardPuzzleUnlockDie -->

{cardName} joins the hand ({HAZARD_PUZZLE_STAT_LABEL[stat]} {min}) <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:132@f06fcd50 hazardPuzzleUnlockCard -->

blank dice turn {dieWord} ({HAZARD_PUZZLE_STAT_LABEL[stat]} {min}) <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:136@f06fcd50 hazardPuzzleUnlockBlank -->

*(card the hazard deck deals)*

DEAD-MAN HAUL <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:47@f06fcd50 HAZARD_DECK.name -->

Drag yourself up by rope and will. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:47@f06fcd50 HAZARD_DECK.flavor -->

IRON GRIP <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:48@f06fcd50 HAZARD_DECK.name -->

Hands like a closing vise. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:48@f06fcd50 HAZARD_DECK.flavor -->

Half-fall, half-fly across the gap. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:51@f06fcd50 HAZARD_DECK.flavor -->

Momentum is the only thing holding you up. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:52@f06fcd50 HAZARD_DECK.flavor -->

FAITH LEAP <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:53@f06fcd50 HAZARD_DECK.name -->

Close your eyes. Trust the far side. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:53@f06fcd50 HAZARD_DECK.flavor -->

SURE FOOTING <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:58@f06fcd50 HAZARD_DECK.name -->

Read the ledge, then send your eyes ahead. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:58@f06fcd50 HAZARD_DECK.flavor -->

READ THE WIND <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:59@f06fcd50 HAZARD_DECK.name -->

Let the valley turn the hostile gust to your back. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:59@f06fcd50 HAZARD_DECK.flavor -->

BALANCE POLE <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:60@f06fcd50 HAZARD_DECK.name -->

Weight in both hands; shake the dice loose and begin again. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:60@f06fcd50 HAZARD_DECK.flavor -->

UNBROKEN OATH <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:64@f06fcd50 HAZARD_DECK.name -->

You will not fall. You refuse — and the path answers. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:64@f06fcd50 HAZARD_DECK.flavor -->

PILGRIM'S BLESSING <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:65@f06fcd50 HAZARD_DECK.name -->

Something older than the cliff steadies your hand. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:65@f06fcd50 HAZARD_DECK.flavor -->

WAYFARER'S TITHE <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:75@f06fcd50 HAZARD_DECK.name -->

Pay the road a little, and it shows you more of itself. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:75@f06fcd50 HAZARD_DECK.flavor -->

TURN THE STONES <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:76@f06fcd50 HAZARD_DECK.name -->

Pry the loose rocks over. Something steadier lies beneath. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:76@f06fcd50 HAZARD_DECK.flavor -->

PAWNED BREATH <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:77@f06fcd50 HAZARD_DECK.name -->

Spend the air you have not drawn yet. The cliff keeps the ledger. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:77@f06fcd50 HAZARD_DECK.flavor -->

BREAKNECK HAUL <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:78@f06fcd50 HAZARD_DECK.name -->

Up the rope faster than your legs can follow. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:78@f06fcd50 HAZARD_DECK.flavor -->

HEADLONG DIVE <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:79@f06fcd50 HAZARD_DECK.name -->

Throw yourself at the far side and leave your grip behind. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:79@f06fcd50 HAZARD_DECK.flavor -->

*(tooltips on the board: what a keyword does)*

Drop a matching-colour die on this card for its stronger, lower effect. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:29@f06fcd50 HAZARD_KEYWORDS.surge.desc -->

Brawn against the rock — fills the FORCE meter. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:30@f06fcd50 HAZARD_KEYWORDS.force.desc -->

Speed across the gap — fills the ESCAPE meter. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:31@f06fcd50 HAZARD_KEYWORDS.escape.desc -->

Turn hostile ✕-dice into wild GOLD dice. Minor turns one; major turns them all. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:32@f06fcd50 HAZARD_KEYWORDS.convert.desc -->

Pull more cards into your hand — more ways to cross. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:33@f06fcd50 HAZARD_KEYWORDS.draw.desc -->

Re-roll all your unspent dice into fresh faces. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:34@f06fcd50 HAZARD_KEYWORDS.recast.desc -->

Yellow cards are rare. They give a major effect for free; apply a yellow die to add their numbers. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:35@f06fcd50 HAZARD_KEYWORDS.gilded.desc -->

Drag this card to the bin to scrap it for a lesser benefit instead of playing it. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:36@f06fcd50 HAZARD_KEYWORDS.salvage.desc -->

Dead weight. This card does nothing and cannot be powered. It only clogs your hand. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:37@f06fcd50 HAZARD_KEYWORDS.crack.desc -->

#### The outcome

*(outcome panel of a puzzle hazard)*

CLAIM AND LEAVE › <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:44@f06fcd50 HAZARD_PUZZLE_CLAIM_LABEL -->

TIME RAN OUT <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:141@f06fcd50 HAZARD_PUZZLE_TIME_UP -->

{percent}% OF THE GOAL <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:144@f06fcd50 hazardPuzzleReached -->

SCARRED: -{scar} MAX VITAE UNTIL YOU REST <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:164@f06fcd50 hazardPuzzleScarChip -->

*(outcome of a hazard board of a later chapter: cleanly crossed)*

Nothing here took anything from you. I mark it, because it is rare. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:27@f06fcd50 HAZARD_OUTCOME_LINES.perfect -->

*(outcome of a hazard board of a later chapter: crossed with a cost)*

You come through and leave some of your blood on the way. The ground keeps it. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:28@f06fcd50 HAZARD_OUTCOME_LINES.complete -->

*(outcome of a hazard board of a later chapter: failed)*

You go down, and the ground keeps what it caught. It has kept others, and it was not hungry for you in particular. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:29@f06fcd50 HAZARD_OUTCOME_LINES.failure -->

*(reward chip on a hazard board of a later chapter)*

Shillings <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:109@f06fcd50 HAZARD_REWARDS.shillings.name -->

Shillings <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:110@f06fcd50 HAZARD_REWARDS.riskShillings.name -->

Restored Vitae <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:111@f06fcd50 HAZARD_REWARDS.vitae.name -->

Recover {HAZARD_TUNING.rewards.vitae} VITAE as the danger passes. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:111@f06fcd50 HAZARD_REWARDS.vitae.desc -->

*(consequence chip on a hazard board of a later chapter)*

Dead Weight <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:115@f06fcd50 HAZARD_CONSEQUENCES.deadcard.name -->

A useless CRACK card is shuffled into your deck. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:115@f06fcd50 HAZARD_CONSEQUENCES.deadcard.desc -->

Scarred <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:116@f06fcd50 HAZARD_CONSEQUENCES.maxhp.name -->

−{HAZARD_TUNING.rewards.maxhpScar} Maximum Vitae until you next rest. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:116@f06fcd50 HAZARD_CONSEQUENCES.maxhp.desc -->

Bleeding <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:117@f06fcd50 HAZARD_CONSEQUENCES.minhp.name -->

Lose {HAZARD_TUNING.rewards.minhpLoss} Vitae immediately. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:117@f06fcd50 HAZARD_CONSEQUENCES.minhp.desc -->

*(the card a failed hazard board of a later chapter shuffles into your deck)*

The flaw travels with you now. <!-- axiomancer-mechanics/src/World/Hazard/hazard.content.ts:88@f06fcd50 HAZARD_CRACK_CARD.flavor -->

#### The dev puzzle screen

*(not placed in the game: only on the dev-tools screen, not in the shipped build; the hazard node plays no route select)*

Fixed one-round demos. Pick a puzzle, then a route; the clock starts on the route. <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:19@f06fcd50 HAZARD_PUZZLE_LIST_INTRO -->

Labelled candidates, grouped by the band each is authored to feel like. Each plays on its one route: pick it and the clock starts. <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:23@f06fcd50 HAZARD_PUZZLE_CANDIDATES_INTRO -->

None authored yet. <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:24@f06fcd50 HAZARD_PUZZLE_CANDIDATE_GROUP_EMPTY -->

{HAZARD_PUZZLE_BAND_LABEL[band]} ON THE RISK ROUTE <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:50@f06fcd50 hazardPuzzleBandChip -->

{HAZARD_PUZZLE_BAND_LABEL[band]} · {count} <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:55@f06fcd50 hazardPuzzleCandidateGroupHeading -->

{title} · {route === 'risk' ? 'RISK' : 'SAFE'} ROUTE <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:60@f06fcd50 hazardPuzzleCandidateDetail -->

{band} · {seconds} S <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:69@f06fcd50 hazardPuzzleRouteBadge -->

XP and a find; clear it for +{shillings} shillings <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:74@f06fcd50 hazardPuzzleRouteReward -->

up to −{vitae}♥ <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:79@f06fcd50 hazardPuzzleRoutePenalty -->

TAKE {routeName} › <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:120@f06fcd50 hazardPuzzleRouteCta -->

*(not placed in the game: dev-tools screen only, never read)*

Dev tools are off in this build. <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:26@f06fcd50 HAZARD_PUZZLE_DISABLED -->

Your stats unlock nothing here. <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:47@f06fcd50 HAZARD_PUZZLE_NO_UNLOCKS -->

*(not placed in the game: dev-tools move log, not read by a player)*

who is solving <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:175@f06fcd50 HAZARD_PUZZLE_LOG_SOLVER_PLACEHOLDER -->

Copy the move log as JSON <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:177@f06fcd50 HAZARD_PUZZLE_LOG_COPY_A11Y -->

Discard every logged attempt <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:179@f06fcd50 HAZARD_PUZZLE_LOG_CLEAR_A11Y -->

No attempts yet. Solve a puzzle and the log fills. <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:180@f06fcd50 HAZARD_PUZZLE_LOG_EMPTY -->

copied as JSON <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:181@f06fcd50 HAZARD_PUZZLE_LOG_COPIED -->

no clipboard here — the JSON is below, select and copy it <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:182@f06fcd50 HAZARD_PUZZLE_LOG_COPY_FAILED -->

{who} · {attemptWord} · {moveWord} <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:190@f06fcd50 hazardPuzzleLogSummary -->

{layoutId} · {route} · {moves} moves · {time} · {verdict} <!-- axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts:203@f06fcd50 hazardPuzzleLogAttemptLine -->

### Rest

SLEEP, OR WORK THE NIGHT <!-- axiomancer-mobile/state/presenters/rest.copy.ts:11@f06fcd50 REST_CHOICE_TITLE -->

UPGRADE A CARD <!-- axiomancer-mobile/state/presenters/rest.copy.ts:15@f06fcd50 REST_CHOICE_OFFER_LABEL.upgrade -->

*(camp rest)*

Lie down where you stand and sleep. It costs nothing. <!-- axiomancer-mobile/state/presenters/rest.copy.ts:19@f06fcd50 REST_CHOICE_OFFER_DESC.rest -->

Sit up by the fire and work one card sharper. You go without the sleep. <!-- axiomancer-mobile/state/presenters/rest.copy.ts:20@f06fcd50 REST_CHOICE_OFFER_DESC.upgrade -->

*(not placed in the game: no authored rest node is an inn; only a debug button opens one)*

A bed for the night, and no one asks a shilling for it. <!-- axiomancer-mobile/state/presenters/rest.copy.ts:28@f06fcd50 REST_INN_OFFER_DESC -->

{base} Restores {Math.round(healed)} VITAE. <!-- axiomancer-mobile/state/presenters/rest.copy.ts:48@f06fcd50 restOfferDesc -->

NOT THIS ONE <!-- axiomancer-mobile/state/presenters/rest.copy.ts:55@f06fcd50 REST_UPGRADE_BACK_LABEL -->

Back to the fire without upgrading a card <!-- axiomancer-mobile/state/presenters/rest.copy.ts:56@f06fcd50 REST_UPGRADE_BACK_A11Y -->

*(one line per elite the night brings back)*

The {foeName.replace(/^The /, '')} is back at {place}. <!-- axiomancer-mobile/state/presenters/rest.copy.ts:73@f06fcd50 restEliteReturnLine -->

*(on the night passing, as the skip button's label)*

Skip the night <!-- axiomancer-mobile/state/presenters/rest.copy.ts:93@f06fcd50 REST_NIGHT_SKIP_LABEL -->

### Cache

TAKE ONE, LEAVE THE OTHER <!-- axiomancer-mobile/state/presenters/cache.copy.ts:12@f06fcd50 CACHE_CHOICE_TITLE -->

TAKE A CARD <!-- axiomancer-mobile/state/presenters/cache.copy.ts:15@f06fcd50 CACHE_CHOICE_OFFER_LABEL.card -->

TAKE THE GOODS <!-- axiomancer-mobile/state/presenters/cache.copy.ts:16@f06fcd50 CACHE_CHOICE_OFFER_LABEL.item -->

*(on a potion in the goods)*

Heal {heal} VITAE <!-- axiomancer-mobile/state/presenters/cache.copy.ts:41@f06fcd50 base -->

{base} · {belowHalf} below half VITAE <!-- axiomancer-mobile/state/presenters/cache.copy.ts:42@f06fcd50 cacheGoodHealLine -->

### Villages

VOICES OF THE PLACE <!-- axiomancer-mobile/state/presenters/village.copy.ts:13@f06fcd50 VILLAGE_VOICES_LABEL -->

TAKE THE ROAD <!-- axiomancer-mobile/state/presenters/village.copy.ts:14@f06fcd50 VILLAGE_LEAVE_LABEL -->

BACK TO THE VILLAGE <!-- axiomancer-mobile/state/presenters/village.copy.ts:22@f06fcd50 VILLAGE_BACK_LABEL -->

LEAVE THE SHOP <!-- axiomancer-mobile/state/presenters/village.copy.ts:23@f06fcd50 VILLAGE_SHOP_LEAVE_LABEL -->

*(bed for the night)*

A BED FOR THE NIGHT <!-- axiomancer-mobile/state/presenters/village.copy.ts:26@f06fcd50 VILLAGE_REST_LABEL -->

*(not placed in the game: every Act 1 village has keepers of its own, so no player reads these default lines)*

A bed with a door that bolts. It is not much, and it is paid for, and for one night that is enough. <!-- axiomancer-mobile/state/presenters/village.copy.ts:28@f06fcd50 VILLAGE_REST_LINE -->

The innkeeper takes the price before the key and counts it twice. Every bed on this road is let by the night, and every night is owed for. <!-- axiomancer-mobile/state/presenters/village.copy.ts:31@f06fcd50 VILLAGE_INNKEEPER_LINE -->

The shopkeeper names the price before the thing. Everything on the counter belonged to someone first. <!-- axiomancer-mobile/state/presenters/village.copy.ts:37@f06fcd50 VILLAGE_SHOPKEEPER_LINE -->

*(the card shop)*

THE CARD SHOP <!-- axiomancer-mobile/state/presenters/village.copy.ts:101@f06fcd50 VILLAGE_CARD_SHOP_LABEL -->

{index + 1} of {count} <!-- axiomancer-mobile/state/presenters/village.copy.ts:120@f06fcd50 villageShopPosition -->

*(weapons and armor counter)*

WEAPONS AND ARMOR <!-- axiomancer-mobile/state/presenters/village.copy.ts:106@f06fcd50 VILLAGE_EQUIPMENT_LABEL -->

REMOVE A CARD <!-- axiomancer-mobile/state/presenters/village.copy.ts:113@f06fcd50 VILLAGE_REMOVE_LABEL -->

*(not placed in the game: the remove-a-card screen shows its own lines; this one is never read)*

One card, gone for the run. The price climbs every time. <!-- axiomancer-mobile/state/presenters/village.copy.ts:114@f06fcd50 VILLAGE_REMOVE_LINE -->

Tap the card to remove it. <!-- axiomancer-mobile/state/presenters/village.copy.ts:115@f06fcd50 VILLAGE_REMOVE_PICK_HINT -->

KEEP THEM ALL <!-- axiomancer-mobile/state/presenters/village.copy.ts:116@f06fcd50 VILLAGE_REMOVE_CANCEL_LABEL -->

{price} SHILLINGS, THE NEXT {nextPrice} <!-- axiomancer-mobile/state/presenters/village.copy.ts:130@f06fcd50 villageRemovePriceLine -->

{what} for {spent} shillings. <!-- axiomancer-mobile/state/presenters/village.copy.ts:135@f06fcd50 villageCounterNote -->

{currency} SHILLINGS · VITAE {health}/{maxHealth} <!-- axiomancer-mobile/state/presenters/village.copy.ts:140@f06fcd50 villagePurseLine -->

*(paid rest at a village bed)*

restores {heal} VITAE <!-- axiomancer-mobile/state/presenters/village.copy.ts:125@f06fcd50 villageRestEffect -->

restores nothing: VITAE is full <!-- axiomancer-mobile/state/presenters/village.copy.ts:125@f06fcd50 villageRestEffect -->

*(refusals and price notes when a counter is closed to you)*

you can't cover the {price} it costs <!-- axiomancer-mechanics/src/World/Village/village.engine.ts:59@f06fcd50 purseShort -->

you have rested here this visit <!-- axiomancer-mechanics/src/World/Village/village.engine.ts:86@f06fcd50 villageRestQuote -->

your VITAE is already full <!-- axiomancer-mechanics/src/World/Village/village.engine.ts:87@f06fcd50 villageRestQuote -->

that card is not on offer here <!-- axiomancer-mechanics/src/World/Village/village.engine.ts:198@f06fcd50 villageCardQuote -->

sold this visit <!-- axiomancer-mechanics/src/World/Village/village.engine.ts:199@f06fcd50 villageCardQuote -->

that piece is not on offer here <!-- axiomancer-mechanics/src/World/Village/village.engine.ts:272@f06fcd50 villageEquipmentQuote -->

sold this visit <!-- axiomancer-mechanics/src/World/Village/village.engine.ts:273@f06fcd50 villageEquipmentQuote -->

you already carry it <!-- axiomancer-mechanics/src/World/Village/village.engine.ts:274@f06fcd50 villageEquipmentQuote -->

that piece is not on offer here <!-- axiomancer-mechanics/src/World/Village/village.engine.ts:292@f06fcd50 buyVillageEquipment.refusal -->

### The anvil and the smith

UPGRADE A CARD <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:8@f06fcd50 BLACKSMITH_CARD_UPGRADE_LABEL -->

one card a visit, its numbers up <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:9@f06fcd50 BLACKSMITH_CARD_UPGRADE_EFFECT -->

NOT THIS ONE <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:10@f06fcd50 BLACKSMITH_CARD_UPGRADE_BACK -->

The smith works one card a visit, for {price} shillings. <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:14@f06fcd50 blacksmithCardUpgradePriceLine -->

UPGRADED: {fromName} → {toName} <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:19@f06fcd50 blacksmithUpgradedChip -->

The smith looks at your dice before he looks at you, and names the work before the price. <!-- axiomancer-mobile/state/presenters/blacksmith.copy.ts:27@f06fcd50 BLACKSMITH_SMITH_LINE -->

### Card upgrade

UPGRADE {step} OF {limit} <!-- axiomancer-mobile/state/presenters/card-upgrade.copy.ts:14@f06fcd50 cardUpgradeStepLabel -->

, {count} copies <!-- axiomancer-mobile/state/presenters/card-upgrade.copy.ts:24@f06fcd50 copies -->

{name}{copies}, {stepLabel}, on the centre bead <!-- axiomancer-mobile/state/presenters/card-upgrade.copy.ts:25@f06fcd50 cardUpgradeBeadA11yLabel -->

Turns the wheel to bring this card to the centre. <!-- axiomancer-mobile/state/presenters/card-upgrade.copy.ts:29@f06fcd50 CARD_UPGRADE_SIDE_BEAD_HINT -->

Hold to upgrade {name} <!-- axiomancer-mobile/state/presenters/card-upgrade.copy.ts:38@f06fcd50 cardUpgradeHoldA11yLabel -->

Keep holding until the ring closes. Letting go early upgrades nothing. <!-- axiomancer-mobile/state/presenters/card-upgrade.copy.ts:40@f06fcd50 CARD_UPGRADE_HOLD_A11Y_HINT -->

The card as it is: {name} <!-- axiomancer-mobile/state/presenters/card-upgrade.copy.ts:45@f06fcd50 cardUpgradePairA11yLabel -->

The card as it will be: {name} <!-- axiomancer-mobile/state/presenters/card-upgrade.copy.ts:45@f06fcd50 cardUpgradePairA11yLabel -->

### Reward screens

#### Where a relic came from

*(relic paid for a completed quest)*

PAYMENT FOR {questName.toUpperCase()} <!-- axiomancer-mobile/state/presenters/relic-source.copy.ts:8@f06fcd50 questRewardSource -->

*(relic paid for sparing a foe)*

FOR SPARING {foeName.toUpperCase()} <!-- axiomancer-mobile/state/presenters/relic-source.copy.ts:13@f06fcd50 spareGearSource -->

*(relic dropped by an elite you beat)*

TAKEN FROM {eliteName.toUpperCase()} <!-- axiomancer-mobile/state/presenters/relic-source.copy.ts:18@f06fcd50 eliteDropSource -->

#### The spoils draft

Tap to choose; tap again to read it in full <!-- axiomancer-mobile/state/presenters/combat-reward.copy.ts:6@f06fcd50 SPOILS_TILE_HINT -->

Add a card to your deck <!-- axiomancer-mobile/state/presenters/combat-reward.copy.ts:9@f06fcd50 SPOILS_OFFER_TITLE -->

Take nothing — keep the deck lean <!-- axiomancer-mobile/state/presenters/combat-reward.copy.ts:12@f06fcd50 SPOILS_SKIP_A11Y -->

Take the selected card <!-- axiomancer-mobile/state/presenters/combat-reward.copy.ts:13@f06fcd50 SPOILS_TAKE_A11Y -->

*(after beating an elite)*

BACK TO THE CARDS <!-- axiomancer-mobile/state/presenters/combat-reward.copy.ts:22@f06fcd50 ELITE_UPGRADE_BACK_LABEL -->

chance picked {cardName} <!-- axiomancer-mobile/state/presenters/combat-reward.copy.ts:26@f06fcd50 eliteUpgradeNote -->

### Encounter reveal

*(on an elite's reveal, as the second row of its narrator card)*

{line}
Holds the road to {held} <!-- axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts:123@f06fcd50 arrivalCardPanel -->

*(on an elite reveal, when it holds a road to a place)*

Holds the road to {place} <!-- axiomancer-mobile/components/combat/encounter/reveal.copy.ts:30@f06fcd50 heldRoadLine -->

*(boss reveal, held title card; Breakwater boss)*

Chapter 1 boss <!-- axiomancer-mobile/components/combat/encounter/reveal.copy.ts:8@f06fcd50 BOSS_CARD_SUBTITLE_BY_MAP.breakwater -->

*(boss reveal, held title card; Charcoal Wood boss)*

Chapter 2 boss <!-- axiomancer-mobile/components/combat/encounter/reveal.copy.ts:9@f06fcd50 BOSS_CARD_SUBTITLE_BY_MAP.charcoal-wood -->

*(boss reveal, held title card; Beacon Crags boss)*

Chapter 3 boss <!-- axiomancer-mobile/components/combat/encounter/reveal.copy.ts:10@f06fcd50 BOSS_CARD_SUBTITLE_BY_MAP.beacon-crags -->

*(boss reveal, held title card; Lantern Deep boss)*

Chapter 4 boss <!-- axiomancer-mobile/components/combat/encounter/reveal.copy.ts:11@f06fcd50 BOSS_CARD_SUBTITLE_BY_MAP.lantern-deep -->

tap to face it <!-- axiomancer-mobile/components/combat/encounter/reveal.copy.ts:23@f06fcd50 BOSS_CARD_HINT -->

### Combat summary

*(on defeat, when your VITAE ran out)*

Your VITAE ran out on the ground here. You came all this way to be seen, and the last thing to look at you was this. Your hands are still open. <!-- axiomancer-mobile/components/combat/encounter/combat-summary.copy.ts:16@f06fcd50 DEFEAT_CAUSE_LINES.vitae -->

*(on defeat, when the turns ran out)*

The turns ran out with it still standing. You waited for a better moment and none came, and the waiting was yours. Your hand is still raised. <!-- axiomancer-mobile/components/combat/encounter/combat-summary.copy.ts:17@f06fcd50 DEFEAT_CAUSE_LINES.turn-limit -->

### The mercy check

It lies still and does not ask. <!-- axiomancer-mobile/state/presenters/mercy-check.copy.ts:10@f06fcd50 MERCY_CHECK_PROMPT.title -->

It is yours to end, or to leave, and no lamp is lit to see which. <!-- axiomancer-mobile/state/presenters/mercy-check.copy.ts:11@f06fcd50 MERCY_CHECK_PROMPT.sub -->

*(only if you spare it, on the spared card)*

{fromName} becomes {toName} <!-- axiomancer-mobile/state/presenters/mercy-check.copy.ts:29@f06fcd50 spareCardValue -->

### Fight end

*(after a win, on the level panel)*

{xpOwed} XP to level {nextLevel} <!-- axiomancer-mobile/state/presenters/fight-end.copy.ts:21@f06fcd50 fightEndXpToLevelLine -->

*(on the level panel, read by a screen reader)*

Tap to skip to the end <!-- axiomancer-mobile/state/presenters/fight-end.copy.ts:33@f06fcd50 FIGHT_END_PANEL_A11Y_HINT -->

### Death and return

*(on death)*

You come to on the road you walked in by, with one breath in you and no more. The place that felled you is still there, and it can be walked again. <!-- axiomancer-mobile/state/presenters/death-return.copy.ts:12@f06fcd50 DEATH_RETURN_BODY -->

What you carried is still yours. Only the breath is spent, and the next fall will not give it back. Sleep before you go on. <!-- axiomancer-mobile/state/presenters/death-return.copy.ts:15@f06fcd50 DEATH_RETURN_KEPT -->

### Game over

*(on the second fall before a rest, which ends the run)*

You lie where you fell, and the road does not slow for it. What you learned of the foes is kept. Another comes up from the windmill now, and I count them as I counted you. <!-- axiomancer-mobile/state/presenters/game-over.copy.ts:9@f06fcd50 GAME_OVER_BODY -->

### Chapter complete

*(on leaving the Charcoal Wood)*

THE CHARCOAL WOOD <!-- axiomancer-mobile/state/presenters/chapter-complete.copy.ts:10@f06fcd50 CHAPTER_COMPLETE_CHAPTER_NAMES.charcoal-wood -->

*(on leaving the Beacon Crags)*

THE BEACON CRAGS <!-- axiomancer-mobile/state/presenters/chapter-complete.copy.ts:11@f06fcd50 CHAPTER_COMPLETE_CHAPTER_NAMES.beacon-crags -->

*(on leaving the Lantern Deep)*

THE LANTERN DEEP <!-- axiomancer-mobile/state/presenters/chapter-complete.copy.ts:12@f06fcd50 CHAPTER_COMPLETE_CHAPTER_NAMES.lantern-deep -->

CARDS IN DECK <!-- axiomancer-mobile/state/presenters/chapter-complete.copy.ts:33@f06fcd50 CHAPTER_COMPLETE_STAT_LABELS.deck -->

{n} / {of} <!-- axiomancer-mobile/state/presenters/chapter-complete.copy.ts:38@f06fcd50 chapterStatOf -->

### The Story page

Open the story so far <!-- axiomancer-mobile/state/presenters/story.engine.ts:22@f06fcd50 STORY_ROW_HINT -->

*(chapter heading, above its beats)*

ACT {act} · CHAPTER {chapter} <!-- axiomancer-mobile/state/presenters/story.engine.ts:36@f06fcd50 head -->

{head} · {name} <!-- axiomancer-mobile/state/presenters/story.engine.ts:37@f06fcd50 storyChapterHeading -->

THE CHARCOAL WOOD <!-- axiomancer-mobile/state/presenters/story.engine.ts:28@f06fcd50 CHAPTER_NAMES.1-2 -->

THE BEACON CRAGS <!-- axiomancer-mobile/state/presenters/story.engine.ts:29@f06fcd50 CHAPTER_NAMES.1-3 -->

THE LANTERN DEEP <!-- axiomancer-mobile/state/presenters/story.engine.ts:30@f06fcd50 CHAPTER_NAMES.1-4 -->

#### ACT 1 · CHAPTER 1 · THE BREAKWATER

*(told when the scene at The Windmill has played)*

The one lamp <!-- axiomancer-mechanics/src/Story/story-beats.ts:62@f06fcd50 STORY_BEATS.title -->

There was one Lamp over all this country, hung above a mountain inland on a chain of four hundred links. It burned without oil, and nothing beneath it cast a shadow. Then it was let down and broken and the pieces were sold to those who could pay. You came to the coast long after, on foot, and at the windmill a woman asked you to find her brother, and no one else would go. <!-- axiomancer-mechanics/src/Story/story-beats.ts:63@f06fcd50 STORY_BEATS.body -->

*(told when the scene at The Harbour Light Pier has played)*

The harbour light <!-- axiomancer-mechanics/src/Story/story-beats.ts:68@f06fcd50 STORY_BEATS.title -->

The tower on the far head has no fire in it. Thirty years gone the council sat one evening and sold the harbour lamp to the lord of the keep by a show of hands. Each house that raised a hand was paid in coin. No word was sent to the ships. That night the sea came up the harbour steps as far as the third stair, and stood there, and went down again. <!-- axiomancer-mechanics/src/Story/story-beats.ts:69@f06fcd50 STORY_BEATS.body -->

*(told when the scene at The Wreck has played)*

The boat on the rocks <!-- axiomancer-mechanics/src/Story/story-beats.ts:74@f06fcd50 STORY_BEATS.title -->

She lay on the outer reef with her back broken across it. Her nets were aboard and her oars were shipped and there was no one in her. The town calls that reef the Gape and fishes in its lee. No one from the town had gone out to look for her men. It went on with its work in the dark, and showed no lantern. <!-- axiomancer-mechanics/src/Story/story-beats.ts:75@f06fcd50 STORY_BEATS.body -->

*(told after the quest "The Boat on the Rocks" is completed)*

What the master did <!-- axiomancer-mechanics/src/Story/story-beats.ts:80@f06fcd50 STORY_BEATS.title -->

You found the boat's men under an overhang where the sea could not see their fire, seven at it and the master apart. Abel Corse had been master of the boat for forty years. That night he saw a white light on the head and put her on the rocks himself, and called it home. His daughter's boy was in the bow, eleven years old, and called the rocks twice. The master lived. The boy did not. <!-- axiomancer-mechanics/src/Story/story-beats.ts:81@f06fcd50 STORY_BEATS.body -->

*(told after the quest "The Light He Saw" is completed)*

The log of a light <!-- axiomancer-mechanics/src/Story/story-beats.ts:86@f06fcd50 STORY_BEATS.title -->

Enoch Marrable climbed the tower each dusk and entered a light that was not there. The town paid him four shillings a week to write it, so the charts inland still showed the head as lit and the ships still came. He told you what the master had seen. It was no lamp of his. It was the sea door under the keep, standing open. <!-- axiomancer-mechanics/src/Story/story-beats.ts:87@f06fcd50 STORY_BEATS.body -->

*(told after the quest "The Paid Key" is completed)*

The serjeant's bread <!-- axiomancer-mechanics/src/Story/story-beats.ts:92@f06fcd50 STORY_BEATS.title -->

The warden had been paid a key when the lamp was taken, and he had never turned it. At the keep gate Serjeant Dunmore took it and let you pass, and told you to tell his son nothing. The boy went in at sixteen to serve the lord, and his shadow came out alone that evening. Each night the serjeant kneels and puts bread through the grate, and something takes it. <!-- axiomancer-mechanics/src/Story/story-beats.ts:93@f06fcd50 STORY_BEATS.body -->

*(told once the Saint Beneath is beaten, spared or finished)*

What the Saint bought <!-- axiomancer-mechanics/src/Story/story-beats.ts:98@f06fcd50 STORY_BEATS.title -->

The lord of the sea keep bought the harbour lamp and sat down beside it to see what a man looked like who cast no shadow. He did not get up. The light took the edges from him year by year, and the town fed him its drowned through the sea door, and called him a saint because the ships still came. He was done now, and the town did not ask how. <!-- axiomancer-mechanics/src/Story/story-beats.ts:99@f06fcd50 STORY_BEATS.body -->

*(told when the scene at The Far Bank has played)*

The fire on the cliff <!-- axiomancer-mechanics/src/Story/story-beats.ts:104@f06fcd50 STORY_BEATS.title -->

From the far bank the keep was dark and the tower was dark. You had carried the harbour's lamp out of that room, a splinter of the Lamp no longer than your thumb. At nightfall the town built a fire on the cliff with its own hands, and stood its children at the rail before it, and waited for what the water would do. Inland a mountain showed one point of fire that had not been there at dusk. <!-- axiomancer-mechanics/src/Story/story-beats.ts:105@f06fcd50 STORY_BEATS.body -->

#### ACT 1 · CHAPTER 2 · THE CHARCOAL WOOD

*(told on entering the Charcoal Wood)*

Fire by the night <!-- axiomancer-mechanics/src/Story/story-beats.ts:110@f06fcd50 STORY_BEATS.title -->

Over the bridge the smoke that stood above the far bank had its source. Clamps smoked under sod in rings in every clearing, and the burners sold what came out of them by the night. No one in that wood asked what a fire was for, only how long you wanted it. On the bridge I told you that I had stood under the Lamp once. I said nothing more, and you did not ask. <!-- axiomancer-mechanics/src/Story/story-beats.ts:111@f06fcd50 STORY_BEATS.body -->

*(told once the fight at The Wayside Cross is won)*

The Collier <!-- axiomancer-mechanics/src/Story/story-beats.ts:116@f06fcd50 STORY_BEATS.title -->

What burned in the Lamp's place was whatever would. The burners' wood grew from a burying ground, and Absalom Tarr, the Collier, saw it so by his piece. His daughter lay in that ground. He had sold the fire that would have kept her. He buried the piece in the oldest kiln under the wayside cross and looked at it until only the looking was left. You took it from the ash. Her shoes were still on the chapel step. <!-- axiomancer-mechanics/src/Story/story-beats.ts:117@f06fcd50 STORY_BEATS.body -->

*(told on entering the Beacon Crags)*

Two pieces <!-- axiomancer-mechanics/src/Story/story-beats.ts:122@f06fcd50 STORY_BEATS.title -->

The stair to the crags was cut up the southern cliff before the burners came. Its rope rail had rotted through on the fourth flight, and a ledge below kept whoever had leaned on it. You carried two pieces now, the harbour's and the Collier's, and they would not lie quiet together. They leaned toward each other like the halves of a wound. I counted the steps for you. Above the last of them the beacon burned. <!-- axiomancer-mechanics/src/Story/story-beats.ts:123@f06fcd50 STORY_BEATS.body -->

#### ACT 1 · CHAPTER 3 · THE BEACON CRAGS

*(told on entering the Beacon Crags)*

The beacon <!-- axiomancer-mechanics/src/Story/story-beats.ts:128@f06fcd50 STORY_BEATS.title -->

The fire you saw from the far bank burned on the summit of the crags, and seen close it faced away from the valley. Not one light showed below. A house of brothers on that mountain kept its rule in the dark and would not buy a light, and they would have had you stay. The road went on past their door. The beacon had been lit the night you crossed the bridge. <!-- axiomancer-mechanics/src/Story/story-beats.ts:129@f06fcd50 STORY_BEATS.body -->

*(told once the fight at The Stone Gate is won)*

The Beaconward <!-- axiomancer-mechanics/src/Story/story-beats.ts:134@f06fcd50 STORY_BEATS.title -->

Silas Penhallow, the Beaconward, kept the stone gate for a master he never saw. When fire came up the stair he lit the beacon from his piece, its glass turned down a shaft into the mountain. It never warned the valley. It told the thing below that fire was on the stair, and since the bridge the fire was yours. He asked if you had seen his master. You took his piece. His stool was worn to his shape. <!-- axiomancer-mechanics/src/Story/story-beats.ts:135@f06fcd50 STORY_BEATS.body -->

*(told on entering the Lantern Deep)*

Under the ice <!-- axiomancer-mechanics/src/Story/story-beats.ts:140@f06fcd50 STORY_BEATS.title -->

The stair to the deep went down under the glacier, and the ice held climbers in its walls where the cold had stopped them, upright, still roped. On the way down I told you how the giant breathes below and how the great light hangs over it, before you could hear or see either. Then I stopped. At the mine mouth I had told you the galleries before you saw them too. You did not ask how I knew. <!-- axiomancer-mechanics/src/Story/story-beats.ts:141@f06fcd50 STORY_BEATS.body -->

#### ACT 1 · CHAPTER 4 · THE LANTERN DEEP

*(told on entering the Lantern Deep)*

The light below <!-- axiomancer-mechanics/src/Story/story-beats.ts:146@f06fcd50 STORY_BEATS.title -->

The stair came down through the roof of a cavern so wide its far wall was a rumour. Far below a light hung over something very large, and the light was dimming. Everything under that roof was paid for, the ferry and the candles and the water in the channels. No one could tell you what the light was for, only what it cost. I told you the count of the steps down, and that I was near now. <!-- axiomancer-mechanics/src/Story/story-beats.ts:147@f06fcd50 STORY_BEATS.body -->

*(told once the fight at The Ruined City is won)*

The Creditor <!-- axiomancer-mechanics/src/Story/story-beats.ts:152@f06fcd50 STORY_BEATS.title -->

Obadiah Strand, the Creditor, held the debt of every lamp. The burners' smoke, the crag tolls and the ferry's fee ran into his books, ruled in an old, fine hand. His piece was a pledge, and he read it until only the reading was left. In his books you read what the light was for. The largest piece hangs over a giant that sleeps only while it burns, and it is failing. You took the pledge. His pen was wet. <!-- axiomancer-mechanics/src/Story/story-beats.ts:153@f06fcd50 STORY_BEATS.body -->

*(told once the scene at The Deep Stair has played)*

The asking <!-- axiomancer-mechanics/src/Story/story-beats.ts:158@f06fcd50 STORY_BEATS.title -->

I was waiting at the head of the deep stair, in the flesh. I was the last lamplighter. I kept the tally of the lights, and I was paid to lower the first one. I counted every mercy you gave and every finishing, and I saw each one. You came to be seen. Now you are, by the one witness left, and I forgive nothing. The pieces want to be whole, and so do I. I asked you for them. <!-- axiomancer-mechanics/src/Story/story-beats.ts:159@f06fcd50 STORY_BEATS.body -->

#### Before anything is told

*(on the Story page)*

Nothing is told yet. The telling starts at the sea, and it keeps the count of every step you take from there. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:36@f06fcd50 STORY_PAGE_EMPTY_LINE -->

### The journal's STORY row

*(before anything is told)*

Nothing told yet. <!-- axiomancer-mobile/state/presenters/narration.copy.ts:33@f06fcd50 STORY_ROW_EMPTY_LINE -->

*(read by a screen reader, when a beat is unread)*

{STORY_ROW_HINT}, a beat unread <!-- axiomancer-mobile/state/presenters/story.engine.ts:88@f06fcd50 buildStoryRow.accessibilityLabel -->



