# The Narrator: Chapter 1, round 6, the ledger

> NV1x (chunk 177.24, closes A25). The arrival line of every Breakwater
> encounter node, two drafts each, for T's ballot. T asked on 2026-12-05 for
> the stops to rotate 1 to 5 across the slots. Ballot:
> `narrator-chapter1-6.ballot.html`. T's verdict is NV1c's (177.3); NV1e
> (177.5) lands the approved lines in `arrival-lines.ts`. Nothing below is in
> the game, and nothing below is a verdict.

## What is on it

One tab, **Arrival lines**, with 18 slots, A-01 to A-18. They are the nodes of
`BREAKWATER_ENCOUNTER_NODES` (`arrival-lines.ts`: every `fight`, `elite` and
`boss` row of `BREAKWATER_CHAPTER_KINDS`), in node order. The code comment
says 19; the list yields 14 fights, 3 elites and the boss, which is 18. The
ballot is built from the list, not the comment.

Each draft shows on the arrival card's mock: the narrator over a vellum
panel in the cutscene screen's look, shown before the fight reveal (A24). An
elite's card adds "Holds the road to <place>" under the draft.

| Slot | Node | Kind | Place | Foe there | Stops (a then b) |
|---|---|---|---|---|---|
| A-01 | `bw-w2` | fight | Gallows crossroads | Quay-Crab, level 2 | 1 then 2 |
| A-02 | `bw-w3` | fight | Field road | Coralback, level 2 | 2 then 3 |
| A-03 | `bw-w5` | elite | Keep causeway | the Wreckmaster or the Tide-Gate (an elite draw, so no foe is named) | 3 then 4 |
| A-04 | `bw-k2` | boss | Sea keep | the Saint Beneath, level 8 | 4 then 5 |
| A-05 | `bw-h1` | fight | Quay end | Net-Mender, level 3 | 5 then 1 |
| A-06 | `bw-h2` | fight | Crane quay | Quay-Crab, level 3 | 1 then 2 |
| A-07 | `bw-h3` | fight | Harbour light pier | Net-Mender, level 3 | 2 then 3 |
| A-08 | `bw-h7` | fight | Long pier | Brine-Widow, level 4 | 3 then 4 |
| A-09 | `bw-c1` | elite | Sea cave | the Cave Choir, the Tithe-Collector or Saltwick Swarm (an elite draw, so no foe is named) | 4 then 5 |
| A-10 | `bw-t1` | fight | Harbour steps | Coralback, level 4 | 5 then 1 |
| A-11 | `bw-t2` | fight | Bridge approach | Bilge-Stalker, level 5 | 1 then 2 |
| A-12 | `bw-t3` | fight | Town gate | Brine-Widow, level 5 | 2 then 3 |
| A-13 | `bw-t6` | fight | Upper town | Coralback, level 5 | 3 then 4 |
| A-14 | `bw-l1` | fight | Cliff crossroads | Bilge-Stalker, level 6 | 4 then 5 |
| A-15 | `bw-l4` | elite | Lighthouse path | the Lamplighter or the Wrecker (an elite draw, so no foe is named) | 5 then 1 |
| A-16 | `bw-d1` | fight | Fishing hamlet | Net-Mender, level 6 | 1 then 2 |
| A-17 | `bw-d3` | fight | Hamlet rise | Bilge-Stalker, level 6 | 2 then 3 |
| A-18 | `bw-m1` | fight | South fork | Quay-Crab, level 2 | 3 then 4 |

## How the stops were set

- The stop rotates 1 to 5 down the slots in node order: slot 1 at stop 1,
  slot 2 at stop 2, and round again from slot 6.
- Candidate a is at the slot's stop and b at the next stop up, 5 wrapping to 1
  (A-05, A-10 and A-15 have a at stop 5 and b at stop 1).
- Every draft is inside the arrival line cap of 32 words, with no sentence
  over 40 words, no quotation mark, exclamation mark, semicolon or dash.
- An elite node draws one of several foes, so an elite's line names none
  (narrate skill, section 5). The fights' lines do not name the foe either,
  because the reveal shows it next; they describe the place and what waits.
- A child's death is named and never shown (A-05a, A-09b, A-14b).

## Slot notes

