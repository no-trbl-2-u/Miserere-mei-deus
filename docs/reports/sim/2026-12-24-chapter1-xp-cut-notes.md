# Chapter 1's experience cut: before, after and the door

> before: `2026-12-24-chapter1-xp.md` (f6552de8); after: `2026-12-24-chapter1-xp-cut.md` (d2125b8d). 200 runs each,
> 50 per persona, the same seeds. A measurement, not a gate.

## Before and after

| persona | arrival level before | after | at 8 to 10 before | after | under 8 after |
| --- | --- | --- | --- | --- | --- |
| cautious | 17.7 (14-19) | 9.8 (7-11) | 0/50 | 48/50 | 1 |
| reckless | 14.8 (14-15) | 8.8 (8-9) | 0/50 | 50/50 | 0 |
| explorer | 14.9 (14-15) | 8.8 (8-9) | 0/50 | 50/50 | 0 |
| rusher | 14.4 (10-16) | 8.6 (4-10) | 2/50 | 38/50 | 12 |
| all runs | 15.5 (10-19) | 9.0 (4-11) | 2/200 (1%) | 186/200 (93%) | 13 |

Mean experience before the Saint: 2310 to 899 per run.

## What moved

| payout | old | new |
| --- | --- | --- |
| each questline step (`STEP_XP`) | 40 | 20 |
| a Breakwater hazard, share of the shared table | 1 | 0.25 |
| a Breakwater normal, share of level x 16 | 1 | 0.45 |
| a Breakwater elite, share of level x 40 | 1 | 0.45 |

The Saint's own win (1280) and every other map pay what they did.

## The iterations

Shares are written hazard / normal / elite. In band means arrivals at level 8, 9 or 10.

| step XP | shares | runs | cautious | reckless | explorer | rusher | in band |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 / 1 / 1 | 40 | 13.8 | 12.8 | 12.8 | 13.7 | 7.5% |
| 20 | 0.5 / 0.5 / 0.5 | 40 | 11.2 | 10.0 | 9.5 | 9.4 | 65% |
| 20 | 0.3 / 0.5 / 0.4 | 40 | 9.9 | 9.0 | 8.6 | 8.5 | 75% |
| 20 | 0.25 / 0.5 / 0.45 | 200 | 10.5 | 8.8 | 8.7 | 8.8 | 76% |
| 20 | 0.2 / 0.5 / 0.4 | 200 | 9.7 | 8.8 | 8.8 | 8.3 | 94% |
| **20** | **0.25 / 0.45 / 0.45** | **200** | **9.8** | **8.8** | **8.8** | **8.6** | **93%** |

The first row is the reason fights are cut: with quests and hazards paying nothing, runs still arrive near level 13.
The last row ships over the one above it because one share covers both fight kinds and the hazards keep more.

## The door

No player-level check stands at the Saint's door. `BW_DOOR_LEVEL` is the Saint's own level; the keep gate asks for the
keep key alone, which the lighthouse step pays. 200 of 200 runs reached him, and all 13 that arrived under level 8
(one at 4, nine at 6, three at 7) walked in with the key and cleared the chapter.

All 13 won fewer experience payouts from elites: an elite that drops a relic pays the relic in place of its experience.
A rusher that skips the optional fights has nothing else to make that up.

## Left for the next measurements

- The Saint still loses to every run: 200 of 200, 199 in the first fight (level 9.0 on average against his 8).
- A full clear, counting fights only, now meets the later lords at 19, 26 and 30, against their 21, 27 and 31.
  It met them at their own level before.
