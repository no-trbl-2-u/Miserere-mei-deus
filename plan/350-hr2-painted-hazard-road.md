# 350 — The painted hazard road: real ground, boot prints and stone lamps

> The hazard road stops being lines and ovals. Each place gets painted ground that suits it, with painted boot prints and stone lamps, in all five themes.

## Why

### Sources

- **T, 2026-12-31 and 2027-01-01** (attended, with pictures at each step):
  - "Regarding the Hazard road: All that work is "SVG" only right now and I'd like to change that. Once we're done plotting this work, I want to get a prompt for ChatGPT to get some options and plot a reskinning of that."
  - On four ChatGPT pictures (PR #2595): "We should ask make sure it matches the other new themed".
  - On the first painted marks: "I love this, yes use the meshy credits. But also, test these on a few different hazard images."
  - On one slate road under all seven places: "maybe we make a few road images to match the art style?"
  - On the five roads: "plot it!"
- **The picture to build from:** [`hazard-road.webp`](../docs/reports/slate-themes/hazard-road.webp). Left to right, top to bottom: the seven places in Slate on paper; a half that takes lamps away; marks owed below zero; then Old colors, Night sea, Colored light and Pale stone; last, today's road. It is a mock at 390 × 844. Its card names and numbers are stand-ins.
- **The art and a working mock:** `art-department/masters/ui-panels/hazard/` at commit `5ed4193d7` on the branch `art/painted-ui-panels`. `marks.py` cuts every piece for every stone, `README.md` has the findings and the source of each image, and `../mock/slate.html?s=hazard&p=0&v=1&fix=1` draws each place (`p` 0 to 8) in each theme (`v` 1 to 5).
- **Waits on spec 349** (Broken slate, PR #2593). 349.10 dresses the panels round the road and leaves the road for this spec; 349.13 fills in all five themes.

### What exists (read in code, 2027-01-01, at 816a5c643)

- **The road** is `components/hazard/road/`. `road.geometry.ts` says where each piece lies, as tested numbers. `HazardRoad.tsx` draws the painting, the night, the road's shape with 130 ovals for cobbles, the light and the counts. `RoadPieces.tsx` draws the step and the lamp as vector paths.
- **Four states for a piece:** `laid`, `gain`, `loss`, `open`; and `RoadDebt` for a point owed.
- **Seven places** in `road.places.ts`, each naming its painting and where the road meets it. None names a ground, because all share one.
- **The small pictures** `RoadStepIcon` and `RoadLampIcon` show on the counts, the cards (`hand/HandMarks.tsx`), the "6 short" sign and the stakes card.
- **With one goal for both** (the wreck, Foothills, Manor road, Tower switchbacks) `lampOnRoad` stands the lamps in the middle of the road, where painted ones pile into a tower.
- **Already built to check it with:** `/devart/roads`, the gallery of all seven places and the odd cases, and the shots `hazard-road`, `hazard-roads`, `hazard-puzzle-node` and `hazard-puzzle-stakes`.

## Design

No rule, goal, card, number, clock or word changes. The road keeps its line, its size and its walk, and every test id and spoken label stays.

### The ground (350.1)

- Each row of `road.places.ts` names its ground:

| Ground | Places |
|---|---|
| `slate` | River meadow, and a road at no place |
| `shingle` | The wreck |
| `mountain` | Foothills, Tower switchbacks |
| `track` | Manor road, Clifftop chapel |
| `cobbles` | Back lanes |

- **One flat picture per ground and stone**, already cut to the road's shape, with its pale edge lines and its fade at the far end painted in. The app lays it as a plain image from the light to his feet and squeezes it with the road. The shape only squeezes up and down, so one picture serves every height, and no clipping or vector ground is left. The bake reads the shape from `roadShape`, so the two cannot drift.
- Four stones (Colored light shares Slate on paper's) by five grounds is 20 pictures. Together with the marks they stay under 1.5 MB.
- **The painting behind** takes the theme's light, as 349 does elsewhere, and fades out at its foot instead of ending in a line. Each place's fog and dark stay.
- **Every ground is equally dark,** and its blue and brown are muted (`marks.py` does both), so it never competes with a blue lamp or a red print.
- Until 350.2 the drawn marks lie on the painted ground. That is playable and short-lived.

### The marks (350.2)

| State | A step | A lamp |
|---|---|---|
| earned | red boot print | stone lamp, blue windows, a blue glow |
| would come | empty print, gold rim | dark lamp, gold rim |
| would go | red print, faded, amber rim, a bar across | dark lamp, faded, amber rim, a bar across |
| still missing | empty print with a thin rim | dark lamp |
| owed below zero | a print on its side, crossed out | a dark lamp on its side, crossed out |

- Each state is its own picture with its rim painted in, because a phone cannot draw a glow round an image. What would change still breathes, and holds still under reduced motion.
- The lamp takes the theme's stone. The prints are the same in all themes.
- **The lamps move to the road's two edges** on a one-goal road, left then right, sized as the mock does. A place still fills from the far end, and the steps still meet the lamps.
- The lamp stands on its own foot, so its post goes.
- **A missing print must show.** In the mock the far ones are faint. The rim is brightened until it is at least 3:1 against its ground in every theme, at every size a goal draws it.
- Shape tells the states apart as well as colour: a bar, a cross, or a filled or empty print.

### The small pictures (350.3)

- The counts, the cards, the sign and the stakes card show the same boot and lamp, small. A cost's number keeps its own ink; the picture beside it does not change colour.
- At 12 pt and up the boot and the lamp are told apart at a glance, on every stone and on both halves of a card.
- The vector step, lamp, icons and every `HUE.road*` colour nothing reads are deleted.

### T's phone (350.4, attended)

T plays one two-goal hazard and one one-goal hazard on a preview build and says what reads badly.

### Decisions made upfront (do not ask)

- No new art: 26 images are paid for and these chunks use them. The dropped `h4-shingle` is not used.
- PR #2595's pictures are not used in the app.
- The masters and `marks.py` are copied into `art-department/masters/ui-panels/hazard/`, and the cut pieces into `axiomancer-mobile/assets/images/slate/<stone>/` beside 349's, in its `provenance.json`.
- Only the chosen theme's road is loaded, not all five.
- The older three-round hazard has no road and does not change.

## Contracts

- `HazardRoadPlace` gains `ground: 'slate' | 'shingle' | 'mountain' | 'track' | 'cobbles'`. A new hazard place must name one.

## Acceptance

- **A1** Each of the seven places shows its own ground from the table, and a test fails when a place names none.
- **A2** The painted ground meets the road's shape within 2 pt at the tallest and the shortest road, and no painting ends in a hard line.
- **A3** The ground and the painting take the chosen theme's stone and light in all five themes, and the road's art weighs under 1.5 MB in all.
- **A4** Every state in the marks table draws as its own picture, for a step and for a lamp, and the gallery's odd cases show them.
- **A5** On a one-goal road no lamp covers another lamp's windows or a step, at any of the seven goals.
- **A6** A test measures a missing print's rim against its ground at 3:1 or better in all five themes.
- **A7** The counts, cards, sign and stakes card show the painted boot and lamp, and no vector road mark is left in the code.
- **A8** (attended) T says the road reads well on a phone.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] Lamps stand at the road's edges when one goal takes both steps and lamps? Default: yes.
2. [T to confirm #2] River meadow keeps the slate ground, because its picture is the stone toll bridge? Default: yes.

## Chunks

Measure: 8 open · 0 closed · next A9

- [ ] **350.1** Painted ground under each of the seven places · M · closes A1, A2, A3 · needs 349.13 · alias: HR2a
- [ ] **350.2** Painted boot prints and stone lamps in every state · M · closes A4, A5, A6 · needs 350.1 · alias: HR2b
- [ ] **350.3** The small boots and lamps, and the drawn ones deleted · S · closes A7 · needs 350.2 · alias: HR2c
- [ ] **350.4** T tries the painted road on a phone (attended) · S · closes A8 · needs 350.3 · alias: HR2d
