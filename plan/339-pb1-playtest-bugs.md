# 339 — Playtest bugs: the game does what its own rules say

> A hand is never all Barnacles, nothing the player earned is lost by closing the game, no screen traps them, and no unfinished text or false alarm is shown. Fourteen bugs from the first two Chapter 1 playtests, in eleven chunks, worst first.

## Why

### Sources

- **T, 2026-12-25:** "first, make sure to separate the bugs from the pitches. The bugs, just plot a spec to fix those."
- **The playtests:** two series of 24 testers each, 2026-12-25. Evidence is on the branch `playtest/chapter-1-2026-12-25` (PR #2337), the findings on `playtest/chapter-1-findings-2026-12-25` (PR #2336). Neither merges, so this spec quotes what it needs.
- **The pictures:** [`today.webp`](../docs/reports/playtest-bugs/today.webp) (six of the bugs as testers saw them) and [`barnacle-limit.webp`](../docs/reports/playtest-bugs/barnacle-limit.webp).

A bug here is the game doing something other than its code, its spec or its own rules text intend. A thing that works as built but reads badly is a design idea and is not here.

### The bugs (read in code at 17b8f0d, 2026-12-25)

Severity is 1 to 4, 4 the worst. "Both" is the web build and the phone app: the code is shared. Every tester played the web build, so nothing here was seen on a phone.

| # | What the player sees | Cause | Sev | Where | Chunk |
|---|---|---|---|---|---|
| 1 | The hand fills with Barnacles until no card can be played | Both places that add a Barnacle add it with no limit, and the refill counts Barnacles as cards held | 4 | both | 339.1 |
| 2 | After each load, the dice and the deals start over the same way | `save()` writes the random state the run was born with, never the live one | 3 | both | 339.2 |
| 3 | Close the game on an open chest, hazard or rest: the place is spent and gave nothing | The place is marked spent before the player chooses, and the open screen is never saved | 4 | both | 339.3 |
| 4 | Close the game on the card pick after a won fight: the pick is gone | `combatReward` is not in the save | 3 | both | 339.4 |
| 5 | Press Back out of a chest, hazard or smith: the map stops answering until a reload | The screen closes, its session stays open, and an open session stops every next arrival | 3 | web seen; Android by reading the code (confidence 80) | 339.5 |
| 6 | Reload on one of those screens: black, one line, no button | The closed-session view can only go back, and after a reload there is nothing behind it | 3 | web | 339.5 |
| 7 | A Barnacle reads "utility" and "This effect, minor for now.", and APPLY does nothing | It has no program, so the card view falls to a placeholder; the engine's refusal never reaches the screen | 3 | both | 339.6 |
| 8 | "previous session crashed" when nothing crashed | A sound that was stopped before it started rejects its promise, and every rejected promise is filed as a crash | 3 | web; phone unlikely (confidence 80) | 339.7 |
| 9 | Builder's notes on screen: "trial card, Misc sub-lane", "progress lives in player.quests", "Cannot remove 'df-e-09c'" | Notes and ids sit in fields the screens print | 3 | both | 339.8 |
| 10 | The inn does not mend a hazard's scar, though the game says "until you rest" | `restAtVillage` never reads the scar, and refuses a scarred player at full VITAE | 3 | both | 339.9 |
| 11 | Two roads on the Breakwater look like they join a place they only pass under | Roads are drawn straight, whatever stands in the way | 3 | both | 339.10 |
| 12 | The + on Blood for Blood plays the card | The small + sits on the edge of APPLY, inside its larger touch area | 3 | both | 339.11 |
| 13 | On a 360 wide screen, CONFIRM in a hazard covers the fourth card's APPLY | The play area runs down under the hand's row, where the disc stands | 2 | small screens | 339.11 |
| 14 | Holding to upgrade a card also opens the quest book | The hold fires while the finger is down, the screen closes, and the release lands on what is behind | 2 | web seen; phone not known | 339.11 |

One more, too small for a row of its own: the fight summary's "plays" counts parts of a turn, not cards (339.8).

### What was run

- **The Barnacle lock.** In the engine with a five-card hand: 3 held gives 4 Barnacles and 1 real card next turn; 4 gives 5 and none; 7 gives 8 and none. All six defeats in both series came with five or more in hand.
- **The dice.** A new run, saved after 500 rolls, held the same random state it was born with. Three fights against three foes, one after each of three loads, all opened on the same four dice.
- **The inn.** With a scar and full VITAE it refuses. With a scar and low VITAE it heals and the scar stays.
- **The roads.** The road from Gallows Crossroads to West Cliff Road passes 18 units from the middle of the Windmill. The road from Fishing Hamlet to Cliff Crossroads passes 14 units from the Boat Sheds. The next closest pair on that map is 39. A count over the layouts finds five more under 30 on later maps: three on the Charcoal Wood, two on the Beacon Crags, none on the Lantern Deep (counted by a script, not seen in play).

## Design

No screen is redesigned. The fight screen and the hazard screen keep their look (T, 2026-12-24). No card, foe, price or reward number changes except the Barnacle limit.

### A Barnacle limit (339.1)

- A hand holds at most three Barnacles. A move that would add more adds only up to three. [T to confirm #1]
- A move that adds none says nothing and gives no event.
- The rest of such a move still lands: its damage, its TANGLE and its MEND are untouched.
- Two of a five-card hand are always real cards.
- **What it costs.** Twelve testers of series 2 played with this limit. The eleven who met the Saint all beat him on the first try. Without it, 6 of 10 did. So the limit also makes him easier than T's target (about 70%, counting one retry). The lock was the only thing that beat anyone, and it beat them by taking their turn away. How hard he should be is a tuning question, and it is not answered here.

### Closing the game loses nothing (339.2, 339.3, 339.4)

- The save holds the live random state. While a fight or an owed screen is open, it holds the state from just before that place opened, so a reload deals the same fight, chest or hazard again and a bad roll cannot be rerolled.
- A chest, a hazard and a rest keep the place unspent, and its arrival owed, until the player finishes it. This is what a quest place already does. A reload opens the screen again, from its start.
- A reward is paid once. Taking from a chest pays, spends the place and saves in one step.
- The card pick after a fight is saved with the fight's win. A reload shows the same offers, the same upgrade and the same relic.
- A reload in the middle of a fight still restarts that fight. That is the rule today and it stays.

### No screen traps the player (339.5)

- Android's back button does nothing while any session is open. Today the lock knows five kinds and misses the chest, the hazard and the smith.
- In a browser, Back out of an open session brings its screen back.
- A session screen with nothing in it goes to the map. Character select with nothing behind it goes to the title.

### A Barnacle says what it is (339.6)

- The Barnacle's detail shows its own written rule, which exists today and is never shown.
- It reads as a card that cannot be played: the same mark, the same refusal line and the same spoken label every other blocked card has.
- The two lines that tell the player to play a Curse to be rid of it no longer show for a Barnacle.

### No false alarm (339.7)

- A sound that is stopped before it starts is not a crash. Only that one kind is let pass; every other rejected promise is still filed.
- The report opens with its close button at the top, where it can be seen.

### No builder's notes (339.8)

| Today | After |
|---|---|
| "Blood Price trial card, Misc sub-lane." and its three sisters | no line |
| "progress lives in player.quests" | no line |
| "Copies stack (experimental)." | "Copies stack." |
| "Cannot remove 'df-e-09c'" | the card's name |
| "intensity 1 · 0 turns left" | the wording the same effect's chip already speaks |
| "+DIE · ANY/WILD" broken inside a word | breaks between words |
| "plays" counts parts of a turn | counts cards played |

Everything here is removed or reuses words the game already has. [T to confirm #2]

### The inn mends a scar (339.9)

- A night at an inn clears the scar and gives back the lost VITAE limit, then heals, in the order a rest place does.
- A scarred player at full VITAE may pay for it.

### Roads stay clear of places they do not join (339.10)

- Such a road bends around the place, on every map. No place moves and no road is added.

### Three touches that land wrong (339.11)

- The − and + on a card with a chosen cost are full-size targets, and none of their area is shared with APPLY.
- The CONFIRM disc never covers a staged card's APPLY, down to 360 by 740. The story text above the board gives up the room.
- A held upgrade is confirmed when the finger lifts after the ring has closed.

### Decisions made upfront (do not ask)

- The limit counts Barnacles only, not the Pledge or another Curse.
- A saved fight with more than three Barnacles cannot exist: a fight is not saved.
- An old save has no saved card pick: absent means none. A saved offer whose card no longer exists is dropped.
- The random state is one number already in the save. An old save loads as it does now, once, then keeps the live state.
- Fixes go where the cause is. A screen does not get its own patch when the shared rule is wrong.

### Out of scope

- How hard the Saint is, and every other balance number.
- A chosen cost that starts at 1, END's place, scrolling to a finishing button, the map's marks, reward wording, a quest paying a relic already owned: design ideas, with the pitches.
- Fixed or planned already: walking back (338), the chest and the defeat screen (337), the satchel (336).
- Not proven, so not planned: VITAE that moved with no reason shown, a click on END that was lost, a double tap that reaches the next screen. Each needs a clean capture first.
- Checked and not a bug: Blood for Blood pays its text (12 spent, 36 dealt, against three foes).

## Contracts

```ts
/** The most Barnacles a hand holds; a move adds only up to this. */
export const BARNACLE_HAND_CAP = 3;

interface GameState {
    // ...
    /** The card pick a won fight still owes. Absent when none is owed. */
    owedCardReward?: {
        offers: readonly string[];
        upgrade: EliteRewardUpgrade | null;
        laneLine?: string | null;
        relicDrop?: { item: Equipment; eliteName: string } | null;
    };
}

/** Map layouts only: a point a drawn road passes through. Keyed by the two place ids. */
interface MapLayout {
    // ...
    bends?: Readonly<Record<string, { x: number; y: number }>>;
}
```

`selectHasAnyActiveSession` becomes the one answer to "may Back leave this screen".

## Acceptance

- **A1** For every foe move that adds Barnacles, with 0 to 5 already held, the hand never passes three, and at three no Barnacle event is given and the move's other effects still land.
- **A2** Over a full simulated fight with each foe that adds Barnacles, every hand refilled to five holds at least two cards that are not Barnacles.
- **A3** Save, roll, save and load: the next roll equals the one an unbroken run gives. Two loads made at two points of a run do not open on the same dice.
- **A4** A reload during a fight, or on an open chest, hazard or rest, deals the same foe, hand, dice, offers and hazard as before it.
- **A5** For a chest, a hazard and a rest: close the store with the screen open, load, and the same screen opens again with the place unspent and nothing paid.
- **A6** For the same three: finish, load, and the place is spent, paid once, and does not open again. A quest that counts the arrival counts it once.
- **A7** Taking from a chest and closing at once keeps what was taken.
- **A8** Close the store on a card pick after a plain fight and after an elite, load, and the same offers, upgrade and relic are there. Pick or skip, load, and none is.
- **A9** With each kind of session open, Android's back is held. With none open it works as today.
- **A10** With each kind of session open, a browser Back leaves the player on that session's screen, and after it is finished the next arrival opens as usual.
- **A11** Each session screen, opened by its address with no session and no history, ends on the map. Character select ends on the title.
- **A12** A Barnacle's detail shows its written rule and neither "utility" nor "minor for now". No card in the game reaches that placeholder.
- **A13** A Barnacle in hand shows the blocked mark, and APPLY gives the refusal line. Its spoken label says it cannot be played. No line tells the player to play it.
- **A14** A stopped sound files no crash. A thrown error and any other rejected promise still file one.
- **A15** With a long report at 360 by 740, a close button is in view without scrolling.
- **A16** No text on a screen holds "sub-lane", "trial card", "player.", "experimental" or a card id. A lint over the card library, the tooltips and the refusals keeps it so.
- **A17** The effect popup and the effect's spoken chip give the same span. "ANY/WILD" never breaks inside a word at 360 wide. The summary's plays equal the cards played.
- **A18** At an inn, a scarred player at full VITAE can rest, the lost limit comes back and the scar's flag is gone. An unscarred player at full VITAE is refused as now.
- **A19** On every Act 1 map, no drawn road passes within 30 units of a place it does not join. No place has moved.
- **A20** The touch areas of −, + and APPLY do not meet, and − and + are each at least 44 points wide and 36 tall.
- **A21** With four cards staged at 360 by 740 and at 390 by 844, no staged APPLY is under the CONFIRM disc.
- **A22** A full hold upgrades the card once and the release presses nothing on the next screen. Letting go early upgrades nothing.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] The Barnacle limit. Default: 3, the number that was played. A limit of 4 leaves one real card and keeps the Saint harder, but nobody has played it.
2. [T to confirm #2] The builder's notes are taken off with nothing in their place. Default: yes. The other way is a line of T's own for each card family.

## Chunks

Measure: 22 open · 0 closed · next A23

- [ ] **339.1** A hand holds at most three Barnacles · S · closes A1, A2 · needs — · alias: PB1a
  - Owns: `BARNACLE_HAND_CAP` in `Cards/library/enemy-curses.cards.ts`, `addBarnacles` in `combat.enemy-riders.ts`, the barnacle step in `combat.enemy-words.resolve.ts`, their pinned tests, and the BARNACLE line in `docs/game-model.md`. The trial commit 6c91ac93 on `playtest/chapter-1-s2-2026-12-25` is a working sketch; do not merge from that branch.
- [ ] **339.2** The save keeps the live dice · M · closes A3, A4 · needs — · alias: PB1b
  - Owns: `save()` and the load in `axiomancer-mechanics/src/Game/store.ts`, `hydrateStoreWithGameState` in the app's `state/menu/store-actions.ts`, and the held state from just before a place opens. The state is taken before `resolveMapEvent`, so the foe is the same too.
- [ ] **339.3** An unfinished chest, hazard or rest is still there · M · closes A5, A6, A7 · needs 339.2 · alias: PB1c
  - Owns: the three branches in `resolveCurrentMapEventInner` (`axiomancer-mobile/state/actions.ts`) and each screen's finish. The quest branch in the same function is the pattern.
- [ ] **339.4** The card pick after a fight is saved · M · closes A8 · needs — · alias: PB1d
  - Owns: `owedCardReward` in the engine's `GameState`, its save list and its load check in `game.migrate.ts`, and the `combatReward` slice.
- [ ] **339.5** Back never strands the player, and no screen is a dead end · M · closes A9, A10, A11 · needs — · alias: PB1e
  - Owns: `HardwareBackHandler.tsx`, the `*Gate.tsx` files, the empty view of each session screen, the X on character select.
- [ ] **339.6** The Barnacle says what it is · S · closes A12, A13 · needs — · alias: PB1f
  - Owns: `freeLineBlock` and `programLineBlock` for a Barnacle, `handVM` and the detail in `combat-encounter.engine.ts`, the Curse line in `card-program.engine.ts`. The fight screen's layout does not change.
- [ ] **339.7** A stopped sound is not a crash · S · closes A14, A15 · needs — · alias: PB1g
  - Owns: the `play()` calls in `lib/platform/audio.ts` and `BackgroundMusic.tsx`, `installWebErrorHandlers` in `state/logging.ts`, `PrevSessionCrashPrompt.tsx`.
- [ ] **339.8** No builder's notes on screen · M · closes A16, A17 · needs — · alias: PB1h
  - Owns: the card families' descriptions and the reward's flavour line, `tooltip.engine.ts`, `keywords.ts`, `card.removal.ts`, the effect popup in `CombatEncounterPanel.tsx`, the play count in `combat.attribution.ts`, and the lint.
- [ ] **339.9** The inn mends a scar · S · closes A18 · needs — · alias: PB1i
  - Owns: `villageRestQuote` and `restAtVillage` in `village.engine.ts`, sharing the mend with the rest place rather than copying it.
- [ ] **339.10** Roads bend around places they do not join · M · closes A19 · needs — · alias: PB1j
  - Owns: `bends` in the map layout, the road drawing in `MapCanvas.tsx` with its strips and its opening animation, and a test over every map.
- [ ] **339.11** Three touches that land wrong · M · closes A20, A21, A22 · needs — · alias: PB1k
  - Owns: the cost stepper in `CombatBoard.tsx`, the play area and dock in `HazardBoard.tsx`, the hold in `CardUpgradePicker.tsx`. Spacing and touch only; screenshots before and after go on the PR.
