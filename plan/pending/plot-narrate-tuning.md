---
date: 2026-11-30
---
## Edit plan/README.md
~~~ old
- **163.3** · TK1c: preview builds refuse the owner token, and a release can carry its APK (T, `/plot asap`, 2026-11-09; needs 163.2)
~~~
~~~ new
- **163.3** · TK1c: preview builds refuse the owner token, and a release can carry its APK (T, `/plot asap`, 2026-11-09; needs 163.2)
- **190.1** · NT1a: verdict pairs from the narrator ledgers (T, `/plot asap`, 2026-11-30)
- **190.2** · NT1b: the judge, and how often it agrees with T (T, `/plot asap`, 2026-11-30; needs 190.1)
- **190.3** · NT1c: engine trial, one round the Node way (T, `/plot asap`, 2026-11-30; needs 190.2)
- **190.4** · NT1d: engine trial, one round with Microsoft's SkillOpt package (T, `/plot asap`, 2026-11-30; needs 190.2)
- **190.6** · NT1f: the first tuning round on /narrate, staged (T, `/plot asap`, 2026-11-30; needs 190.5)
- **190.8** · NT1h: each closed narrator ballot asks for the next round (T, `/plot asap`, 2026-11-30; needs 190.7)
~~~
~~~ old
| 146 | Arena plates: twelve engravings behind the foe, a default per region, a plate per node | [146-ap1-arena-plates.md](146-ap1-arena-plates.md) | planned | 1 left |
~~~
~~~ new
| 146 | Arena plates: twelve engravings behind the foe, a default per region, a plate per node | [146-ap1-arena-plates.md](146-ap1-arena-plates.md) | planned | 1 left |
| 190 | /narrate learns from T's ballot verdicts | [190-nt1-narrate-tuning.md](190-nt1-narrate-tuning.md) | planned (**Asap**: 190.1, 190.2, 190.3, 190.4, 190.6, 190.8) | 8 left |
~~~
~~~ old
- **163.2** · attended: T does this one (TK1b) · since: 2026-11-09 · until: T's word · max_age: 30d
~~~
~~~ new
- **163.2** · attended: T does this one (TK1b) · since: 2026-11-09 · until: T's word · max_age: 30d
- **190.5** · attended: T picks the tuning engine from the trial report (NT1e) · since: 2026-11-30 · until: T's word · max_age: 30d
- **190.7** · attended: T rules on the first /narrate tuning proposal (NT1g) · since: 2026-11-30 · until: T's word · max_age: 30d
~~~

## Decisions
- **D?skill-tuning-staged** · 2026-11-30 · (proposed) Text a tuning round proposes for a skill or a drafting procedure is staged as a proposal file and adopted only by T's word; a round keeps a candidate only when it scores strictly higher on held-out verdicts; a judge below its agreement floor proposes nothing. *Why:* a `loop:pr` PR merges without T (D95), and the skill's rules are T's.
