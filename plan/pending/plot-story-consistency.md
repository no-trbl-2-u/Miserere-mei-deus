---
date: 2026-12-08
---
## Add plan/177-nv1-narrator-voice.md
~~~ section Why
- **T, 2026-12-08, in `/oversight`:** "Plot work to fix the contradictions." The contradictions come from a blind read of every line the player sees (`narrative-all.md`, a snapshot of `main` at `dfd8ed0ae`, read alone by a separate agent), checked against the story (`axiomancer-mechanics/content/story/story-overview.md`, The Carried Light). The approved scenes and quest lines follow the story's rulings and beat sheet; the contradictions sit in lines written before the story or beside it:
  - **Map blurbs** (`axiomancer-mobile/state/exploration-maps/breakwater.layout.ts`): `bw-l5` "The light still turns" (every scene: the tower has been dark thirty years; ruling: the lighthouse ends still dark); `bw-b2` "You did all this, and nothing changed" (the far-bank scene: the keep goes dark, the chain goes slack, the sea moves); `bw-t4` "Warm, loud, and paid for in advance" (the harbour-town scene: shuttered, hungry, quiet); `bw-l2` "An empty chapel over the sea" (the chapel scene: the town kneels there to the Saint Beneath); `bw-b1` "A toll-house with no keeper" (Tolliver Pease keeps the chain there).
  - **The bridge's travel prompt** (`World/MapEvents/content.ts`, `bw-b2`): "The bridge has a toll-house and no keeper", against Tolliver Pease.
  - **The Breakwater smith** (`ANVIL_LINE`, shared by every village): "A lean-to forge, coals still breathing", against the harbour-town scene's Osric Kell "at a cold forge".
  - **The crossroads** (`bw-w2`): the approved scene's frame is an iron cresset "to bring walkers in off the heath"; the place name, its blurb (a hangman "paid ... by the neck") and the beat sheet's gallows disagree.
  - **Ann Greave's brother:** Abel Corse's turn-in sends word ("Tell her that her brother is one of the seven"), and nothing delivers it; the beat sheet gave Ann a line at the walled manor (`bw-m5`), and the approved manor scene has none.
  - **Two foes' older lore:** Green Jelly's journal and final lines tell of "The Face Broker", a different creature from its description; the Death Beholder's stage, final and journal lines tell of "The Hinge-Priest", the labyrinth's bronze door-warden, not the eye its description names. Both predate the story (ruling 1).
  - **Two narrators:** the labyrinth's Sophist calls himself the narrator, while the story's narrator is the Keeper (ruling 5). The labyrinth (Aporia) predates the story and sits behind the Lantern Deep's sealed vault, which the story gives to Act 2.
