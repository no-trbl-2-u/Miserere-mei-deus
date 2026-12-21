# 322 — The labyrinth becomes the vault: the maze behind the sealed door, re-themed for The Carried Light

> The parked labyrinth (The Aporia) is re-themed as the Creditor's vault behind the Lantern Deep's sealed door: no fallacies, no Sophist, and its debt becomes the DEBT the Act Boss taught, carried into the vault's last fight. Direction now; built when T opens Act 2.

This is the stand-in record of the 134.9 (B9) sitting. T was asleep; the lead session summoned a stand-in to make T's calls (2026-12-21). **Confirmed by T (2026-12-21): the re-theme is NOT adopted now.** T: "For now, nothing. For now, access is granted from the menu". This spec is a held, unbuilt proposal: the labyrinth stays exactly as it is, and no chunk of it is ready. Today the labyrinth is reached from the dev menu (`/dev`, "DEBUG · THE APORIA", `actions.enterLabyrinth` for acts I, II and III; `<LabyrinthGate>` opens `/labyrinth`); its Lantern Deep vault door (`ld-15`) stays sealed (D54), so no chunk for menu access is needed. The calls below are the stand-in's direction, kept for when T opens Act 2; none is T's word. 134.9 stays open.

## Why

### Sources

- **The part plan:** `plan/revamp/labyrinth.md` § "B9 — Re-theme (owner, later)": re-theme without fallacies or premise debt; decide whether the Borrowed Premise economy returns with a real effect or goes. Needs B2's roster. Ratified as D64; the door was sealed in R3 (D54).
- **The story:** `axiomancer-mechanics/content/story/story-overview.md`. The map table: "A sealed vault and the stair below are Act 2." Setup and payoff: "The key: payment for a lamp, never used" pays off as "A vault with no key" (Deep, into Act 2). Open question 6: the labyrinth stays as it is until Act 2 is written (T, 2026-12-09); its Sophist calls himself the narrator, against ruling 5. The `ld-15` beat: "A sealed vault with no keyhole. The key the Breakwater paid fits nothing here." The cast: Sabine Orme "sells pledges no one came back to redeem."
- **The ending's direction:** D?act1-keeper-takes-lamp (`plan/pending/plot-story-canon-and-art-labels.md`), spec 318 R1 and R2 (read only).
- **The roster:** spec 321 (this sitting's pair): the Creditor's DEBT and the Pledge.
- **The code:** `World/Labyrinth/` (`labyrinth.engine.ts`: hint tiers and refused answers accrue debt points; `BORROWED_PREMISE_THRESHOLDS` turns them into up to three stacks; `SETTLE_PRICE_PER_POINT` = 30 shillings at the Fourth Ledger). The maze shape: `plan/labyrinth/DESIGN.md` §3 (three acts, Path, Loop and Trap realms, checkpoints, a secret-edge spine).
- **Prior art:** `kb:aeons-end/rules/setup (src-003)`: escalation by tiers stacked in order, the same job as the vault's three rooms. `kb:bloodborne-the-card-game/rules/scoring-endgame (src-002)`: a final boss whose rule has applied all along; here the vault's debt is run-long and is called in at its last fight.
- **Decisions:** D54, D64, D88, D?act1-keeper-takes-lamp, spec 321's calls.

## The sitting (stand-in record, 2026-12-21)

### The calls

1. Stand-in for T (2026-12-21): **the labyrinth is the vault behind `ld-15`.** It is the Creditor's strongroom: where every pledge in the land is kept and none is redeemed. It is Act 2's first place, as the overview says. — why: the story already owns a sealed vault with no keyhole and a key that fits nothing; the parked maze is the obvious room behind it.
2. Stand-in for T (2026-12-21): **keep the maze, change what it means.** The three acts, the Path, Loop and Trap realms, the checkpoints and the secret-edge spine stay (DESIGN.md §3). Rooms stop being premises and become accounts; wrong turns stop being fallacies and become the debts of people who came for their pledge and never found the way out. — why: the maze mechanics are built and tested; only the fiction was retired doctrine.
3. Stand-in for T (2026-12-21): **the Sophist goes.** The Keeper narrates the vault as he narrates every map (ruling 5). The door-warden lore goes with him. — why: the Sophist calling himself the narrator contradicts ruling 5 (the overview's open question 6).
4. Stand-in for T (2026-12-21): **the Borrowed Premise economy stays, with a real effect, as DEBT.** A hint is the Keeper telling you a count he knows (he kept the tally); every hint and every refused answer is owed, as now. What you owe when you reach the vault's last fight is that foe's opening DEBT, read by the same mechanism the Creditor uses (spec 321, 321.1). You can still settle it for shillings at the vault's ledger room before the fight. — why: one mechanism, two jobs; the debt finally buys something, and it is the premise of the game.
5. Stand-in for T (2026-12-21): **draft names for the three rooms** (DRAFT for T): the Colonnade becomes **the Pledge Hall**, the Archive becomes **the Counting Floor**, the Proof becomes **the Strongroom**. The Fourth Ledger becomes **the Redemption Desk**. — why: each says what the room is in the Creditor's house, in the overview's plain register.
6. Stand-in for T (2026-12-21): **the vault's foes are the Deep's roster, re-homed,** plus the vault's own last foe, which waits on Act 2. — why: no new creature is designed before Act 2's story exists.
7. Stand-in for T (2026-12-21): **nothing is built until T opens Act 2.** T ruled the labyrinth stays as it is until Act 2 is written (2026-12-09). Every chunk below waits on 322.1, which is T's to release. — why: a stand-in does not overturn T's own hold; it leaves T a direction ready to pick up.

### The vault at a glance

```mermaid
flowchart TD
  K["Breakwater: the key, paid for a lamp, never used"] -.-> V
  C["ld-16 the Creditor beaten (Act Boss)"] --> S["ld-18 the deep stair: Act 1 ends"]
  S --> V["ld-15 the vault door opens (Act 2)"]
  V --> H["the Pledge Hall<br/>(was the Colonnade)"]
  H --> F["the Counting Floor<br/>(was the Archive)"]
  F --> R["the Strongroom<br/>(was the Proof)"]
  R --> D["the Redemption Desk<br/>settle DEBT for shillings"]
  D --> B["the vault's last fight<br/>opening DEBT = what you still owe"]
  T["hints from the Keeper<br/>refused answers"] -->|"each is owed"| D
```

### What changes, what stays

| Part | Today (parked) | Re-theme |
|---|---|---|
| Fiction | an argument you walk; rooms are premises, wrong turns fallacies | the Creditor's strongroom; rooms are accounts, wrong turns the unredeemed |
| Narrator | the Sophist | the Keeper |
| Debt | hint tiers and refused answers make debt points, then up to 3 Borrowed Premise stacks that buy nothing | the same points become the last fight's opening DEBT |
| Settling | 30 shillings a point at the Fourth Ledger | the same, at the Redemption Desk |
| Maze | three acts, Path, Loop, Trap, checkpoints, a secret spine | unchanged |
| Foes | retired in R2; the parked pool reuses Chapter 1's | the Deep's roster (spec 321), then the vault's own last foe (Act 2) |
| Door | `ld-15` sealed | opens after the deep stair, when Act 2 is built |

## Design

- **Held as a whole (T, 2026-12-21).** Nothing here is built now.
- **322.1 is T's.** T reads this direction when Act 2's story is ready and releases it, changes it, or closes this spec. Until then 322.1 is Held and no chunk below can start.
- **Save compatibility.** `borrowedPremiseStacks` and its fields are removed only with a migration in `Game/game.migrate.ts` that turns any saved debt points into the new DEBT field, with a test (`plan/revamp/README.md` §5 rule 4).
- **Words.** Room names, room prose and the Keeper's vault lines are drafts through the narrate skill, checked against the overview and spec 318's canon.
- **Cross-package.** The module, its CLI and its mobile screens move together; 322.2 and 322.3 run both workspace gates.

## Acceptance

- **A1** T has read and released the direction (the vault, the Keeper, DEBT, the room names), or changed it in this spec.
- **A2** No Sophist, fallacy or premise text is left in the labyrinth module, CLI or mobile screens; the Keeper's lines replace them as DRAFTs; the three rooms carry their new names.
- **A3** Debt points carry into the vault's last fight as its opening DEBT through spec 321's mechanism; settling at the Redemption Desk lowers it; a save with old Borrowed Premise data loads with its points intact. Tests.
- **A4** The vault's pools draw the Deep's roster.
- **A5** `ld-15` opens once the deep stair has played, and only then.

## Open questions

- Confirmed by T (2026-12-21): not now. T: "For now, nothing. For now, access is granted from the menu". The labyrinth does not become the Creditor's vault yet; whether it ever does is T's call when Act 2 opens.
- Not adopted now (follows the answer above): the debt economy stays as it is, and the debt does not become DEBT. It returns with the vault direction, if T opens it.

## Chunks

Measure: 5 open · 0 closed · next A6

- [ ] **322.1** T releases the vault direction for Act 2 (owner-led) · S · closes A1 · needs — · alias: LB1a
  - Held: T's hold of 2026-12-09 stands until T opens Act 2; on 2026-12-21 T said "For now, nothing".
- [ ] **322.2** The vault's words: the Sophist and the fallacies out, the Keeper and the room names in · M · closes A2 · needs 322.1 · alias: LB1b
- [ ] **322.3** The debt becomes DEBT, with its migration · M · closes A3 · needs 322.1, 321.1 · alias: LB1c
- [ ] **322.4** The vault draws the Deep's roster · S · closes A4 · needs 322.1, 321.2 · alias: LB1d
- [ ] **322.5** The vault door opens after the deep stair · S · closes A5 · needs 322.2, 322.3 · alias: LB1e

**Gate note:** tests run capped (vitest `--maxWorkers=2`, jest `--maxWorkers=1`), never a bare `npm run verify`.
