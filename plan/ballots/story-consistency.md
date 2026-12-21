# Story consistency: lines that contradict The Carried Light

> Spec 177, A31 (T, `/oversight`, 2026-12-08: "Plot work to fix the contradictions").
> A blind read of every line the player sees (`docs/reports/narrative/2026-12-08-narrative-all.md`, a snapshot of `main` at
> `dfd8ed0ae`, read alone by a separate agent) was checked against the story
> (`axiomancer-mechanics/content/story/story-overview.md`) and the approved lines of
> `plan/ballots/narrator-chapter1.md`. Each row below is one contradiction. This is a list,
> not a ballot: T has not voted on it, and the replacements are written in the house voice
> with no ballot (spec 177, "The replacements, without a ballot").

## How a row reads

- **Where:** the source file that holds the line.
- **Old:** the line as it stands, quoted exactly, one backticked string per bullet. The test
  looks for each string in **Where**.
- **Contradicts:** the ruling, beat or approved line it breaks, quoted.
- **Fix:** what replaces it, and the chunk that does it.
- **New:** the replacement, quoted, once a row is fixed. Empty while the row is open.
- **Status:** `open` or `fixed`.

A row marked `open` must still have every **Old** string in its **Where** file. A row marked
`fixed` must have none of them there, and a **New** line. `scripts/story-consistency.test.mjs`
(in root `npm test`) checks both, so the list cannot drift from the game. Whoever fixes a row
quotes its new line here and flips its status in the same pull request.

## Rows

### SC-01 · The lighthouse blurb says the light turns

- **Where:** `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts` (`bw-l5`)
- **Old:**
  - `The light still turns. Mind the stair.`
- **Contradicts:** the story's Breakwater ending, "the lighthouse still dark" (story overview, Act 1 notes); the approved quest line, "No lamp has burned in that tower for thirty years" (`narrator-chapter1.md`, C-02); the cliff-road scene, "the tower stands unlit against the sky" (S-13). Every scene plays with the tower dark.
- **Fix:** a blurb of at most 18 words that says the tower is dark and keeps the warning about the stair. Chunk 177.32.
- **New:** `The lamp room is dark. Mind the stair. The seventh from the top is loose.`
- **Status:** fixed

### SC-02 · The far bank blurb says nothing changed

- **Where:** `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts` (`bw-b2`)
- **Old:**
  - `The lighthouse is still dark. You did all this, and nothing changed.`
- **Contradicts:** the far-bank scene: "The keep is dark and the tower is dark", the town builds its fire, "the black water has begun to move toward the fire" (`narrator-chapter1.md`, S-22); the bridge turn-in, "it has gone slack as a widow's purse" (C-04). The keep goes dark, the chain goes slack and the sea moves.
- **Fix:** a blurb of at most 18 words that says what the crossing changed: the keep dark, the chain slack, the sea moving. Chunk 177.32.
- **New:** `The keep is dark and the chain gone slack. The black water moves toward the fire.`
- **Status:** fixed

### SC-03 · The harbour town blurb says warm and loud

- **Where:** `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts` (`bw-t4`)
- **Old:**
  - `Warm, loud, and paid for in advance.`
- **Contradicts:** the harbour-town scene: "The town sits to its supper behind closed shutters, and the bowls are shallow and the children quiet" (`narrator-chapter1.md`, S-10); the beat sheet, "The town at supper behind closed shutters. A year of poor wrecks." The town is shuttered, hungry and quiet.
- **Fix:** a blurb of at most 18 words for a shuttered, hungry, quiet town. Chunk 177.32.
- **New:** `Shutters drawn at supper. The bowls are shallow and the children quiet.`
- **Status:** fixed

### SC-04 · The chapel blurb says it is empty

- **Where:** `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts` (`bw-l2`)
- **Old:**
  - `An empty chapel over the sea.`
- **Contradicts:** the chapel scene: "They kneel beneath it to the lord of that house and call him the Saint Beneath" (`narrator-chapter1.md`, S-12); the beat sheet, "They pray to the lord there as the Saint Beneath." The town kneels there.
- **Fix:** a blurb of at most 18 words for a chapel the town kneels in, turned to face the keep. Chunk 177.32.
- **New:** `The chapel was turned on rollers to face the keep. The town kneels there.`
- **Status:** fixed

### SC-05 · The bridge blurb says there is no keeper

- **Where:** `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts` (`bw-b1`)
- **Old:**
  - `A toll-house with no keeper. Across it, a wood full of smoke.`
- **Contradicts:** the cast table, "Tolliver Pease ... Keeps the chain" (story overview, The cast of Chapter 1); the bridge turn-in, "I heard it in the chain" (`narrator-chapter1.md`, C-04). Tolliver Pease keeps the chain at the toll-house.
- **Fix:** a blurb of at most 18 words that keeps the smoke and the chain and drops the empty toll-house. Chunk 177.32.
- **New:** `Tolliver Pease keeps the chain. Across the bridge, a wood full of smoke.`
- **Status:** fixed

