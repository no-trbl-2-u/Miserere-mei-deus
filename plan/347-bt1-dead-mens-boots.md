# 347 — Dead Men's Boots: gear that bends the map

> Everyone on this road loses their boots. Nine pairs are on it, each from someone who lost them, and each makes one thing on the road easier and takes one thing back. You wear one pair and leave your own where you found them.

## Why

### Sources

- **T, 2026-12-29** (attended): "Dead Man's Boots. Plot this as an anytime spec. This is a really cool idea." The text is the proposal "Dead Men's Boots" on T's page of that day.
- **T, 2026-12-29**, asked whether boots are armor: a slot of their own, a fourth thing to wear.
- **T, 2026-12-30**, on #2525's calls: "two of the boots are dropped by the repeatable visitors in chapter 1. (each repeatable place has their own repeatable visitors)". "The boots shouldn't add any stats, only QoL trade offs. Create an artifact with 15 proposals for boots and I'll pick 5." The fifteen are at https://claude.ai/artifact/EPSWkhZeYE23Y8SF6iBHfD (private to T).
- **T, 2026-12-30**, the picks: "The Sea Boots; The Carrier's Boots; The Gambler's Boots; The Lamplighter's Boots; The Quiet Boots", and "Also build the pass boots, the warden boots, and the patron's boots, except the shepherd's boots also don't show the enemy's intent in combat." Read as nine pairs, the Shepherd's among them with that second price.
- D88 and D99: content is built only from a brief T approved. This spec is that brief once T merges it. Ruling 7 (`story-overview.md`): the Lamp's pieces stay story only, and no pair touches one. Ruling 12: a child's death is named, never shown. P2 (`identity/principles.md`) is not touched: no pair changes a fight's rules. The Shepherd's Boots hide what the board shows.
- Prior art: UNGROUNDED. `kb-query` found nothing for boots that change map travel.

### What exists

- Weapons, armor and relics act only in fights (`EquipmentSlot`, `axiomancer-mechanics/src/Items/types.ts`). Nothing worn changes the map.
- The road rule is `World/roads.ts`; leaving a fight unfought and stepping back is `retreatFromArrival` (`World/MapEvents/resolve-map-event.ts`). Nothing lets a player stand past an unfought fight.
- A cache is one choice of two (`World/LootCacheChoice/`). A rest node is spent when claimed. A failed hazard costs VITAE and can scar.
- The boots are already in the story's lines: the moored ship's rest, the high pass, the rock chapel's step, Mags Prowse.

## Design

### Wearing them

- **No pair adds a stat** (T, 2026-12-30). Each is one convenience and one price.
- A run starts in the penitent's own boots, which do nothing.
- Boots are their own slot, not a satchel item: one pair worn, never carried. They never drop, count toward no lane set, and change no fight.
- Taking a pair is free and is asked beside the stop's own event. The pair you had on stays there. The map marks where a pair stands; walking back lets you change again.
- "Once a map" counts for each pair and map, and swapping pairs does not refill it.
- A new run starts over. An older save loads in its own boots.

### The nine pairs

| Pair | From | What it does | Its price |
|---|---|---|---|
| Sea Boots | `bw-h5`, the moored ship. A drowned man's, chalked with a child's name | Once a map, walk past a normal fight. It stays there, unfought | Your next camp offers no upgrade |
| Pass Boots | `bw-p3`, the high pass. Off the toll men's pile | Once a map, a hazard you fail costs nothing: no VITAE, no scar | Hazards pay no XP while worn |
| Quiet Boots | `bw-m3`, the riverbank. Felt soles, for a house with a sick child in it | No one comes in the night, and a rest always heals | No visitors at all, good or bad |
| Warden's Boots | `cw-2`, the ruined tower. He sat down by the cradle and did not get up | Once a map, rest again at a camp already used there | Your next won fight pays no wage |
| Patron's Boots | `cw-6`, the west cave. He could not pay the morning fee | A cache gives both its offers | 10 shillings a cache; short of that, one offer as today |
| Carrier's Boots | `cw-13`, the hermit's hut. He knew every door on the coast road | At a camp, the last village's shop comes to you | Everything there costs 2 shillings more |
| Shepherd's Boots | `bc-4`, the fold | The map shows what every stop is, near or far | A fight does not say who is in it before it starts, and the foe's intent is hidden in the fight |
| Gambler's Boots | The Stakeholder, harbour town (spec 348) | Once a map, throw back a won fight's cards and see new ones | The new offer has two cards, not three |
| Lamplighter's Boots | The Night-Seller, walled manor (spec 348) | See what a cache holds before you choose | Caches pay half their shillings, rounded down |

