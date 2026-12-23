---
date: 2026-12-23
---
## Edit plan/README.md
~~~ old
- **163.3** · TK1c:
~~~
~~~ new
- **323.?mc-faces** · LS1l: the Merciful's voted lines, six cards (T's ballot, 2026-12-23)
- **163.3** · TK1c:
~~~

## Edit plan/326-ff1-free-line-faces.md
~~~ old
ruled by T on 2026-12-23, on the Defender's health ballot.)
~~~
~~~ new
ruled by T on 2026-12-23, on the Defender's health ballot. Kind Cut, and Hastened Reckoning, Scarred Resolve, Swelling Grace, Kindled Prayer and Deep Well below, ruled by T on 2026-12-23, on the Merciful's.)
~~~

## Add plan/323-ls1-card-sessions.md
~~~ section Design
### The Merciful's voted lines (T, 2026-12-23)

T's verdict on the ballot `health-merciful-2026-12-22`, pasted and marked complete: picks P-09a, E-06a and M-05b, T's own lines for P-05, E-03 and M-07, and no card for the empty slots E-05 and M-03. The pasted text is in `plan/ballots/rehearsal-merciful.md`. Numbers are base values.

| Card | Line | Today | After | Mark |
|---|---|---|---|---|
| Hastened Reckoning `mc-p-05a` | FREE | The foe's MERCY bursts 1 turn sooner | MERCY 3 | glyph |
| Scarred Resolve `mc-p-09c` | FREE | GUARD 2 +1 for each 5 VITAE missing | GUARD = half your missing VITAE | hexagon ½ on the GUARD glyph |
| Swelling Grace `mc-e-03b` | FREE | +3 to each HEAL this turn | HEAL 3, DRAW 1 | split tile |
| Kindled Prayer `mc-e-06a` | FREE | Your next HEAL this turn is RADIANCE | Each HEAL this turn is RADIANCE | hexagon 1× |
| Deep Well `mc-m-05c` | FREE | +4 max VITAE this combat, DRAW 1 | RADIANCE 4 | glyph |
| Kind Cut `mc-m-07c` | FREE | DEAL 1, MERCY 1, DRAW 1 | MERCY 3, DRAW 1 | split tile |
| Kind Cut | PAID | DEAL 2, MERCY 2, DRAW 1 | MERCY 3, DEAL 3, DRAW 1 | |

Every other PAID line, and every name, cost, colour and picture, stays. Tried in a scratch copy on 2026-12-23.

- **Swelling Grace turns uncommon** (rank 2 to 3): two keywords on a FREE line is over the common budget. It then takes two upgrades instead of one.
- **An upgrade no longer helps Scarred Resolve:** both its lines read missing VITAE and print no number. Hastened Reckoning now has one to grow, so the count of cards an upgrade cannot help stays 18.
- **Half rounds down,** as Shared Mending's does.
- **Kindled Prayer needs one engine verb:** each HEAL this turn is RADIANCE, at its own DEAL.
- **The marks need a small screen change.** `freeFace` learns to read `= half your X` against `= your X`, and a PAID `with 2× DEAL` that FREE leaves out as 1×.
- **Not measured.** The win-rate run measures the Merciful after the merge.
~~~
~~~ acceptance
- **A?mc-lines** The six Merciful cards print and do the lines T voted at every upgrade level, every other line of theirs is unchanged, and each wears the mark in the table.
~~~
~~~ chunks
- [ ] **323.?mc-faces** The Merciful's voted lines · S · closes A?mc-lines · needs — · alias: LS1l
  - Owns `Cards/library/merciful.cards.ts`, the HEAL-is-RADIANCE verb in `src/Combat`, their tests, the counts in `card-upgrade-law.engine.test.ts`, and in mobile `free-face.engine.ts` with its test and the `card-text-parsers` snapshot.
  - No foe, relic or other engine number changes.
~~~
