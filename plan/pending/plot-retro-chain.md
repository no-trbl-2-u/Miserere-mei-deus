---
date: 2026-12-14
---
## Edit plan/README.md
~~~ old
 left |

## How the loop reads this folder
~~~
~~~ new
 left |
| 207 | The Retro learns: one memory, read back, and a report that counts right | [207-rc1-retro-chain.md](207-rc1-retro-chain.md) | planned | 7 left |

## How the loop reads this folder
~~~

## Decisions
- **D?retro-one-memory** · 2026-12-14 · What a Retro learns is a line of `identity/footguns.md`, filed through a pending file; `plan/lessons.md` and the `lesson:<slug>` token retire with spec 207, `plan/reflexes.md` and `plan/NEEDS_T.md` stay (amends D206). *Why:* two lists held one row shape, and the hand-edited one sat full at 40 of 40 with no row touched for 32 days (T, 2026-12-14).
- **D?retro-count-first** · 2026-12-14 · A `clean` Retro whose pull request then took a fix round is rewritten by that round, counted by `retro-report` and read to T at `/oversight`; no check fails on it. *Why:* one measured case (204.4, #1909), and the last new gate stopped the loop for two days (spec 206) (T, 2026-12-14).
- **D?retro-every-pr** · 2026-12-14 · Every same-repo pull request that closes no chunk carries a `Retro:` line whatever its labels; telemetry-only and `nexus-sync` ones are exempt, and a direct push has nothing to carry it (amends D206). *Why:* an attended session runs the same closing verbs and left no mark (T, 2026-12-14).
