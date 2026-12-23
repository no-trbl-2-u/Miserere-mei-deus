# 328 — An upgraded card keeps its own painting, and wears gold corners that say it was upgraded

> A card upgraded once, twice or three times shows the same painting, the same way round, as the card it came from. Small shimmering gold corners say how many times it was upgraded, a card upgraded three times is also foil, and nothing the card already prints is lost.

## Why

### Sources

- **T (attended, 2026-12-23):** "plot a fix so that upgraded cards keep their same art. But create a Claude artifact to pitch 5 ways to signify an upgraded card while keeping all of the original information."
- **T (attended, 2026-12-23),** after four inked corners and a foil were drawn on real cards and the corners were made "considerably more subtle": "Yes to shimmering gold and foil on any one upgraded 3 times".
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
- **The sign is shimmering gold corners** (T's pick, 2026-12-23), one per upgrade: bottom left at one, bottom right added at two, top right added at three. The top left stays free for the FREE mark.
- **Small and quiet, as T asked.** On the 120 by 176 card the whole ornament fits a corner of about 25 units a side and reaches no more than 8 units outside the frame. Old gold, not bright: a diagonal gradient `#b8944a`, `#86622a`, `#b39048`, `#77551f` (as theme tokens). It is drawn from these paths, one unit to one point before a scale of 0.54, the origin on the frame's corner, both arms running inward along the frame, the second arm the first with x and y swapped, each corner mirrored to its place:
  - arm, stroke 2.4: `M-2-2C12-3 18-3 28-3S46-6 44-11 35-12 37-8`
  - curl, stroke 1.8: `M10-3C14-12 24-12 23-7S16-5 18-8`, with a dot of radius 1.7 at 29, -7.5
  - star, filled: `M-3-14Q-1-5 8-3Q-1-1-3 8Q-5-1-14-3Q-5-5-3-14z`
- **The shimmer** is one soft band (`#f3dfa6`, 80% at its middle, about 34 units wide, leaning 14 degrees) that crosses the corners left to right about every 4.5 seconds.
- **Foil at three upgrades, with the gold corners** (T, 2026-12-23). Only a rare card can take three, so only rares are ever foil. A soft rainbow band and fine rays from the painting's middle move over the painting, and the same band over the frame line. It never crosses the name, the FREE mark or the PAID line.
- **The foil is a look, not a library.** Built from what the app already ships (`react-native-svg`, `react-native-reanimated`); a new native dependency is not worth it for this. A blend mode the phone cannot draw falls back to plain translucent bands.
- **Cheap in a full hand.** One shared clock drives every corner and foil on screen, only transforms and opacity move, and cards not on screen do not animate.
- **The sign adds and never replaces.** The name with its `+`, the painting, the FREE mark, the PAID line and the frame's colour all stay.
- **One mark per upgrade,** read from `upgradeLevel`, drawn by the shared card face, so the hand, the reward, the shop, the cache, the deck page and the upgrade screen agree.
- **Never by colour alone,** and a screen reader hears "upgraded once", "upgraded twice" or "upgraded three times".
- **Under reduced motion the corners and the foil are still,** and the foil still shows, held at one angle.

### Out of scope

- What an upgrade does, how many a card may take, and any card's words or numbers.
- New paintings for upgraded cards.

## Acceptance

- **A1** Every card that can be upgraded shows its base card's painting at every level it can reach, on the card face, the upgrade screen and the deck page; an unknown id still shows the fallback.
- **A2** An upgraded card's painting faces the same way as its base card's.
- **A3** An upgraded card wears one gold corner per upgrade on every card face, with the name, the painting, the FREE mark and the PAID line all readable, and a screen reader says how many times it was upgraded. A card not upgraded wears none.
- **A4** A card upgraded three times is foil as well, on the painting and the frame only; a card upgraded once or twice never is.
- **A5** Under reduced motion the shimmer and the foil do not move.

## Open questions

1. Confirmed by T (2026-12-23): shimmering gold corners, in their quiet version, and foil on any card upgraded three times.
2. Accepted at merge (default): The `+` after the name stays beside the sign. Alternative: the sign replaces it, which gives long names more room.

## Chunks

Measure: 5 open · 0 closed · next A6

- [ ] **328.1** An upgraded card shows its own painting, the same way round · S · closes A1, A2 · needs — · alias: UA1a
  - `cardArtFor` and `artMirrored` resolve through `baseCardId`. Export `artMirrored` if the test needs it.
  - `card-art.test.ts` sweeps every lane card and every grey starter through every level `nextUpgradeId` gives and asserts the base card's painting and facing; it keeps the unknown-id case and adds `no-such-card+`. Red before the fix.
  - Re-approve the `rest-upgrade` baseline, and any other shot that shows an upgraded card, from a run that shows the base painting.
- [ ] **328.2** Shimmering gold corners, one per upgrade, on every card face · M · closes A3 · needs 328.1 · alias: UA1b
  - Drawn once, in the shared `CombatCardFace`; checked at the hand size (120 by 176), the narrow Spoils tile and the large face, at one, two and three corners, on the longest name and on a PAID line of three rows. No corner may cover a letter, on its own card or on the card beside it in a fanned hand of five.
  - Known limit, told to T with the mock-up: a card overlapped in the hand shows only its first corner.
- [ ] **328.3** Foil on a card upgraded three times · M · closes A4, A5 · needs 328.2 · alias: UA1c
  - Same shared face, over the painting and the frame only. Reduced motion covers the corners' shimmer too.
  - Shots of one rare at two and at three upgrades. The PR names what was seen of its smoothness in the web build, and leaves an Android check for T.

**Gate note:** mobile only. Tests run capped (jest `--maxWorkers=1`), never a bare `npm run verify`; root `npm test` runs too.
