# F16: The first run ended lost on the map: the next quest place could not be found

- Series: S1
- Where: exploration map, after The Wreck hazard (stop 23, level 6, 2.3 hours in).
- What happens: the tester still held quest step 1, "The Boat on the Rocks" (find the fishermen), had already walked to the lighthouse and the river bridge, and could not find any road that led on. About 60 map taps in the last 6 minutes of the log opened no new road. The only reason the map ever gave was at The Far Bank ("The road is shut ... Held by: The Saint Beneath"). The tester stopped: "stuck, no road to the keep opens". Would have quit here.
- Testers: 1 of 1 finished (S1: 01-defender-a). Zero defeats, boss never reached.
- Severity: 4 (ends the run)
- Confidence: 50 that a player can get lost here; 20 that the road is truly shut (not checked)
- What the pictures show:
  - [shot 235](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/c467e8e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/235-map-after-wreck.webp): at the Wreck, the tracker reads "The Boat on the Rocks / Find the men of the boat that did not come in. Ann Greave's brot..." (cut off). Nothing on the map points at where that is. Half the view is fog.
  - [shot 239](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/c467e8e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/239-map-stuck-keep-road.webp): several drawn nodes and roads, two with a gold mark; no sign which can be walked to now.
  - [shot 238](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/c467e8e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/238-map-far-bank-shut.webp): the one shut road that does explain itself. This panel is good.
  - [shot 237](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/c467e8e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/shots/237-quest-bridge-revisit.webp): the bridge quest card shows step 4 ("The Saint Beneath") while step 1 is still open, with LEAVE as the only button.
- Cause (code, partly): the chain is windmill, then the fishermen's camp (`bw-c2`), then the lighthouse, then the keep gate, then the keep (`World/breakwater-chapter.questline.ts`). The camp is reached only through the sea cave passage past the wreck and an elite (`bw-h6` to `bw-c0`, `bw-c1`, `bw-c2`; `Continents/Coastal-Village/breakwater-chapter.ts`). The keep gate needs the key, which the lighthouse pays only as step 2 after step 1. So the tester had to go on from the Wreck to the cave mouth. Whether that road was open and missed, or shut by a fault, is not known from the evidence.
- Against it: tester 01 had no pinch zoom (added to the driver for testers 02 to 24) and tapped by coordinates; a person reads road lines. The tester also wandered off the quest order early. If testers 02 to 24 reach the camp, this falls to severity 2 (guidance) and the "truly shut" reading is dead.
- Also seen: travel is one hop per tap, so recrossing the chapter is slow ([ux.md 28](https://github.com/no-trbl-2-u/Miserere-mei-deus/blob/c467e8e/docs/reports/chapter1-playtest-2026-12-25/testers/01-defender-a/ux.md)).
