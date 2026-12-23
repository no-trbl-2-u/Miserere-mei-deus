# 321 — Enemies for Chapters 2 to 4, three lords, and the Act Boss

> The Charcoal Wood, the Beacon Crags and the Lantern Deep each get a roster of their own, each region's door fight becomes its own lord, and the Creditor fights as the Act Boss: a fight about what you borrow.

This is the stand-in record of the 134.5 (B2) sitting. T was asleep; the lead session summoned a stand-in to make T's calls (2026-12-21). Calls marked `Confirmed by T (2026-12-21)` are T's word; every other call below is `Stand-in for T` and is accepted at merge (default). 134.5 stays open: T closes it by merging, or reruns the sitting.

## Why

### Sources

- **The part plan:** `plan/revamp/enemies.md` § "B2 — Enemy revamp (owner)": the four tiers (Normal, Elite, Region Boss, Act Boss), the roster grown tier by tier, words only with a live counter (D45), and the `difficulty` enum question. Ratified as D64.
- **Chapter 1's shape (T, 2026-10-29/30, D116):** HP phases, a fixed loop per phase, DANGER on each phase change, the telegraph shows a kind, the six enemy words. Built by EN1 (`git show b9adc1698:plan/phases/phase_EN1_chapter1_enemies.md`), recast by spec 157 (EN3) and given moves of its own by spec 162 (MV1). Chapter 1's part of B2 is done (T, 2026-11-03).
- **The story:** `axiomancer-mechanics/content/story/story-overview.md`: the map table (each map's question, its lord), the Chapters 2 to 4 beat sheets and casts (316.1), the setup and payoff list, Continuity rulings 2026-12-20. Spec 318's canon direction (read only, not edited). D?act1-keeper-takes-lamp (`plan/pending/plot-story-canon-and-art-labels.md`): Act 1 ends when the player learns the Keeper takes the Lamp for his own gain.
- **The boss check:** spec 127, chunk 127.8 (A11): the measured report includes the Act 1 boss; Blood Price half-upgraded beats it above 50%, plain at or below 25%. It waits on this spec.
- **Measured truth:** `docs/reports/measured/latest.md` at 6fbd61d (2026-12-21). Every Chapter 2 to 4 fight is won 100% by every deck. The door fights are pinned at levels 2 to 4 while a full clear brings the player to 19 to 22 (cw-17 L19 v L2, bc-15 L20 v L3, ld-16 L22 v L4). Plain Blood Price beats the Saint Beneath 92% (p10 0.11), so nothing in Act 1 is a boss check today.
- **Truth sources:** `axio-query` was stale this run (its catalog export failed); the engine facts here come from grep of `Enemy/enemy.library.ts`, `Enemy/types.ts` (`EnemyMoveRider`), `Enemy/enemy-phases.ts` and `World/MapEvents/content.ts`. Prior art from `kb-query`:
  - `kb:aeons-end/rules/setup (src-003)`: the Nemesis deck is built in three tiers, stacked so the fight escalates in order. Our boss stages do the same job with HP lines.
  - `kb:bloodborne-the-card-game/rules/scoring-endgame (src-002)`: the Final Boss's ability "has applied for the entire game" before you meet it. The Act Boss's DEBT is taught by a Deep normal before the door. The Creditor opens at DEBT 0 (T, 2026-12-21).
- **Decisions:** D45, D57, D58, D64, D88, D97, D99, D106, D115, D116, D?act1-keeper-takes-lamp, D?art-licensed.

## The sitting (stand-in record, 2026-12-21)

### The calls

1. Stand-in for T (2026-12-21): **every Chapter 2 to 4 foe uses Chapter 1's model unchanged** (D116 phases, kinds, the words). No new enemy keyword. Each new foe-only count (DEBT, SIGNAL, NAMES, the buried cards) is fight state on the pane, as the Tithe-Collector's LEDGER is. — why: one model the player already reads; T likes fewer, deeper mechanisms.
2. Stand-in for T (2026-12-21): **the seven benched foes come home.** T benched them from Chapter 1 only ("they're just not in chapter 1", 2026-11-06). Each goes to the later node its name already fits: the Gallows Crow to the Wood's gibbet, the Toll-Keeper to the Crags' toll gate, the Crane-Hook to the quarry. They keep their moves and art; their lore is re-pointed. — why: seven finished foes with portraits sit unused, and several already name a node in Chapters 2 to 4.
3. Confirmed by T (2026-12-21): **each lord is his own foe.** The Collier, the Beaconward and the Creditor replace the Death Beholder at `cw-17`, `bc-15` and `ld-16`. The Death Beholder stays in the library, placed nowhere, like the other benched foes. — why: three lords with three stories should not share one fight; the beat sheets already name each one at his door.
4. Confirmed by T (2026-12-21): **the Act Boss is the Creditor, fought at `ld-16`.** He is both the Deep's region boss and the Act Boss; there is no second Deep boss. In code he is `difficulty: 'boss'` with a new `actBoss: true`; the `difficulty` enum does not change (`simple` stays for the dev dummy, `unique` stays unused). — why: the overview names him the Act 1 boss at that node, and one fight that ends the act reads cleaner than two.
5. Stand-in for T (2026-12-21): **the three lords form one arc of what you owe.** The Collier prices your timing (hit him when he looks). The Beaconward prices the fire you carry (every die you pay is fire on his stair). The Creditor prices what you borrow (his Pledges). — why: each lord answers his map's question, and each fight teaches a different counter to the same idea.
6. Confirmed by T (2026-12-21): **the Creditor lends.** His STATUS move puts a Pledge in your hand. A Pledge is a foe-placed card, outside the player library, like the Barnacle. FREE: GUARD 6 and DEAL 6, and his DEBT goes up 1. PAID (any die): his DEBT goes down 1. His DANGERs call the DEBT in. — why: the game's premise (what you owe is a mechanical input) made into one legible choice; both lines are ones a player would choose.
7. Confirmed by T (2026-12-21): **the Creditor always opens at DEBT 0.** T: "0 for now". No state travels into the fight; the shillings you carry change nothing about it. A shillings link may come back later (Follow-ups).
8. Stand-in for T (2026-12-21): **one new elite per chapter, drawn per run against the Green Jelly** at the chapter's elite node, as the sea cave draws its three. The Green Jelly stays because the story threads it through all three maps (the root graveyard, the chapel font, the harbour man in the aqueduct). — why: keeps 316's story beats and still gives each chapter an elite of its own.
9. Stand-in for T (2026-12-21): **levels are starting points for T's tuning session**, as Chapter 1's were: a band per chapter (table below), then 321.10's table. The lords sit at the level a full clear brings to their door (the Saint Beneath's parity, L8 v L8). — why: today's levels 2 to 4 against a level 19 to 22 player make every later fight a formality.
10. Stand-in for T (2026-12-21): **the Act Boss's level is set by 127.8's band**, the only win-rate target T has written for Act 1: Blood Price half-upgraded above 50%, plain at or below 25%. If no level gives that band, 321.10 records the nearest and files a CRITIQUE row; it never touches cards (D37, D88). — why: 127.8 is T's own measure and waits on this boss. **Superseded by T (2026-12-22):** no level gave the band (nearest L67: 54% / 29%), so his level follows the player and his own numbers give the band ("The Act Boss and lords retune", under Design).
11. Stand-in for T (2026-12-21): **names, descriptions and lines below are drafts for T** (D88), marked DRAFT. Portraits for the six new foes and three lords are AI-generated candidates T picks (D?art-licensed); until then a new foe shows the enemy frame engine's fallback, never another foe's face. — why: game words and art are T's.
12. Stand-in for T (2026-12-21): **the Act Boss blocks the act.** The deep stair's reveal (`ld-18`) plays only after the Creditor is beaten, and his death line hands the last piece to the penitent, setting up D?act1-keeper-takes-lamp. — why: the part plan's Act Boss gate, and the story's last payoff needs the last piece in hand.

