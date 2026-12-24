---
date: 2026-12-23
---
## Edit plan/README.md
~~~ old
- **163.3** · TK1c:
~~~
~~~ new
- **323.?el-faces** · LS1m: the Elementalist's voted lines, six cards (T's ballot, 2026-12-23)
- **163.3** · TK1c:
~~~

## Add plan/323-ls1-card-sessions.md
~~~ section Design
### The Elementalist's voted lines (T, 2026-12-23)

T's verdict on the ballot `health-elementalist-2026-12-22`, pasted and marked complete: picks P-05b, P-08b, M-01a, M-04k and M-09a, and T's own line for P-09. The pasted text is in `plan/ballots/rehearsal-elementalist.md`. Numbers are base values.

| Card | Line | Today | After | Mark |
|---|---|---|---|---|
| Call Lightning Twice `el-p-05b` | FREE | STORM 1, DEAL = foe's STORM | STORM 2 | glyph |
| Call Lightning Twice | PAID | The foe loses VITAE = foe's STORM, twice. EXILE | DEAL 2× foe's STORM. EXILE | |
| Stir the Thundersnow `el-p-08b` | FREE | GUARD = foe's BLIZZARD + STORM | BLIZZARD 2, STORM 1 | split tile |
| Hurl Your Fire `el-p-09a` | FREE | DEAL 2 + your INFERNO | INFERNO 2, STORM 1 | split tile |
| Douse the Flames `el-m-01a` | FREE | Remove your INFERNO | HEAL 1× your INFERNO, remove your INFERNO | hexagon 1× on the HEAL glyph |
| Weave the Three `el-m-04a` | FREE | INFERNO 1, BLIZZARD 1, STORM 1 | the same line | one hexagon, 1; all three PAID amounts pilled |
| Spit Fire `el-m-09c` | FREE | Move half your INFERNO to the foe | HEAL = half your INFERNO, move half your INFERNO to the foe | one hexagon, ½ |
| Spit Fire | PAID | HEAL = your INFERNO, move all your INFERNO to the foe | HEAL = your INFERNO, move 1× your INFERNO to the foe | |

Every other PAID line, and every name, cost, colour and picture, stays. Tried in a scratch copy on 2026-12-24.

- **Stir the Thundersnow's PAID gets no EXILE.** T asked for it only if the Elementalist scores too high, and ruled "leave it off" on the report of 2026-12-24.
- **Call Lightning Twice's PAID is one DEAL now.** WARD soaks it and VULNERABLE raises it; "the foe loses" did neither. It is a Spell, so it keeps EXILE.
- **An upgrade now helps Stir the Thundersnow:** its FREE line has numbers. The cards an upgrade cannot help go from 18 to 17.
- **Half rounds down.**
- **The marks need a small screen change.** `freeFace` reads one amount printed in every place as one hexagon. A line with "or" still shows both.

| The plain Elementalist deck against the Creditor | Today | After |
|---|---|---|
| even stats | 48% | 54% |
| body and mind | 71% | 75% |
| all body | 84% | 86% |

Authored foe VITAE, 300 runs a cell, the mean of seeds 1 and 1001; a scratch run, not a committed measurement.
~~~
~~~ acceptance
- **A?el-lines** The six Elementalist cards print and do the lines T voted at every upgrade level, every other line of theirs is unchanged, and each wears the mark in the table.
~~~
~~~ chunks
- [ ] **323.?el-faces** The Elementalist's voted lines · S · closes A?el-lines · needs — · alias: LS1m
  - Owns `Cards/library/elementalist.cards.ts` and its test, the count in `card-upgrade-law.engine.test.ts`, and in mobile `free-face.engine.ts` with its test and the `card-text-parsers` snapshot.
  - No foe, relic or engine number changes.
~~~