- **A-01** Gallows crossroads: S-02 is here (stop 2). The last rope rotted through and what hung there came down by itself.
- **A-02** Field road: The fields by the windmill (S-01). Past the gallows, on the road to the harbour.
- **A-03** Keep causeway: S-15 is here (stop 1). Under water at high tide, offerings along the tide line. It holds the road to the keep gate.
- **A-04** Sea keep: S-17 is here (stop 1). The room with no windows, the harbour's light burning, nothing casting a shadow. Ruling 9: the lord of the sea keep.
- **A-05** Quay end: S-03 is here (stop 1). The harbour at work in the dark, no boat carrying a lamp. a leans on the Net-Mender's story (E-07) at stop 5; b is one stop down, since 5 is the top.
- **A-06** Crane quay: Cargo cranes over black mud. Up the quay from S-03 (stop 1).
- **A-07** Harbour light pier: S-04 is here (stop 3). The tower with its cradle empty, the lamp sold by the council's vote.
- **A-08** Long pier: Past the moored ship (S-06, stop 4): no swimmer is pulled out until the cargo is in. The Brine-Widow keeps that rule (E-08).
- **A-09** Sea cave: Between S-07 (stop 1) and S-08 (stop 5). The cold glow in the weed that is nobody's light. It holds the road to the fishermen's camp.
- **A-10** Harbour steps: Up from the quay end (S-03). The steps to the upper town, where the old are left at the windows (E-06). a is at stop 5; b is one stop down.
- **A-11** Bridge approach: S-09 is here (stop 1). The bridge shut with a chain, smoke over the far bank.
- **A-12** Town gate: Before the harbour town (S-10, stop 2): the town at supper behind its shutters, thin and polite.
- **A-13** Upper town: S-11 is here (stop 1). Good houses, every window facing the keep, none the sea. The hard winters take the old at those windows (E-06).
- **A-14** Cliff crossroads: Toward the cliff road (S-13, stop 1). The hulls the town drags ashore, where the Bilge-Stalker came up (E-05).
- **A-15** Lighthouse path: After the cliff road (S-13, stop 1), under the dark tower. Enoch Marrable logs a light that is not there (S-14). It holds the road to the lighthouse. a is at stop 5; b is one stop down.
- **A-16** Fishing hamlet: The fishing hamlet (no scene; stop 1). Fish dry on the racks and nobody watches them.
- **A-17** Hamlet rise: The fishing hamlet (no scene), on the way up to the old watchtower (S-18, stop 2).
- **A-18** South fork: Toward the walled manor (S-21, stop 1). Mud as under the gallows and the quays (E-04).

## Drafts

- **A-01a** · `bw-w2` · fight · Gallows crossroads · stop 1 (plain) · 30 of 32 words
  The gallows stands at the crossroads. Nobody remembers the law it served. The last rope rotted through and what hung there came down. Something in the mud has fed since.
- **A-01b** · `bw-w2` · fight · Gallows crossroads · stop 2 (hard) · 27 of 32 words
  The gallows still stands at the crossroads. The last rope rotted through and what hung there came down on its own. The mud beneath is not particular.
- **A-02a** · `bw-w3` · fight · Field road · stop 2 (hard) · 28 of 32 words
  Barley stands unreaped on either side of the road. The wet year rotted it in the ear. Something with a crown the colour of fire walks the rows.
- **A-02b** · `bw-w3` · fight · Field road · stop 3 (cruel) · 31 of 32 words
  The barley was left to rot, for the town had a better crop in wrecks. The road runs through it to the harbour. Something walks the rows that was never sown.
- **A-03a** · `bw-w5` · elite · Keep causeway · stop 3 (cruel) · 30 of 32 words · holds the road to Keep gate
  The causeway goes under at high tide, and the town leaves its offerings along the line the water keeps. Someone chose what to leave. Something there came by the water.
- **A-03b** · `bw-w5` · elite · Keep causeway · stop 4 (cruelty at 11) · 32 of 32 words · holds the road to Keep gate
  The town leaves its offerings at the tide line each evening, and the children place them, and the street stays to watch the water come. Something among them did not go under.
- **A-04a** · `bw-k2` · boss · Sea keep · stop 4 (cruelty at 11) · 28 of 32 words
  The harbour's light burns in a room with no windows. The town prays to the man who keeps it, and the wrecks feed him. He casts no shadow.
