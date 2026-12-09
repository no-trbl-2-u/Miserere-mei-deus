# Story overview

> **The Carried Light (T, 2026-11-12, attended).** T blanked the old story on
> 2026-11-12 and ruled this one in the same day, gate by gate. Everything
> under "Rulings" is canon. The beat sheet is canon as a plan of what each
> scene tells; the wording of every line is still to be approved by T and is
> not in this file. The old overview is recoverable at commit `f2e4482`.

## The direction (T, 2026-11-12)

"Cormac McCarthy writes Elden Ring with the prose in the style of Blood
Meridian. Outside of that, everything else is up to you. Just a really strong
emphasis on the darkness and imagination of Elden Ring (story) with the style
of storytelling of Cormac McCarthy."

## Rulings

1. **The source.** The story is written from the four Act 1 maps (the
   Breakwater, the Charcoal Wood, the Beacon Crags, the Lantern Deep) and
   nothing from the story that stood here before.
2. **The premise.** The fire God hung over the world to see it by was taken
   down, cut up and sold. A penitent walks the chain of dead lights from the
   sea to the deep to be seen and forgiven, and the voice telling it is the
   one who carried the fire down.
3. **The world.** There was one Lamp. It burned without fuel and nothing
   under it cast a shadow or went unseen. It was lowered on a chain, divided,
   and bought by those who could pay. Every light in the land now is a piece
   of it or a copy of it, and every one is owed for.
4. **The penitent (the player).** Wants to stand under the Lamp, be seen, and
   be forgiven for a thing done before the story starts. Needs to learn that
   no eye is left to see it: mercy now has no witness and is given in the
   dark, by hand, or not at all. The spare-or-finish choice is this, each
   time. The penitent has no name and no stated sex.
5. **The Keeper is the Narrator.** The narrator figure and voice (spec 177)
   is a character, the Keeper: the last lamplighter, who kept the tally of
   the lights and was paid to lower the first one. He tells the story to the
   penitent as testimony, never lies about what he did, and leaves it out.
6. **The Keeper's guilt is revealed at the deep stair,** at the end of Act 1.
   Earlier chapters plant it.
7. **The carried pieces.** The penitent takes the piece of the Lamp each lord
   holds and carries it on. The Keeper guides the penitent because he needs
   the pieces brought down to him and cannot carry them himself. The pieces
   are story only: no item or mechanic.
8. **The lords.** Each chapter ends on someone who holds a piece of the Lamp
   and has made a small kingdom in its circle. Each one paid for it.
9. **The Saint Beneath is the lord of the sea keep.** He bought the harbour's
   lamp. The town prays to him because the wrecks feed it. He stays the
   Breakwater's boss where he already fights; he is pivotal to Chapter 1
   only. Every other enemy name is open to change, and none is changed yet.
10. **Chapter 1's mechanics stay as built:** the four-step quest chain, its
    node placement, the key, the keep gate and the bridge gate. Every name
    and line on them is new.
11. **People speak.** Scenes may contain people. The Keeper narrates and each
    person speaks inside his telling in their own voice, without quotation
    marks. This replaces the rule that the Narrator never writes speech; the
    narrate skill and spec 177 are amended when this story is plotted.
12. **Cruelty.** Scenes rotate through the stops 1, 2, 1, 3, 1, 4, 1, 5 and
    round again. A child's death is named and never shown.
13. **Portraits are canon (T, 2026-11-12: "Portrait wins").** A creature's or
    person's approved portrait is canon for how it looks; a scene or
    description that disagrees is redrawn through `/narrate`.

## Act 1, map by map

Each map asks one question and answers it.

| Map | The question | The answer | Its lord | The Keeper there |
|---|---|---|---|---|
| The Breakwater | Who put out the light? | No one. It was sold. The lord in the sea keep bought it, burns it where only the keep can see, and lives on what the rocks bring in. | Bought the harbour light and thinks he is keeping it safe. | Courteous, exact, a guide. Says nothing of himself. |
| The Charcoal Wood | What burns in its place? | Whatever will. The burners sell fire by the night, and the wood they cut grows from a burying ground. | Buried his piece in the oldest kiln because he could not bear what it showed him. | Begins to speak of the Lamp as something he once stood under. |
| The Beacon Crags | Who is the warning for? | Not the valley. The beacon faces down, to tell what lies under the mountain that someone is on the stair carrying fire. | A faithful servant who keeps a signal for a master he has never seen. | Slips: describes the inside of the mountain before the penitent has seen it. |
| The Lantern Deep | What is the light for? | To keep something asleep. The largest piece hangs over a giant that sleeps only while it is lit, and it is failing. | The city's creditor, who holds every lamp's debt. The Act 1 boss. | Present in the flesh at the head of the deep stair. He asks for the pieces. Act 1 ends on the asking. |

- The Breakwater ends with the lighthouse still dark, the bridge open, and a
  fire lit on a mountain inland that was not burning before.
- In the Beacon Crags a monastery keeps its rule in the dark and will not buy
  a light. Its brothers offer the penitent the only other road; it is refused.
