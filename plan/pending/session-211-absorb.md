---
date: 2026-12-18
footguns: parallel-last-close
---
## Footguns
- **parallel-last-close** · two chunks of one spec were built in parallel, so each close saw the other open and carried no `absorb:`; the one merged last stranded on `main` and `pr-resolve` went red (210.17 and 210.10 on 2026-12-17, caught before merge; 211.1 on 2026-12-18, merged) → a close whose spec has another chunk open or in flight carries `absorb:` anyway, since the line is inert on a non-last close · seen 2× · last 2026-12-18 · open
