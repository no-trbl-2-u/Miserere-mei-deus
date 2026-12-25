# The blind read against canon, 2026-12-20

What the shipped text carried to a reader who had only `narrative.md`, checked against `axiomancer-mechanics/content/story/story-overview.md`. Main at `f06fcd50`, after spec 316 (every `[content]` line written) and its final read (PR #2084).

## How this was made

1. `scripts/narrative-extract.mjs` pulled every player-facing narrative string out of 43 shipping files with the TypeScript compiler API. Its output is `narrative-extract.json`.
2. Four gatherers set the strings in the order a player meets them, verbatim, each with its source and the condition it shows under. This is `narrative.md`. `node scripts/narrative-extract.mjs --check docs/reports/narrative/narrative.md` finds all 1,341 strings present.
3. One reader read only `narrative.md`. It wrote `2026-12-20-blind-reconstruction.md` before judging anything, then `2026-12-20-inconsistencies.md` (NC-01 to NC-36), and the artifact.
4. This page compares the reconstruction with the overview. The line-level findings are rows SC-25 to SC-52 in `plan/ballots/story-consistency.md`, all open, for T's read.

One correction: the first extract split strings joined with `+` and dropped short tails. The reader's NC-29 ("ledger text breaks off mid-sentence") is that artefact, not the game, and is withdrawn. The extractor and `narrative.md` were fixed after the read. The reader saw fragments of about 60 foe pages, all complete in the game.

## What came through

The reader got the core of the overview right without seeing it:

- The premise: one Lamp, no shadow under it, let down, broken and sold, and every light since then owed for.
- The Keeper is the last lamplighter, paid to lower the Lamp. He kept the tally, is revealed at the deep stair, and is the witness who forgives nothing. The reader also found the plants that point to him: the counts, the "old, fine hand" and the 41 poles of 42.
- The penitent came to be seen and forgiven. What they did is never said, which is Open question 5, as ruled.
- The four lords, their pieces and their fates. The Saint keeps the harbour lamp in a windowless room, and the town feeds him its wrecks.
- The giant sleeps only while the largest piece is lit, and that light is failing.
- Act 1 ends on the Keeper asking for the pieces.
- Chapter 1's quest chain, its people and the far-bank ending, almost beat for beat.

## Where the reader understood the story differently from canon

These are comprehension gaps. Each one is a place where the text failed to carry the canon, even where no two lines contradict.

| # | Canon (overview) | What the reader understood | Why | Row |
|---|---|---|---|---|
| G1 | Ruling 5: the voice is **the Keeper**. | Never names him. Calls him "the narrator" and "the last lamplighter" throughout. | No player-facing line ever calls him the Keeper. | none: no line to change. Needs a line, or T accepts that the name lives only in docs. |
| G2 | The Keeper is the only lamplighter of note. | Unsure whether the Breakwater foe "The Lamplighter" and the Keeper are one man (§9.3). | The foe takes the reveal's key word in chapter 1. | SC-31 |
| G3 | Abel Corse is alive and speaks of himself as "the master". | Reads "Tell her the master is not" as Abel being dead. | The third-person voice and the seven-or-eight count together read as a death. | SC-38 |
| G4 | Ruling 7: the Keeper cannot carry the pieces down himself. | Took the reason from the deep stair, but found the Keeper's own road impossible: he went down and "never" came up, yet stood in the 30-year-old keep room. | The timeline lines contradict each other. | SC-43 |
| G5 | Ruling 3: every light now is "a piece of it **or a copy of it**". | "Copies": lost (§9.6). | Only the deep stair says "copy", once, and nothing shows a copy. | none: needs a line that shows one (the forge's cradles are the natural place). |
| G6 | The Crags: the beacon faces down, telling what lies under the mountain that someone carrying fire is on the stair. It was lit for the penitent. | Partly understood. Could not join the stair rule with "lit the night you crossed the bridge". Guessed the giant is the Beaconward's master. | The two canon facts are never joined in one line. | SC-44 |
| G7 | Where the Lamp hung: over the world (ruling 2). Its largest piece now hangs over the giant in the Deep. | Lost: how the Lamp "over all this country" ended up in a cavern (§9.1). | **The overview does not say either.** The lamplighters "came down these stairs behind the Lamp", which suggests it hung over the Deep, but no ruling holds that. | none: a canon question for T. |
| G8 | The key is a lamp's payment, never used (setup and payoff table). | Lost on who paid whom (§9.10). | The vault line reverses the direction of payment. | SC-42 |
| G9 | Each later lord fights as the Death Beholder, "the lord as his piece left him" (draft fact 1). | Read it as three named men flattened into one identical foe (NC-08). | This is by design. The text does carry it, in the encounter line and the Beholder's journal, but the reader felt the flattening as a fault. | none: it is a ruling. T may want the Beholder's description or stage names to vary by door. |
| G10 | The harbour lamp is the piece the Saint holds. | Unsure whether the harbour lamp is the thumb-length splinter (§9.8). | The lamp is said to burn "on the bare floor", and the player carries away a splinter. | none: a small gap. One line naming the lamp as the splinter would close it. |
| G11 | The Breakwater ends with the town waiting at its own fire. | Unsure what the "black water moving toward it" is: the Owed, or the tide (§9.7). | The line leaves it open, and the overview does not rule it. | none: open by design, or T's call. |

## Lines that serve no purpose today

The gatherers checked these in code. None contradicts the story, but no player reads them. Each is listed for a keep, cut or wire call.

- **Cause-of-death lines.** The defeat screen reads only `causeLines.brutal` (`axiomancer-mobile/state/presenters/aftermath-line.engine.ts:45`). Every foe's `broken` and `quiet` cause lines, 46 in all, are never shown.
- **Seven cut foes' pages:** Gallows Crow, Crane-Hook, Lamprey-Knot, Curfew-Ringer, Wreck-Picker, Smokehouse Gutter and the Toll-Keeper. No map places them (already left for T by 316.10).
- **Both continent blurbs** in `starting-world.ts`: nothing renders them.
- **The default village keeper lines and the inn rest line:** every Act 1 village and rest node has its own lines.
- **`VILLAGE_REMOVE_LINE`:** read by nothing.
- **Fight nodes `ld-3`, `ld-5`, `ld-8`, `ld-11`, `ld-12` and `ld-13`** have no encounter line in `LD_ENCOUNTER_FOES`, so no arrival card plays before those fights. Their beats are carried by the map blurbs (`lantern-deep.layout.ts`), so nothing is missing from the story. The Deep simply plays fewer arrival cards than the other maps.
- **`CHAPTER_COMPLETE_CHAPTER_NAMES['lantern-deep']`:** the deep stair is terminal, so the Deep's chapter-complete card cannot play, and the Breakwater has none (NC-26).

## Findings not filed as rows

- **NC-06:** the Half-Taken's spare line against his mercy entry. It has no SC row; CH1-24 closed it later (`2026-12-20-ch1-swaps.md`).
- **NC-08:** the Death Beholder at all three doors, by design (G9).
- **NC-29:** an extraction artefact, withdrawn.
- **NC-32:** foe move names with no text. Moves are rules text, outside the narrative.
- **NC-34:** two hazard cards with flavour and no name. These are rules-text cards.
- **NC-35:** the Saint's two motives. Both are compatible with canon ("thinks he is keeping it safe").
- **NC-36:** unreachable lines (listed above).

## The checks

- `node --test scripts/story-consistency.test.mjs`: 7 pass. Every SC-25 to SC-52 **Old** string is in its **Where** file.
- `node scripts/check-prose.mjs`: 37 content surfaces clean.
- `node --test scripts/narrative-extract.test.mjs`: 3 pass.
