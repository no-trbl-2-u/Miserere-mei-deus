# ADR-0010 — The atlas is derived from the libraries, never typed in

Status: Accepted (moved from code comments by `/delete-comments`)  
Date: 2026-12-01  
Code: `axiomancer-mechanics/src/Atlas/atlas.data.ts`, `axiomancer-mechanics/scripts/export-catalog.ts`  

## Decision

- `buildAtlasData` builds one plain object from the game's libraries for the
  private DevLog's Atlas page. It is pure: it reads the libraries and writes
  nothing. `axiomancer-mechanics/scripts/export-catalog.ts` is the one place that writes it, to
  `devlog/data/atlas.json`, stamping the commit and date it reads from git.
  No game code imports the module.
- Every number is read from the library that owns it. The page's calculators
  read `formulas`; `atlas.data.test.ts` pins each section to its source.
- A node's event kind is its own event: a scene in its slot is not its kind,
  so a start node with only a scene reads `none`.
- Live enemy VITAE is shown at the base multiplier (fights past
  `EARLY_ENCOUNTER_MAX_LEVEL`) beside the authored value; the early
  multiplier covers player levels 1 to that cap.
