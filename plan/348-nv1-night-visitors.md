# 348 — Night visitors: someone comes while you sleep

> You rest, and sometimes someone comes in the night. Continue resting, attack, or wake and greet them. Every visitor answers each of the three differently.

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
- **T, 2026-12-30**, on #2525's calls. These win over the lines above where they differ:
  - "once all the non repeatable visitors are met it switches to the repeatable visitors. Then, it randomly decides from the repeatable visitors with a small (maybe 25% chance) chance for it to be the unique repeatable visitor that stops spawning once you get the boots they offer (unique repeatable visitors choice outcomes don't repeat)."
  - "No, you don't always get the heal. You only ever get the heal of you "Continue resting" and even then, it's not guaranteed".
  - "Different every time. Sometimes for sale, sometimes as a combat drop, sometimes they leave them for you by your feet if you continue to sleep. Each repeat of the unique repeatable visitor will be different. BUT, once you do get the boots, you will not see them anymore. Also, if you don't get the boots, the reward is mid. Regarding the other rewards Non unique repeatable visitors is pretty low. Unique non repeatable visitors is pretty good."
- **T, 2026-12-30**, last word, on how rare a village's own visitor is and on the open defaults: "Raise them, yes, and yes". Read as: take the recommended rule for who comes (#9), and keep the other defaults (#6, #8, #10, and spec 347's #11). It replaces the "used up first" order and the 25% above.
- **T, 2026-12-30**, after the calls: "the "Continue resting" option when a visitor comes can range from a combat started at n% less health, n damage instead after resting, no heal from a rest, only 50% of a rest, only 50% of a rest + an item, 100% of a rest + an item, etc. I really want to emphasize just how little the player should be able to predict what will happen depending on what they choose". It replaces the flat 75% heal (#8), and any answer with one fixed result.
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

- Only when the player chose to sleep: the rest node's heal, or a village's paid rest. Choosing the upgrade never brings anyone.
- **A camp (a rest used once):** 50% for its own visitor, who comes nowhere else. Missed, they are gone for the run. No camp's visitor can have come already, so #4 is settled.
- **A village:** 35%. Half of those visits are this village's own visitor (the Stakeholder or the Night-Seller), the other half one of the three common ones, never the same common one twice running.
- A village's own visitor stops coming for the run once you have its boots; its half then goes to the common ones.
- Resting at all three camps meets 1.5 camp visitors a run on average. In villages, before any boots are taken (computed from these rules):

| Paid village nights | Common visits | Visits by a village's own | Chance of any visit by a village's own |
|---|---|---|---|
| 2 | 0.3 | 0.3 | 32% |
| 4 | 0.7 | 0.7 | 54% |
| 6 | 1.0 | 1.0 | 68% |
| 10 | 1.8 | 1.8 | 85% |

- Confirmed by T (2026-12-30): these rates (#9).
- "Met" lasts the run, and so does which nights of its own a village's visitor has had. The roll is seeded by the run, the place and the count of nights, so closing the game does not roll again.
- In the Quiet Boots (spec 347) no one ever comes.
- A chapter with no visitors never rolls. Only Chapter 1 has them; Chapters 2 to 4 wait for T's brief.

### The night

- Confirmed by T (2026-12-30): the heal comes only from CONTINUE RESTING, and not always (#5). A night when no one comes heals as today.
- **CONTINUE RESTING rolls the night**, and then the visitor's own result from the tables below:

| The night | Chance | What happens |
|---|---|---|
| They come at you | 10% | No heal. A fight with a normal foe of the coast; you start it 20% of your maximum VITAE down |
| You wake hurt | 15% | No heal. You lose 10% of your maximum VITAE |
| You barely sleep | 15% | No heal |
| Half a night | 20% | Half the rest's heal |
| Half a night, and something left | 10% | Half the heal, and a small flask |
| A whole night | 20% | The whole heal |
| A whole night, and something left | 10% | The whole heal, and a small flask |

- So a visited night heals 45% of a quiet one on average, and pays nothing 40% of the time. A loss never takes the last point of VITAE. The range is T's; the chances and the 20% and 10% are drafts. **[T to confirm #12]**
- **Nothing can be learned by heart.** No answer has one fixed result. The screen never says what an answer may do, not even that resting may heal, and no line hints at it. The same visitor and the same answer differ between runs.
- SURPRISE ATTACK and WAKE AND GREET give no heal. With no heal, `dying` stays, and a village keeps its 6 shillings. The scar still mends and the elites still come back, since the night still passes.
- The visitor's line plays before the dream. Three buttons: CONTINUE RESTING, SURPRISE ATTACK, WAKE AND GREET, and nothing else.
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
| A flask | Any visitor |
| Equipment | The three common visitors only |
| Boots | A village's own visitor only (spec 347) |

- A result that cannot happen (a deck at 10 cards, no upgraded card, no mana face) has a named second result in the visitor's data. The chip says what did happen.
- **Fights.** The night is claimed first, with no heal, so the rest is spent and saved, then the fight opens at the chapter's level for that place. It is a normal foe, with the usual rewards and mercy check. Withdrawing sends the player nowhere: they are on the node already. A fall follows the death rule, but does not open the rest again.
- **Equipment** comes from the ordinary table, a lane piece the player does not carry. No piece is found only here.
- **Lore.** Each visitor adds something the overview already holds true. Nothing needed to follow the story is told only by a visitor.

### Chapter 1's eight visitors

Drafted for T. Confirmed by T (2026-12-30): these eight, at these numbers (#6). Every CONTINUE RESTING rolls the night first; the tables hold what the visitor adds.

**Camp visitors, once a run: the good rewards.** After CONTINUE RESTING the visitor's own result comes half the time. The other two answers each roll one of two results, evenly.

| Visitor | Continue resting | Surprise attack | Wake and greet |
|---|---|---|---|
| **The Offering-Bearer**, west cliff road. She walks to the keep's tide line with something to leave there. Lore: what people give the lord in the keep, and what they ask for | She takes something of yours to give: lose a random card | She gives up and holds the offering out: 25 shillings; the next fight opens with VULNERABLE 25% on you for 2 turns. *Or* she is not alone: a fight with a normal foe of the coast; win, and pick a card to upgrade | She carries things away for you: remove up to two cards you pick. *Or* she asks for one instead: lose a random card, and pick a card to upgrade |
| **The Swimmer**, moored ship. A hand on the hull, from an older wreck than the town's own boat. Lore: no swimmer is pulled out until the cargo is in | His share is chalked to you: 20 shillings, and the heart die is cursed | You strike the hand at the rail. He goes under and dies: a random card loses an upgrade; if none has one, the body die is cursed. *Or* what held him comes up instead: a fight with a normal foe of the coast; win, and take 25 shillings | You pull him in. He has one thing dry: free card, one of three, already upgraded once. *Or* he is colder than a living man: 25 shillings, and the body die is cursed |
| **The Door-Taker**, cliff road. He took the hut's door the year the lamp was sold, and is back for the lintel. Lore: every house that voted took a share | He takes the lintel and lets the wind in: the next fight opens with BRITTLE 3 on you | He runs and leaves his iron bar: pick a card to upgrade. *Or* he swings it: lose 10% of your maximum VITAE, and remove a card you pick | He says how his house voted, and props the wall: the next fight opens with THORNS 5 on you, and a die you pick is honed. *Or* he wants paying for the story: lose 8 shillings, and a random card is upgraded |

**A village's own visitor: a different night each time, until you have the boots**

Each has three nights. The run shuffles their order, so no visit tells you which one you are in. On each night one answer gives the boots; the others are middling, and none comes twice.

| Visitor and night | Continue resting | Surprise attack | Wake and greet |
|---|---|---|---|
| **The Stakeholder**, harbour town, counting your purse; the town has a wager on the sum. Lore: a poor year for wrecks, and what the town does with its evenings | He leaves you a cut: 8 shillings | He runs. A small flask rolls out of his coat | The boots are the stake he was paid in. **For sale, 25 shillings** |
| The Stakeholder, with the man who lost behind him | They settle it outside. A random card is upgraded | The loser is wearing them: a fight with a Wreck-Picker. **Win, and the boots are yours** | You judge between them. A die you pick is honed |
| The Stakeholder, who cannot sleep | **He leaves the boots by your feet** | He gives up at once. 10 shillings | You talk until light. Remove a card you pick |
| **The Night-Seller**, walled manor, reading the marks on your candle. Lore: light is sold by the night, inland as well. He is met again in the Charcoal Wood | He charges for the candle: lose 4 shillings | A fight with him. **Win, and the boots are yours** | You put the candle out yourself. A random card is upgraded |
| The Night-Seller, with a whole night to sell | He sits by you. The next fight opens with THORNS 2 on you | He runs and drops his purse. 10 shillings | **The boots are for sale, 25 shillings** |
| The Night-Seller, at the end of the candle | **He leaves the boots by your feet** | He gives up his stock. Two small flasks | He sits in the dark with you. Free card, one of three |

- On these nights the visitor's own result always comes, and on a night that leaves the boots by your feet no one comes at you.
- A boots sale can be declined. The Stakeholder carries the Gambler's Boots and the Night-Seller the Lamplighter's (spec 347).
- After all three nights without the boots, the visitor does not come again that run. Confirmed by T (2026-12-30): the default (#10).

**The three common visitors: the smallest rewards.** They are shared by both villages. Each answer rolls one of its two results, evenly.

| Visitor | Continue resting | Surprise attack | Wake and greet |
|---|---|---|---|
| **The Salvage Pedlar**, with a dead man's goods on his back | He goes on by. *Or* he helps himself: lose 4 shillings | He runs and drops 2 shillings. *Or* he gives up his pack: a small flask | One piece of equipment, at the village's 40 shillings. *Or* a small flask, at 3 |
| **The Lodger**, who has the next bed and does not sleep | He talks until dawn. *Or* he pays for his noise: 3 shillings | He was only up for water: lose 3 shillings for his trouble. *Or* he had a knife: a fight with a normal foe of the coast | He shares what he has: a small flask. *Or* he tells you of the road: the next fight opens with THORNS 1 on you |
| **The Wreckers' Lookout**, who wants to know if you have seen a light | He goes back to his window. *Or* he marks your door: the next fight opens with BRITTLE 1 on you | He dies before he can call out: 4 shillings. *Or* the others hear: a fight with a normal foe of the coast, which drops a piece of equipment 10% of the time | He buys your silence: 4 shillings. *Or* he sells you a coat off the last boat: one armor, at 40 shillings |

- No visitor is a child.

### Words

Each visitor needs an arriving line and a line for each result: about sixty, drafted with `/narrate` in the Keeper's voice, in a `content` PR T merges. A visitor speaks inside the telling, without quotation marks (overview, ruling 11). The canon gains the five named by place in `people.md`.

## Acceptance

- **A1** Over many seeds a heal at a rest used once brings its visitor half the time, a village's paid rest 35%, and an upgrade never.
- **A2** A village's visits are half its own visitor and half a common one, never the same common one twice running, and never a camp's visitor.
- **A3** A camp visitor comes once a run; a new run can meet them all again; a chapter with none never rolls.
- **A4** Closing the game on an open visit brings back the same visitor, and closing it before the roll does not change the roll. Older saves load.
- **A5** Each card and shilling result does what the table says, and its named second result when it cannot.
- **A6** A cursed die has one mana face fewer in the next fight, and one HONE mends it.
- **A7** A next-fight effect is there when the next fight opens, runs by its own rules, and is gone from the fight after.
- **A8** A visitor's fight opens after the night is saved, pays as any fight plus the visitor's own reward, and a fall in it does not open the rest again.
- **A9** The six camp and common visitors and all their results are in the game as T approved them, and only the three common visitors give equipment.
- **A10** Every visitor line and canon entry is T's, by T's merge.
- **A11** On the rest screen and in both villages the visit shows the visitor's line, three answers and no word of what they may do, then what happened with a chip for each change.
- **A12** The visit fits a 375 wide phone with the longest line, works with a screen reader, and the Android back button cannot skip it.
- **A13** The simulated players answer visits, no run sticks, and a dated report gives visits a run, how often each visitor came, and clears with and without them.
- **A14** T plays until someone comes, and says so.
- **A15** Over many seeds CONTINUE RESTING gives each of the seven nights at its chance, with its heal, loss, fight or flask; the other two answers never heal and leave `dying` as it was.
- **A16** A village's own visitor gives a different night each time in an order the run shuffles, no result comes twice in a run, it stops coming once its boots are taken, and its lines are T's by T's merge.
- **A17** Over many seeds every answer to a camp or common visitor gives more than one result, and nothing on the screen or read aloud says which.

## Open questions

One, with its default above: the chances of the seven nights (#12).

## Chunks

Measure: 17 open · 0 closed · next A18

- [ ] **348.1** Who comes, and when · M · closes A1, A2, A3, A4 · needs —
  - alias: NV1a
  - A pure visit engine beside `World/RestChoice/`, with test visitors; the run's met list, night count and open visit as optional save fields. Nothing shows in the app yet.
- [ ] **348.2** What an answer does to cards and shillings · M · closes A5 · needs 348.1
  - alias: NV1b
  - One result type with its second result. Reuse removal, offers and upgrades; losing an upgrade is new.
- [ ] **348.3** Cursed dice, and effects that wait for the next fight · M · closes A6, A7 · needs 348.1
  - alias: NV1c
  - `Character.dieGear` through its reducer; one optional save field the fight's start reads and empties. Rules change: T merges.
- [ ] **348.4** A fight that starts from a rest · M · closes A8, A15 · needs 348.2
  - alias: NV1d
  - The seven nights of CONTINUE RESTING, one of which is a fight begun hurt. The claim, then the staged fight, the extra reward at the win, and the death rule. The extra reward survives closing the game.
- [ ] **348.5** Six visitors of Chapter 1 · M · closes A9, A10, A17 · needs 348.2, 348.3, 348.4
  - alias: NV1e
  - The camp and common tables as data, their lines, the canon entries. A village whose own visitor is not built yet draws a common one. Content: T merges.
- [ ] **348.6** The visit on the rest screen · M · closes A12 · needs 348.5
  - alias: NV1f
  - Between the heal and the dawn. Card and die picks use the screens that exist. Turns visits on at rest nodes.
- [ ] **348.7** The visit in the villages · S · closes A11 · needs 348.6
  - alias: NV1g
  - The same panel after a paid rest. Turns visits on in both villages.
- [ ] **348.8** The simulated players answer, and the numbers · M · closes A13 · needs 348.7
  - alias: NV1h
  - Four personas, each with its own way of answering; a report under `docs/reports/sim/`. No number changes here.
- [ ] **348.9** T tries it on a phone (attended) · S · closes A14 · needs 348.8, 348.10
  - alias: NV1i
- [ ] **348.10** The two who come back, and their boots · M · closes A16 · needs 347.4, 348.7
  - alias: NV1j
  - The Stakeholder's and the Night-Seller's three nights each, their lines, the boots sold, won or left. Content: T merges.