### The arc at a glance

```mermaid
flowchart LR
  W["Charcoal Wood<br/>What burns in its place?<br/>lord: the Collier<br/>owes: timing"] --> C["Beacon Crags<br/>Who is the warning for?<br/>lord: the Beaconward<br/>owes: the fire you pay"]
  C --> D["Lantern Deep<br/>What is the light for?<br/>Act Boss: the Creditor<br/>owes: what you borrow"]
  D --> S["ld-18 the deep stair<br/>the Keeper asks for the pieces"]
```

### Level bands (starting points, call 9)

| Chapter | Player arrives (measured, full clear) | Normals | Elite node | Lord |
|---|---|---|---|---|
| Charcoal Wood | L18 | L10 to 11 | L11 | the Collier L19 |
| Beacon Crags | L20 | L12 | L13 | the Beaconward L20 |
| Lantern Deep | L21 | L13 to 14 | L14 | the Creditor L22 (then 127.8's band) |

### How to read the roster tables

- **Loop** is phase 1's fixed loop in order, then the DANGER at each line. Kinds: A attack, D defend, S status, U unknown, X danger. Digits are the authored numbers (normal at level 2, elite at level 3, boss at level 2; `PHASES_AUTHORED_LEVEL`) and scale with level. The board shows the kind and the name only (D116).
- **Owes** is what the fight makes the player pay, the game's premise per foe.
- New riders are named in the build chunk that adds them.

### Chapter 2, the Charcoal Wood

| Node | Foe | Role | Loop (telegraph digits) | Signature twist | What the player owes |
|---|---|---|---|---|---|
| `cw-5` Gibbet | Gallows Crow (home) | normal | as built (EN1, MV1) | collects what the hanged owed | Conviction, per hit through |
| `cw-7` Stone Circle | Float-Eye | normal | as built | punishes a full hand and a big last blow | unplayed cards |
| `cw-10` Footbridge | Smokehouse Gutter (home) | normal | as built | smoke, TANGLE | FREE lines |
| `cw-16` Rock Chapel, `cw-19` East Cave | **The Night-Seller** (DRAFT) | normal | A Rake the Clamp 6, +2 per round past 3 · D Bank WARD 9, UNBROKEN: BARNACLE 1 · S Sell the Night: INFERNO 2 on both · X (30%) The Morning Fee: 4 per round so far, at most 24 | the price rises by the night: it punishes turtling | time |
| `cw-12` Root Graveyard | Green Jelly (elite) or **The Root-Wife** (DRAFT), drawn per run | elite | A Grasp 6; if it gets through, SEIZED body · D Graft WARD 10, UNBROKEN: BARNACLE 1 · S Bury: the top card of your discard is buried · X (60%) Harvest: MEND 5 per buried card, then they come back to your hand · X (30%) Felled for Fire: 4 per buried card, then they come back · phase 3 adds A Tend: MEND 3 per buried card | what you lose comes back at her lines: push across them | your discard |
| `cw-17` Wayside Cross | **Absalom Tarr, the Collier** | region boss | see below | he banks the kiln, then looks | timing |

**The Collier** (region boss, 4 phases at 75, 50 and 25). DRAFT description: "He banked the oldest kiln over his piece so as not to see what it showed him, and uncovered it every night to look."

| Phase | Entry (DRAFT) | DANGER | Loop |
|---|---|---|---|
| 1 | none | none | D Bank the Kiln WARD 14, UNBROKEN: BARNACLE 1 · A Rake 7, +4 if his WARD held last turn · S Look: he is VULNERABLE 50% for 1 turn, and you are SEIZED mind |
| 2 (75%) | THE KILN IS BANKED | Smother: TANGLE 2, INFERNO 3 on both | same loop |
| 3 (50%) | HE UNCOVERS IT | Her Shoes on the Step: 3 per card in your discard | S Look · A Rake · A Rake |
| 4 (25%) | ONLY THE LOOKING | Only the Looking: 16; with no GUARD, 24 | A Rake · S Look (no more WARD) |

Counter: hold the burst for the turn he looks; break Bank so Rake stays small.

### Chapter 3, the Beacon Crags

| Node | Foe | Role | Loop (telegraph digits) | Signature twist | What the player owes |
|---|---|---|---|---|---|
| `bc-2` Summit Beacon | Float-Eye | normal | as built | the eyes on the stair | unplayed cards |
| `bc-10` Toll Gate | The Toll-Keeper (home), staged as a normal | normal | its first two phases as built; its 30% DANGER is its old 60% DANGER | the keepers who waited out the winter | tolls |
| `bc-11` Arch Bridge | **The Rimed Climber** (DRAFT) | normal | A Ice-Axe 7, +3 if you gained no GUARD this turn · D Rope Up WARD 8, UNBROKEN: SHOCK 1 · S Whiteout: BRINE 2 · X (30%) Fall Together: a quarter of its missing VITAE, and it loses a tenth of its own | roped to you: the harder you hit, the harder it falls | the rope |
| `bc-13` Quarry | Crane-Hook (home) | normal | as built | hoists the blocks | as built |
| `bc-8` Ruined Chapel | Green Jelly (elite) or **The Lightless Brother** (DRAFT), drawn per run | elite | S Read a Name: NAMES +1 · D Vigil: WARD 4 per NAME · A Snuff 6, +2 per NAME; if you have a status on him, he SCOURs 1 · X (60%) Put Down What You Carry: TANGLE 3, SEIZED heart · X (30%) The Youngest Name Last: 4 per NAME, then NAMES clear | the house that will not buy a light strips the light you put on him | statuses |
| `bc-15` Stone Gate | **Silas Penhallow, the Beaconward** | region boss | see below | every die you pay is fire on his stair | the fire you pay |

**The Beaconward** (region boss, 4 phases). DRAFT description: "He lights the beacon for every fire that comes up the stair, for a master he has never seen." SIGNAL: at the start of his turn, +1 if you paid 3 or more dice last turn.

| Phase | Entry (DRAFT) | DANGER | Loop |
|---|---|---|---|
| 1 | none | none | A Light the Beacon 4, +3 per SIGNAL · D Watch the Stair WARD 8, UNBROKEN: SHOCK 1 · U Have You Seen Him: takes a banked Reserve die; with none, SIGNAL +1 |
| 2 (75%) | THE GLASS TURNS | The Glass Turns: SIGNAL +2, SHOCK 2 | same loop |
| 3 (50%) | HE ASKS | Fire on the Stair: 6 per SIGNAL, then SIGNAL clears | same loop |
| 4 (25%) | THE GLASS GOES DOWN | He Lights It From His Piece: INFERNO 4 on both | A Light the Beacon · A Light the Beacon · U Have You Seen Him |

Counter: win on FREE lines for a while; bank dice only when he is not asking. The UNKNOWN kind is honest: its result depends on you.

### Chapter 4, the Lantern Deep

| Node | Foe | Role | Loop (telegraph digits) | Signature twist | What the player owes |
|---|---|---|---|---|---|
| `ld-3` Drowned Temple | Lamprey-Knot (home) | normal | as built | the sea's drowned come down | as built |
| `ld-5` Cathedral | Float-Eye | normal | as built | the Creditor's tally eyes | unplayed cards |
| `ld-11` Mushroom Forest | **The Tallyman** (DRAFT) | normal | A Chalk 5, +2 per Pledge in your hand · S Advance: a Pledge into your hand · D Close the Book WARD 8, UNBROKEN: BARNACLE 1 · X (30%) Call It In: 5 per Pledge you played this fight | teaches the Pledge before the door | what you borrowed |
| `ld-12` Ossuary | Wreck-Picker (home) | normal | as built | sorts what washes down | your discard |
| `ld-13` Fortress Gate | Curfew-Ringer (home) | normal | as built | the gate's curfew | plays per turn |
| `ld-8` Central Aqueduct | Green Jelly (elite) or **The Lampwright** (DRAFT), drawn per run | elite | A Hammer 8 · D Quench WARD 12; each DEAL into it returns 2 to you · S Stamp: SHOCK 2 on you · X (60%) Pour the Cradle: INFERNO 4 on both · X (30%) Number It: 10, +3 per status on him | hot iron: breaking his WARD burns you | VITAE, to break iron |
| `ld-16` Ruined City | **Obadiah Strand, the Creditor** | Act Boss | see below | he lends | what you borrow |

The Lampwright teaches the WARD counters (VULNERABLE, LEECH and INFERNO get past it) one fight before the Creditor.

### The Act Boss: the Creditor

DRAFT description: "He holds the debt of every lamp in the land, and he will lend you more." VITAE starts at 420 (321.10 sets the level). DEBT is on his pane from the first turn.

**The Pledge** (foe-placed card, DRAFT text):

| Line | Text | What it does to DEBT |
|---|---|---|
| FREE | GUARD 6 and DEAL 6 | +1 |
| PAID (any die) | Repay | −1, never below 0 |

An unplayed Pledge stays in your hand and holds the slot. It can be scrapped. It leaves the deck when the fight ends.

| Phase | Entry (DRAFT) | DANGER | Loop |
|---|---|---|---|
| 1 | THE BOOKS ARE OPEN | none | S Advance: a Pledge into your hand · A Audit 8, +2 per DEBT · D The Books: WARD 6, +3 per DEBT |
| 2 (75%) | HE READS YOU LIKE AN ACCOUNT | Call the Note: 4 per DEBT, then DEBT halves (round down) | S Advance · A Audit · D The Books · S Compound: DEBT +1 per Pledge in your hand |
| 3 (50%) | FORECLOSURE | Foreclose: takes your banked dice, WARD 4 per die | S Advance · A Audit · A Distrain |
| 4 (25%) | HE TAKES UP THE PLEDGE | Every Lamp's Debt: 16, +6 per DEBT. With DEBT 0, he is VULNERABLE 50% for 2 turns instead | A Audit · A Audit · S Advance (no more books) |

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Lending: fight starts, DEBT = 0
  Lending: Phase 1 · THE BOOKS ARE OPEN
  Lending: Advance (S) · Audit (A) · The Books (D)
  Reading: Phase 2 · HE READS YOU LIKE AN ACCOUNT
  Reading: adds Compound (S)
  Foreclosing: Phase 3 · FORECLOSURE
  Foreclosing: Advance · Audit · Distrain
  Collecting: Phase 4 · HE TAKES UP THE PLEDGE
  Collecting: Audit · Audit · Advance
  Lending --> Reading: VITAE under 75%, DANGER Call the Note
  Reading --> Foreclosing: under 50%, DANGER Foreclose
  Foreclosing --> Collecting: under 25%, DANGER Every Lamp's Debt
  Collecting --> Paid: VITAE 0
  Paid --> [*]: the last piece is yours, ld-18 opens
```

```mermaid
flowchart TD
  P["A Pledge in hand"] --> F{"How do you play it?"}
  F -- FREE --> B["GUARD 6 + DEAL 6 now<br/>DEBT +1: Audit, The Books and every DANGER grow"]
  F -- "PAID, any die" --> R["Repay: DEBT -1<br/>that die does not attack"]
  F -- "leave it" --> H["it holds a hand slot<br/>Compound adds DEBT for it"]
```

Why this is a boss check for 127.8: a plain deck has few big plays, so it borrows to keep up and dies to the 25% DANGER. Upgraded cards out-damage the Audit without borrowing and can spend dice to repay. Both decks have a real choice every turn; neither has one dominant line.

## Design

- **One spec, ten chunks.** 321.1 builds the Act Boss tier and the Pledge in the engine. 321.2 brings the seven benched foes home. 321.3 to 321.8 build each chapter's new normal and elite, then its lord. 321.9 is T's portrait pick (held). 321.10 is the tuning table and the Act Boss's level.
- **Each new foe is built as Chapter 1's were.** A `phases` foe in `Enemy/enemy.library.ts` with moves, typed riders in `Combat/combat.enemy-riders.ts`, kinds per the tables, a description, journal, mercy entry (normals and elites), `mercyLines`, `finalBlowLines` and `causeLines` (`aftermath-lines.engine.test.ts`), bound per node in `World/MapEvents/content.ts`. Lords carry a journal and no mercy fields (a boss is never spared).
- **Words are drafts.** A chunk writes its foes' lines through the narrate skill (`.claude/skills/narrate/`), in the Narrator's voice, checked against the overview and spec 318's canon. The PR lists each line as a DRAFT for T; T changes them through `/bug`.
- **Node lines.** Where a foe changes at a node, its encounter line (the `description` on the node's row) is re-read and, where it names the old foe, rewritten as a DRAFT. The elite nodes' lines stop naming the Green Jelly, since they now draw two foes.
- **Save compatibility.** Nothing is removed from a save. The Death Beholder stays a live id. The defeat ledger and the foes ledger take the new slugs as they come.
- **The Act Boss gate (321.1).** `Enemy.actBoss?: true`. The deep stair `ld-18` checks the Creditor is beaten before it plays; the map already puts the door fight before the stair, so this is a guard and a test, not a new route.
- **Cross-package.** This touches `src/Enemy/**`, `src/Combat/**` and `src/World/**`, so every build chunk runs the mobile gate (AGENTS.md checklist). Mobile draws the Pledge (a card), DEBT, SIGNAL, NAMES and buried cards on the pane the way it draws LEDGER and the hoard.

### Decisions made upfront (do not ask)

- No player card, keyword, relic or engine constant changes. The Pledge is a foe-placed card, like the Barnacle.
- The Saint Beneath and every Chapter 1 node stay as they are.
- The labyrinth is spec 322's.
- Each region's door fight stays where it is; no map node changes kind.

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

Their levels move to the arrival level. **Confirmed by T (2026-12-23):** their numbers move too, superseding "their numbers stay": the grey starting deck should win about 30% against each, at the app's VITAE. Only each lord's own VITAE and the damage and WARD digits of his moves and riders change.

- **Confirmed by T (2026-12-23):** the band is read at the app's VITAE (live VITAE: the foe's measured VITAE times `LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER`, 2 today), what the phone stages, not at the measured VITAE call 10 and 127's A11 read. The probe's L30 setting gives 5% / 21% there, so the search starts weaker than it (less VITAE or smaller digits) and works up.
- **[T to confirm #2]** The grey starting deck wins 0% against the Creditor. Default: accept it; he is the act's deck check. Alternative: give the grey deck a floor T names.

No card, deck, keyword, relic or engine constant changes, and no normal or elite foe moves (D37, D88).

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

## Acceptance

- **A9** Each of the nine new foes has a portrait T picked, with its provenance record (owner-led).
- **A14** `docs/reports/chapter2-4-enemies.md` shows the search by group, with each candidate's rates on the two search seeds and the two fresh ones, and the suite holds the shipped pick to the committed search record.
- **A15** The Creditor (and the Pledge, if Group 3 was needed) ships the picked numbers and his move texts print them; or, if no setting beats today's, no number changes and the report says so.

## Open questions

- Confirmed by T (2026-12-21): the Creditor opens at DEBT 0; the shillings do not set it. T: "0 for now".
- Confirmed by T (2026-12-21): the Creditor is both the Deep's region boss and the Act Boss, one fight at `ld-16`.
- Confirmed by T (2026-12-21): the three lords are three separate foes; the Death Beholder is benched. (Spec 318's `people.md` does not override this.)
- Confirmed by T (2026-12-21): the Creditor lends, with the Pledge and DEBT as tabled.

## Follow-ups

- A link from the shillings you carry to the Creditor's opening DEBT may come back later (T: "0 for now"). Not built, not planned.

## Chunks

Measure: 3 open · 12 closed · next A16

- [ ] **321.9** Portraits for the nine new foes (owner-led) · M · closes A9 · needs — · alias: EN4i
  - The art department makes candidates; T picks; the pick ships with its provenance (D?art-licensed). Held for T.

**Gate note:** tests run capped (vitest `--maxWorkers=2`, jest `--maxWorkers=1`), never a bare `npm run verify`. Every build chunk runs the mechanics and mobile gates and root `npm test`.
- [ ] **321.13** Search the Creditor's DEBT numbers and ship the best · M · closes A14, A15 · needs 323.10 · alias: EN4m
  - Owns `CLI/chapter2-4-enemies.cli.ts`, its search record and test, the Creditor in `Enemy/enemy.library.ts`, `Enemy/e2e/creditor.engine.test.ts` and the report. Group 3 only: `Cards/library/enemy-curses.cards.ts` and the Tallyman's tests.
  - Closes the CRITIQUE row "no searched Creditor setting gives the boss check on both seeds" if the pick holds; otherwise updates its numbers.
  - Runs the mobile gate (`src/Enemy/**`). The PR carries `review:rules-change`, so T merges it.