- At the deep stair the Keeper has counted every mercy and every finishing.
  The penitent is seen at last, by the one witness left, who forgives nothing.
- A sealed vault and the stair below are Act 2.

## Setup and payoff

| Planted | Where | Pays off | Where |
|---|---|---|---|
| Under the true Lamp nothing casts a shadow | Breakwater, first scene | The lord in the keep has none. Neither does the giant. | Breakwater end; Deep |
| The Keeper knows every count: links, steps, tolls | Every map | He wrote the ledger they come from. | Deep |
| A fire lit inland as the bridge is crossed | Breakwater end | The beacon was lit for the penitent. | Crags |
| The key: payment for a lamp, never used | Breakwater | A vault with no key. | Deep, into Act 2 |
| The pieces do not sit quiet together | Wood | They want to be whole. So does he. | Deep |
| The sea gives back the drowned, changed | Breakwater | A drowned temple: where they were going. | Deep |
| Everything is paid for: smoke, tolls, the ferry | Wood, Crags | The creditor. | Deep |
| Mercy given with no one watching | Every spare-or-finish | The Keeper saw each one. | Deep stair |
| The brothers who will not buy a light | Crags | The road not taken. | Act 2, open |

## Chapter 1, the Breakwater: the beat sheet

22 of the 43 nodes carry a scene that plays before the node's own event
(spec 178). The order below is the order the stop rotation runs in.

| # | Node | Stop | Job | What the scene tells | Must already know | Who speaks |
|---|---|---|---|---|---|---|
| 1 | `bw-w1` Windmill | 1 | Plant | The Keeper's first words: the Lamp, the chain it hung from, and that nothing under it cast a shadow. Ann Greave says a town boat is on the rocks and no one will go and look. | Nothing | Ann Greave |
| 2 | `bw-w2` Gallows crossroads | 2 | Dread | A gallows so old that no one remembers the law it served. The last rope rotted through and what hung there came down by itself. The Keeper knows how many it held. | Nothing | The Keeper only |
| 3 | `bw-h1` Quay end | 1 | Plant | The harbour at work in the dark. Men coil line by feel. No boat carries a lamp. Everything is done quietly. | Nothing | The Keeper only |
| 4 | `bw-h3` Harbour light pier | 3 | Plant | The harbour light's tower with an empty cradle. The council sold the lamp by vote, and every house that voted took a share. | Nothing | The Keeper only |
| 5 | `bw-h4` The wreck | 1 | Dread | The town's own boat, broken on the rocks the town has lived on. Her men are not in her. | Windmill | The Keeper only |
| 6 | `bw-h5` Moored ship | 4 | Character | The hulk where the town keeps its tally. Shares by household, and the custom that no swimmer is pulled out until the cargo is in. Children get first pick of the boots. | The wreck (forced) | The Keeper only |
| 7 | `bw-c0` Cave face | 1 | Relief | The cove under the cliff. Still water, a cold glow in the weed that is nobody's light. The first quiet place. | The wreck (forced) | The Keeper only |
| 8 | `bw-c2` Fishermen's camp | 5 | Payoff | Abel Corse put her on the rocks himself. He saw a light on the tower and after thirty years he believed it. His grandson was at the bow. He keeps the boy's line coiled. | The wreck (forced) | Abel Corse |
| 9 | `bw-t2` Bridge approach | 1 | Plant | The bridge shut with a chain. Smoke stands over the far bank, in a country with no fire to make it. | Nothing | The Keeper only |
| 10 | `bw-t4` Harbour town | 2 | Character | The town at supper behind closed shutters. A year of poor wrecks. People are thin and polite about it. | Nothing | Hob Lathe, Verity Scole, Osric Kell |
| 11 | `bw-t6` Upper town | 1 | Dread | Upper town. Good houses, and every window faces the keep. None faces the sea. | Nothing | The Keeper only |
| 12 | `bw-l2` Clifftop chapel | 3 | Plant | The chapel was turned on its foundations to face the keep. The priest was paid to move the altar. They pray to the lord there as the Saint Beneath. | Nothing | The Keeper only |
| 13 | `bw-l3` Cliff road | 1 | Relief | The cliff road, wind, the dark tower ahead. Unasked, the Keeper gives the number of steps to the lamp room. | Nothing | The Keeper only |
| 14 | `bw-l5` Lighthouse | 4 | Character | Enoch Marrable climbs every night and logs a light that is not there. The town pays him to, so the charts still mark the harbour lit and the ships still come. | Nothing | Enoch Marrable |
| 15 | `bw-w5` Keep causeway | 1 | Dread | The causeway to the keep, under water at high tide. Offerings are left along the tide line. | Nothing | The Keeper only |
| 16 | `bw-k1` Keep gate | 5 | Character | Serjeant Dunmore's son went in to serve and is behind the gate, changed. The serjeant passes bread through the grate. Nothing he knows thanks him. | Nothing | Serjeant Dunmore |
| 17 | `bw-k2` Sea keep | 1 | Payoff | A room with no windows and the harbour's light burning in it. Nothing in the room casts a shadow, and neither does he. | The key (forced) | The Keeper only |
| 18 | `bw-d5` Old watchtower | 2 | Dread | The watchtower kept its watch for a relief that never came. The last entries in the log are the weather. | Nothing | The Keeper only |
| 19 | `bw-b1` River bridge | 1 | Character | Tolliver Pease, cheerful, will not lift the chain while the keep stands. The far bank pays the keep and he takes his part. | Nothing | Tolliver Pease |
| 20 | `bw-p3` High pass | 3 | Plant | The high pass. Those who tried to leave the coast were turned back for want of the toll, by men who kept the fee and the boots. | Nothing | The Keeper only |
| 21 | `bw-m5` Walled manor | 1 | Relief | The walled manor. Candles, bought dear. A host who asks nothing. | Nothing | Ann Greave |
| 22 | `bw-b2` Far bank | 4 | Payoff | From the far bank the lighthouse is still dark. By nightfall the town has built a fire on the cliff with its own hands and stands at the rail to wait. Inland, on a mountain, a beacon is lit. | The sea keep (forced) | The Keeper only |