- **A-04b** · `bw-k2` · boss · Sea keep · stop 5 (grief) · 31 of 32 words
  He bought the harbour's light and thinks he keeps it safe. It burns in a room with no windows, for a town that prays to him. Nothing here casts a shadow.
- **A-05a** · `bw-h1` · fight · Quay end · stop 5 (grief) · 31 of 32 words
  No boat on the quay carries a lamp. A man mends his net by feel. The boy who held the other end went down with him, and he has not noticed.
- **A-05b** · `bw-h1` · fight · Quay end · stop 1 (plain) · 31 of 32 words
  The harbour works in the dark. Men coil line by feel and no boat carries a lamp. At the quay end one mends a net, and has for a long time.
- **A-06a** · `bw-h2` · fight · Crane quay · stop 1 (plain) · 31 of 32 words
  Cargo cranes stand over black mud. The tide goes out and leaves the quay to whatever lives in it. Something under the mud has listened to that tide a long time.
- **A-06b** · `bw-h2` · fight · Crane quay · stop 2 (hard) · 32 of 32 words
  The cranes stand idle over the black mud. A year of poor wrecks left the quay little to lift. The tide goes out and something comes up to see what was dropped.
- **A-07a** · `bw-h3` · fight · Harbour light pier · stop 2 (hard) · 32 of 32 words
  The tower at the pier head has an empty cradle where the lamp was. Ships come in by old habit and the rocks do the rest. A man mends a net below.
- **A-07b** · `bw-h3` · fight · Harbour light pier · stop 3 (cruel) · 30 of 32 words
  The cradle at the top of the tower is empty. The council sold the lamp by vote, and every house that voted took a share. Below, a man mends nets.
- **A-08a** · `bw-h7` · fight · Long pier · stop 3 (cruel) · 32 of 32 words
  The Long Pier runs out into the dark. No swimmer is pulled out here until the cargo is in. A woman waits at the end with the rope, and keeps the custom.
- **A-08b** · `bw-h7` · fight · Long pier · stop 4 (cruelty at 11) · 31 of 32 words
  The cargo comes in before any man in the water. The town keeps the custom and teaches it to its children. A woman waits at the pier end with a rope.
- **A-09a** · `bw-c1` · elite · Sea cave · stop 4 (cruelty at 11) · 31 of 32 words · holds the road to Fishermen's camp
  A cold glow lies in the weed, nobody's lamp. The town sent its men in on the ebb to set pots by it, and counted the shares of those who stayed.
- **A-09b** · `bw-c1` · elite · Sea cave · stop 5 (grief) · 32 of 32 words · holds the road to Fishermen's camp
  A cold glow lies in the weed, nobody's lamp. A boy was sent in at the ebb for the pots. His father stood at the mouth and called until the cave answered.
- **A-10a** · `bw-t1` · fight · Harbour steps · stop 5 (grief) · 31 of 32 words
  The steps climb to the upper town. An old woman sits halfway up, facing the keep, and the winter took her there. Her granddaughter brings a blanket and does not understand.
- **A-10b** · `bw-t1` · fight · Harbour steps · stop 1 (plain) · 30 of 32 words
  The harbour steps climb from the quay to the upper town, slick with salt. Something with a crown the colour of fire rests on them as though it were climbing.
- **A-11a** · `bw-t2` · fight · Bridge approach · stop 1 (plain) · 31 of 32 words
  The bridge is shut with a chain. Smoke stands over the far bank, in a country with no fire to make it. Something out of the hulls hunts the road here.
- **A-11b** · `bw-t2` · fight · Bridge approach · stop 2 (hard) · 31 of 32 words
  The bridge is shut with a chain, and smoke stands over the far bank where no fire burns. It is a thin year for travellers. Something hunts what few there are.
- **A-12a** · `bw-t3` · fight · Town gate · stop 2 (hard) · 30 of 32 words
  The town sits at supper behind its shutters, thin and polite about poor wrecks. Outside the gate a woman walks with a rope, looking for a man in the water.
- **A-12b** · `bw-t3` · fight · Town gate · stop 3 (cruel) · 32 of 32 words
  The town sits at supper behind its shutters and does not look toward the gate. A woman walks the road outside with a rope, because the custom put it in her hands.
