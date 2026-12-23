# 328 — An upgraded card keeps its own painting, and wears a sign that it was upgraded

> A card upgraded once, twice or three times shows the same painting, the same way round, as the card it came from. A sign T picks says how many times it was upgraded, and nothing the card already prints is lost.

## Why

### Sources

- **T (attended, 2026-12-23):** "plot a fix so that upgraded cards keep their same art. But create a Claude artifact to pitch 5 ways to signify an upgraded card while keeping all of the original information."
- **The upgrade law:** `axiomancer-mechanics/src/Cards/card-upgrades.ts`. Each upgrade adds one `+` to the id and to the name; a common card takes 1, an uncommon 2, a rare 3 (`UPGRADE_LIMITS`), a Curse none.
- **Design direction:** `docs/design-direction.md` (no generic glow or box; drawn ornament; one hue; few moves).

### What exists (read in code and rendered, 2026-12-23)

- `cardArtFor` (`axiomancer-mobile/assets/images/cards/index.ts`) looks the id up as it is given, so `bp-e-08n+` is not found and **every upgraded card draws the fallback painting**, `circe-placeholder.jpg`. The shipped baseline `axiomancer-mobile/screenshots/baseline/rest-upgrade.png` shows it.
- `artMirrored` (`components/combat/encounter/CombatBoard.tsx`) flips about half the paintings by a hash of the id. The `+` always flips that hash's parity, so with the lookup alone fixed an odd number of upgrades still turns the painting round.
- Three places draw a card's painting: the card face, the upgrade screen's beads, and the deck page. All three go through `cardArtFor`.
- `baseCardId` and `upgradeLevel` already exist in mechanics; `@mechanics` exports `baseCardId`.
- The only sign of an upgrade today is the `+` after the name.

## Design

### Decisions made upfront

- **The fix is in the two id lookups, not at the callers.** `cardArtFor` and `artMirrored` both resolve through `baseCardId`, so every screen, and any later one, is right without knowing about upgrades. No second list of upgraded ids. A throwaway render of both lines, on eight cards at every level, gave each upgraded card its base painting the same way round.
- **An unknown id still falls back.** The fallback stays for ids no painting is mapped to (`no-such-card`, and `no-such-card+`).
- **The sign is T's pick (328.2),** from five shown on real cards: wax seals on the left edge, a chalk tally, inked corners, ribbons under the card, or an ember that runs round the frame. Recommended: the wax seals. They count at a glance, and the left edge is the part of a card a fanned hand leaves showing.
- **The sign adds and never replaces.** The name with its `+`, the painting, the FREE mark, the PAID line and the frame's colour all stay.
- **One mark per upgrade,** read from `upgradeLevel`, drawn by the shared card face, so the hand, the reward, the shop, the cache, the deck page and the upgrade screen agree.
- **Never by colour alone,** and a screen reader hears "upgraded once", "upgraded twice" or "upgraded three times".
- **Under reduced motion the sign is still.**

### Out of scope

- What an upgrade does, how many a card may take, and any card's words or numbers.
- New paintings for upgraded cards.

## Acceptance

- **A1** Every card that can be upgraded shows its base card's painting at every level it can reach, on the card face, the upgrade screen and the deck page; an unknown id still shows the fallback.
- **A2** An upgraded card's painting faces the same way as its base card's.
- **A3** An upgraded card wears the sign T picked, one mark per upgrade, still seen in a fanned hand of five, with the name, the painting, the FREE mark and the PAID line all readable, and a screen reader says how many times it was upgraded.

## Open questions

1. [T to confirm #1] Which of the five signs? 328.2 stays held until T picks. Recommended: the wax seals.
2. [T to confirm #2] The `+` after the name stays beside the sign. Alternative: the sign replaces it, which gives long names more room.

## Chunks

Measure: 3 open · 0 closed · next A4

- [ ] **328.1** An upgraded card shows its own painting, the same way round · S · closes A1, A2 · needs — · alias: UA1a
  - `cardArtFor` and `artMirrored` resolve through `baseCardId`. Export `artMirrored` if the test needs it.
  - `card-art.test.ts` sweeps every lane card and every grey starter through every level `nextUpgradeId` gives and asserts the base card's painting and facing; it keeps the unknown-id case and adds `no-such-card+`. Red before the fix.
  - Re-approve the `rest-upgrade` baseline, and any other shot that shows an upgraded card, from a run that shows the base painting.
- [ ] **328.2** The sign T picked, on every card face · M · closes A3 · needs 328.1 · alias: UA1b
  - Held until T picks one of the five.
  - Drawn once, in the shared `CombatCardFace`; checked at the hand size (120 by 176), the narrow Spoils tile and the large face, at one, two and three marks, on the longest name and on a PAID line of three rows.

**Gate note:** mobile only. Tests run capped (jest `--maxWorkers=1`), never a bare `npm run verify`; root `npm test` runs too.
