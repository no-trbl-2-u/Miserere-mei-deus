# 319 — The art record says what T knows: every image licensed and credited, and only T's "for now" pieces marked to replace

> The provenance records, the release index and the code comments stop calling licensed art "stand-in", "temp" or "no source traced". The few pieces T said were "for now" keep that mark, and the art that is missing is listed as missing.

## Why

### Sources

- **T, 2026-12-21 (attended):** "Can we lock in 1000% that the art we use is either AI generated or open source. I know this for 100% fact. And we even give them credit in the credits so stop suggesting it's stand in. There are very few pieces of art that are stand in. The ones that are, list out in an artifact with checkbook and handoff prompts to write and run prompts for each missing piece of art (and then a 'Copy prompts of checked' button)."
- **The earlier ruling:** T, 2026-10-29, D115: "The images we use for everything are open source", already quoted in most records' `license_note`.
- **The stale labels:**
  - `docs/reports/chapter1-missing-content.md` §2 calls whole directories (cards, portraits, enemies) "temp-art-pass, no source traced".
  - `enemies/provenance.json` says "stand-in until T's portrait swap".
  - The `keepers` and `givers` records open "Stand-in ...".
  - The v1.9.8 release text repeats this. It stays as written, because a release note is a record of its day.
- **The handoff list:** the artifact made in this session holds the "for now" pieces and the missing art, each with its prompt. It lives outside the repo and is linked from the index (319.1).

### The rulings

- **R1, T (2026-12-21):** every image in the game is AI-generated, or open source / public domain, and credited. No record, report or comment calls it stand-in, temp or unsourced.
- **R2, T (2026-12-21):** the stand-ins are only the pieces T marked "for now":
  - the cutscene narrator (T, 2026-11-11: "for now");
  - the five cutscene scene paintings (T, 2026-11-11: "use a public-domain painting for now");
  - the bridge travel image;
  - the map fog (2026-11-01: "T supplies the real fog image").
- **R3:** the keepers, givers and enemy portraits that T approved "for now, yes ... I can always swap them out" are swaps T may choose. They are not stand-ins. Their records say "approved by T; T may swap".

## Design

- **One pass over the records:**
  - every `provenance.json` under `axiomancer-mobile/assets/images/` and `art-department/masters/`;
  - `assets/images/cutscenes/index.ts`, `travel/index.ts` and `keepers/index.ts` (the comments, and the `UPGRADE_FIGURE_STANDIN` name if nothing outside keys on it);
  - `docs/reports/chapter1-missing-content.md` §2.
- **What changes in the records:**
  - A `license_note` keeps its licence and its D115 quote, and drops "(no source traced)", "stand-in" and "temp".
  - `spec_section: "temp-art-pass"` is a historical id, so it stays. A record that has it gets a `note` saying the drop is licensed (R1).
  - The R2 pieces keep a single field, `replace: "T, for now (<date>)"`, in place of free-text "TEMP stand-in" wording.
- **The release index's §2** becomes two short tables: "Marked for now by T" (R2) and "Missing" (no picture at all). The second holds the two Merciful relic icons and the chapter 1 scenes that borrow another scene's picture. A line links the handoff artifact.
- **The asset-provenance tests** (`npm run assets:check` in the mobile verify) still pass. If one requires a field this pass renames, the test is updated in the same PR.

## Acceptance

- **A1** A grep of `axiomancer-mobile/assets/images/**/provenance.json`, `art-department/masters/**/provenance.json` and the three `index.ts` files finds no "stand-in", "TEMP" or "no source traced", outside the R2 pieces' `replace` field. `chapter1-missing-content.md` §2 lists only R2's pieces and the missing art. The mobile verify's asset tests pass.

## Open questions

- [T to confirm #1] The credits. I found no Credits screen in the app (`axiomancer-mobile/app`, `components`). The credit today lives in each `provenance.json` and `docs/licences/`. Default: the credit list is those records, and nothing is built. Or: a chunk adds an in-app Credits screen generated from the provenance records.

## Chunks

Measure: 1 open · 0 closed · next A2

- [ ] **319.1** The art records relabelled; the release index lists only T's "for now" pieces and the missing art · S · closes A1 · needs — · alias: AL1a
  - One Sonnet agent edits the records, the comments and §2; the lead greps and runs the mobile asset tests, then opens one `loop:pr`.
  - Measure: A1's grep returns nothing outside `replace`; `assets:check` passes.

**Gate note:** tests run capped (jest `--maxWorkers=1`), never a bare `npm run verify`.