- **A-13a** · `bw-t6` · fight · Upper town · stop 3 (cruel) · 31 of 32 words
  Good houses, and every window faces the keep. None faces the sea. The town chose its prayer and sat down to it. Something with a crown of fire climbs the street.
- **A-13b** · `bw-t6` · fight · Upper town · stop 4 (cruelty at 11) · 31 of 32 words
  Every window faces the keep. When the hard winters come the old are set at them in chairs to keep the watch, and the street calls it respect. Something climbs below.
- **A-14a** · `bw-l1` · fight · Cliff crossroads · stop 4 (cruelty at 11) · 30 of 32 words
  The cliff road forks. The hulls the town drags ashore rot above the path, and its children are sent to strip them of nails. Something has come out of them.
- **A-14b** · `bw-l1` · fight · Cliff crossroads · stop 5 (grief) · 32 of 32 words
  The cliff road forks above the hulls the town drags ashore. A boy sent for nails did not come down, and a second went to see why. Something in the hulls waits.
- **A-15a** · `bw-l4` · elite · Lighthouse path · stop 5 (grief) · 30 of 32 words · holds the road to Lighthouse
  The path climbs to a tower dark since the lamp was sold. Enoch Marrable goes up it nightly and logs a light that is not there. Something else walks it.
- **A-15b** · `bw-l4` · elite · Lighthouse path · stop 1 (plain) · 32 of 32 words · holds the road to Lighthouse
  The path climbs the cliff to a tower dark since the lamp was sold. The wind keeps the grass flat. Something walks the path at night and watches the water for sails.
- **A-16a** · `bw-d1` · fight · Fishing hamlet · stop 1 (plain) · 31 of 32 words
  Fish dry on the racks and nobody watches them. Smoke goes straight up in the still air. A man sits at the edge mending a net and does not look round.
- **A-16b** · `bw-d1` · fight · Fishing hamlet · stop 2 (hard) · 30 of 32 words
  The racks are hung with fish and nobody tends them. The winter took the hamlet's men and the sea gave back none. At the edge a man mends a net.
- **A-17a** · `bw-d3` · fight · Hamlet rise · stop 2 (hard) · 29 of 32 words
  Above the hamlet the ground rises toward the old tower, and the path is worn by feet that no longer come. Something from the hulls has found the rise.
- **A-17b** · `bw-d3` · fight · Hamlet rise · stop 3 (cruel) · 25 of 32 words
  The hamlet left what it could not sell on the rise to rot, and the smell has stayed. Something from the hulls hunts there now.
- **A-18a** · `bw-m1` · fight · South fork · stop 3 (cruel) · 25 of 32 words
  The south road runs through mud the tide never reaches. Nobody the town cares for goes this way. Something in the mud holds what passes.
- **A-18b** · `bw-m1` · fight · South fork · stop 4 (cruelty at 11) · 31 of 32 words
  The south road runs through mud the tide never reaches. The town sends its debtors this way and keeps a tally of who returns. Something in the mud holds them still.

## Invented, for T

Small physical detail and these facts the story overview does not carry:

- A-01: the mud under the gallows has fed on what hung there (the Quay-Crab's
  approved description, E-04, says it works that mud).
- A-02b: the barley rotted because the town preferred wrecks.
- A-03b: the children place the offerings, and the street watches.
- A-05a: a boy held the other end of the Net-Mender's net and went down with him.
- A-09a, A-09b: men and a boy are sent into the cove at the ebb to set pots
  by the glow; the boy does not come out.
- A-10a: an old woman at the harbour steps and her granddaughter.
- A-14a, A-14b: the town's children strip the dragged-ashore hulls for nails
  and boots, and a boy does not come down (the moored ship's scene has the
  children take first pick of the boots).
- A-16b: the winter took the hamlet's men.
- A-17b: the hamlet's waste lies on the rise.
- A-18b: the town sends its debtors down the south road.

## Checks

- Every draft is within 32 words and every sentence within 40 words; there is
  no quotation mark, exclamation mark, semicolon or dash (scripted, see the
  chunk's report).
- The ballot's slots are the {len(D)} nodes `BREAKWATER_ENCOUNTER_NODES` yields.
- `node --test scripts/ballot-kit.test.mjs` passes.

## Verdicts

None yet.
