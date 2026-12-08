# 205 — The story so far: a Story page in the journal

> The journal tab gains a STORY page that tells the story so far: short story beats in the Keeper's voice, each added when the player reaches a point in the story, so the page fills little by little. Chapter 1's beats are written in the house voice and land without a ballot.

## Why

### Sources

- **T, 2026-12-08, on PR #1904:** "we need to plot an area in the journal called "Story" where we can show the "Story so far". It doesn't have to be every narrative, but at certain points we can have story beats and add them in little by little." And: "Don't bother with another ballot, just fill it in with our voice."
- **The blind read of the game's text** (2026-12-08, `narrative-all.md` read alone by a separate agent): the story is all there in the scenes, quests and foes, but it is spread over 22 scenes that each play once, so a player who misses a scene or forgets one has nowhere to read the thread back.
- **The story** (`axiomancer-mechanics/content/story/story-overview.md`, The Carried Light, T 2026-11-12): the rulings, the four maps' questions, and Chapter 1's 22-scene beat sheet, of which the mandatory road carries 17 and the quest chain orders the rest.

### What exists today

- **Scenes.** A node's scene plays once a run; `MapState.seenScenes` (`axiomancer-mechanics/src/World/types.ts`) records the nodes whose scene has played, per run, and is not carried over.
- **Quests.** `GameState.quests: QuestLog` records the quest chain's steps; Chapter 1's chain is four quests (`story-overview.md`, "Chapter 1's quest chain").
- **Memory across runs.** `GameState.codex: CodexState` is carried over a run's end (spec 204 adds the foes' tallies to it).
- **The journal tab** (`axiomancer-mobile/app/(tabs)/memoir/index.tsx`, `state/presenters/memoir.engine.ts`) has chronicle, quests and remains; spec 204 adds a FOES row. Nothing on it tells the story.

## Design

