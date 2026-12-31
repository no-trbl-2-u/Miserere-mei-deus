# Painted UI panels (proposal, 2026-12-31)

Three candidate looks for the interface, painted to match the portraits. Nothing
here is used by the app. Broken slate (`k*`) is the mix T saved; Shield (`s*`) and
Cloth (`v*`) came first.

- `raw/`: the 18 images as generated, on a green key, lossless.
- `cut/`: the usable pieces, transparent, 900 px wide. `ground.webp` is
  `x2-ground` darkened to half, shared by both looks. `s2-main` is darkened 13%
  so its label reads at 4.9 to 1.
- `mock/slate.html?s=map`: the Broken slate screens.
- `mock/index.html?l=s&s=map`: the four mock screens. `l` is `s` (Shield) or
  `v` (Cloth); `s` is `map`, `fight`, `reward` or `quest`.

| Piece | Shield | Cloth | Slice, in px of the cut file |
|---|---|---|---|
| Panel | `s1-panel` | `v1-panel` | 96 / 76, all sides |
| Main button | `s2-main` | `v2-main` | 36 all sides / 34 top and bottom, 108 left and right |
| Quiet button | `s3-quiet` | `v3-quiet` | 40 / 32, all sides |
| Card | `s4-card` | `v4-card` | none, fixed shape |
| Bottom bar | `s5-bar` | `v5-bar` | 95 top, 8 bottom |

## Broken slate

Ground `#14171b`, panel `#2c323a`, edge light `#56606d`, text `#f2e9d8`, gold
`#e7b04c`. Titles in Grenze Gotisch, the rest in Grenze. The yes button (gold
block, two cut corners) and the no button (underlined words) are drawn in code.
All edges stretch. The cut faces are graded to the panel colour.

| Piece | File | Slice: top, right, bottom, left |
|---|---|---|
| Wide panel | `k1-panel` | 152, 128, 184, 190 |
| Small tag | `k2-tag` | 150, 126, 150, 140 |
| Card (600 px wide, words area trimmed) | `k3-card` | 215, 108, 345, 108 |
| Bottom bar | `k4-bar` | 122, 192, 50, 222 |
| Map marker (400 px wide) | `k5-marker`, `k5-marker-gold` | none, fixed shape |

`k5-marker-gold` is `k5-marker` recoloured, not a separate image.

### Five color variations

Recolours only, no new images. `mock/slate.html?s=map&v=1` to `v=5` (`v=0` is
the first version). `recolor.py`, run from this directory, rebuilds
`cut/slate/`; the colours are in it and in `VARS` in the mock.

1. Slate on paper: grey slate, the map's own sepia.
2. Old colors: brown stone, today's gold, rust, green and bone, the map's sepia.
3. Night sea: blue stone, blue light.
4. Colored light: grey slate, one colour of light per screen.
5. Pale stone: bone stone with dark words.

### The approved versions

Add `&fix=1` for the versions to build: lighter slate (`#3d4652`, edge
`#7c8794`, in `cut/slate/paper/`) for 1 and 4, bone titles, a bone XP bar and
plain Grenze card names. `s=satchel`, `satchel2`, `title1` and `title2` (with
`v=1`) are the satchel and title drawings; `mock/art/items` and `wood.webp`
are small copies of the game's own art.

## Notes on Shield and Cloth

Shield edges can be stretched. Cloth edges carry a zigzag, so they must tile.
`b1-panel` (Bone) and `x1-ground` were tried and dropped.

## Provenance

Meshy image-to-image, model `nano-banana-2-lite`, 3 credits each, 54 in all,
2026-12-31. Style references were the game's own art: gignos-cleric-a,
tithe-collector, paladin-cursed-b, toll-keeper and Serjeant Dunmore. Icons in `mock/` are
from game-icons.net (CC BY 3.0).

| Image | Meshy task |
|---|---|
| `b1-panel` | `01a2cbd5-6ffe-7757-ac11-7cf1ac8ff2c9` |
| `s1-panel` | `01a2cbd5-0b85-7083-914d-d7be7061507c` |
| `s2-main` | `01a2cbd9-a969-75f6-a0e3-865f5cc19585` |
| `s3-quiet` | `01a2cbda-58da-765a-8111-a86fb99a1ae0` |
| `s4-card` | `01a2cbda-e7cf-7665-acd1-3ab92dc5004f` |
| `s5-bar` | `01a2cbdb-931d-7024-9843-6df3ffd6e6c0` |
| `v1-panel` | `01a2cbd4-7e59-760c-8b53-a460f60acbb1` |
| `v2-main` | `01a2cbd5-e7f6-701d-972d-9843b04c2fd3` |
| `v3-quiet` | `01a2cbd6-825f-768f-b5e0-2d4ec4631c0d` |
| `v4-card` | `01a2cbd6-f315-7761-a88a-aff84eb26a02` |
| `v5-bar` | `01a2cbd7-9e8c-7178-b650-02a00cc04dfc` |
| `x1-ground` | `01a2cbd8-1b71-7054-88ef-5725646dd79a` |
| `x2-ground` | `01a2cbd9-33f9-72f8-84ff-ce287db0aff5` |
| `k1-panel` | `01a2cd15-af33-76ce-8a26-ddeeb7dffea6` |
| `k2-tag` | `01a2cd16-4167-767b-8d05-67dc5e7e08d3` |
| `k3-card` | `01a2cd16-b7d7-73ed-8b87-3eb9f1d91c31` |
| `k4-bar` | `01a2cd17-486a-7556-a039-4f28dd1a7d75` |
| `k5-marker` | `01a2cd17-eed8-749e-af5d-30e2aa952c86` |
