---
date: 2026-12-01
---
## Edit plan/README.md
~~~ old
- **191.3** · DT1c: the card judge, one family held out at a time (T, `/plot asap`, 2026-11-30; Held until spec 190's engine pick)
~~~
~~~ new
- **191.3** · DT1c: the card judge, one family held out at a time (T, `/plot asap`, 2026-11-30)
~~~
~~~ old
- **191.3** · waits on spec 190 (the narration plot): its judge harness and T's engine pick there (DT1c) · since: 2026-11-30 · until: T's engine pick in spec 190 (NT1e) · max_age: 45d
~~~
~~~ new

~~~

## Edit plan/191-dt1-card-draft-tuning.md
~~~ old
3. This spec waits on spec 190: 191.3 uses its judge harness (190.2) and 191.4 its engine (T's pick, 190.5). Spec 190 is in another open PR, so 191.3 carries `needs —` and a Held line instead; the line goes when 190.5 closes.
~~~
~~~ new
3. Resolved (T, 2026-12-01, "flip it"): 191.3 measures the card judge now, on spec 190's judge harness (190.2, on `main`), before T picks an engine; 191.4 needs T's engine pick (190.5).
~~~
~~~ old
- [ ] **191.4** The first tuning round on card drafting, staged · M · closes A5, A6 · needs 191.3 · alias: DT1d
~~~
~~~ new
- [ ] **191.4** The first tuning round on card drafting, staged · M · closes A5, A6 · needs 191.3, 190.5 · alias: DT1d
~~~
~~~ old
  - Waits on spec 190 (Open question 3): built on its judge harness and model call. The report goes to `docs/reports/skill-tune/card-judge.md` with the commit it ran on.
~~~
~~~ new
  - Built on spec 190's judge harness and model call (`scripts/skill-tune/model.mjs`, `scripts/skill-tune/narrate-score.mjs`), measured before T's engine pick (Open question 3). The report goes to `docs/reports/skill-tune/card-judge.md` with the commit it ran on.
~~~
