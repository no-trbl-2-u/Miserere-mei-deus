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
