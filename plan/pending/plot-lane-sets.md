---
date: 2026-12-21
---
## Edit plan/README.md
~~~ old
 left |

## How the loop reads this folder
~~~
~~~ new
 left |
| 320 | Lane sets: a lane's weapon and armor count toward its reward slots, and the screens say so | [320-ls1-lane-sets.md](320-ls1-lane-sets.md) | planned (stand-in for T, 2026-12-21: SB1 and B1 sat; T's merge approves) | 2 left |

## How the loop reads this folder
~~~

## Edit plan/131-sb1-set-bonuses.md
~~~ old
- [ ] **131.1** Set bonuses (attended) · S · closes A1, A2, A3, A4, A5, A6 · needs — · alias: SB1
~~~
~~~ new
- [ ] **131.1** Set bonuses (attended) · S · closes A1, A2, A3, A4, A5, A6 · needs — · alias: SB1
  - Sat by a stand-in for T, 2026-12-21: `plan/revamp/sets.md`, build rows in spec 320 (A5 maps to spec 320, not a candidates file). Open until T closes it.
~~~

## Edit plan/134-owner-led-rebuild-sessions.md
~~~ old
- [ ] **134.2** The relic pass (owner-led) · M · closes A1 · needs — · alias: B1
~~~
~~~ new
- [ ] **134.2** The relic pass (owner-led) · M · closes A1 · needs — · alias: B1
  - Sat by a stand-in for T, 2026-12-21: `plan/revamp/relics.md` § "B1 — the relic pass, sat", build rows in spec 320. Open until T closes it.
~~~

## Edit plan/2026-09-25-refactor-strategy.decisions.md
~~~ old
- Note (2026-10-26): with three relic slots (D105) the 5 row is reached, if at all, through a set bonus; T moved that question from B1 to Phase SB1 (`plan/phases/phase_SB1_set_bonuses.md`).
~~~
~~~ new
- Note (2026-10-26): with three relic slots (D105) the 5 row is reached, if at all, through a set bonus; T moved that question from B1 to Phase SB1 (`plan/phases/phase_SB1_set_bonuses.md`).
- Note (2026-12-21): D?lane-sets counts this table in set pieces, a lane's three relics plus its weapon and armor, so the 5 row is reachable (`plan/revamp/sets.md`).
~~~

## Decisions
- **D?lane-sets** · 2026-12-21 · A set is one lane's kit: its three relics, its weapon and its armor. D100's slot table counts worn set pieces, so all five give 3 of 3 lane cards. A weapon or armor counts only while a relic of its lane is worn, and still grants no lane and no signature. The set gives no other bonus, and nothing is saved (`plan/revamp/sets.md`, spec 320). *Why:* stand-in for T during T's overnight heads-down (2026-12-21), answering T's 2026-10-26 "they could still help by completing a set"; T's merge makes it T's.
- **D?relic-roster-whole** · 2026-12-21 · The relic pass (B1) authors nothing new: twelve relics, three per lane, each with a lane and a signature, and one weapon and one armor per lane. There is no stat-only relic, and a new relic comes with a new lane (`plan/revamp/relics.md` § "B1 — the relic pass, sat"). *Why:* stand-in for T (2026-12-21): three relics fill the three slots, and each lane is a five-piece set.
