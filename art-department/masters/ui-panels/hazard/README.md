# Hazard road marks (proposal, 2026-12-31)

Painted boot prints, a stone lamp and five road surfaces for the hazard road, in the Broken slate look. Based on concept B of PR #2595. Nothing in the
app uses them.

- `raw/`: the images as generated. `marks/<stone>/`: the cut marks, one
  set per theme stone (Colored light shares `paper`). `marks.py` makes them;
  the unlit lamp is the lit one with its windows darkened.
- `../mock/slate.html?s=hazard&p=0&v=1&fix=1` draws the screen. `p` is the
  place, 0 to 6 (7 and 8 are odd cases), with its real painting and goal; `v` is the theme, 1 to 5.

| Road | Places |
|---|---|
| `slate` | River meadow |
| `shingle` | The wreck |
| `mountain` | Foothills, Tower switchbacks |
| `track` | Manor road, Clifftop chapel |
| `cobbles` | Back lanes |

`marks.py` brings every road to the slate road's average darkness, and mutes
the shingle's blue and the track's brown so they do not compete with the blue
lamps and red prints. Each place was looked at with its road in all five
themes.

What the seven places showed:

- With one goal for both (the wreck, Foothills, Manor road, Tower switchbacks)
  lamps on the middle of the road stack into a tower. The mock stands them at
  the road's two edges instead, which changes `lampOnRoad` in
  `road.geometry.ts`.
- Each painting fades out at its foot, or it ends in a hard line.
- Empty prints are still faint far up the road.
- `p=7` shows a half that takes lamps away; `p=8` shows marks owed below zero.
  Both are made from the same pieces, with an amber rim and a bar or a cross.

## Provenance

Meshy image-to-image, `nano-banana-2-lite`, 3 credits each, 2026-12-31.

| Image | Meshy task |
|---|---|
| `h1-boot` | `01a2ce5d-edf9-72de-bd98-e1143b1fea16` |
| `h2-lamp` | `01a2ce5e-63d7-7509-b3aa-65dcdf267973` |
| `h3-road` | `01a2ce5e-f49e-7433-acf7-80257d5894f5` |
| `h4-shingle` (dropped) | `01a2ce61-d2cf-7013-8ea1-3efbef800637` |
| `h5-shingle` | `01a2ce63-3375-74e7-b59b-fdd7183fa833` |
| `h6-mountain` | `01a2ce63-cb44-71c6-8ce2-7d26f08471aa` |
| `h7-cobbles` | `01a2ce64-406a-7129-85ba-9b968cc0ee39` |
| `h8-track` | `01a2ce64-bbab-73f4-8b81-3b8afe4e57dd` |

`h4-shingle` used the slate road as its reference and kept the flagstones. The
later roads used the lamp as a style-only reference, which let the ground change.
