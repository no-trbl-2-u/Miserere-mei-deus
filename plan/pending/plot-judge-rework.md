---
date: 2026-12-03
---
## Add plan/190-nt1-narrate-tuning.md
~~~ acceptance
- **A?narrate-judge-examples** The narration judge's prompt carries four worked examples (a kept line, its cut, and T's note where there is one) drawn only from train pairs; a test fails when a held-out pair's text reaches any judge prompt. Re-measured within 100 model calls: `docs/reports/skill-tune/narrate-judge.md` shows the agreement, the order-inconsistent count and the verdict before and after, side by side.
~~~
~~~ chunks
- [ ] **190.?judge-rework** The narration judge learns from four of T's keeps, re-measured · M · closes A?narrate-judge-examples · needs — · alias: NT1i
  - T, 2026-12-03: "plot the judge rework"; at the question gate: asap, 100 calls per run, 4 examples. The judge already judges both A/B orders and counts a pair only when both agree (190.2); this chunk adds the examples and re-measures.
  - Examples are chosen by a stable rule from the train side of the split (say which in the code); the same four for every prompt in a run. No held-out text, ever.
  - The report keeps the first run's numbers as "before" (commit 93cdf28ce) and adds "after", with the commit it ran on.
  - Measure: held-out agreement before and after, order-inconsistent count before and after, and the verdict.
~~~

## Add plan/191-dt1-card-draft-tuning.md
~~~ acceptance
- **A?card-judge-orders** The card judge judges each slot in all three cyclic orders of its candidates and counts a slot as agreed only when all three picks name T's keep; the report gives the picked-position share and the count of slots whose picks changed with the order.
- **A?card-judge-examples** The card judge's prompt carries four worked examples (a slot's candidates, T's keep and T's note) drawn only from the families on the training side of the rotation, never the held-out family; a test fails when held-out text reaches a prompt. Re-measured within 100 model calls (about 33 slots, an equal fixed share per family, each in all three orders): `docs/reports/skill-tune/card-judge.md` shows agreement per family and overall, chance, the position share and the verdict before and after.
~~~
~~~ chunks
- [ ] **191.?judge-rework** The card judge in all three orders, with four of T's keeps as examples, re-measured · M · closes A?card-judge-orders, A?card-judge-examples · needs — · alias: DT1g
  - T, 2026-12-03: "plot the judge rework"; at the question gate: asap, keep the 100-call cap with about 33 slots in all three orders, 4 examples. The first run (191.3, PR #1791) judged one order per slot and picked the second card half the time.
  - Card ids in the rulings are already masked (AUDIT, closed 2026-12-02); colour words stay as designer prose.
  - The slot subset is a stable rule (the slot-id hash, an equal share per family), printed before any call.
  - Measure: overall agreement before and after against chance and the 50% floor, the position share before and after, and the verdict.
~~~

## Edit plan/190-nt1-narrate-tuning.md
~~~ old
- [ ] **190.6** The first tuning round on /narrate, staged · M · closes A7, A8 · needs 190.5 · alias: NT1f
~~~
~~~ new
- [ ] **190.6** The first tuning round on /narrate, staged · M · closes A7, A8 · needs 190.5, 190.?judge-rework · alias: NT1f
~~~

## Edit plan/191-dt1-card-draft-tuning.md
~~~ old
- [ ] **191.4** The first tuning round on card drafting, staged · M · closes A5, A6 · needs 190.5 · alias: DT1d
~~~
~~~ new
- [ ] **191.4** The first tuning round on card drafting, staged · M · closes A5, A6 · needs 190.5, 191.?judge-rework · alias: DT1d
~~~

## Edit plan/README.md
~~~ old
- **190.6** · NT1f: the first tuning round on /narrate, staged (T, `/plot asap`, 2026-11-30)
~~~
~~~ new
- **190.?judge-rework** · NT1i: the narration judge learns from four of T's keeps, re-measured (T, `/plot asap`, 2026-12-03)
- **191.?judge-rework** · DT1g: the card judge in all three orders with four of T's keeps, re-measured (T, `/plot asap`, 2026-12-03)
- **190.6** · NT1f: the first tuning round on /narrate, staged (T, `/plot asap`, 2026-11-30)
~~~
