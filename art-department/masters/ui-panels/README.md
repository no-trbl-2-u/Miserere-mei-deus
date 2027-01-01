# Broken slate: the painted interface panels

The masters of the slate pieces (spec 349), copied from the branch
`art/painted-ui-panels` at commit `0ca100e2b`. The other looks tried there
(Shield, Cloth, Bone), the painted grounds and the working mock stay on that
branch.

- `raw/`: the five images as generated, on a green key, lossless.
- `cut/`: the pieces cut out, transparent, in the first grey. Every stone is
  recoloured from these.
- `cut/slate/<stone>/`: the approved stones. `paper` is the lighter slate of
  Slate on paper and Colored light; `old`, `sea` and `pale` are Old colors,
  Night sea and Pale stone.
- `recolor.py`: rebuilds the stones, and writes the app's sets with
  `python3 recolor.py --app ../../../axiomancer-mobile/assets/images/slate`.

| Piece | File | Slice in px of the cut file: top, right, bottom, left |
|---|---|---|
| Wide panel | `k1-panel` | 152, 128, 184, 190 |
| Small tag | `k2-tag` | 150, 126, 150, 140 |
| Card (600 px wide, words area trimmed) | `k3-card` | 215, 108, 345, 108 |
| Bottom bar | `k4-bar` | 122, 192, 50, 222 |
| Marker (400 px wide) | `k5-marker`, `k5-marker-gold` | none, fixed shape |

`k5-marker-gold` and `old/marker-*` are `k5-marker` recoloured, not separate
images. The `elite`, `story`, `travel`, `start` and `waypoint` markers were
added in 349.1, so that in Old colors every kind of map node keeps the colour
it wears today.
