---
date: 2026-12-01
---
## Notes
- `fightsWornUnknown` (192.2, A3) reads `signatures_json IS NULL`, but migration 0005 made the column `NOT NULL DEFAULT '[]'`, so a pre-0005 fight reads `'[]'` and looks like "wore none"; the figure is always 0 on the live D1. Fixing E3 needs a migration or another marker; spec 192's wording assumes a null that cannot occur. (found by the 192.2 builder, 2026-12-01)