**No scene depends on a node the player can skip.** A scene plays on first
arrival whatever the quest state, so each scene on the lighthouse, the keep
gate and the river bridge describes the place and the person and is true on
an early visit; the ordered story sits in the quest lines, which the engine
gates. Four scenes lean on earlier ones and the graph forces each order: the
moored ship, the cave face and the fishermen's camp follow the wreck; the sea
keep needs the key; the far bank needs the keep beaten. The mandatory road is
27 nodes and carries 17 of the 22 scenes.

## The cast of Chapter 1

One person per portrait the game holds today (stand-ins; T swaps art, D88).

| Name | Portrait | Where | Who they are | How they talk |
|---|---|---|---|---|
| Ann Greave | `keepers/host` | Windmill | The miller's widow. Her brother is on the lost boat. | Blunt. Asks a question and answers it herself. |
| Abel Corse | `givers/fishermen-elder` | Fishermen's camp | Master of the lost boat. Put her on the rocks himself. | Tide-table facts, fathoms. Never says I; says "the master". |
| Enoch Marrable | `givers/lighthouse-keeper` | Lighthouse | Warden of a tower whose lamp was sold. Paid to keep the log so the charts still show a light. | Logbook diction: dates, hours, wind. Proud of his hand. |
| Serjeant Dunmore | `givers/gate-warden` | Keep gate | Holds the gate. His son went in to serve and has not come out as himself. | Standing orders, word for word. Breaks off mid-order. |
| Tolliver Pease | `givers/bridge-keeper` | River bridge | Keeps the chain. The far bank pays the keep and he takes his part. | Cheerful, talkative, always bargaining. |
| Hob Lathe | `keepers/innkeeper` | Harbour town | Keeps the inn. | Low voice, soft words for hard things. |
| Verity Scole | `keepers/shopkeeper` | Harbour town | Sells salvage. | Prices everything, the conversation included. |
| Osric Kell | `keepers/smith` | Harbour town | Forged the chain the lamp went away on. | One or two words. Iron only. |
| The Keeper | `cutscenes/narrator` | Every scene | The voice. The last lamplighter. | The Narrator's register, at the scene's stop. |

## Chapter 1's quest chain

| Step | Name | Given | The ask | Ends |
|---|---|---|---|---|
| 1 | The Boat on the Rocks | Windmill, Ann Greave | A town boat did not come in. Find her men. | Fishermen's camp, Abel Corse |
| 2 | The Light He Saw | Fishermen's camp, Abel Corse | The master steered for a light on the head. Ask the warden of the tower who lit it. | Lighthouse, on arrival. Pays the key. |
| 3 | The Paid Key | Lighthouse, Enoch Marrable | No one lit the tower. The light showed from under the keep. The key he was paid opens the keep gate. | Keep gate, Serjeant Dunmore. Opens the sea keep. |
| 4 | The Saint Beneath | Keep gate | Go down to the lord the town prays to and take what he bought. | The boss is beaten at the sea keep (`bw-k2`); turned in at the river bridge (`bw-b1`), Tolliver Pease, which opens the bridge. |

XP and rewards for each step are T's to set and are not ruled here.

## Open questions

1. The wording of every Chapter 1 line: drafted, not yet approved by T.
2. Pictures for the 18 scenes that have none.
3. Whether the Keeper's body at the deep stair is the narrator figure or new art.
4. Chapters 2 to 4 beat by beat, after their maps are redesigned.
5. What the penitent did.
6. The labyrinth (Aporia). It was written before The Carried Light and sits behind the Lantern Deep's sealed vault, which the story gives to Act 2. It is left as it is (T, 2026-12-09). Its Sophist calls himself the narrator, against ruling 5 (the Keeper is the Narrator), and its lore names a door-warden the story does not know. It is rewritten or retired when Act 2 is written, and until then the Sophist stays its own narrator. Listed as SC-15 in `plan/ballots/story-consistency.md`.
