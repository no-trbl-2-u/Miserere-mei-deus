---
date: 2026-12-17
---
## Footguns
- **last-close-no-absorb** · a `/pilot` brief for a spec's last chunk did not say it was the last, so the worker's close carried no `absorb:` line; settle held the close and `pr-resolve` went red on `main` → when a brief's chunk is the only open one of its spec, the brief says so and names what the close's `absorb:` line holds · seen 1× · last 2026-12-17 · open
