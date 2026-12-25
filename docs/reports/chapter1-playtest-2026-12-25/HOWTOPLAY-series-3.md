# How to play (series 3 testers: read before playing)

The owner wants you to know the rules, including the ones the game only implies. Read this and `docs/game-model.md`. **The screen wins** over both: series builds can differ in numbers. Report every rule the screen failed to teach you.

## Goal

Finish Chapter 1 (the Breakwater): beat the Saint Beneath. It has four quest steps in order: The Boat on the Rocks, The Light He Saw, The Paid Key, The Saint Beneath. Read the quest lines on screen for what each wants. After the last fight the step still has to be turned in. A step's place visited early offers only LEAVE: do the earlier step first.

## Dice

- Red is BODY, blue is MIND, purple is HEART, gold is WILD (powers any card). An empty circle is a MISS: it powers nothing.
- A card needs a die of its colour, or gold; an `any` card takes any die.
- MANA face: powers one card of its colour. BOON (special) face: also pays the worn weapon's bonus.
- One unspent die is banked at turn end (the Reserve holds 2) and gains pips that add GUARD or status strength.
- Momentum: paid cards in the order HEART, then BODY, then MIND (start on any). A wrong colour resets it. The third lights a surge: an extra gold GHOST die.

## Fight

- Hand of 5, refilled each turn; unplayed cards stay.
- Drag a card up to stage it, drag a die onto it, then APPLY: the PAID line. APPLY without a die: the FREE line. A release can play a card at once, so aim with care.
- END ends your turn. GUARD drops to 0 after the foe acts.
- Drag a card to SCRAP for +1 Conviction (first 2 each turn). Conviction (max 12) pays only for your signet relic's signature ability (the dove button for The Open Hand, cost 4).
- Foe damage grows the longer a fight runs. The foe's icon shows the kind of move (attack, defend, status, danger), not the number.
- Win: foe at 0 VITAE. Some normal and elite foes then ask Spare or Finish: both win; Spare pays no XP and no card, more shillings and a roll for loot.

## Foe effects and their counters

| Effect | Does | Counter |
|---|---|---|
| WARD n | soaks your damage, gone at its next turn | VULNERABLE, LEECH, INFERNO pass it |
| MEND n / SCOUR n | heals / strips statuses | burst / lay more statuses |
| BRINE n | cuts each GUARD you gain until end of your next turn | one big GUARD card |
| TANGLE n | your next n cards cannot use the FREE line | pay with dice |
| SEIZED | one named die does not roll next turn | use a banked die |
| SHOCK n | each hit on the bearer deals n more, 3 turns | GUARD still blocks |
| LEECH on you | drains you each turn, heals foe | race it |
| VULNERABLE on you | you take more | GUARD |
| BARNACLE | a dead card holding a hand slot. **Cannot be played or scrapped.** One falls off each time you spend a BODY die on a card. Shed them early | spend body dice |
| UNBROKEN | if its WARD survives your turn, a penalty pays | break the WARD |

Some moves also limit how many cards you may play; read the message on the board.

## Hazards (timed puzzles)

- Read the rules card before FACE IT: the clock starts after it.
- Goal: enough FORCE and ESCAPE (both meters on a risk route, their sum on a safe one).
- Stage cards; a matching die powers one (gold fits any). Put the die on the card **before** you press APPLY. Some cards have negative values: leave them out.
- One round only: CONFIRM resolves it. When the clock runs out, the board is confirmed as it stands.
- Failing costs VITAE (and can lower maximum VITAE until your next rest); it can be lethal.

## Map

- Drag to pan, pinch to zoom out. Tap a node to read it, then TRAVEL HERE. **Tapping a cleared neighbour moves you at once.** You move one road at a time. **You can walk back to any node you have already visited, one hop at a time.**

## Defeat

First defeat: you return to the node you came from with 1 VITAE; rest before going on. A second defeat before you rest ends the run.

## Between fights

- VITAE does not refill on level up. Rest sites: heal 25% or upgrade a card. Villages: paid rest, cards, card removal, gear, and the Anvil (smith: dice honing and one card upgrade). Leave the smith by the button that keeps your choices; read both.
- Bought or found gear is not always worn: check the satchel.
- Level up: spend the point, then COMMIT (may be below the fold: scroll).
- Reward cards: you may take none.

## Your job

Play it yourself, one turn per `do` line, with a reason noted. No autoplay, no presets, no dev tools.
