# 348 — Night visitors: someone comes while you sleep

> You rest, and sometimes someone comes in the night. Lie still, attack, or wake and greet them. Every visitor answers each of the three differently.

## Why

### Sources

- **T, 2026-12-29** (attended):
  - "we are sometimes (randomly) visited during a REST action when we don't choose upgrade. We're given the option to "lie still", "surprise attack", or "wake up and greet". Each answer has different results for each random rest event".
  - On who comes, T's last word: "There's 1 unique visitor for every rest, 1 unique for every repeatable rest, and 3 repeatable visits. each one time use rest has a 50% chance at their visitor, each village only a 35% chance to have a visitor, cycle through the non-repeatable rest visitors until they're all used up. THEN the repeatable rest visitors (making them the rarest). THEN Cycle through the 3 repeatable visitors (which should have the lowest reward)."
  - On what they give: "only the repeat ones should carry any equipment. The others should only effect the game, not the player (ie. free card, card removal, free upgrade, etc. but also negative effects like randomly lose a card, randomly lose an upgrade, downgrade a die (maybe dice can be "cursed" which would be like -1 hit side), or maybe they get a status effect, positive or negative. Lastly, each visitor adds to the story lore."
  - "The player should not miss out on equipment or VITAL story points if they don't see a specific visitor".
  - On attacking: "sometimes that will trigger a combat with the visitor, sometimes an enemy related to the visitor, sometimes they run, sometimes they give up, sometimes the player just automatically kills the visitor."
  - "you draft them for chapter 1 only".
  - Picked in session: a unique visitor comes once a run; a repeatable visitor's answer rolls from a short list; the Anvil mends a cursed die.
- This takes the place of the proposal "The Knock". The penitent's sin (`canon/open.md`, R3) and the East Stairs are not touched.
- D88 and D99: this spec is the brief for the eight visitors once T merges it.
- Prior art: UNGROUNDED. `kb-query` found nothing for visits during a rest.

### What exists

- The Breakwater has five places to rest. Three are used once: the west cliff road (`bw-w4`), the moored ship (`bw-h5`), the cliff road (`bw-l3`). Two are villages, where a paid rest is open once a visit and every visit: the harbour town (`bw-t4`) and the walled manor (`bw-m5`).
- A rest node is heal or upgrade (`World/RestChoice/`), paid at the claim (`axiomancer-mobile/state/rest/store-actions.ts`). A village's rest is `restAtVillage` (`World/Village/village.engine.ts`), 6 shillings, refused at full VITAE.
- Built and reused: the card offer, `replaceCard`, card removal and its floor of 10 cards, the random upgrade, `Character.dieGear`, HONE (a miss face to a mana face, 3 shillings), the equipment roll (`Items/equipment-drop.ts`), the shared upgrade screen.
- New: a fight that starts from a rest, a die made worse, a card losing an upgrade, an effect that waits for the next fight.

## Design

### When someone comes

