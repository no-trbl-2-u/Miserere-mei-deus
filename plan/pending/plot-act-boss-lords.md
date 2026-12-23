---
date: 2026-12-22
---
## Edit plan/321-en4-enemies-ch2-4-act-boss.md
~~~ old
If no level gives that band, 321.10 records the nearest and files a CRITIQUE row; it never touches cards (D37, D88). — why: 127.8 is T's own measure and waits on this boss.
~~~
~~~ new
If no level gives that band, 321.10 records the nearest and files a CRITIQUE row; it never touches cards (D37, D88). — why: 127.8 is T's own measure and waits on this boss. **Superseded by T (2026-12-22):** no level gave the band (nearest L67: 54% / 29%), so his level follows the player and his own numbers give the band ("The Act Boss and lords retune", under Design).
~~~

## Add plan/321-en4-enemies-ch2-4-act-boss.md
~~~ section Design
### The Act Boss and lords retune (T, 2026-12-22)

T's answers at the end of the pilot run that built 321.10: the Creditor gets a **lower level and a stronger base**, and the Collier and the Beaconward are **raised to the level the player really arrives at**. This replaces the lord column of the level bands table and call 10's level search.

**Why he is at L67 today.** 321.10 could move his level only. His VITAE (420 at library level 8) and his moves (authored at level 2) are too small for a level 30 player, so the search kept adding levels. Level grows his VITAE and his damage together, and no single level gave the band.

**The rule for all three lords:** a lord's level is the level a full clear brings to his door (`walkAct1`). Set them in map order, because a raised lord pays more XP and moves every later arrival: the Collier, re-walk, the Beaconward, re-walk, the Creditor. Repeat until a walk changes nothing. Today's walk gives 21, 27 and 30.

**The Creditor's numbers.** At his new level, change only his own VITAE and the damage and WARD digits of his moves and riders, each move's `text` digits kept equal to its numbers. His loop, DANGERs, phase lines, DEBT and Pledge rules, names and lines stay as they are. Starting point, from a throwaway probe (not a committed measurement): L30 with 1.3 times the VITAE (about 1,565 as staged, 546 at library level 8) and 2.75 times the damage and WARD digits.

| Creditor | plain Blood Price | half-upgraded | Elementalist | grey |
|---|---|---|---|---|
| L67 as shipped (the report, 300 runs) | 29% | 54% | 86% | 0% |
| L30, VITAE x1.3, digits x2.75 (600 runs, two seeds) | 25% | 58% | 69% to 72% | 0% |
| the same at the app's doubled VITAE (300 runs) | 5% | 21% | 67% | 0% |

The band is read at the app's VITAE (T, 2026-12-23; the last row), where the probe is far below it, so the build searches below that setting and takes one that holds with margin on more than one seed. The measured-VITAE numbers stay in the report as a second column.

**The lords at the arrival level** (same probe, 200 runs, measured VITAE):

| Lord | level | grey | plain Blood Price | half-upgraded | Elementalist |
|---|---|---|---|---|---|
| Collier | 19 to 21 | 55% to 35% | 99% to 97% | 100% to 99% | 100% to 100% |
| Beaconward | 20 to 27 | 100% to 68% | 100% to 99% | 100% to 100% | 100% to 100% |

Only their levels move; their numbers stay.

- **Confirmed by T (2026-12-23):** the band is read at the app's VITAE (live VITAE: the foe's measured VITAE times `LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER`, 2 today), what the phone stages, not at the measured VITAE call 10 and 127's A11 read. The probe's L30 setting gives 5% / 21% there, so the search starts weaker than it (less VITAE or smaller digits) and works up.
- **[T to confirm #2]** The grey starting deck wins 0% against the Creditor. Default: accept it; he is the act's deck check. Alternative: give the grey deck a floor T names.

No card, deck, keyword, relic or engine constant changes, and no normal or elite foe moves (D37, D88).
~~~
~~~ acceptance
- **A?lords-arrive** The Collier, the Beaconward and the Creditor each sit at the level a full clear brings to their door, and a test fails when a lord's level and the `walkAct1` arrival level differ.
- **A?creditor-band** At that level the Creditor gives the band at the even spread and the app's VITAE (live VITAE, `LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER` times measured): Blood Price half-upgraded wins above 50% and plain at or below 25%, on at least two seeds of 600 runs. `docs/reports/chapter2-4-enemies.md` and the measured report's Act Boss row show it, and the CRITIQUE row "no Creditor level gives the boss check" is closed.
~~~
~~~ chunks
- [ ] **321.?boss-lords** The Creditor at the player's level, the lords at theirs · M · closes A?lords-arrive, A?creditor-band · needs — · alias: EN4k
  - Lords first, in map order, re-walking after each; then the Creditor's VITAE and digits. Foe data and its tests only.
  - The sweep in `CLI/chapter2-4-enemies.cli.ts` becomes a search over his VITAE and digits at the fixed level; the report keeps both VITAE columns, reads the band at live VITAE (its band line and `BOSS_BAND` check say so) and drops the "nearest level" wording.
  - Pin levels as literals in the tests that read them from the source table (`charcoal-wood-foes`, `collier`), and tie the boss's shipped numbers to the search: this closes #2141's three AUDIT rows.
  - If no setting gives the band, ship the lords, record the nearest and keep the CRITIQUE row open. Never tune cards.
~~~
