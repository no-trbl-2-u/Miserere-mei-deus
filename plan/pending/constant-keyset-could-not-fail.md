---
date: 2026-12-29
says: The dead-tray case pins the rendered END line, not a constant's key set
---
## Footguns
- **constant-keyset-could-not-fail** · a review finding that a test on a constant's key set could not fail (it passes on the base too) → fix it by rendering the component and asserting the printed text the player sees, not the constant's keys · seen 1× · last 2026-12-29 · open