- Only when the night is a heal: the rest node's heal, or a village's paid rest. Choosing the upgrade never brings anyone.
- **A rest used once:** 50% for its own visitor. If that visitor already came at a village, the night is quiet. **[T to confirm #4]**
- **A village:** 35%. Who comes, in order:
  1. a rest visitor of this chapter not met this run, picked at random;
  2. then this village's own visitor, if not met;
  3. then one of the three repeatable visitors, never the same one twice running.
- A village's own visitor is the rarest by design: all three rest visitors must have come first. On average that takes about seven paid nights in villages for a player who has used all three rests.
- "Met" lasts the run. The roll is seeded by the run, the place and the count of nights, so closing the game does not roll again.
- A chapter with no visitors never rolls. Only Chapter 1 has them; Chapters 2 to 4 wait for T's brief.

### The night

- The heal is paid first, in full, whatever the answer. The visitor's results come on top. **[T to confirm #5]**
- The visitor's line plays before the dream. Three buttons: LIE STILL, SURPRISE ATTACK, WAKE AND GREET. No result is shown before the answer.
- After the answer: one or two lines of what happened, and a chip for each thing gained or lost, naming the card or die.
- An open visit survives closing the game, and comes back with the same visitor.

### What an answer can do

| Result | Rule |
|---|---|
| Free card | One of three from the reward pool |
| Remove a card | The player picks; free |
| Lose a card | Random. Never below 10 cards |
| Upgrade | The player picks, or a random card, as the visitor says |
| Lose an upgrade | A random upgraded card drops one step |
| Cursed die | One mana face becomes a miss on a named die. HONE mends it |
| Honed die | One miss face becomes a mana face |
| Next-fight effect | Waits for the next fight's start, then runs by its own rules |
| Shillings | Gained, or lost down to 0 |
| A fight | See below |
| A flask, or equipment | Repeatable visitors only |

- A result that cannot happen (a deck at 10 cards, no upgraded card, no mana face) has a named second result in the visitor's data. The chip says what did happen.
- **Fights.** The night is claimed first, so the rest is spent and saved, then the fight opens at the chapter's level for that place. It is a normal foe, with the usual rewards and mercy check. Withdrawing sends the player nowhere: they are on the node already. A fall follows the death rule, but does not open the rest again.
- **Equipment** comes from the ordinary table, a lane piece the player does not carry. No piece is found only here.
- **Lore.** Each visitor adds something the overview already holds true. Nothing needed to follow the story is told only by a visitor.

### Chapter 1's eight visitors

Drafted for T. **[T to confirm #6]** Default: these eight, at these numbers.

**Rest visitors, once a run**

| Visitor | Lie still | Surprise attack | Wake and greet |
|---|---|---|---|
| **The Offering-Bearer**, west cliff road. She walks to the keep's tide line with something to leave there. Lore: what people give the lord in the keep, and what they ask for | She takes something of yours to give. Lose a random card | She gives up at once and holds the offering out. 12 shillings; the next fight opens with VULNERABLE 25% on you for 2 turns | She offers to carry one thing away for you. Remove a card you pick |
| **The Swimmer**, moored ship. A hand on the hull, from an older wreck than the town's own boat. Lore: no swimmer is pulled out until the cargo is in | It stops before dawn. His share is chalked to you: 15 shillings, and the heart die is cursed | You strike the hand at the rail and he goes under. He dies. A random card loses an upgrade; if none has one, the body die is cursed | You pull him in. He has one thing dry. Free card, one of three |
| **The Door-Taker**, cliff road. He took the hut's door the year the lamp was sold, and is back for the lintel. Lore: every house that voted took a share | He takes the lintel and lets the wind in. The next fight opens with BRITTLE 3 on you | He runs and leaves his iron bar. A random card is upgraded | He says how his house voted, and props the wall. The next fight opens with THORNS 5 on you |

**Village visitors, once a run, the rarest**

| Visitor | Lie still | Surprise attack | Wake and greet |
|---|---|---|---|
| **The Stakeholder**, harbour town. He has come to count your purse; the town has a wager on the sum. Lore: a poor year for wrecks, and what the town does with its evenings | He counts it twice, and leaves you the winner's cut. 15 shillings; lose a random card | The one who waits on the stair comes in: a fight with a Wreck-Picker. Win, and the stakes are yours: 30 shillings | You fix the sum together. Pick a die: it is honed |
| **The Night-Seller**, walled manor. He is reading the marks on your candle. Lore: light is sold by the night, inland as well. He is met again in the Charcoal Wood | He charges you for the candle. Lose 10 shillings, and heal a second quarter of your VITAE | A fight with him. Win, and pick two cards to upgrade | You put the candle out yourself. He sits a while in the dark. Pick a card to upgrade |

**Repeatable visitors, the smallest rewards.** Each answer rolls one of its two results, evenly.

| Visitor | Lie still | Surprise attack | Wake and greet |
|---|---|---|---|
| **The Salvage Pedlar**, with a dead man's goods on his back | He goes on by. Nothing. *Or* he helps himself: lose 4 shillings | He runs and drops a small flask. *Or* he gives up his pack: a piece of equipment | One piece of equipment, at the village's 40 shillings. *Or* a small flask, at 3 |
| **The Lodger**, who has the next bed and does not sleep | He talks until dawn. Nothing. *Or* he pays for his noise: 3 shillings | He was only up for water. He gives up: lose 3 shillings for his trouble. *Or* he had a knife: a fight with a normal foe of the coast | He shares what he has: a small flask. *Or* he tells you of the road: the next fight opens with THORNS 2 on you |
| **The Wreckers' Lookout**, who wants to know if you have seen a light | He goes back to his window. Nothing. *Or* he marks your door: the next fight opens with BRITTLE 1 on you | He dies before he can call out: 4 shillings. *Or* the others hear: a fight with a normal foe of the coast, which drops a piece of equipment 10% of the time | He buys your silence: 4 shillings. *Or* he sells you a coat off the last boat: one armor, at 40 shillings |

- Equipment can come from four of the eighteen repeatable results: one is free, two are for sale, one is a 10% drop. **[T to confirm #7]** Default: as above.
- No visitor is a child.

### Words

Each visitor needs an arriving line and a line for each result: about forty, drafted with `/narrate` in the Keeper's voice, in a `content` PR T merges. A visitor speaks inside the telling, without quotation marks (overview, ruling 11). The canon gains the five uniques in `people.md`.

## Acceptance

- **A1** Over many seeds a heal at a rest used once brings its visitor half the time, a village's paid rest 35%, and an upgrade never.
- **A2** A village draws unmet rest visitors first, then its own, then the three repeatables, never the same one twice running.
- **A3** A unique visitor comes once a run; a new run can meet them all again; a chapter with none never rolls.
- **A4** Closing the game on an open visit brings back the same visitor, and closing it before the roll does not change the roll. Older saves load.
- **A5** Each card and shilling result does what the table says, and its named second result when it cannot.
- **A6** A cursed die has one mana face fewer in the next fight, and one HONE mends it.
- **A7** A next-fight effect is there when the next fight opens, runs by its own rules, and is gone from the fight after.
- **A8** A visitor's fight opens after the heal is saved, pays as any fight plus the visitor's own reward, and a fall in it does not open the rest again.
- **A9** The eight visitors and all their results are in the game as T approved them, and no unique visitor gives equipment.
- **A10** Every visitor line and canon entry is T's, by T's merge.
- **A11** On the rest screen and in both villages the visit shows the visitor's line, three answers with no result given away, then what happened with a chip for each change.
- **A12** The visit fits a 375 wide phone with the longest line, works with a screen reader, and the Android back button cannot skip it.
- **A13** The simulated players answer visits, no run sticks, and a dated report gives visits a run, how often each visitor came, and clears with and without them.
- **A14** T plays until someone comes, and says so.

## Open questions

Four, each with its default above: a rest whose visitor has already come (#4), the heal paid whatever the answer (#5), the eight visitors (#6), equipment from the repeatable ones (#7).

## Chunks

Measure: 14 open · 0 closed · next A15

- [ ] **348.1** Who comes, and when · M · closes A1, A2, A3, A4 · needs —
  - alias: NV1a
  - A pure visit engine beside `World/RestChoice/`, with test visitors; the run's met list, night count and open visit as optional save fields. Nothing shows in the app yet.
- [ ] **348.2** What an answer does to cards and shillings · M · closes A5 · needs 348.1
  - alias: NV1b
  - One result type with its second result. Reuse removal, offers and upgrades; losing an upgrade is new.
- [ ] **348.3** Cursed dice, and effects that wait for the next fight · M · closes A6, A7 · needs 348.1
  - alias: NV1c
  - `Character.dieGear` through its reducer; one optional save field the fight's start reads and empties. Rules change: T merges.
- [ ] **348.4** A fight that starts from a rest · M · closes A8 · needs 348.2
  - alias: NV1d
  - The claim, then the staged fight, the extra reward at the win, and the death rule. The extra reward survives closing the game.
- [ ] **348.5** The eight visitors of Chapter 1 · M · closes A9, A10 · needs 348.2, 348.3, 348.4
  - alias: NV1e
  - The tables above as data, their lines, the canon entries. Content: T merges.
- [ ] **348.6** The visit on the rest screen · M · closes A12 · needs 348.5
  - alias: NV1f
  - Between the heal and the dawn. Card and die picks use the screens that exist. Turns visits on at rest nodes.
- [ ] **348.7** The visit in the villages · S · closes A11 · needs 348.6
  - alias: NV1g
  - The same panel after a paid rest. Turns visits on in both villages.
- [ ] **348.8** The simulated players answer, and the numbers · M · closes A13 · needs 348.7
  - alias: NV1h
  - Four personas, each with its own way of answering; a report under `docs/reports/sim/`. No number changes here.
- [ ] **348.9** T tries it on a phone (attended) · S · closes A14 · needs 348.8
  - alias: NV1i
