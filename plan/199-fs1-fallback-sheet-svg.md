# 199 — The fallback map sheet draws no canvas-wide SVG

> The no-layout fallback map sheet still mounts one SVG across its whole canvas, for a hatch and three hills nobody can see. The Act 1 sheets lost that SVG already; this removes the last one and pins it in the raster test.

## Why

### Sources

- **Perf audit, 2026-10-03** (`plan/AUDIT.md`, "The fallback map sheet still mounts a canvas-wide SVG"): `MapCanvas` keeps one whole-canvas `<Svg>` for the chart texture when a sheet sets `chartTexture`. Next: draw the texture as a tiled image or drop it, and extend the raster test to the fallback sheet.
- **T, 2026-12-06** (triage): plot it; the per-road strip fix (the audit row above it) removed the lag on T's phone.

### What exists today

- `react-native-svg` on Android rasterises every `<Svg>` into one ARGB bitmap the size of the view, so an SVG costs `width x height x 4` bytes whatever it draws (`MapCanvas.raster.test.tsx` header).
- `MapCanvas.tsx` mounts `<Svg testID="map-chart-texture">` across the whole canvas when `sheet?.chartTexture ?? true`. It draws `hatchLines()` (a 45-degree hatch, stroke 0.4, opacity 0.05) and `CONTOUR_GROUPS` (five hand-authored hill rings, opacity 0.45), over a plate dimmed to 0.2.
- The only sheet that sets `chartTexture: true` is `FALLBACK_SHEET` (`state/exploration-maps/sheet.ts`, via `legacySheet`): 936 x 1040 dp, about 27MB at density 2.625. It is the sheet of `FALLBACK_VM` (`exploration.engine.ts`), shown only when the current map has no layout. The four Act 1 layouts set `chartTexture: false` (D15: the plate is the map). `legacySheet` has no other caller.
- `MapCanvas.raster.test.tsx` renders every real Act 1 layout and holds the SVG total under 24MB at density 3. It does not render the fallback sheet.
- `docs/design-direction.md` ("Line"): "No hatching in coded UI. Hatching belongs to the plates."

## Design

- **The small version first: drop the texture.** The hatch is drawn at 5% opacity over a plate at 20%, so it is close to invisible; the hills are five small rings. Dropping them is the smallest change that removes the bitmap, and it matches the design direction. The fallback sheet becomes the dark wood plate alone.
  - `MapCanvas.tsx`: delete the `<Svg testID="map-chart-texture">` block, `hatchLines`, `CONTOUR_GROUPS`, `HATCH_STEP`, the `hatch` memo and the `chartTexture` read; drop imports they alone used.
  - `MapSheet` (`exploration-maps/types.ts`) loses `chartTexture`; `legacySheet` and the four Act 1 layouts stop setting it; `act1-layouts.test.ts` keeps its plate-opacity check and drops the `chartTexture` line; `MapCanvas.test.tsx`'s plate fixtures and the `edgeStroke` comment that counts hatch paths are tidied.
  - `axiomancer-mechanics/docs/world.md` loses the `chartTexture` row and the sentence that says the legacy sheets have the chart texture on.
  - Nothing that reaches a player changes on an Act 1 map. The fallback sheet loses a barely visible hatch and three faint hills.
- **Pin it.** `MapCanvas.raster.test.tsx` gains a case that renders `FALLBACK_SHEET` (a handful of nodes and roads on it) and holds the same budget as the Act 1 sheets: no SVG near the canvas size, the total under `CANVAS_SVG_BUDGET_MB`. It also asserts there is no `map-chart-texture`. This is what stops a later sheet field from putting a canvas-wide SVG back; no new lint.

### Decisions made upfront (do not ask)

- No new asset and no new image path: art is T's (D88), and the texture is not worth one.
- The raster budget (24MB at density 3) and the "no SVG larger than a twentieth of the canvas" rule are unchanged.
- A saved game never stores a sheet, so removing the field is not a save change.

### Out of scope

- Any Act 1 map's look, the plate itself, roads, halos or nodes.
- The other canvas-wide SVG users outside the map (combat SVG rasterisation is spec 123).

## Acceptance

- **A1** No `<Svg>` on the map canvas spans the canvas on any sheet, the no-layout fallback sheet included. `MapCanvas.raster.test.tsx` renders `FALLBACK_SHEET` with roads and holds the same budget as the Act 1 sheets (largest SVG under a twentieth of the canvas, total under `CANVAS_SVG_BUDGET_MB`); it fails on `main` as it is today, where the fallback sheet's one SVG is the whole canvas.
- **A2** The chart texture is gone as a concept: `MapSheet` has no `chartTexture`, `MapCanvas.tsx` has no hatch or contour code and no `map-chart-texture` node, and `docs/world.md` describes the sheet without it. The mobile typecheck and the exploration tests pass.

## Open questions

1. Drop the hatch and hills, or keep the look? Default: drop (design direction says no hatching in coded UI, the hatch is at 5% opacity, and nothing else needs the code). Or: keep the five hills as one small SVG each, sized to the hill, and drop only the hatch; or: draw the hatch and hills as a tiled image (a new asset, and T's call on art under D88). `[T to confirm #1]`

## Chunks

Measure: 2 open · 0 closed · next A3

- [ ] **199.1** The fallback map sheet draws no canvas-wide SVG, and the raster test covers it · S · closes A1, A2 · needs — · alias: FS1a
  - `axiomancer-mobile/components/exploration/MapCanvas.tsx`, `state/exploration-maps/{types,sheet}.ts` and the four `*.layout.ts` files, `components/exploration/__tests__/{MapCanvas,MapCanvas.raster}.test.tsx`, `state/exploration-maps/__tests__/act1-layouts.test.ts`, `axiomancer-mechanics/docs/world.md`.
  - If T answers call 1 with the hills kept or a tiled image, this chunk builds that instead: each hill in its own SVG sized to the hill (the `edgeStripOf` pattern), or the tile image; A1 holds either way.
  - Measure: `npm run verify -w axiomancer-mobile` is green; the raster test's fallback case reports the total SVG bytes at density 3, which is only the roads' strips with the texture dropped.