- **The entry point.** The journal tab's first row is STORY: the label, the title of the newest beat, and a small mark while a beat is unread. Tapping it opens the Story page, a stack screen (`app/story/`).
- **The page.** It reads like a book, top to bottom: a heading per act and chapter (`ACT 1 · CHAPTER 1 · THE BREAKWATER`), then that chapter's beats in story order, each a short title and one paragraph. The page opens scrolled to the newest beat, which carries the unread mark until it is seen. Beats not yet reached are not shown, not even as locked rows, so the page never spoils what comes next; the last line under the newest beat is a short rule. Same vellum, fonts and oxblood heading as the journal tab.
- **A beat.** Data, in `axiomancer-mechanics/content/story/story-beats.ts`: `{ id, act, chapter, order, title, body, trigger }`. The body is 40 to 90 words in the Keeper's voice under the narrate skill's Narrator rules (no sentence over 40 words). It tells what has happened and what it means so far, in the past tense, as the Keeper looking back; it never tells more than the player has been shown.
- **What adds a beat.** A beat's `trigger` is one of: a scene seen (a node id), a quest step done (a quest id and step), a boss beaten (an enemy slug), or a map entered. The reducer adds a beat's id when its trigger fires; a beat whose trigger fires out of order waits until the beats before it in its chapter are told, so the page always reads in order. Chapter 1's beats trigger only on the mandatory road or the quest chain, so every player reaches every beat.
- **Memory.** `CodexState` gains an optional `storyBeats?: string[]` (told) and `storyRead?: string[]` (seen on the page). A beat once told stays told across runs [T to confirm #3]: a new run starts the Breakwater again, and the page keeps the story the player has already heard. An old save reads as none told.
- **Chapter 1's beats.** Six to eight beats, drawn from the beat sheet and the approved scenes and quest lines: roughly the boat on the rocks, the wreck and what the town does with a wreck, Abel Corse's confession, the bought lamp and the lighthouse that logs a light that is not there, the Saint Beneath in the sea keep, and the far bank's dark lighthouse and the fire on the cliff. Spec 177's contradiction fixes (NV2f) should land first, so the beats agree with the scenes; the builder checks it has.
- **Writing, without a ballot (T, 2026-12-08).** The chunk that writes Chapter 1's beats lands them straight into the game. T reads them on the Story page; a line T wants changed goes through `/bug` or `/plot`. Later chapters' beats are written with those chapters' scenes.

### Decisions made upfront (do not ask)

- No art, sound or animation on the page beyond the screen's ordinary transition.
- No toast or pop-up when a beat is added; the journal row's unread mark is the only sign.
- The page is the story in summary, not a log: no scene text is copied onto it, and it does not list every scene.

### Out of scope

- Beats for Chapters 2 to 4 (written with their maps' scenes).
- A replay of a scene from the page.

## Acceptance

- **A1** `CodexState.storyBeats` and `storyRead` record the beats told and read, carried across runs; an old save loads with none; the reducer adds a beat when its trigger fires and holds an out-of-order beat until the beats before it are told; tests pin each trigger kind.
- **A2** `selectStorySoFar(state)` (mechanics) returns the told beats grouped by act and chapter in order, with the newest and the unread marked, and never a beat not yet told.
- **A3** Chapter 1 has six to eight beats in `story-beats.ts`, each 40 to 90 words with no sentence over 40, each trigger on the mandatory road or the quest chain; a test checks every trigger names a real node, quest step or foe, and that an end-to-end walk of the Breakwater's mandatory road tells every beat in order; `scripts/check-prose.mjs` reads the bodies.
- **A4** The journal tab's first row is STORY, showing the newest beat's title and an unread mark, and it opens the Story page.
- **A5** The Story page shows the told beats under their act and chapter headings, opens on the newest, clears its unread mark once seen, and shows no untold beat; a screen test covers an empty page, a part-told chapter and an unread beat.

## Open questions

3. [T to confirm #3] A beat once told stays told across runs. Or: the page is per run, and a new run starts it empty.
4. [T to confirm #4] STORY is the journal tab's first row, above the chronicle. Or: it sits beside FOES, below the quests.

## Chunks

Measure: 5 open · 0 closed · next A6

- [ ] **205.1** The story beats engine and memory · S · closes A1, A2 · needs — · alias: SO1a
  - `axiomancer-mechanics/src/Game/types.ts` (`CodexState.storyBeats`, `storyRead`), `content/story/story-beats.ts` (new, the beat type and an empty Chapter 1 list), `src/Story/story-so-far.ts` (new: the trigger check, called by `game.reducer.ts` where scenes play, quest steps complete, combats end and maps are entered; `selectStorySoFar`), `game.migrate.ts` (absent reads as none), and tests with fixture beats.
  - Measure: the reducer and selector tests pass; an old save fixture loads.
- [ ] **205.2** Chapter 1's story beats, in the house voice · S · closes A3 · needs 205.1 · alias: SO1b
  - `axiomancer-mechanics/content/story/story-beats.ts`: six to eight Chapter 1 beats written under the Narrator rules (`.claude/skills/narrate/SKILL.md`) from `story-overview.md`'s beat sheet and the approved scene and quest text, each with its trigger. No ballot: the text lands as written. A content test and the Breakwater walk (`src/World/e2e/breakwater.engine.test.ts`) check the triggers and the order; `scripts/check-prose.mjs` reads the bodies.
  - Measure: the tests and `check-prose` pass; the PR body quotes every beat so T can read them in one place.
- [ ] **205.3** The STORY row and the Story page · M · closes A4, A5 · needs 205.1, 204.4 · alias: SO1c
  - `axiomancer-mobile/state/presenters/memoir.engine.ts` (the row), `app/(tabs)/memoir/index.tsx` (the row, after spec 204's FOES row lands so the two do not collide), `state/presenters/story.engine.ts` (new, the view-model over `selectStorySoFar`), `app/story/index.tsx` (new), and screen tests.
  - Measure: the tests pass; 390 px screenshots of the journal row with an unread beat and of a part-told Chapter 1 page are in the PR.