~~~
~~~ section Design
- **Story consistency (T, 2026-12-08).** `plan/ballots/story-consistency.md` is the list of contradictions: each row has the line as it stands, where it is, what it contradicts (a ruling, a beat or an approved line, quoted), the fix, and its status. A test reads it: a row marked fixed fails while its old text is still in the source; a row marked open passes. New drafts for Chapter 1 surfaces are checked against the story's rulings and the approved lines before they reach a ballot.
- **Round 8 of the Chapter 1 ledger** drafts the replacements (two drafts, a and b, at each slot's cruelty stop): the five contradicting map blurbs and the crossroads blurb (within the blurb's 18 words), the bridge's travel prompt, the Breakwater's own smith line for each of its two villages (the harbour town's Osric Kell at his cold forge; the walled manor's smith), and Ann Greave's line per call #10. Every other Breakwater blurb already agrees with the story and is not redrafted.
~~~
~~~ acceptance
- **A?storylist** `plan/ballots/story-consistency.md` lists every contradiction above with its quoted line, source, the ruling or line it contradicts, its fix and its status; `scripts/story-consistency.test.mjs` (in root `npm test`) fails on a fixed row whose old text is still in the source; `story-overview.md` gains Open question 6 on the labyrinth per call #12.
- **A?oldlore** Green Jelly and the Death Beholder carry no line that tells of another creature (per call #11); their descriptions stay; the aftermath test's list of foes with no aftermath lines still passes.
- **A?storydraft** Round 8 of `plan/ballots/narrator-chapter1.md` drafts two replacements for each line the list marks for redrafting, each within its surface's word cap and the Narrator rules, on a ballot listed in `plan/ballots/index.html`.
- **A?storyverdict** T's verdict on round 8 is in the ledger's `## Verdicts` (attended).
- **A?storyland** Each approved round-8 line is in the game, word for word, and its row in the consistency list is marked fixed; the consistency test passes.
~~~
~~~ chunks
- [ ] **177.?storylist** The story-consistency list and its test · S · closes A?storylist · needs — · alias: NV2d
  - `plan/ballots/story-consistency.md` (the rows in the Why above, each line quoted from its source), `scripts/story-consistency.test.mjs` and its hook into the root `npm test`, and Open question 6 in `axiomancer-mechanics/content/story/story-overview.md` (the labyrinth, per call #12).
  - Measure: the test passes with every row open; flipping one row to fixed in a fixture fails it.
- [ ] **177.?oldlore** Green Jelly and the Death Beholder lose their older lore · S · closes A?oldlore · needs — · alias: NV2e
  - `axiomancer-mechanics/src/Enemy/enemy.library.ts`: per call #11, Green Jelly's journal and final lines and the Death Beholder's stage, final and journal lines are removed; their descriptions, moves and numbers are untouched. The rows in the consistency list are marked fixed.
  - Measure: the enemy and aftermath tests pass; the consistency test passes; grep finds "Face Broker" and "Hinge-Priest" only in the labyrinth's own content, if at all.
- [ ] **177.?storydraft** Round 8: the contradicting lines redrafted for T's ballot · M · closes A?storydraft · needs 177.?storylist · alias: NV2f
  - `plan/ballots/narrator-chapter1.md` (round 8, each slot citing its consistency row) and its ballot page from `ballot-shell.html`, through `/narrate`, from `story-overview.md` and the approved lines of rounds 1 to 7. The crossroads slot follows call #9 and Ann's slot call #10.
  - Measure: the ballot opens with one slot per redrafted line and two drafts each, every draft within its surface's cap.
- [ ] **177.?storyverdict** T rules on round 8 (attended) · S · closes A?storyverdict · needs 177.?storydraft · alias: NV2g
  - T votes (a or b per slot, a note per line to change); the session writes each verdict under the ledger's `## Verdicts`.
  - Measure: every slot is approved with its final text, rejected, or left for later, by T's word.
- [ ] **177.?storyland** The approved round-8 lines in the game · S · closes A?storyland · needs 177.?storyverdict · alias: NV2h
  - `breakwater.layout.ts` (the blurbs), `World/MapEvents/content.ts` (the bridge's travel prompt; a per-village smith line for `bw-t4` and `bw-m5` in place of `ANVIL_LINE` there; the later maps keep `ANVIL_LINE`), and Ann's line where call #10 puts it; the consistency rows marked fixed.
  - Measure: the consistency test and the narrator verdicts test pass; a 390 px screenshot of each changed screen is in the PR.
~~~
~~~ questions
- [T to confirm #9] The crossroads: keep the approved scene's cresset and let the blurb say the frame was the old gallows, given a cresset when its law was forgotten, so the place name, the blurb and the scene all hold. Or: a gallows only (the scene's first panel is redrawn); or a cresset only (the node is renamed and the gallows lines go).
- [T to confirm #10] Ann Greave hears that her brother lives: one added sentence in the far-bank scene (`bw-b2`), Ann at the rail with her brother beside her, since that scene always plays after the camp. Or: a line at the walled manor, as the beat sheet planned (it can play before the camp, so it cannot carry the news); or leave the message undelivered on purpose.
- [T to confirm #11] Green Jelly's and the Death Beholder's older lore lines are removed now, and their stories are written with them in the enemy sessions (134.5). Or: keep the lines until then.
- [T to confirm #12] The labyrinth (Aporia) is left as it is, recorded in the story's Open questions as written before The Carried Light, to be rewritten or retired when Act 2 is written; its Sophist stays its own narrator until then. Or: retire it now; or plot its rewrite with the Keeper as its narrator.
~~~

## Edit plan/README.md
~~~ old
- **177.22** · NV1v: no `[content]` fallback can reach a Chapter 1 screen (T, `/plot asap`, 2026-12-05)
~~~
~~~ new
- **177.22** · NV1v: no `[content]` fallback can reach a Chapter 1 screen (T, `/plot asap`, 2026-12-05)
- **177.?storylist** · NV2d: the story-consistency list and its test (T, `/plot asap`, 2026-12-08)
- **177.?oldlore** · NV2e: Green Jelly and the Death Beholder lose their older lore (T, `/plot asap`, 2026-12-08)
- **177.?storydraft** · NV2f: round 8, the contradicting lines redrafted for T's ballot (T, `/plot asap`, 2026-12-08)
~~~

## Edit plan/README.md
~~~ old
- **177.28** · attended: T rules on the enemy aftermath drafts (NV2b) · since: 2026-12-06 · until: T's word · max_age: 30d
~~~
~~~ new
- **177.28** · attended: T rules on the enemy aftermath drafts (NV2b) · since: 2026-12-06 · until: T's word · max_age: 30d
- **177.?storyverdict** · attended: T rules on round 8, the story-consistency drafts (NV2g) · since: 2026-12-08 · until: 2026-12-16 · max_age: 30d
~~~