### SC-06 · The bridge's travel prompt says there is no keeper

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts` (`bw-b2` travel)
- **Old:**
  - `The bridge has a toll-house and no keeper. Across it, the road runs into a wood full of smoke.`
- **Contradicts:** the same as SC-05: Tolliver Pease keeps the chain, and the prompt is read at the bridge he keeps.
- **Fix:** a prompt of at most 45 words that names the keeper's chain, slack or gone, and keeps the road into the smoke. Chunk 177.32.
- **New:** `Behind you Tolliver Pease keeps a chain gone slack. Ahead the road runs into a wood full of smoke.`
- **Status:** fixed

### SC-07 · The smith line says a lean-to forge with coals breathing

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts` (`breakwaterVillagePool`, which gave the Breakwater's villages the shared `ANVIL_LINE`)
- **Old:**
  - `return villagePool(nodeId, place, ANVIL_LINE);`
- **Contradicts:** the harbour-town scene: "Osric Kell stands at a cold forge and looks at the iron you carry. He says, Poor, and goes back in" (`narrator-chapter1.md`, S-10); the cast table, "One or two words. Iron only."
- **Fix:** a smith line of its own for each of the Breakwater's two villages, `bw-t4` (Osric Kell at his cold forge) and `bw-m5` (the walled manor's smith), in place of `ANVIL_LINE` there; the later maps keep `ANVIL_LINE`. Chunk 177.32.
- **New:** `Osric Kell keeps a cold forge. He forged the chain the harbour's lamp was let down on, and was paid by the link, and has made no chain since. He looks at your dice and says, Iron, and holds out his hand.` (`bw-t4`, rewritten by 316.2 to plant the cast sheet's chain; first fixed as `Osric Kell keeps a cold forge, and the anvil is bare. He looks at the dice you carry and says, Iron, and holds out his hand.`); `Behind the manor wall a forge is lit, and the coal was bought dear from inland. The smith looks at your dice and names no price.` (`bw-m5`)
- **Status:** fixed
- **Note:** the `ANVIL_LINE` constant stays for the later maps, so the test cannot look for it. This row's Old is the one place the Breakwater took it from, gone now.

### SC-08 · The crossroads: a hangman in the blurb, a cresset in the scene

- **Where:** `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts` (`bw-w2`)
- **Old:**
  - `The town paid its hangman by the neck. He was never short of work.`
- **Contradicts:** the approved scene, "a frame of grey oak with an iron cresset hung from its arm, to bring walkers in off the heath" (`narrator-chapter1.md`, S-02); the beat sheet, "A gallows so old that no one remembers the law it served." The place name and the blurb say gallows and hangman, the scene says a cresset, and no line holds all three.
- **Fix:** per call #9 (spec 177, taken at its default): keep the approved scene and its cresset, and let the blurb say the frame was the old gallows, given a cresset when its law was forgotten, within 18 words. The place name stays. Chunk 177.32.
- **New:** `The frame was the old gallows. They hung a cresset on it when its law was forgotten.`
- **Status:** fixed

### SC-09 · Ann Greave's brother is never told

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts` (`bw-b2` scene)
- **Old:**
  - `Then they go down to the rail and stand in a row with their children before them and wait, and someone has brought the book. Beyond the reef the black water has begun to move toward the fire.`
- **Contradicts:** the turn-in sends word to Ann Greave and nothing delivers it; the beat sheet gave Ann a line at the walled manor (`bw-m5`), and the approved manor scene has none ("No one at the gate asks your name or your road", `narrator-chapter1.md`, S-21).
- **Fix:** per call #10 (spec 177, taken at its default): one added sentence in the far-bank scene (`bw-b2`), Ann at the rail with her brother beside her, since that scene always plays after the camp. The turn-in line stays as it is. Chunk 177.32.
- **New:** `Ann Greave stands at the rail with her brother beside her and holds his sleeve.` (added to the far-bank scene, `bw-b2`, as the start of its third panel (the second panel was split in two to stay under the 80-word panel cap), and to S-22 in `narrator-chapter1.md`)
- **Status:** fixed
- **Note:** the turn-in line stays as it is (the Fix), so its text cannot be this row's Old. Old is the far-bank panel as it stood, before Ann was added to it.

### SC-10 · Green Jelly's journal tells of The Face Broker

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts` (Green Jelly)
- **Old:**
  - `title: 'The Face Broker',`
  - `Every bargain she has struck is recorded in a face she keeps and cannot wear.`
- **Contradicts:** Green Jelly's own description, which names a jelly and not a broker of faces; story ruling 1, "nothing from the story that stood here before". The journal predates the story and tells of a different creature.
- **Fix:** per call #11 (T, 2026-12-09): the journal is removed now, and its story is written in the enemy sessions (134.5). The description, moves and numbers stay. Chunk 177.31.
- **New:** `(none: the journal is removed; its story is written with the enemy sessions, 134.5)`
- **Status:** fixed

### SC-11 · Green Jelly's final lines tell of The Face Broker

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts` (Green Jelly)
- **Old:**
  - `The stolen reflections leave her all at once, a spring tide of other people\'s faces.`
  - `She reached for your reflection and found your resolve wearing it.`
- **Contradicts:** the same as SC-10: the lines tell of a creature that trades in stolen faces, which the jelly's description does not name.
- **Fix:** per call #11 (T, 2026-12-09): the final lines are removed now and written with the enemy sessions (134.5). Chunk 177.31.
- **New:** `(none: the final lines are removed; they are written with the enemy sessions, 134.5)`
- **Status:** fixed

### SC-12 · The Death Beholder's stage lines tell of The Hinge-Priest

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts` (Death Beholder)
- **Old:**
  - `He shuts one more. You did not know it was open until you heard it.`
  - `He turns the room on its pins. Every way out now opens toward him.`
  - `He kneels lower. Bronze finds the seam of the room and the room stops having a far side.`
- **Contradicts:** the Death Beholder's description: "An eye that outlived its seeing. The sockets are empty" names an eye, and the stage lines tell of the labyrinth's bronze door-warden. Story ruling 1 and ruling 9 (the boss is not a door-warden).
- **Fix:** per call #11 (T, 2026-12-09): the stage lines are removed now and written with the enemy sessions (134.5). Chunk 177.31.
- **New:** `(none: the stage lines are removed, the stage names and numbers stay; written with the enemy sessions, 134.5)`
- **Status:** fixed

### SC-13 · The Death Beholder's final lines tell of The Hinge-Priest

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts` (Death Beholder)
- **Old:**
  - `The hinge-priest comes apart at every joint at once.`
  - `He folds shut along his own seams, the way a door closes on an empty room, and stays closed.`
- **Contradicts:** the same as SC-12.
- **Fix:** per call #11 (T, 2026-12-09): the final lines are removed now. Chunk 177.31.
- **New:** `(none: the final lines are removed; they are written with the enemy sessions, 134.5)`
- **Status:** fixed

### SC-14 · The Death Beholder's journal tells of The Hinge-Priest

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts` (Death Beholder)
- **Old:**
  - `title: 'The Hinge-Priest',`
  - `The house needed something to believe in its doors, so it built a believer.`
- **Contradicts:** the same as SC-12.
- **Fix:** per call #11 (T, 2026-12-09): the journal is removed now. Chunk 177.31.
- **New:** `(none: the journal is removed; its story is written with the enemy sessions, 134.5)`
- **Status:** fixed

### SC-15 · The labyrinth has a second narrator

- **Where:** `axiomancer-mechanics/src/World/Labyrinth/content/act3.content.ts` (the Sophist's study)
- **Old:**
  - `Warden, narrator, cautionary footnote.`
- **Contradicts:** story ruling 5, "The Keeper is the Narrator". The labyrinth's Sophist calls himself the narrator.
- **Fix:** none yet, by T's word (call #12, 2026-12-09): the labyrinth (Aporia) is left as it is. It predates the story and sits behind the Lantern Deep's sealed vault, which the story gives to Act 2. It is recorded as Open question 6 in `story-overview.md`, to be rewritten or retired when Act 2 is written, and its Sophist stays its own narrator until then. This row stays open; no chunk fixes it.
- **New:**
- **Status:** open

### SC-16 · The field road blurb says the barley rotted this year

- **Where:** `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts` (`bw-w3`)
- **Old:**
  - `The barley rotted in the ear this wet year. Nobody has come to cut it.`
- **Contradicts:** the windmill scene, "fields gone to thistle and dock and the grey stalks of a grain no one has sown in living memory" (`narrator-chapter1.md`, S-01). No one has sown a crop to rot this year.
- **Fix:** a blurb of at most 18 words for fields no one sows, where the grain comes up grey. Chunk 316.2.
- **New:** `No one has sown these fields since the lamp came down. The grain comes up grey regardless.`
- **Status:** fixed

### SC-17 · The cave face blurb drowns the fishermen

- **Where:** `axiomancer-mobile/state/exploration-maps/breakwater.layout.ts` (`bw-c0`)
- **Old:**
  - `Still water under the cliff. Its fishermen went down with their pots.`
- **Contradicts:** the fishermen's camp, "Seven men sit about a fire of wreckwood" (S-08), and the turn-in, "Seven living" (C-01). Read on the road to the camp, the blurb tells the player the men they are sent to find are dead.
- **Fix:** a blurb of at most 18 words for the still cove and the cold glow in the weed, from the beat sheet's cave face row. Chunk 316.2.
- **New:** `Still water under the cliff, and a cold glow in the weed that is nobody's light.`
- **Status:** fixed

### SC-18 · The Saint's story beat says he could have been spared

- **Where:** `axiomancer-mechanics/src/Story/story-beats.ts` (the sea keep's beat)
- **Old:**
  - `He was done now, by mercy or by the blade, and the town did not ask which.`
- **Contradicts:** the mercy check, which normals and elites ask and "a boss never does" (`docs/game-model.md`); the Saint Beneath is the Breakwater's boss, so the blade is the only way he is done.
- **Fix:** the beat's last sentence keeps the town's silence and drops the mercy. Chunk 316.10.
- **New:** `He was done now, and the town did not ask how.`
- **Status:** fixed

### SC-19 · The Death Beholder's page tells one lord who bought his piece

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts` (`journal-death-beholder`)
- **Old:**
  - `He was a man with a small country and the means to keep it, and when the pieces of `
- **Contradicts:** the overview's three later lords, all fought as the Death Beholder: the Collier "buried his piece in the oldest kiln", the Beaconward "carries his piece on him", and the Creditor's "own piece is a pledge he took". None of them paid for his piece, and one page cannot tell one man when it is read after three doors.
- **Fix:** the page tells all three, each by how he came to hold his piece, and keeps the looking that took them. Chunk 316.10.
- **New:** `Past the river three men held pieces of the Lamp, one buried in a kiln, one carried up a stair, one taken in pledge.` (the page's first sentence; the rest keeps the old page, made plural, and ends on the penitent coming through each door in turn)
- **Status:** fixed

### SC-20 · The Forge's host line is the smith's

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts` (`LD_FORGE_LINE`, `ld-14`)
- **Old:**
  - `Ivo Bask says, Four hundred and nine, and looks at your dice.`
- **Contradicts:** the cast sheet, "Temperance Vosk · Keeps the forge village for the Creditor. Formal. Says what you owe and that it is not her doing." A village's description is its host's line on the hub, under the host's portrait; Ivo Bask is the smith, and he speaks on the Anvil screen already (`blacksmith.copy.ts`, `Two thousand and six`), so the hub had the smith speak twice and the host never.
- **Fix:** the host line keeps the forge's debt stamp and gives the last word to Temperance Vosk, at most 45 words. Chunk 316.10.
- **New:** `The forge casts cradles for the Creditor's lamps and stamps each with its debt while still red. The apprentices are stamped too, on the hand. Temperance Vosk says, You owe the Creditor for the stair and the bed. It is not my doing.`
- **Status:** fixed

### SC-21 · The Breakwater's host lines are smith lines

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts` (`breakwaterVillagePool`, `bw-t4` and `bw-m5`)
- **Old:**
  - `BREAKWATER_SMITH_LINES[nodeId] ?? ANVIL_LINE`
- **Contradicts:** the village hub, which shows the village's description as the host's line under the host's portrait (`village.engine.ts`, `hostLine`), while the smith speaks on the Anvil screen (`blacksmith.copy.ts`: Osric Kell at `bw-t4`, the manor's smith at `bw-m5`). The hub had Osric Kell speak for the harbour's host and then again at his forge; S-10 gives the town's host no forge.
- **Fix:** a host line of its own for each village, the town's lit lane and the manor's open gate, true to S-10 and S-21; the smith lines stay on the Anvil screen. `ANVIL_LINE`, read by no village since the later maps took their own lines, is removed. This replaces SC-07's New. Chunk 316.10.
- **New:** `The harbour town keeps one lane lit for strangers, with the inn, the shop and the forge on it, and shutters on the rest. Behind the shutters the town counts your coin through the gap and lays wagers on the sum.` (`bw-t4`); `The manor was built before the lamp was sold, when a wall was only for the wind. Its gate stands open still, and every candle in its windows is marked down the side.` (`bw-m5`)
- **Status:** fixed

### SC-22 · The gorge bridge has the river bridge's count

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts` (`bc-9` hazard)
- **Old:**
  - `I count them for you as you go, two hundred and twelve, and the hundred and ninth is gone.`
- **Contradicts:** the river bridge, "two hundred and twelve paces from the chain to the far bank" (`cw-1`). The Keeper counts everything once and exactly; the same number for a second bridge reads as his slip, not his count.
- **Fix:** another count for the gorge bridge's planks; the missing hundred and ninth stays. Chunk 316.10.
- **New:** `I count them for you as you go, a hundred and sixty, and the hundred and ninth is gone.`
- **Status:** fixed

### SC-23 · The Toll-Keeper seizes a causeway he never kept

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts` (`enemy-toll-keeper`, the third phase's DANGER)
- **Old:**
  - `name: 'Seize the Causeway', kind: 'danger',`
- **Contradicts:** his own description and page, which keep the toll on the high pass (`bw-p3`, the toll hut on the foothill path); the causeway is the keep's road, held by the Wreckmaster and the Tide-Gate.
- **Fix:** the move's name only; its rule, its numbers and its text are unchanged. Chunk 316.10.
- **New:** `Seize the Pass`
- **Status:** fixed

### SC-24 · Six relics say their signature in older words

- **Where:** `axiomancer-mechanics/src/Items/relic.library.ts`
- **Old:**
  - `'+5 Mind while worn. Gain REFLECT 50%.'`
  - `'+5 Body and +20 max VITAE while worn. Your next SACRIFICE heals you instead of costing VITAE; it still counts as a SACRIFICE.'`
  - `"+5 Mind while worn. HEAL 5, then trigger the foe's LEECH."`
- **Contradicts:** the signatures as 316.8 wrote them (`combat.signature.ts`): Borrowed Light lasts 2 turns and adds to any REFLECT; Debt Forgiven heals by the VITAE it would have cost; Settle Up says what triggering LEECH does. The relic's line told the player a shorter rule than the skill plays, and named no skill.
- **Fix:** every relic that grants a signature reads `<stats> Grants <signature>: <the signature's rule>`, in the signature's own words; no number, cost or rule changes. Chunk 316.10.
- **New:** `+5 Mind while worn. Grants Borrowed Light: gain REFLECT 50% for 2 turns. It adds to any REFLECT you have.` (and the same pattern on the other ten signature relics)
- **Status:** fixed

### SC-25 · The Lamp needed no tending, yet its lamplighters are black with its soot

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts`
- **Old:**
  - `black to the wrist with the soot of the first light`
- **Contradicts:** the opening scene, "burned without oil or tending" (`bw-w1`), and ruling 3, "It burned without fuel" (NC-01).
- **Fix:** give the lamplighters a fuel-free task (the chain, the glass, the winch) and drop the soot from the deep stair and the poles; or T rules the Lamp was tended after all. Chunk 317.1, swap CH1-14.
- **New:** `So I ask it of you. Give them to me, the harbour's splinter and the Collier's piece and the Beaconward's and the Creditor's pledge. I hold out my hands. The palms are scored across where the chain ran through them, and the left thumbnail is split, from the winch.`
- **Status:** fixed

### SC-26 · The fields went unsown "in living memory", yet the Keeper stood under the Lamp

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts`
- **Old:**
  - `a grain no one has sown in living memory`
- **Contradicts:** the Wood arrival, where the Keeper stood under the Lamp as a young man and is alive at the deep stair; and the windmill blurb, "No one has sown these fields since the lamp came down" (NC-02).
- **Fix:** drop "in living memory" from the opening scene, or tie the unsown fields to the harbour lamp's sale thirty years ago. Chunk 317.1, swap CH1-02.
- **New:** `Then the Lamp was let down and broken, and the pieces were carried off like the relics of a murdered saint to the houses of those who could pay. You come to the coast in the age that followed, on foot, through fields gone to thistle and dock and the grey stalks of a grain no one has sown since the Lamp came down. The sea beyond is black from shore to rim.`
- **Status:** fixed

### SC-27 · Coralback spared both climbs on and does not

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts`
- **Old:**
  - `It climbs on toward the good houses. They will take it in for the crown.`
- **Contradicts:** its own mercy entry, "Let go, it did not climb on" (NC-03). The spare line and the ledger story are earned by the same act.
- **Fix:** one of the two is rewritten to agree with the other. Chunk 317.1, swap CH1-20.
- **New:** `It turns on the step and looks back down at the harbour a long while. By morning it is climbing again.`
- **Status:** fixed

### SC-28 · Bilge-Stalker spared goes two places

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts`
- **Old:**
  - `It slips back under the hulls. The town will feed it a stranger before it starves.`
- **Contradicts:** its mercy entry, "Spared, it crouched at the roadside and did not run" (NC-04).
- **Fix:** one place, in both lines. Chunk 317.1, swap CH1-22.
- **New:** `It crouches in the ditch and watches the shuttered houses. The town would feed it a stranger before it let it starve.`
- **Status:** fixed

### SC-29 · Quay-Crab spared goes two places

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts`
- **Old:**
  - `It keeps a place in the mud below the gallows road`
- **Contradicts:** its spare line, which sends it back under the quay (NC-05; the reader's quotes are in the report).
- **Fix:** one place, in both lines. Chunk 317.1, swap CH1-23.
- **New:** `It keeps a place in the mud under the crane quay, a hollow scraped clean, and it lays there the things it has held longest. A buckle off the gallows road. A boot heel. A finger bone it will not eat. Spared, it backed under the quay to that hollow, and turned each thing over in its claw, and set them down again in their order. It was never taught to count. It counts.`
- **Status:** fixed

### SC-30 · The Lamplighter's spare line says no one climbs the tower

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts`
- **Old:**
  - `No one else has climbed to it in years.`
- **Contradicts:** the lighthouse scene, "he climbs it at dusk every night of the year" (Enoch Marrable, `bw-l5`; NC-07).
- **Fix:** drop the claim, or make it the lamp room no one sweeps. Chunk 317.1, swap CH1-18.
- **New:** `He goes on up the path with his lantern, late to a dark tower whose glass still wants sweeping. The warden passes him on the stair each dusk and does not look up.`
- **Status:** fixed

### SC-31 · Two lamplighters: a Breakwater foe and the Keeper

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts`
- **Old:**
  - `name: 'The Lamplighter'`
- **Contradicts:** ruling 5, the Keeper is "the last lamplighter", and the deep stair's reveal, "I was the last lamplighter" (NC-09). The foe takes the reveal's key word in chapter 1; the blind reader could not tell whether they are one man.
- **Fix:** rename the foe (a sweeper, a glass-boy) so "lamplighter" is the Keeper's word alone; the foe's pages keep their story. Chunk 317.1, swap CH1-15.
- **New:** `The Glass-Boy`
- **Status:** fixed

### SC-32 · The lighthouse-path card reads as the warden come to fight

- **Where:** `axiomancer-mechanics/src/World/MapEvents/arrival-lines.ts`
- **Old:**
  - `Each dusk the warden climbs this path to log a light that is not there`
- **Contradicts:** the fight that follows, which is not the warden, and the next node, where Enoch Marrable gives the quest (NC-10).
- **Fix:** the `bw-l4` arrival line names what waits on the path, not the warden. Chunk 317.1, swap CH1-38.
- **New:** `The charts inland still show a light on this head, and strange ships steer for it onto the reef. Something keeps this path at night, between the dark tower and the sea.`
- **Status:** fixed

### SC-33 · The harbour lamp leaves on a chain, on shoulders and over the causeway

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts`
- **Old:**
  - `him on the shoulders of paid men`
- **Contradicts:** Osric Kell's line, "He forged the chain the lamp went away on" (`blacksmith.copy.ts`), and the Saint's journal, "He had it carried across the causeway at the ebb" (NC-11). The chain also echoes the great Lamp's four hundred links.
- **Fix:** one way down for the harbour lamp; Osric's chain moves to something the town did sell by the link, or goes. Chunk 317.1, swap CH1-19.
- **New:** `He came to the tower as a boy to sweep and was never more than that. The lamp wanted no oil and no trimming, so the work was all in the glass and the stair, and he did both and was glad of them. He was on the stair the evening the lamp went down past him on a short chain, in a paid man's fist. He stood aside to let it by. He did not think to ask where it was going. He has never forgiven himself for standing aside, and so he climbs.`
- **Status:** fixed

### SC-34 · The Collier's daughter has two graves

- **Where:** `axiomancer-mechanics/src/Story/story-beats.ts`
- **Old:**
  - `His daughter lay in that ground.`
- **Contradicts:** the rock chapel, "The Collier's daughter lies here" (`cw-16`) and the overview's Wood facts, "His daughter is buried in the rock chapel" (NC-12).
- **Fix:** the Story page beat puts her in the rock chapel. Open, for T's read; found by the narrative continuity pass (`docs/reports/narrative/2026-12-20-inconsistencies.md`).
- **New:**
- **Status:** open

### SC-35 · The Failing Ledge speaks of toll men at the switchbacks

- **Where:** `axiomancer-mechanics/src/World/Hazard/hazard.content.ts`
- **Old:**
  - `The toll men chalked a tally of the fallen on the rock`
- **Contradicts:** the switchbacks blurb, "The path remembers no one coming down", and the toll men of the high pass (`bw-p3`; NC-13).
- **Fix:** the puzzle intro tells the switchbacks, or the puzzle moves to the high pass. Chunk 317.1, swap CH1-34.
- **New:** `Rain has taken the edge in bites, and where it is gone the only hold is the rock face. The rock face is wet.`
- **Status:** fixed

### SC-36 · The Rising Water has a stair on an open reef

- **Where:** `axiomancer-mechanics/src/World/Hazard/hazard.content.ts`
- **Old:**
  - `Black water comes up the stair faster than you climb it.`
- **Contradicts:** the wreck's own hazard line, the swell on the reef (`bw-h4`; NC-14).
- **Fix:** the scenario tells the reef. Chunk 317.1, swap CH1-35.
- **New:** `Black water comes in over the rock faster than you can climb it. The sea is in no hurry. What it takes it gives back, changed.`
- **Status:** fixed

### SC-37 · The Creeping Rot is marsh fever on dry scree

- **Where:** `axiomancer-mechanics/src/World/Hazard/hazard.content.ts`
- **Old:**
  - `The marsh breathes out a fever older than the road.`
- **Contradicts:** the foothills' hazard line, "The scree goes out from under you" (`bw-p1`; NC-15).
- **Fix:** the scenario tells the scree, or the puzzle moves to wet ground. Chunk 317.1, swap CH1-36.
- **New:** `A fever older than the road has found a cut on your hand. It follows the vein up, unhurried.`
- **Status:** fixed

### SC-38 · Seven men or eight at the fishermen's camp

- **Where:** `axiomancer-mechanics/src/Story/story-beats.ts`
- **Old:**
  - `You found seven men under an overhang`
- **Contradicts:** the camp scene, seven at the fire "and the eighth sits apart ... That is Abel Corse" (NC-16). The blind reader could not tell whether Abel Corse is alive.
- **Fix:** the recap counts him, and one line says plainly that he lives (or not, if T rules so). Chunk 317.1, swap CH1-29.
- **New:** `You found the boat's men under an overhang where the sea could not see their fire, seven at it and the master apart. Abel Corse had been master of the boat for forty years. That night he saw a white light on the head and put her on the rocks himself, and called it home. His daughter's boy was in the bow, eleven years old, and called the rocks twice. The master lived. The boy did not.`
- **Status:** fixed

### SC-39 · The Saint's eyes open in the fight and are shut when he kills you

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts`
- **Old:**
  - `and looks upon you with his eyes shut`
- **Contradicts:** the `bw-k2` arrival card, "His eyes open. Thirty years he kept them shut" (NC-17).
- **Fix:** the defeat line keeps his eyes open. Chunk 317.1, swap CH1-25.
- **New:** `You came down here to stand in the light and be seen. He lays you out among his drowned and looks upon you with his eyes open, the first thing he has looked at in thirty years.`
- **Status:** fixed

### SC-40 · The Crags toll gate waits for climbers who never came

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts`
- **Old:**
  - `Its keepers sat out a winter in there for climbers who never came.`
- **Contradicts:** the Falls, "To the gate, then. They all are", and the arch bridge, "Every climber goes round by the gate now" (NC-18).
- **Fix:** the toll keepers wait out a winter when the stair was shut, or for climbers who died below. Open, for T's read; found by the narrative continuity pass (`docs/reports/narrative/2026-12-20-inconsistencies.md`).
- **New:**
- **Status:** open

### SC-41 · Coralback's post stands at the pier end

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts`
- **Old:**
  - `the cold iron post at the pier end`
- **Contradicts:** the harbour light pier scene, which puts the fire-pan post on that pier, and the separate Pier End node (NC-19).
- **Fix:** the mercy entry names the harbour light pier. Chunk 317.1, swap CH1-21.
- **New:** `Let go, it did not climb on. It turned on the step and looked down the way it had come, to the harbour light pier and the cold iron post that stands on it. It held there a long while. Then it went down and not up, and laid its crown against the foot of the post as it lay once beneath the flame, and stayed until the tide came for it. By morning it was climbing again. It does not remember that it stopped.`
- **Status:** fixed

### SC-42 · The vault says the Breakwater paid the key

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts`
- **Old:**
  - `The key the Breakwater paid for its lamp would fit nothing here.`
- **Contradicts:** Enoch Marrable, "They paid me a key when they took the lamp" (`bw-l5`), and the overview, "The key: payment for a lamp" (NC-20). The town sold the lamp; the key was paid to it.
- **Fix:** the key the Breakwater was paid for its lamp. Chunk 317.1, swap CH1-10.
- **New:** `A door is set in the rock, older than the city, and it has no keyhole and no handle and no seam you can find with your nails. The key the Breakwater was paid for its lamp would fit nothing here.`
- **Status:** fixed

### SC-43 · The Keeper never came up from the Deep, yet stood in the thirty-year-old keep room

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts`
- **Old:**
  - `I have counted them going down and never coming up.`
- **Contradicts:** the sea keep scene, "I have stood in that room. I will not tell you when" (the harbour lamp has lain there since the sale thirty years ago), the river bridge, "I have walked it both ways", and ruling 7, the Keeper cannot carry the pieces down himself (NC-21).
- **Fix:** T rules the Keeper's road: either he came up again (drop "never coming up"), or he has not stood in the keep room. Chunk 317.1, swap CH1-09.
- **New:** `Nine hundred and twelve steps to the floor. I counted them once, going down, and I have not climbed them since. I am near now. The pieces in your coat shift against each other as you descend, as dogs will turn toward a house they know.`
- **Status:** fixed

### SC-44 · The beacon was lit the night you crossed a river a chapter away

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts`
- **Old:**
  - `It was lit the night you crossed the bridge. It was lit for you.`
- **Contradicts:** the Crags description, the beacon warns "that someone is on the stair with fire" (NC-22). Both are canon (the setup and payoff table, and the Crags answer); the text never joins them.
- **Fix:** one line says the beacon is lit for fire on the road to the stair, so the bridge counts. Chunk 317.1, swap CH1-08.
- **New:** `The beacon's glass is turned down a shaft into the mountain, and frost has rimed the eyes that watch it. It was lit the night you carried the harbour's piece over the bridge, onto the road to the stair. It was lit for you.`
- **Status:** fixed

### SC-45 · The Story page says no one could tell what the light was for

- **Where:** `axiomancer-mechanics/src/Story/story-beats.ts`
- **Old:**
  - `No one could tell you what the light was for, only what it cost.`
- **Contradicts:** the Lantern Deep description read on arrival, which tells it: the light keeps a giant asleep (NC-23).
- **Fix:** the beat drops the claim, or the map description stops short of the answer and leaves it to the Creditor's books. Open, for T's read; found by the narrative continuity pass (`docs/reports/narrative/2026-12-20-inconsistencies.md`).
- **New:**
- **Status:** open

### SC-46 · The Crags beat tells the monastery before the player reaches it

- **Where:** `axiomancer-mechanics/src/Story/story-beats.ts`
- **Old:**
  - `A house of brothers on that mountain kept its rule in the dark`
- **Contradicts:** the monastery node `bc-6`, which the player may not have reached or may never reach (NC-24).
- **Fix:** the monastery moves to a beat told at `bc-6`, or the entry beat speaks of it as ahead. Open, for T's read; found by the narrative continuity pass (`docs/reports/narrative/2026-12-20-inconsistencies.md`).
- **New:**
- **Status:** open

### SC-47 · The Story page says the player saw the galleries

- **Where:** `axiomancer-mechanics/src/Story/story-beats.ts`
- **Old:**
  - `At the mine mouth I had told you the galleries before you saw them too.`
- **Contradicts:** the mine entrance, "The mouth is still ahead"; no node shows the galleries (NC-25).
- **Fix:** the beat says before you would have seen them. Open, for T's read; found by the narrative continuity pass (`docs/reports/narrative/2026-12-20-inconsistencies.md`).
- **New:**
- **Status:** open

### SC-48 · The Saint's beat waits for a spare or finish a boss never offers

- **Where:** `axiomancer-mechanics/src/Story/story-beats.ts`
- **Old:**
  - `title: 'The Saint Beneath'`
- **Contradicts:** the mercy check, asked of normal and elite foes only (NC-27).
- **Fix:** the beat's trigger is the boss beaten; the deep stair's count of mercies says nothing of bosses, or says so. Chunk 317.1, swap CH1-31.
- **New:** `What the Saint bought`
- **Status:** fixed

### SC-49 · The stair to the northern continent climbs the southern cliff

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts`
- **Old:**
  - `A stair is cut up through the southern cliff`
- **Contradicts:** the Crags heading, "CONTINENT · NORTHERN" (NC-28).
- **Fix:** the stair climbs the northern cliff, or the wood's edge is not named by a compass point. Open, for T's read; found by the narrative continuity pass (`docs/reports/narrative/2026-12-20-inconsistencies.md`).
- **New:**
- **Status:** open

### SC-50 · The East Cave is "in the south" and out of voice

- **Where:** `axiomancer-mechanics/src/World/MapEvents/content.ts`
- **Old:**
  - `Caves lie in the south where many have entered only to exit as a shadow of who they once were.`
- **Contradicts:** the node, "The East Cave", and the house voice (NC-30, NC-31).
- **Fix:** a line in the voice that places the cave east. Open, for T's read; found by the narrative continuity pass (`docs/reports/narrative/2026-12-20-inconsistencies.md`).
- **New:**
- **Status:** open

### SC-51 · Stock phrases in foe descriptions

- **Where:** `axiomancer-mechanics/src/Enemy/enemy.library.ts`
- **Old:**
  - `His will went from him many moons ago, but the collecting did not.`
- **Contradicts:** the house voice, plain and concrete (NC-30; the Cave Choir's "heard but ignored by those who know better" too).
- **Fix:** both descriptions rewritten in the voice. Chunk 317.1, swap CH1-26.
- **New:** `Every light on this coast is owed for, and someone must call to collect. He was a clerk of the town's book once. He went down into this cave to make a count come right, and he is counting yet.`
- **Status:** fixed

### SC-52 · The River Meadow has two hazards

- **Where:** `axiomancer-mechanics/src/World/Hazard/hazard.content.ts`
- **Old:**
  - `Dogs on both ridges, every rib showing.`
- **Contradicts:** the meadow's own hazard line, soft silt after the flood (`bw-m2`; NC-33). The puzzle's scenario tells a different danger on a different ground.
- **Fix:** the scenario tells the meadow. Chunk 317.1, swap CH1-37.
- **New:** `Dogs on the high ground either side, every rib showing. No one has fed them in a long while, and they have learned to wait for what the low ground slows.`
- **Status:** fixed
