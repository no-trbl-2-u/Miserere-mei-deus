# 347 — Dead Men's Boots: gear that bends the map

> Everyone on this road loses their boots. Five pairs lie on it, each from someone who lost them, and each breaks one rule of the map. You wear one pair and leave your own where you found them.

## Why

### Sources

- **T, 2026-12-29** (attended): "Dead Man's Boots. Plot this as an anytime spec. This is a really cool idea." The text is the proposal "Dead Men's Boots" on T's page of that day.
- **T, 2026-12-29**, asked whether boots are armor: a slot of their own, a fourth thing to wear.
- **T, 2026-12-30**, on #2525's calls: "two of the boots are dropped by the repeatable visitors in chapter 1. (each repeatable place has their own repeatable visitors)". "The boots shouldn't add any stats, only QoL trade offs. Create an artifact with 15 proposals for boots and I'll pick 5." The fifteen are at https://claude.ai/artifact/EPSWkhZeYE23Y8SF6iBHfD (private to T).
- D88 and D99: content is built only from a brief T approved. This spec is that brief once T merges it. Ruling 7 (`story-overview.md`): the Lamp's pieces stay story only, and no pair touches one. Ruling 12: a child's death is named, never shown. P2 (`identity/principles.md`) is not touched: no pair acts in a fight.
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

### The five pairs

**PLACEHOLDER until T picks five of the fifteen.** Nothing in this table is built before then: 347.2, 347.3 and 347.4 are Held for the pick, which rewrites the table and those chunks. Two of the five come from the harbour town's and the manor's own visitors (spec 348); three lie on the road.

| Pair | Where | What it does | Its price |
|---|---|---|---|
| Sea Boots | `bw-h5`, the moored ship | Once a map, walk past a normal fight. It stays there, unfought | 5% of maximum VITAE |
| Pass Boots | `bw-p3`, the high pass | Once a map, a hazard you fail costs nothing: no VITAE, no scar | Hazards pay no XP while worn |
| Warden's Boots | `cw-2`, the ruined tower | Once a map, rest again at a rest already used there | The next fight pays no wage |
| Patron's Boots | `cw-6`, the west cave | A cache gives both its offers | 10 shillings a cache; short of that, one offer as today |
| Red Boots | `bc-12`, the Falls, sold by Mags Prowse for 25 shillings | Once a map, climb over the next column of stops and come down on any stop in the column after it | 10% of maximum VITAE |

- A VITAE price never takes the last point.
- **Sea Boots** work on a normal foe's node only: never an elite, a lord, or a node that holds its road. The player stands on the node, its roads read as open from there, and it can still be fought by walking back in. It pays nothing and counts for no quest.
- **Red Boots** read a column as `location[0]`. They never pass a shut gate, a held road or a lord, and never land on a lord or a sealed door. The stops climbed over stay unvisited.
- **Warden's Boots** give a whole rest: heal or upgrade, the scar, the elites that come back.
- Confirmed by T (2026-12-30): two pairs come from Chapter 1's repeatable visitors, one in each village (#1).
- Confirmed by T (2026-12-30): no stats, and T picks five from fifteen (#2). Prices ship as the pick has them, and the measuring chunk says what to change. The quest chain and both gates do not change, and no pair opens either.
- **[T to confirm #3]** Only if Red Boots are picked. Default: Mags Prowse still has Red Boots' boots, not only the rope. This is new canon.

### On screen

- The worn pair is a mark beside the figure on the map. A stop where it can act glows.
- Using a pair asks first, and the panel says what is given up: the price, and the XP or the stops missed.
- The satchel window keeps its five panes (spec 336).
- A run that ends says whose boots you were in.
- At the rock chapel (`cw-16`) you may stoop to the shoes on the step. They are too small. You put them back. Nothing marks it.

### Words

Five findings, five last lines and the chapel step: eleven lines, drafted with `/narrate` in the Keeper's voice, in a `content` PR T merges. The canon gains one entry in `people.md`, "The boots", with the five owners; no names but what Mags gives. The overview's beat rows for `bw-h5`, `bw-p3`, `cw-2`, `cw-6`, `bc-12` and `cw-16` each gain their pair or choice.

## Acceptance

- **A1** A run starts in its own boots; taking a pair leaves the worn pair at that node, and going back swaps them again.
- **A2** Boots survive a save and load, an older save loads in its own boots, and a new run starts over.
- **A3** Boots appear in no drop, no lane set and no satchel pane, and a fight resolves the same in any pair.
- **A4** Sea Boots pass a normal fight once a map for 5% of maximum VITAE, leave it unfought, and are refused at an elite, a lord and a node that holds its road.
- **A5** Red Boots land two columns on, once a map, for 10% of maximum VITAE, and never pass a shut gate, a held road or a lord.
- **A6** Pass Boots make one failed hazard a map cost nothing, on both hazard boards, and no hazard pays XP while they are worn.
- **A7** Warden's Boots open a used rest again once a map, and the next won fight pays no wage.
- **A8** Patron's Boots give both offers for 10 shillings, and one offer when the purse is short; the cache's title is true in both cases.
- **A9** The three road pairs are each offered at their node beside that node's own event; the two visitor pairs come only from their visitor.
- **A10** The map shows the worn pair, the pairs left behind and the stops where the pair can act.
- **A11** Using a pair asks first and names its price and what is missed.
- **A12** The defeat screen names the worn pair's owner, and the chapel shoes can be stooped to and change nothing.
- **A13** The eleven lines and the canon entry are T's, by T's merge.
- **A14** A dated report sets simulated runs in each pair beside runs in none: clears, level at each lord, shillings.
- **A15** T plays a run with them and says so.

## Open questions

The five pairs wait for T's pick. Mags Prowse's stock (#3) has its default above.

## Chunks

Measure: 15 open · 0 closed · next A16

- [ ] **347.1** Boots: one pair worn, the old pair left behind · M · closes A1, A2, A3 · needs —
  - alias: BT1a
  - The run's worn pair, the pairs left on nodes and the once-a-map uses, all optional save fields; the swap; test pairs only, until T's pick; the mobile gate.
- [ ] **347.2** Sea Boots and Red Boots move you · M · closes A4, A5 · needs 347.1
  - alias: BT1b
  - Held for T's pick; A4 and A5 are rewritten to the picked pairs. `World/roads.ts` and the arrival rule. Test on the Breakwater's held roads and the Deep's columns. Rules change: T merges.
- [ ] **347.3** Pass, Warden's and Patron's Boots · M · closes A6, A7, A8 · needs 347.1
  - alias: BT1c
  - Held for T's pick; A6 to A8 are rewritten to the picked pairs. The hazard, rest and cache engines, and the wage. Both hazard boards. Rules change: T merges.
- [ ] **347.4** The pairs on the road, and their lines · M · closes A9, A13 · needs 347.1
  - alias: BT1d
  - Held for T's pick. The three road nodes, the finding panel, the canon entry. Content: T merges.
- [ ] **347.5** The map shows the boots, and asks before using them · M · closes A10, A11 · needs 347.2, 347.3, 347.4
  - alias: BT1e
  - Small marks drawn from what is in the tree; a `NEEDS_T` row for painted icons.
- [ ] **347.6** Whose boots you died in, and the chapel step · S · closes A12 · needs 347.4
  - alias: BT1f
- [ ] **347.7** Simulated runs in each pair · M · closes A14 · needs 347.5
  - alias: BT1g
  - The personas take and use each pair; a report under `docs/reports/sim/`. No number changes here.
- [ ] **347.8** T tries it on a phone (attended) · S · closes A15 · needs 347.6, 347.7
  - alias: BT1h
