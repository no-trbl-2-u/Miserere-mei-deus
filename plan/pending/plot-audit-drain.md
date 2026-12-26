---
date: 2026-12-25
---
## Edit plan/README.md
~~~ old
 left |

## How the loop reads this folder
~~~
~~~ new
 left |
| 340 | The AUDIT queue drains as fast as it fills: a daily sweep, no echo rows, one row per drift run | [340-aq1-audit-drain.md](340-aq1-audit-drain.md) | planned (T, 2026-12-25; T's merge approves) | 5 left |

## How the loop reads this folder
~~~

## Decisions
- **D?audit-sweep** · 2026-12-25 · (proposed) One `/march` tick a day goes to an AUDIT sweep of up to twelve rows in one PR, each checked on `main` first; review MEDs stay one row per finding; a ledger move files no drift row. *Why:* T, 2026-12-25: the queue grew from 14 to 168 open rows in nine days, filed at about 19 a day and closed at about 2.
