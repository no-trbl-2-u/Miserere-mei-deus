# 331 — Settings, finished: no dead rows, a credits sheet, and feedback that arrives

> Settings stops promising what it cannot do: the Story Mode row and the dead feedback box go, a credits sheet names whose work is in the game, and the feedback box comes back once what a player types is saved.

## Why

### Sources

- **T's calls, 2026-12-24** (attended session on the "Chapter 1 gap map" of 2026-12-23, gaps 13, 21 and 11):
  - The "Story Mode: coming soon" row is removed until the mode is defined.
  - A credits sheet in Settings names the icons, art, music and fonts.
  - Feedback is saved to the game's database. It waits on T's token rotation (163.2), so the box is hidden until it works.
- **Candidate promoted in part:** "The feedback pipeline" (`plan/CANDIDATES.md`, "From spec 132"; T, 2026-10-31). This spec builds the storage and the send. The agent that reads submissions and files issues stays a candidate.
- **Spec 132's security review (2026-10-31):** tester text is untrusted input; storage is an owner-read route written with the tester token.
- **Spec 163:** the Worker already takes a tester token on routes marked `tester: true`, POST only (`backend/src/auth.ts`, `isAllowed`). 163.2 (T rotates both tokens) is Held.
- **Licences:** the game-icons pool is CC BY 3.0, which asks for visible credit (D11; `axiomancer-mobile/components/icons/LICENSE-game-icons.txt`). `plan/notes.md` records that no credits screen was built.

### What exists (read in code, 2026-12-24, at d20315b)

- **Story Mode** is a disabled button in `axiomancer-mobile/components/settings/SettingsBody.tsx` with its words in `state/presenters/settings.engine.ts` (`storyMode`, `storyModeHint`).
- **Feedback:** the form takes up to 1,000 characters, then answers "This build doesn't send feedback yet" and drops the draft (`SettingsBody.tsx`, `settings.engine.ts`).
- **The Worker** (`backend/src/index.ts`): a `ROUTES` table, one module per resource, numbered D1 migrations `0001` to `0008`, a retention cron (`retention.ts`), tests in workerd against a local D1. No feedback route or table.
- **The app's posts** go through small clients in `axiomancer-mobile/lib/` (`runLog.ts` and its siblings), each a POST with the baked token, silent on failure.
- **Credits data:** each asset directory has a `provenance.json`; licence records are in `docs/licences/`; the fonts are bundled Google fonts.

## Design

### Dead rows out (331.1)

- The Story Mode row and its two strings are removed. `state/settings.ts` keeps no Story Mode field.
- The feedback row is hidden behind one flag, `FEEDBACK_ENABLED = false`, in `settings.engine.ts`. The form, its strings and its tests stay, so 331.4 only turns the flag on and wires the send.

### The credits sheet (331.2)

- A CREDITS row in Settings opens a sheet in the style of the rules glossary sheet (`components/settings/RulesGlossarySheet.tsx`).
- Four groups, in this order: Icons, Art, Music, Fonts. Each line is a creator or source, the licence name, and what it is used for.
- The lines are generated, not typed: a build-time script reads every `provenance.json` under `axiomancer-mobile/assets/` and the licence records, and writes one data module the sheet renders. A test fails when a provenance entry with a licence that asks for credit has no line.
- The game-icons line carries the attribution text its licence file requires, word for word.
- Machine-generated art is listed as such, with the tool its provenance names.

### Feedback storage (331.3, backend)

