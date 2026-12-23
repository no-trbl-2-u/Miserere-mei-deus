---
date: 2026-12-23
---
## Edit plan/README.md
~~~ old
**Asap** (built before the table, in this order, once their
needs are done):
~~~
~~~ new
**Asap** (built before the table, in this order, once their
needs are done):

- **323.?bp-faces** · LS1j: Blood Price's voted lines, five cards (T's ballot, 2026-12-23)
~~~

## Edit plan/326-ff1-free-line-faces.md
~~~ old
Fifteen have a FREE effect the PAID line does not share: Uneven Trade, Pinpricks, Raised Stakes, Feeding Mark, Call
~~~
~~~ new
Fifteen have a FREE effect the PAID line does not share: Uneven Trade, Pinpricks, Raised Stakes, Feeding Mark (these four ruled by T on 2026-12-23, on Blood Price's health ballot), Call
~~~

## Add plan/323-ls1-card-sessions.md
~~~ section Design
### Blood Price's voted lines (T, 2026-12-23)

T's verdict on the ballot `health-blood-price-2026-12-22`, pasted and marked complete: four picks, and T's own lines for Uneven Trade and Pinpricks. The pasted text is in `plan/ballots/rehearsal-blood-price.md`. Numbers are base values before stats and upgrades.

| Card | Line | Today | After |
|---|---|---|---|
| Uneven Trade `bp-p-09b` | FREE | SACRIFICE 4, the foe loses 6 VITAE | SACRIFICE 4, DEAL 6 |
| Uneven Trade | PAID | SACRIFICE 8, the foe loses 17 VITAE, VULNERABLE 35% for 1 turn. EXILE | SACRIFICE 8, DEAL 17, VULNERABLE 35% for 1 turn. EXILE |
| Pinpricks `bp-e-02d` | FREE | SACRIFICE 1, twice | SACRIFICE 1, SACRIFICE 1 |
| Feeding Mark `bp-m-07a` | FREE | VULNERABLE 10% for 1 turn | VULNERABLE 10% for 1 turn, DEAL 3 |
| Reclaim `bp-m-02b` | FREE | DEAL 2 | DEAL 2, HEAL damage dealt |
| Reclaim | PAID | DEAL 6, HEAL = the damage dealt | DEAL 6, HEAL damage dealt |
| Grim Resolve `bp-m-05b` | FREE | GUARD 2 | GUARD 3, CONVICTION 1 |

Raised Stakes keeps today's line. Every other line, name, cost, colour and picture stays.

- **The marks need no screen code.** With these lines `freeFace` already gives a split tile on Uneven Trade (`−4` and `6`), Pinpricks (two SACRIFICE halves, `−1` and `−1`), Feeding Mark (`+10%` and `3`) and Grim Resolve (`3` and `◆ +1`), and a hexagon `2` on Reclaim with its PAID 6 boxed (tried in a scratch copy, 2026-12-23).
- **Pinpricks changes its words only.** It already makes two SACRIFICES.
- **Steps run left to right:** Feeding Mark's own DEAL takes its VULNERABLE; Uneven Trade's PAID DEAL lands before its VULNERABLE.
- **Reclaim heals exactly what its DEAL took,** on both lines, as its PAID line does today.
- **`HEAL damage dealt` is T's wording,** without `=`. Only Reclaim prints it, so no other card changes. `docs/card-voice.md` records it.
- **Uneven Trade's DEAL is a real DEAL:** it grows with Body, takes VULNERABLE, FROZEN and SHOCK, and WARD soaks it. "The foe loses" did none of that. The printed 6 and 17 stay the base numbers.

| Body | FREE today | FREE as DEAL 6 | PAID today | PAID as DEAL 17 |
|---|---|---|---|---|
| 5 | 6 | 6 | 17 | 17 |
| 10 | 6 | 12 | 17 | 34 |
| 34 | 6 | 40 | 17 | 115 |

**What it does to the bosses.** A scratch run of the Blood Price test deck, simulated player, 600 runs a cell on seeds 1 and 1001, foes at the app's doubled VITAE. Not a committed measurement. Grim Resolve and Feeding Mark are not in that deck, so they are not measured.

| Creditor | Today | Uneven Trade alone | All five cards |
|---|---|---|---|
| plain, even stats | 24% | 25% | 28% |
| plain, all Body | 51% | 60% | 63% |
| half upgraded, even stats | 51% | 52% | 54% |
| half upgraded, all Body | 75% | 80% | 82% |

The Collier, the Beaconward and the Saint Beneath move by 5 points or less.

- **[T to confirm #1]** Uneven Trade keeps 6 and 17 although its DEAL now grows with Body. Default: keep them. Alternative: lower the PAID base.
- **[T to confirm #2]** The Creditor gets easier for Blood Price: the plain deck on even stats goes from 24% to 28%, just past the 25% he was set for. Default: accept it and look at him once, after all four families' new lines are in. Alternative: retune him with this chunk.
~~~
~~~ acceptance
- **A?bp-lines** The five Blood Price cards print and do the lines T voted, FREE and PAID, at every upgrade level, and Raised Stakes is unchanged.
- **A?bp-marks** Uneven Trade, Pinpricks, Feeding Mark and Grim Resolve wear a split tile and Reclaim a hexagon with its PAID amount boxed, read from the lines.
~~~
~~~ chunks
- [ ] **323.?bp-faces** Blood Price's voted lines · M · closes A?bp-lines, A?bp-marks · needs — · alias: LS1j
  - Owns `Cards/library/blood-price.cards.ts` and its tests; in mobile, tests only: `free-face.engine.test.ts` (counts, names, Feeding Mark's mark), `paid-line.fit.engine.test.ts` (Uneven Trade now fits, so it leaves the parked list) and the `card-text-parsers` snapshot.
  - Uneven Trade's `spellLaw` baseline moves from `foeLoses` to `deal`, still 12.
  - Tests play each new line and pin what it does: Uneven Trade above Body 5 and into a WARD, Reclaim's FREE heal against a nearly dead foe, Feeding Mark's DEAL under its own VULNERABLE.
  - Docs: `docs/card-voice.md` (Reclaim's wording; its `lose` example no longer prints), the FREE-line report re-run (`npm run free-lines -w axiomancer-mechanics`).
  - No foe, relic or engine number changes. The PR body gives the Creditor's before and after.
~~~
