---
date: 2026-12-23
---
## Add plan/321-en4-enemies-ch2-4-act-boss.md
~~~ section Design
### The Creditor's DEBT numbers (T, 2026-12-23)

T, asked whether to widen the Act Boss's band or rework him: "Rework his debt, create plot to run a sim to find the best numbers, then update." This lifts the 2026-12-22 rule that his DEBT and Pledge rules stay as they are, for their numbers only.

**The band does not move:** at the player's level, the app's VITAE and the even spread, plain Blood Price wins 25% or less and half-upgraded Blood Price above 50%.

**Why the last search missed.** 321.11 multiplied every damage and WARD digit by one factor, so what he hits for and what your DEBT adds always moved together. This search moves them apart.

**A probe, not a measurement (2026-12-23, 200 runs, seeds 1 and 1001, before 323.10).** 100 settings of VITAE, digits and a separate factor on the numbers that read DEBT or held Pledges. None met the band. The nearest was VITAE x0.65, digits x3.5, DEBT factor x2: plain 27.0% and 25.0%, half 48.5% and 53.0%. At 200 runs a rate is good to about 3 points, so this shows where to look, not an answer. The witness does use the Pledge: plain Blood Price borrows about 1.3 times a fight and repays about 4.7.

**The search, in order.** Stop at the first group with a setting that holds.

| Group | What moves | Today |
|---|---|---|
| 1 | VITAE and base digits, with each per-DEBT and per-Pledge number free of them | Audit +8, The Books +11, Distrain +11, Call the Note 15, Every Lamp's Debt +23 |
| 2 | Group 1, plus his counts | Compound +1 per Pledge held; Advance 1 Pledge; the Note halves DEBT |
| 3 | Group 2, plus the Pledge's own numbers | FREE: GUARD 6, DEAL 6, DEBT +1. PAID: DEBT -1 |

- **Group 3 also reaches the Tallyman** (`ld-11`), who hands out the same card. A Group 3 pick re-measures his row and names the change in the PR. [T to confirm #3]
- **A setting holds only on fresh seeds.** Search on seeds 1 and 1001, then run the best few on two seeds the search never read, at 2,000 runs or more. It must meet the band on all four.
- **If nothing holds,** ship the nearest setting only if it beats today's worst shortfall on all four seeds; otherwise change no number. Either way the report says so and the CRITIQUE row stays open. [T to confirm #4]
- **Measured after 323.10,** which changes five Blood Price cards: the band is read on that deck.
- His phases, move order, names, lines and level stay. Each changed move's `text`, and the Pledge's, states its new numbers. No player card, relic, keyword or engine constant changes (D88).
~~~
~~~ acceptance
- **A?debt-search** `docs/reports/chapter2-4-enemies.md` shows the search by group, with each candidate's rates on the two search seeds and the two fresh ones, and the suite holds the shipped pick to the committed search record.
- **A?debt-ship** The Creditor (and the Pledge, if Group 3 was needed) ships the picked numbers and his move texts print them; or, if no setting beats today's, no number changes and the report says so.
~~~
~~~ chunks
- [ ] **321.?creditor-debt** Search the Creditor's DEBT numbers and ship the best · M · closes A?debt-search, A?debt-ship · needs 323.10 · alias: EN4m
  - Owns `CLI/chapter2-4-enemies.cli.ts`, its search record and test, the Creditor in `Enemy/enemy.library.ts`, `Enemy/e2e/creditor.engine.test.ts` and the report. Group 3 only: `Cards/library/enemy-curses.cards.ts` and the Tallyman's tests.
  - Closes the CRITIQUE row "no searched Creditor setting gives the boss check on both seeds" if the pick holds; otherwise updates its numbers.
  - Runs the mobile gate (`src/Enemy/**`). The PR carries `review:rules-change`, so T merges it.
~~~
