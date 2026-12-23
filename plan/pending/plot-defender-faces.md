---
date: 2026-12-23
---
## Edit plan/README.md
~~~ old
- **323.10** · LS1j: Blood Price's voted lines, five cards (T's ballot, 2026-12-23)
~~~
~~~ new
- **323.10** · LS1j: Blood Price's voted lines, five cards (T's ballot, 2026-12-23)
- **323.?df-faces** · LS1k: the Defender's voted lines, two cards (T's ballot, 2026-12-23)
~~~

## Edit plan/326-ff1-free-line-faces.md
~~~ old
  - Three have three keywords: Weave the Three, Hedge Strike, Kind Cut.
~~~
~~~ new
  - Three have three keywords: Weave the Three, Hedge Strike, Kind Cut. (Hedge Strike, and Mend the Shell below, ruled by T on 2026-12-23, on the Defender's health ballot.)
~~~

## Add plan/323-ls1-card-sessions.md
~~~ section Design
### The Defender's voted lines (T, 2026-12-23)

T's verdict on the ballot `health-defender-2026-12-22`, pasted and marked complete: pick M-02b, and T's own line for E-04. The pasted text is in `plan/ballots/rehearsal-defender.md`. Numbers are base values.

| Card | Line | Today | After |
|---|---|---|---|
| Mend the Shell `df-m-02b` | FREE | HEAL = your GUARD | THORNS 2, HEAL 2 |
| Hedge Strike `df-e-04a` | FREE | DEAL 2, GUARD 2, THORNS 1 | GUARD 2, THORNS 2 |

Both PAID lines, names, costs, colours and pictures stay. Tried in a scratch copy on 2026-12-23.

- **Upgrades grow both lines.** Mend the Shell goes 3 and 4, then 4 and 6; Hedge Strike goes 4 and 3. Mend the Shell had no number to grow, so it leaves the list of cards an upgrade cannot help (19 become 18).
- **Hedge Strike stays an Attack** whose FREE line no longer hits. PAID still does.
- **The marks need no screen code:** both FREE lines are two keywords, so both wear a split tile.
~~~
~~~ acceptance
- **A?df-lines** Mend the Shell and Hedge Strike print and do the FREE lines T voted at every upgrade level, their PAID lines are unchanged, and both wear a split tile.
~~~
~~~ chunks
- [ ] **323.?df-faces** The Defender's voted lines · S · closes A?df-lines · needs — · alias: LS1k
  - Owns `Cards/library/defender.cards.ts` and its test, the count in `card-upgrade-law.engine.test.ts`, and in mobile, tests only: `free-face.engine.test.ts` and the `card-text-parsers` snapshot.
  - Shares those mobile tests and the FREE-line report with 323.10, so the two may ship in one PR.
  - No foe, relic or engine number changes.
~~~
