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
10. Stand-in for T (2026-12-21): **the Act Boss's level is set by 127.8's band**, the only win-rate target T has written for Act 1: Blood Price half-upgraded above 50%, plain at or below 25%. If no level gives that band, 321.10 records the nearest and files a CRITIQUE row; it never touches cards (D37, D88). — why: 127.8 is T's own measure and waits on this boss.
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

## Acceptance

- **A1** A foe with `actBoss: true` fights as a boss (4 phases, no mercy check), DEBT is fight state on the pane, and the Pledge card's FREE line raises it by 1 and its PAID line lowers it by 1 (not below 0). The opening DEBT is always 0; no carried state sets it. `ld-18` refuses to play before the Act Boss is beaten. Engine and mobile tests.
- **A2** The seven benched foes are bound at the nodes in the roster tables (the Toll-Keeper staged as a normal with two phases), their lore re-pointed as DRAFTs, and the Breakwater still binds none of them. The Death Beholder is in the library and placed nowhere.
- **A3** The Night-Seller and the Root-Wife play exactly their table's moves; `cw-12` draws the Root-Wife or the Green Jelly per run; an e2e fights each Wood node.
- **A4** The Collier fights at `cw-17` with his four phases, entries and DANGERs as tabled.
- **A5** The Rimed Climber and the Lightless Brother play their moves; `bc-8` draws per run; an e2e fights each Crags node.
- **A6** The Beaconward fights at `bc-15`; SIGNAL counts paid dice as tabled; tests resolve his UNKNOWN move both ways.
- **A7** The Tallyman and the Lampwright play their moves; `ld-8` draws per run; an e2e fights each Deep node.
- **A8** The Creditor fights at `ld-16` as the Act Boss with the four phases, the Pledge and DEBT as tabled, and his death line hands over the last piece.
- **A9** Each of the nine new foes has a portrait T picked, with its provenance record (owner-led).
- **A10** A new report, `docs/reports/chapter2-4-enemies.md`, gives, for every Chapter 2 to 4 fight at its level, turns to kill, lowest-VITAE p10 and the share of fights reaching each phase, for the measured decks. The measured report's `ld-16` row reads the Creditor, marked Act Boss. The Creditor's level is the lowest that gives 127.8's band, or the nearest, recorded with a CRITIQUE row. A measurement, not a gate (D57).

## Open questions

- Confirmed by T (2026-12-21): the Creditor opens at DEBT 0; the shillings do not set it. T: "0 for now".
- Confirmed by T (2026-12-21): the Creditor is both the Deep's region boss and the Act Boss, one fight at `ld-16`.
- Confirmed by T (2026-12-21): the three lords are three separate foes; the Death Beholder is benched. (Spec 318's `people.md` does not override this.)
- Confirmed by T (2026-12-21): the Creditor lends, with the Pledge and DEBT as tabled.

## Follow-ups

- A link from the shillings you carry to the Creditor's opening DEBT may come back later (T: "0 for now"). Not built, not planned.

## Chunks

Measure: 10 open · 0 closed · next A11

- [ ] **321.1** The Act Boss tier, DEBT and the Pledge · L · closes A1 · needs — · alias: EN4a
  - Scope: `Enemy/types.ts` (`actBoss`), the Pledge card beside the Barnacle, DEBT fight state and its riders (advance, audit per DEBT, the books, compound, call the note, every lamp's debt), the fixed opening of 0, the `ld-18` guard, the mobile pane and card. A fixture foe carries it; no live foe moves.
  - Measure: a new `act-boss.engine.test.ts` drives FREE, PAID and unplayed Pledges and each DEBT rider; a mobile pane test.
- [ ] **321.2** The seven benched foes come home · M · closes A2 · needs — · alias: EN4b
  - Scope: the CW, BC and LD node tables; the Toll-Keeper's two-phase normal staging; lore re-pointed through narrate as DRAFTs.
  - Measure: an e2e fights `cw-5`, `cw-10`, `bc-10`, `bc-13`, `ld-3`, `ld-12` and `ld-13` with their new foes; the recast test still finds none in the Breakwater.
- [ ] **321.3** The Wood's Night-Seller and Root-Wife · L · closes A3 · needs 321.2 · alias: EN4c
  - New riders: round-count bonus, buried cards (on the hoard path), MEND per buried card.
- [ ] **321.4** Absalom Tarr, the Collier, at the Wayside Cross · M · closes A4 · needs 321.3 · alias: EN4d
  - New rider: bonus if his WARD held last turn.
- [ ] **321.5** The Crags' Rimed Climber and Lightless Brother · L · closes A5 · needs 321.2 · alias: EN4e
  - New riders: no-GUARD bonus, missing-VITAE hit, NAMES (on the Cave Choir's verse path), WARD per NAME.
- [ ] **321.6** Silas Penhallow, the Beaconward, at the Stone Gate · M · closes A6 · needs 321.5 · alias: EN4f
  - New rider: SIGNAL from dice paid; the UNKNOWN move's two outcomes.
- [ ] **321.7** The Deep's Tallyman and Lampwright · L · closes A7 · needs 321.1, 321.2 · alias: EN4g
  - New rider: hot WARD (a DEAL into it returns 2).
- [ ] **321.8** Obadiah Strand, the Creditor, the Act Boss at the Ruined City · L · closes A8 · needs 321.1, 321.7 · alias: EN4h
- [ ] **321.9** Portraits for the nine new foes (owner-led) · M · closes A9 · needs 321.3, 321.5, 321.7 · alias: EN4i
  - The art department makes candidates; T picks; the pick ships with its provenance (D?art-licensed). Held for T.
- [ ] **321.10** The Chapters 2 to 4 tuning table and the Act Boss's level · S · closes A10 · needs 321.4, 321.6, 321.8 · alias: EN4j
  - A script over `simulatePacing` and the measured-truth harness. It moves foe levels only, within this spec's bands, and the Creditor's to 127.8's band.

**Gate note:** tests run capped (vitest `--maxWorkers=2`, jest `--maxWorkers=1`), never a bare `npm run verify`. Every build chunk runs the mechanics and mobile gates and root `npm test`.