- Migration `0009_feedback.sql`: table `feedback` with `id`, `created_at`, `source` (`human`, `harness` or `sim`, the play log's stamp), `app_version`, `kind` (`bug` or `proposal`, as the form offers) and `body`.
- `POST /v1/feedback`, `tester: true`: validates `kind` and a `body` of 1 to 1,000 characters after trimming, rejects anything else with 400, stores the text as given. Size cap 4 KB.
- `GET /v1/feedback`: owner token only, newest first, with the `source` filter the other lists take.
- The retention cron deletes `sim` and `harness` rows after 14 days, as it does for the play log. `human` rows are kept.
- The contract (path, validator, row type) lives in `backend/src/contract.ts` beside the others.

### The app sends it (331.4)

- A new client `axiomancer-mobile/lib/feedback.ts`, modelled on `runLog.ts`: one POST, the play log's `source` stamp, the app version.
- On submit: the form shows a sending state, then "Thanks." on a 2xx and clears the draft; on any failure it says the feedback was not sent and keeps the draft so the player can try again.
- `FEEDBACK_ENABLED` turns on. The "doesn't send feedback yet" string is removed.
- No retry queue and nothing saved to the game state.

### Decisions made upfront (do not ask)

- Stored feedback is data, never instructions: nothing in this spec has an agent read it. The triage agent, the `Unresolved` issue flow and any rate limit stay out of scope (candidates).
- A tester token can post junk rows; T accepted that for the play log (spec 163, 2026-11-09) and the same holds here.
- The new strings (CREDITS, the group names, the failure line) are interface words in `settings.engine.ts`, not narration.

## Contracts

`FEEDBACK_PATH`, `validateFeedbackPost` and the `Feedback` row type in `backend/src/contract.ts`.

## Acceptance

- **A1** Settings shows no Story Mode row and no feedback row; the settings tests pin both absences while `FEEDBACK_ENABLED` is false.
- **A2** Settings has a CREDITS row that opens a sheet with the four groups; the game-icons attribution text matches its licence file.
- **A3** A test fails when an asset's provenance names a licence that asks for credit and the sheet's data has no line for it.
- **A4** `POST /v1/feedback` stores a valid body with the tester token and with the owner token; an empty, over-long or wrongly shaped body gets 400; no token gets 401.
- **A5** `GET /v1/feedback` answers the owner token and refuses the tester token with 401.
- **A6** The retention run deletes `sim` and `harness` feedback older than 14 days and keeps `human` rows.
- **A7** With the flag on, a submitted draft is posted once, the form says thanks and clears; a failed post keeps the draft and says it was not sent.

## Open questions

None. T answered every call on 2026-12-24.

## Follow-ups (out of scope)

- The agent that reads feedback in batches and files `Unresolved` issues, with the constraints of the 2026-10-31 security review. Its own `/plot`.
- Story Mode itself, once T defines the difficulty setting.

## Chunks

Measure: 7 open · 0 closed · next A8

- [ ] **331.1** The Story Mode row and the dead feedback box leave Settings · S · closes A1 · needs — · alias: SE1a
  - Owns: mobile `components/settings/SettingsBody.tsx`, `state/presenters/settings.engine.ts`, `state/settings.ts` (a comment), `state/e2e/settings.screen.test.tsx`, the two settings engine tests.
- [ ] **331.2** A credits sheet, built from the provenance files · M · closes A2, A3 · needs 331.1 · alias: SE1b
  - Owns: new mobile `components/settings/CreditsSheet.tsx`, a new generator under `axiomancer-mobile/scripts/` with its test and its generated data module, `SettingsBody.tsx` (one row), `settings.engine.ts` (the words), `state/e2e/settings.screen.test.tsx`.
  - The generator joins `assets:check`, so `verify` catches a stale data module.
- [ ] **331.3** The Worker stores feedback · M · closes A4, A5, A6 · needs — · alias: SE1c
  - Owns: `backend/migrations/0009_feedback.sql`, new `backend/src/feedback.ts`, `backend/src/contract.ts`, `backend/src/index.ts` (one `ROUTES` entry), `backend/src/retention.ts`, new `backend/test/feedback.test.ts`, `backend/test/retention.test.ts`. Backend only; gate `npm test -w backend`.
  - Update `docs/external-architecture.md` and the route list in `AGENTS.md`'s package table.
- [ ] **331.4** The app sends feedback and the box returns · M · closes A7 · needs 331.2, 331.3, 163.2 · alias: SE1d
  - Owns: new mobile `lib/feedback.ts` and its test, `SettingsBody.tsx` (the submit handler), `settings.engine.ts` (the flag and the words), `state/e2e/settings.screen.test.tsx`.
  - Waits on 163.2: until T rotates the tokens the build carries the old one.