- **Sea Boots** work on a normal foe's node only: never an elite, a lord, or a node that holds its road. The player stands on the node, its roads read as open from there, and it can still be fought by walking back in. It pays nothing and counts for no quest.
- **Warden's Boots** give a whole rest: heal or upgrade, the scar, the elites that come back. The camp's own visitor may come if it has not yet.
- **Carrier's Boots** bring the card shop and the equipment counter of the last village entered this run: not its bed, its Anvil or its card removal. With no village entered yet they do nothing.
- **Shepherd's Boots** show UNKNOWN for every intent, with no move name, a DANGER included. The foe's own counters and statuses still show. The prelude hides the name; the fight shows the foe.
- **Gambler's Boots** work on a normal fight's three cards, not an elite's reward and not a cache.
- **Quiet Boots** matter only where visitors come: Chapter 1, until T writes the others.
- Confirmed by T (2026-12-30): two pairs come from Chapter 1's repeatable visitors, one in each village (#1); no stats, and these nine pairs (#2). Red Boots were not picked, so nothing is asked of Mags Prowse (#3).
- Which stop holds the Quiet, Carrier's and Shepherd's Boots, and every price, are drafts. **[T to confirm #11]** Default: as in the table; the measuring chunk says what to change.
- The quest chain and both gates do not change, and no pair opens either.

### On screen

- The worn pair is a mark beside the figure on the map. A stop where it can act glows.
- Using a pair asks first, and the panel says what is given up: the price, and the XP or the fight missed.
- The satchel window keeps its five panes (spec 336).
- A run that ends says whose boots you were in.
- At the rock chapel (`cw-16`) you may stoop to the shoes on the step. They are too small. You put them back. Nothing marks it.

### Words

Nine findings, nine last lines and the chapel step: nineteen lines, drafted with `/narrate` in the Keeper's voice, in `content` PRs T merges. The two visitor pairs' findings are in spec 348's lines. The canon gains one entry in `people.md`, "The boots", with the nine owners and no names. The overview's rows for `bw-h5`, `bw-p3`, `cw-2`, `cw-6`, `cw-13`, `bc-4` and `cw-16`, and a note for `bw-m3`, each gain their pair or choice.

## Acceptance

- **A1** A run starts in its own boots; taking a pair leaves the worn pair at that node, and going back swaps them again.
- **A2** Boots survive a save and load, an older save loads in its own boots, and a new run starts over.
- **A3** Boots appear in no drop, no lane set and no satchel pane, and a fight resolves the same in any pair.
- **A4** Sea Boots pass a normal fight once a map leave it unfought, make the next camp offer no upgrade, and are refused at an elite, a lord and a node that holds its road.
- **A5** Shepherd's Boots show every stop's kind on the map, hide the foe's name before a fight, and show UNKNOWN for every intent in it; the fight's outcome from one seed and the same plays is unchanged.
- **A6** Pass Boots make one failed hazard a map cost nothing, on both hazard boards, and no hazard pays XP while they are worn.
- **A7** Warden's Boots open a used rest again once a map, and the next won fight pays no wage.
- **A8** Patron's Boots give both offers for 10 shillings, and one offer when the purse is short; the cache's title is true in both cases.
- **A9** The seven road pairs are each offered at their node beside that node's own event; the two visitor pairs come only from their visitor.
- **A10** The map shows the worn pair, the pairs left behind and the stops where the pair can act.
- **A11** Using a pair asks first and names its price and what is missed.
- **A12** The defeat screen names the worn pair's owner, and the chapel shoes can be stooped to and change nothing.
- **A13** The nineteen lines and the canon entry are T's, by T's merge.
- **A14** A dated report sets simulated runs in each pair beside runs in none: clears, level at each lord, shillings.
- **A15** T plays a run with them and says so.
- **A16** Gambler's Boots swap a normal win's three cards for two new ones, once a map, and closing the game does not give the swap back.
- **A17** Lamplighter's Boots name both of a cache's offers before the choice, and the cache pays half its shillings.
- **A18** Carrier's Boots open the last village's two shop counters at a camp, at 2 shillings more each, and nothing when no village has been entered.
- **A19** In Quiet Boots no visitor ever comes and every rest taken as a heal heals; they lie at the riverbank.

## Open questions

One, with its default above: where three of the pairs lie, and the prices (#11).

## Chunks

Measure: 19 open · 0 closed · next A20

- [ ] **347.1** Boots: one pair worn, the old pair left behind · M · closes A1, A2, A3 · needs —
  - alias: BT1a
  - The run's worn pair, the pairs left on nodes and the once-a-map uses, all optional save fields; the swap; the nine pairs as data; the mobile gate.
- [ ] **347.2** Sea Boots walk past, Shepherd's Boots see far · M · closes A4, A5 · needs 347.1
  - alias: BT1b
  - The arrival rule and `World/roads.ts`, tested on the Breakwater's held roads; the map's kinds; the prelude and the intent slip. Rules change: T merges.
- [ ] **347.3** Pass, Warden's and Patron's Boots · M · closes A6, A7, A8 · needs 347.1
  - alias: BT1c
  - The hazard, rest and cache engines, and the wage. Both hazard boards. Rules change: T merges.
- [ ] **347.9** Gambler's, Lamplighter's and Carrier's Boots · M · closes A16, A17, A18 · needs 347.1
  - alias: BT1i
  - The card offer after a win (`owedCardReward` keeps the swap), the cache screen, the village counters at a camp. Rules change: T merges.
- [ ] **347.5** The map shows the boots, and asks before using them · M · closes A10, A11 · needs 347.2, 347.3, 347.9
  - alias: BT1e
  - Small marks drawn from what is in the tree; a `NEEDS_T` row for painted icons.
- [ ] **347.4** Six pairs on the road, and their lines · M · closes A9, A13 · needs 347.5
  - alias: BT1d
  - Six nodes (the Quiet Boots come with 347.10), the finding panel, the canon entry. After the map, so no pair can be found before it works. Content: T merges.
- [ ] **347.6** Whose boots you died in, and the chapel step · S · closes A12 · needs 347.4
  - alias: BT1f
- [ ] **347.10** Quiet Boots · S · closes A19 · needs 347.4, 348.7
  - alias: BT1j
  - The visit roll and the heal roll read them. Their finding and its lines. Content: T merges.
- [ ] **347.7** Simulated runs in each pair · M · closes A14 · needs 347.10, 348.10
  - alias: BT1g
  - The personas take and use each pair; a report under `docs/reports/sim/`. No number changes here.
- [ ] **347.8** T tries it on a phone (attended) · S · closes A15 · needs 347.6, 347.7
  - alias: BT1h
