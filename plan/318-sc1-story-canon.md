# 318 — The story canon: the backstory behind the lines, and where Act 1 is going

> A folder of the story's non-narrative facts — who people are, what happened when, how the Lamp came apart — so every future line has one place to check against. It records T's direction for the end of Act 1, answers the blind read's smaller questions in the way that keeps the game consistent, and confirms the four defaults of spec 317.

## Why

### Sources

- **T, 2026-12-21 (attended), on the end of Act 1:** "We don't have to lock it down now, but the end of ACT 1 is when the player discovers that the keeper/wanderer is not just the narrator but an active participant and when you put the shards back together to create the lamp again, he uses it for his own gain. (Furthermore, we need to determine why/how the lamp was broken and scattered after it was purchased)"
- **T, on the player's sin and the mercy tally:** "I genuinely don't know yet."
- **T, on the blind read's smaller gaps:** "For now write whatever keeps everything consistent. (We can start a directory/part of the repo focused on Story that contains non-narrative parts of the story as well in order for consistency or backstory to pull from for future pieces)"
- **T, on spec 317's four defaults:** "Yes accept them all."
- **The questions:** `docs/reports/narrative/2026-12-20-story-beats.md` § "What I'm unsure of" and § "The ending(s)", filed as the three blind-read rows in `plan/AUDIT.md` (b8d250676).
- **The story as it stands:** `axiomancer-mechanics/content/story/story-overview.md` (rulings, Continuity rulings 2026-12-20, open questions) and `docs/reports/narrative/narrative.md` (every shipped line, in player order).

### The rulings

- **R1, T (2026-12-21), direction, not locked:** Act 1 ends when the player learns the Keeper (the Wanderer) is not only the narrator but a participant. When the player puts the shards back together and the Lamp is whole again, he takes it for his own gain.
- **R2, T (2026-12-21), open:** how and why the Lamp was broken and scattered after it was bought. The canon drafts it [T to confirm #1]; nothing in the game says it until T rules.
- **R3, T (2026-12-21), open:** the player's sin and whether the mercy tally reaches the ending stay undecided. The canon records them as open and answers neither.
- **R4, T (2026-12-21):** the blind read's smaller gaps get the answer that keeps everything consistent with the shipped lines and the overview. These answers are canon, not on-screen text: no game line changes in this spec.
- **R5, T (2026-12-21):** spec 317's four defaults are confirmed: no soot; the Lamp hung over the Crags' mountain and was lowered through it into the Deep; the Keeper names himself once, at the deep stair; the deep stair keeps "he saw each one" with no line saying how.

## Design

- **Where it lives:** `axiomancer-mechanics/content/story/canon/`, beside the overview. The overview stays the summary of record and links the folder; the canon holds the detail behind it.
- **The files:**
  - `README.md` — what canon is and how to use it. The precedence when two sources disagree: T's rulings, then the overview, then the canon, then a shipped line. Canon is never pasted onto a screen; a line may reveal a canon fact only when a spec says so.
  - `timeline.md` — the dated order of events, from the Lamp's making to the player's arrival: the Lamp over the mountain, its sale, its lowering and breaking, the scattering, the thirty years, the harbour lamp's sale, the narrator's age at each.
  - `the-lamp.md` — what the Lamp is and does, who bought it and why, and how it was broken and scattered (R2's draft, with one alternative).
  - `people.md` — one entry per named person and named foe the blind read asked about, and the Keeper: what they want, what they know, what the player never learns.
  - `places.md` — the routes and places whose geography the lines lean on: the coast and the reef, the stair on the southern cliff, how the drowned of the coast reach the Deep.
  - `act1-ending.md` — the brief for R1. The reveal's beats, what the whole Lamp gives the Keeper, and what that leaves Act 2. A brief only: it names what must be decided before it is written.
  - `open.md` — what T has not decided (R2 until confirmed, R3, the vault door held for Act 2), each with where it touches the game.
- **Every fact carries its source.** A fact the game already states cites its symbol or `narrative.md` line. A fact the canon adds for consistency says `(canon, 2026-12-21)`. The writer adds no fact that a shipped line contradicts. Where one would, the writer files the line as a swap candidate instead of bending the canon.
- **The eight smaller gaps**, each answered in `people.md` or `places.md`, consistent with the shipped lines:
  - Abel Corse and the master;
  - the Far Bank's black water;
  - the timeline and the narrator's age;
  - whom the Beaconward serves;
  - the Death Beholder, one creature or three;
  - what is behind the Keep Gate grate;
  - how the coastal drowned reach the Deep;
  - how Ann Greave's brother came home.
- **The writer is one Opus agent.** It reads the overview, `narrative.md`, the blind-read reports and the voice law, and writes in plain expository prose, not the game's voice. The lead checks every cited symbol exists.

## Acceptance

- **A1** `content/story/canon/` holds the seven files above. Every blind-read question in the beats file is answered there or listed in `open.md`. Every fact cites a source or is marked `(canon, 2026-12-21)`. A scan finds no canon fact that contradicts a `narrative.md` line without a matching swap candidate in `open.md`.
- **A2** The overview links the canon folder and confirms R5: the four "(Default, T to confirm)" markers read "(T confirmed 2026-12-21)", and its open questions name R2 and R3 as T's. Spec 317's four `[T to confirm]` items are struck through as confirmed.

## Open questions

- [T to confirm #1] R2: how the Lamp was broken and scattered after it was bought. The writer drafts the default from the shipped lines (it was lowered through the mountain and broken in the Deep, per R5) and one alternative, for T to choose.
- [T to confirm #2] The canon folder sits under `axiomancer-mechanics/content/story/`. Or: a top-level `story/` directory beside `docs/`.

## Chunks

Measure: 2 open · 0 closed · next A3

- [ ] **318.1** The story canon: the seven files, the overview linked, R5 confirmed · M · closes A1, A2 · needs — · alias: SC1a
  - One Opus writer drafts the folder; the lead checks the citations, edits the overview and spec 317, and opens one `loop:pr`.
  - Measure: every cited symbol resolves by grep; `story-consistency.test.mjs` and `check-prose` pass (no game line changes).

**Gate note:** tests run capped (vitest `--maxWorkers=2`, jest `--maxWorkers=1`), never a bare `npm run verify`.
