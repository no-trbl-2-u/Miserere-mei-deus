# Painted UI panels (proposal, 2026-12-31)

Two candidate looks for the interface, painted to match the portraits. Nothing
here is used by the app. The recommended look is Shield (`s*`).

- `raw/`: the 13 images as generated, on a green key, lossless.
- `cut/`: the usable pieces, transparent, 900 px wide. `ground.webp` is
  `x2-ground` darkened to half, shared by both looks. `s2-main` is darkened 13%
  so its label reads at 4.9 to 1.
- `mock/index.html?l=s&s=map`: the four mock screens. `l` is `s` (Shield) or
  `v` (Cloth); `s` is `map`, `fight`, `reward` or `quest`.

| Piece | Shield | Cloth | Slice, in px of the cut file |
|---|---|---|---|
| Panel | `s1-panel` | `v1-panel` | 96 / 76, all sides |
| Main button | `s2-main` | `v2-main` | 36 all sides / 34 top and bottom, 108 left and right |
| Quiet button | `s3-quiet` | `v3-quiet` | 40 / 32, all sides |
| Card | `s4-card` | `v4-card` | none, fixed shape |
| Bottom bar | `s5-bar` | `v5-bar` | 95 top, 8 bottom |

Shield edges can be stretched. Cloth edges carry a zigzag, so they must tile.
`b1-panel` (Bone) and `x1-ground` were tried and dropped.

## Provenance

Meshy image-to-image, model `nano-banana-2-lite`, 3 credits each, 39 in all,
2026-12-31. Style references were the game's own art: gignos-cleric-a,
tithe-collector, paladin-cursed-b and Serjeant Dunmore. Icons in `mock/` are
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
