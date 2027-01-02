# The game model

<!-- lexicon-ok: stance-check, rps, preset-deck, card-pricing, deck-theme, retired-keyword — names deleted systems to say the game does not have them -->

> The game as the code stands. Read this first. Every number names the
> constant it comes from, so a change to the code shows up as a wrong line
> here. Paths are under `axiomancer-mechanics/src/` unless rooted. The card
> rules in full, with file and line, are in
> [`plan/revamp/card-rules-inventory.md`](../plan/revamp/card-rules-inventory.md).

Miserere Mei, Deus is a single-player dark fantasy deckbuilder for mobile.
The player walks Act 1 node by node and fights with cards powered by dice.
The rules live in a deterministic TypeScript engine (`axiomancer-mechanics`);
the Expo app (`axiomancer-mobile`) presents it.

## Cards

- **The library is three grey cards and four trial sets, Blood Price, the
  Elementalist, the Defender and the Merciful.** The
  grey office (`GREY_OFFICE_CARDS`, `Cards/library/starters.cards.ts`): A
  Blow (attack, DEAL), Ward (skill, GUARD), Word
  (spell, VULNERABLE), all colour `any`, common (Blow and Ward rank 1 Ash,
  Word rank 2 Tooth), tier 1. Every card's rank is the one its printed text
  earns (`rankForCard`, `Cards/card-rules.ts`), by the complexity budget's
  counts of keywords beyond DEAL and GUARD (k) and conditions (c): k 0 and c 0
  Ash, k 1 Tooth, k 2 or c 1 Splinter, both Rib, beyond that Skull; Saint is
  only named by hand, and Curses stay Ash. The fence
  (`Cards/e2e/card-rules.engine.test.ts`, rule `rank-from-text`) fails on a
  card whose rank differs, unless its fixture pins a hand rank with T's
  reason. The trial
  set (`BLOOD_PRICE_SET`, `Cards/library/blood-price.cards.ts`, D80, D81):
  30 cards (11 body, 8 mind, 11 heart, ranked by their text): 25 kept from the Blood
  Price ballot and five SACRIFICE cards T added in revision 2 (Bloodletting,
  Open Vein, Blood for Blood, Crimson Pact, Transfusion). Blood for Blood
  (`bp-e-08n`) is a rare named by hand (rank 5, Skull; Phase UP1c; its text
  earns Tooth): FREE
  SACRIFICE 3, DEAL 9; PAID SACRIFICE X (max 12), DEAL 3X. Its upgrades
  raise X's cap by 3 each (15, 18, 21) and the third makes it 4X (T,
  2026-10-23). The grey Curse is
  defined for foes to add later; no card adds it and it is in no lane, deck
  or reward pool. It joins the library through one `TRIAL_SETS` line in
  `Cards/cards.library.ts` and comes out by deleting that line and the file
  (D75); saves drop removed card ids on load (`dropUnknownCardIds`).
  The Elementalist trial set (`ELEMENTALIST_SET`,
  `Cards/library/elementalist.cards.ts`, Phase EL1c) is 31 cards (9 body,
  11 mind, 11 heart, ranked by their text) at the sims' adjusted
  numbers, each under an action name ("Strike the Burning", CA3e): they put up and
  read the weather (INFERNO, BLIZZARD, FROZEN, STORM; `Combat/combat.elements.ts`)
  and DRAW. Its lane `elementalist` holds all 31 and deals T's 20-card test
  deck; it comes out the same way, by its file and its `TRIAL_SETS` line.
  The Defender trial set (`DEFENDER_SET`, `Cards/library/defender.cards.ts`,
  Phase DF1d) is 30 cards (10 body, 10 mind, 10 heart, ranked by their text)
  in T's names and colours at the numbers T chose to ship: they put up
  THORNS and REFLECT (`Combat/combat.spikes.ts`), pay for bigger payouts by
  discarding cards from your own hand (a PAID-only cost the engine
  refuses when it cannot pay), and use RETRIEVE and "while GUARD holds". Its
  lane `defender` holds all 30 and deals T's 20-card test deck (every Global
  and every Spell); it comes out by its file and its `TRIAL_SETS` line.
  The Merciful trial set (`MERCIFUL_SET`, `Cards/library/merciful.cards.ts`,
  Phase MF1d) is 29 cards (10 body, 10 mind, 9 purple, ranked by their text)
  under drafted names at the numbers T chose to ship (the sims' fixes):
  RADIANCE heals you and hits the foe for what it restored; MERCY heals the foe,
  adds to its MERCY total, and bursts for twice the total when its 3-turn clock
  runs out (`Combat/combat.mercy.ts`). Its lane `merciful` holds all 29 and deals the sims' 20-card test
  deck (every Global and every Spell); it comes out by its file and its
  `TRIAL_SETS` line. The Suppliant's Ring is its family relic (an elite drop).
- **Card types** (`CardType`) are lifecycle rules. Attack and Skill play
  FREE or PAID, then discard. A **Spell** plays FREE and discards, or PAID
  and EXILEs, and its PAID line is a step stronger to pay for it (the Spell
  law, D103; Word is held out of it for T, so today it discards on
  both lines). A **Global** stays in play and fires on
  its trigger (⟳ start of your turn, 🩸 when you SACRIFICE n, 📜 when you
  play a Curse): FREE for `GLOBAL_FREE_TURNS` = 3 turn starts, PAID for the
  rest of combat. Copies stack as independent instances, each firing and
  expiring on its own (T, 2026-10-14: experimental, may change). A **Curse** holds a hand slot
  until it leaves your hand and cannot be scrapped.
- **Every card has two lines.** The FREE line plays with no die; the PAID
  line costs exactly one die. A grey card's lines are data: `Card.free`, and
  `specialMechanics` and `combatEffects`. Blow: FREE 2 damage, PAID deal 5.
  Ward: FREE guard 2, PAID guard 5. Word: FREE VULNERABLE 10% for 1 turn,
  PAID VULNERABLE 25% for 2 turns. A trial card's lines are a **program**
  (`Card.program`, `Cards/card-program.types.ts`) that
  `Combat/combat.card-program.ts` runs for the live board and the sim
  alike: lines can read VITAE ("at half VITAE or less"), pay costs and move
  Curses. A line whose condition fails or whose SACRIFICE it cannot pay
  cannot be played, and the game says why (`programLineBlock`).
- **Card mechanics** are DEAL and GUARD (`CardSpecialMechanic`) for the grey
  cards. The player's keywords are DEAL, GUARD, VULNERABLE, Blood Price's
  six: **SACRIFICE** n (lose n VITAE, unscaled, a cost that never
  takes you below 1; one that fires n times counts as n), **WAIVE** (your
  next SACRIFICE this turn costs nothing but still counts), **EXILE** (the
  card leaves combat instead of going to discard), **HEAL** n (mind-scaled,
  capped at maximum VITAE; "heal the damage dealt" heals what landed,
  unscaled), **TETHER** n (for n turns each SACRIFICE x makes the foe take
  DEAL x, unscaled, VULNERABLE applies) and **LEECH** n, a debuff on the foe
  that is one number: each LEECH n adds n (heart-scaled when applied); at the
  start of each foe turn the foe loses VITAE equal to its LEECH (not a DEAL),
  you heal what it lost, and LEECH drops by 1. "The foe loses n" is
  plain VITAE loss, not a DEAL. Crimson Pact's "your next DEAL this turn
  deals +n" adds n unscaled before VULNERABLE, stacks across SACRIFICES,
  goes to the next DEAL (a card's, a Global's or TETHER's) and expires at
  the end of the turn. A SACRIFICE that "counts twice" (a `next-twice`
  SACRIFICE modifier) is paid once and fires its triggers and TETHER twice.
  A signature can arm the next SACRIFICE, across turns, until one resolves:
  Debt Forgiven makes it HEAL what it would have cost instead of costing it
  (it still counts: TETHER deals that amount, the 🩸 Globals fire, the count
  moves); Owed in Blood makes it also add LEECH equal to the VITAE paid,
  unscaled.
  The Elementalist's are the weather and DRAW (`Combat/combat.elements.ts`),
  all unscaled and stacking by adding:
  **INFERNO** n burns only the side it is on, one stack a side (at the start of
  its bearer's turn the bearer loses its INFERNO in VITAE, then the INFERNO
  drops by 1; plain loss, so GUARD does not stop it, and it can kill). Cards lay
  it on the foe; Burn Together and Hurl Your Fire also print INFERNO 3 "on you"
  on their PAID lines, which an upgrade does not grow. **BLIZZARD** n takes n
  off each foe attack, **FROZEN** comes when the foe is about to attack and
  its every hit is at most the BLIZZARD (the next DEAL it takes is doubled,
  then FROZEN ends), **STORM** n makes the foe lose n at the start of its
  turn, then grows by 1, and **DRAW** n draws n now. BLIZZARD drops by 1 at
  every round boundary after the round it went up in. The Defender's are the
  spikes (`Combat/combat.spikes.ts`) and
  RETRIEVE: **THORNS** n deals n back as a DEAL for each foe strike
  (heart-scaled when applied, VULNERABLE applies, a FROZEN foe takes it
  doubled, drops by 1 each strike it answers), **REFLECT**
  n% sends n% of each strike's damage before GUARD back as a DEAL without
  reducing what you take (2 turns, a new REFLECT adds its % and refreshes to
  2, no cap, unscaled), and **RETRIEVE** n returns n random cards from your
  discard to your hand. Its PAID lines may also cost a **DISCARD** n from your
  own hand, a cost the engine refuses when it cannot pay. You choose the cards
  (`programDiscardOptions`, `playCombatCard`'s `discardUids`; a play that names
  none has them picked at random) unless the line says "at random" (Cracking
  Swing, Briar Surge) or takes the whole hand (Shed the Shell). A Barnacle can
  be discarded, for no VITAE; no other Curse can.
- **The starting deck is ten cards:** Blow ×5, Ward ×3, Word ×2
  (`STARTING_CARD_IDS`, `Combat/combat.rewards.ts`). The deck never drops
  below `MIN_COMBAT_DECK_SIZE` = 10.
- **A character's run opens with ten cards too, but not those:** the grey
  part is `CHARACTER_GREY_DECK` (Blow ×3, Ward ×2, Word ×2, seven cards) plus
  `startingCardIds`, three lane cards: one from each of the two starting
  lanes and one from the starting relic's lane (`Character/roster.ts`,
  `characterDeck`; `characterProblems` checks it: no Spell or Curse, a
  Global may start). The Chosen's are Rose Wrap, Siphon and Draw the Fever.
  `createNewRunPlayer` writes the deck into `knownCards` when the run
  starts, so a run in progress keeps the deck it was dealt.
- **The wage:** a won fight pays `MERCY_TUNING.shillingsPerLevel` = 3 shillings x
  the lead foe's level (`fightWage`, `Combat/combat.mercy-check.ts`), on every
  difficulty, even when an elite's relic drop withholds the XP. A foe carries no
  loot table and pays no loot.
- **The mercy check:** a blow that would take a foe of `difficulty: 'normal'` or
  `'elite'` to 0 VITAE (a card, a die's line or payload, a status tick) draws
  `MERCY_CHECK_CHANCE` = 15% from the combat rng (`offerMercyAtBlow`, called from
  the engine's `endCombat`, `Combat/combat.mercy-check.ts`). On a hit the foe
  stands at 1 VITAE, the fight pauses (`phase: 'mercy-check'`, `mercyCheck:
  'offered'`, `finalOutcome` null) and asks spare or finish with no reward shown;
  nothing else resolves, no side takes a turn and the only input is the answer
  (`chooseMercyCheck`). On a miss the blow kills. Bosses, `simple` and `unique`
  foes never ask. Finish ends the fight exactly as the kill would have and pays
  as any win. Spare ends it as a `victory` with the foe at 1 VITAE and pays no XP and no
  card reward: `spareWage` (1.5 x the wage, rounded up) and one roll on the Spare
  table (`MERCY_TUNING.spareTable`; a spared elite rolls `eliteSpareTable`, relic
  15 and shillings 20 of 100; `spareTableFor`, `Combat/combat.spare-reward.ts`),
  revealed on the end screen. A relic result draws from every relic the player
  does not carry that no questline step or map quest pays (`spareRelicPool`). A spared foe is still a `victory`: it counts for quests, the
  defeat ledger and the node, and it alone grants the foe's story flag and journal
  entry (`Enemy.spareStory`, `Enemy.journalEntry`). Sims answer the check through
  `mercyCheck` on their policies.
- **Rewards:** a won fight offers 3 cards (`COMBAT_REWARD_OFFER_COUNT`,
  mobile) drawn from `rewardPoolFor`: the cards of every lane in
  `unlockedLaneIds`, which is the character's two starting lanes
  (`player.startingLaneIds`, always, worn or not) plus the lane of each
  relic worn (an unworn relic opens nothing), grey never. A run with no
  character and no worn lane relic draws the grey office. The guaranteed
  lane slots (`rewardLaneSlots`, D100) count the pieces worn of a lane's set
  (`wornSetCounts`): its three relics, plus its weapon and its armor
  (`EQUIPMENT_LANE`) while a relic of that lane is worn, so 1-2 pieces give
  1 slot, 3-4 give 2 and all 5 give 3. A lane weapon or armor never opens a
  lane: with no relic of its lane it counts for nothing (`setProgress`,
  the read the screens take, says `counted: false`), and starting lanes
  widen the pool and never add a slot. The set is read from the gear;
  nothing is saved. A cache offers one. Each offer draws its rarity first (common 60,
  uncommon 30, rare 10, `CARD_REWARD_RARITY_WEIGHTS`), then a card of it. The dev
  menu's REWARD POOL can narrow the draft to card lanes (`CARD_LANES`: the
  grey office, Blood Price, the Elementalist and the Defender). A won elite fight
  (`difficulty: 'elite'`; the sea cave draws the Cave Choir, the Tithe-Collector or Saltwick Swarm, the Crags' ruined chapel the Green Jelly or the Lightless Brother, the Wood's root graveyard the Green Jelly or the Root-Wife, the other elite slots stage the Green Jelly at that tier) pays the elite reward instead
  (`rollEliteReward`, Phase UP1f): the best 3 cards by rarity (all rares
  while the pool holds three), the first from a lane the deck draws on
  (`deckLaneIds`) only when such a card reaches the band the best 3 reach, or one upgrade of a random owned
  card at the highest rarity owned that can take one, read on the shared
  upgrade screen; the upgrade option hides when nothing can be upgraded.

## Dice

- **Four dice are rolled each threat phase**, one per colour: body, mind,
  heart and gold (wild) (`UPGRADEABLE_DIE_COLORS`,
  `Combat/combat.upgradeable-dice.ts`). The tray is rolled once per phase;
  a second roll is refused (`startTurn`, `Combat/combat.engine.ts`).
- **Faces** (`DEFAULT_DIE_GEAR`): a coloured die has 1 special, 2 mana and 3
  miss faces; the gold die has 1 special, 1 mana and 4 miss. A miss cannot
  power a card. A special face pays what the worn weapon's `special` says
  (`state.equipmentDice.special`) when the die is used: Conviction, DEAL, HEAL,
  GUARD, INFERNO on the foe or VULNERABLE. With no weapon worn it only powers
  its card; the grey sword's special (the Opening Blade, which every new run
  wears with the Bracing Coat) is `SPECIAL_CONVICTION_DEFAULT` = 2 Conviction.
  The ten weapons and armor (a grey pair and a pair per lane, one fight effect
  and one dice effect each, no stats) are in
  `axiomancer-mechanics/docs/equipment.md`, with six rule pieces (below).
- **Where the lane pieces come from** (`EQUIPMENT_DROP_TUNING`, `Items/equipment-drop.ts`,
  the one table of rates and shop numbers): a won elite fight drops one the
  player does not carry, and that a quest does not pay in that same fight, at 25%,
  on top of its relic roll and never the whole reward; a loot cache's item bundle holds
  one at 33% (`rollCacheReward` with a `carrier`); the Breakwater's quests
  alternate relic, weapon, relic, armor, an equipment step paying the lane of the
  relic the step before paid; the village shop stocks two at 40 shillings. The
  grey pair never drops, and a lane piece goes to `/item-reward` as a relic does.
- **The Color Law** (`dieSatisfiesColorLaw`): a die powers a card when the
  card is `any`, the die is gold, or the colours match. A mismatch fizzles.
  Powering is all a die does: PAID numbers land as printed (scaled by stats)
  and statuses keep their printed turns, whatever legal die pays (D79).
- **Reserve:** at turn end one unspent die is banked (`RESERVE_MAX` = 2). A
  banked die gains a pip per phase, up to `RESERVE_PIP_CAP` = 2. Each pip
  adds `PIP_GUARD_BONUS` = 5 GUARD or `PIP_INTENSITY_BONUS` = 2 status
  intensity.
- **Momentum (the Surge meter):** using heart, body and mind dice in chain
  order (`MOMENTUM_CHAIN_ORDER`, `MOMENTUM_SURGE_LENGTH` = 3) grants a
  temporary gold die. At most `UPGRADEABLE_TABLE_CEILING` = 7 dice sit on the
  table; a grant past that becomes +1 Conviction. The die is a floating die,
  which the tray names GHOST.
- **The board's words** (Conviction, the BOON, MANA and MISS faces, BANKED,
  GHOST, the X die, the piles, the phase ledger, GLOBAL) are glossed from one
  source, `BOARD_GLOSSARY` in `axiomancer-mobile/state/combat/keywords.ts`.
  A player long-presses a die or taps the chip, pile, ledger or `IN PLAY`
  label to read its entry. A card's amount the face does not print reads
  `varies`, never a bare X (the X die is a different thing).

## The rule pieces

Six pieces bend one rule of the turn each (`EquipmentRule`; the rules are in
`Combat/iron/`). They are in no lane (`EQUIPMENT_LANE`), so they never drop
and count toward no lane. The four weapons carry the grey special (2
Conviction); the two armors change no die. A turn's once-a-turn flags clear
when the dice are rolled, and every rule that acts logs `iron-fired`. The
hand, scrap, Reserve and Surge numbers elsewhere on this page are the plain
rules.

- **Boat-Breaker's Hook** (`scrap-recall`): the first scrap of a turn made
  with a card in the discard puts the top of the discard in your hand. That
  scrap pays no Conviction and uses no paying scrap; it still counts as a
  scrap.
- **Collier's Rake** (`bank-two`): at turn end every unspent die is banked,
  special faces first, until the Reserve holds `RESERVE_MAX` = 2. No Reserve
  die gains a pip.
- **Climber's Irons** (`any-order-surge`): any three colours in any order
  surge. A colour already in the chain breaks it and builds nothing, and takes
  `BREAK_COST` = 1 Conviction if you have any. That loss is not spending.
- **Cradle Hammer** (`second-die`): your hand fills to 4
  (`SECOND_DIE_FEWER` = 1). Once a turn an Attack's PAID line with a DEAL
  takes a second die under the Color Law, and the card's DEAL lands again, at
  most `HAMMER_SECOND_DEAL_CAP` = 16 scaled by body, before GUARD. The rest of
  the line happens once; only the first die fires its special and moves the
  chain.
- **Wreck-Salvor's Harness** (`big-hand`): your hand fills to 6
  (`BIG_HAND_EXTRA` = 1; 5 with the Hammer). At turn end, before the bank,
  you lose `LEVY_PER_CARD` = 1 VITAE for each card held, never below
  `LEVY_FLOOR` = 1. It is VITAE lost, not damage taken or a SACRIFICE.
- **The Dark-Rule Habit** (`free-twice`): the first FREE line of an Attack or
  Skill each turn lands twice, its costs paid once. A rolled gold die showing a
  mana face is dead: it powers nothing, is not banked and cannot be
  OVERHEATed. The surge die and the coveted die are not rolled.

## A fight

- **The hand** is `COMBAT_HAND_SIZE` = 5. Unplayed cards stay; the hand
  refills to 5 each phase. The discard reshuffles when the draw pile empties.
  EXILED cards and Globals in play are out of the cycle.
- **The EXILE pile** shows on the board as an `EXILE` button beside the deck
  and discard counts, with how many cards it holds, and opens a list of them;
  it is hidden while the pile is empty. The read is `exiledCards`. Rummage's
  PAID line never returns a Curse from it: with only Curses there it does
  nothing.
- **Scrap:** discarding a card pays +1 Conviction, for the first
  `SCRAP_CONVICTION_CAP_PER_TURN` = 2 each turn, and nothing while the pool
  is full. A Curse cannot be scrapped.
- **Conviction** is capped at `CONVICTION_CAP` = 12. It is spent only on
  signatures, each at its own cost (`SignatureSkill.cost`,
  `Combat/combat.signature.ts`), one per worn signet relic: The Open Hand
  ◆4, Debt Forgiven ◆5, Owed in Blood ◆3, Settle Up ◆4, Eye of the Storm ◆6,
  Kindle the Gale ◆4, Thaw into Thunder ◆3, Lee Shore ◆5, Borrowed Light
  ◆3, Stand the Tide ◆4. A signature that would
  do nothing is refused with a reason the bar prints (Debt Forgiven and Owed in
  Blood while one is already armed); Settle Up never is, its HEAL always lands. The Elementalist's three are refused
  when the weather would not change (no INFERNO on you and no STORM; no INFERNO
  on the foe; no BLIZZARD). Lee Shore is refused with no GUARD to turn into
  THORNS and Stand the Tide while your GUARD is already held; Borrowed Light
  never is.
- **GUARD** prevents DEAL damage one for one, on either side, VULNERABLE's
  extra included. What is left fades at the start of its owner's next turn:
  yours after an UNBROKEN payout has met it and before that turn's Globals add
  any, unless a card keeps it (`guardFading`).
- **The program ledger** (`CombatEncounterState.program`) exists only when
  the deck holds a trial card: Globals in play with their turns left,
  EXILED cards, the turn's WAIVE and doubling, TETHER and LEECH on the foe,
  a death ward and a delayed HEAL. The board lists the Globals and shows
  LEECH and TETHER on the foe.
- **The enemy** plays an ordered deck, one card per threat phase, the last
  card repeating (`ENEMY_DECKS`, `Combat/combat.enemy-decks.ts`). Tier 2 and
  3 cards unlock at rounds `TIER2_DEFAULT_ROUND` = 3 and 6. The telegraph
  shows the intent (damage, debuff, buff, combo or pass) before the player
  acts.
- **The phase turn (D116).** A foe that declares `phases` (`Enemy.phases`,
  `Enemy/enemy-phases.ts`) does not use that deck. It plays the moves of its
  current phase as a fixed loop, in order, repeating. It changes phase at HP
  lines by tier: a normal at 30% (`PHASE_LINES`), an elite at 60% and 30%, a
  boss at 75%, 50% and 25%. At most one change happens per turn boundary, and
  each change plays that phase's DANGER move, once, and nowhere else. Its move
  numbers are authored at `PHASES_AUTHORED_LEVEL` (normal 2, elite 3) and
  scale with the foe's level the way damage does, and a move's line prints
  them scaled (`enemyMoveText`). A foe without `phases` keeps the deck path
  above.
- **The telegraph names a kind, not a number.** For a `phases` foe the
  intent is ATTACK, DEFEND, STATUS, DANGER or UNKNOWN, with the move's name
  and no damage, GUARD or stack number anywhere on the board. A DANGER move's
  name shows only once the foe is in the defeat ledger
  (`codex.defeatedEnemies`, written on a win, spared or finished); before that the
  DANGER icon shows with no name, and it stays unnamed when it fires.
- **Enemy words (D116).** A foe's move may carry the enemy words (GUARD,
  HEAL and SCOUR count as one, then BRITTLE, TANGLE, SEIZED, BARNACLE, SHOCK,
  UNBROKEN), and may land the player's own VULNERABLE and LEECH on you. Each is a field on
  `EnemyMove` with a counter its gloss names
  (`Enemy/enemy-keywords.ts`, resolved in `Combat/combat.enemy-words.ts` and
  `combat.enemy-words.resolve.ts`). They land after the move's hits.
  - **GUARD n** is the same GUARD as yours: it stops your DEALs before the
    foe's VITAE, VULNERABLE's extra included, and is gone at the start of its
    next turn. Counter: LEECH, INFERNO and STORM get past it.
  - **HEAL n** restores the foe's VITAE. Counter: burst.
  - **SCOUR n** strips n statuses off the foe, the last one too. Counter:
    lay more statuses than it can strip.
  - **BRITTLE n** cuts each GUARD you gain; it drops by 1 at the end of
    the foe's turn, not counting the turn that laid it.
    Counter: one big GUARD play.
  - **VULNERABLE** and **LEECH** land on you: more damage from the foe's next
    attacks, and a VITAE drain at your turn start that heals the foe. Counter:
    GUARD still blocks the larger hit; race the LEECH.
  - **TANGLE n**: your next n cards cannot use their FREE line. A FREE play is
    refused, each landed PAID play counts one card off, and what is left fades
    at the start of the foe's next turn. Counter: pay with dice. A count, not
    scaled with level.
  - **SEIZED** names one die (body, mind or heart): it does not roll on your
    next turn. Counter: a banked Reserve die is not on the tray, so it is not
    lost.
  - **BARNACLE** puts a Barnacle Curse in your hand (`barnacle`, outside the
    player library). It holds a slot and cannot be scrapped. Playing it is a
    SACRIFICE 15 (`BARNACLE_SACRIFICE`, `payOffBarnacle`): it goes to EXILE,
    takes no die and is not a card play, so neither TANGLE nor a curfew stops
    it. Short of VITAE it takes what is there and leaves 1. A body die spent
    on another card also knocks one off into EXILE, for nothing, one per such
    play. A DISCARD can throw it to your discard, where it can be drawn again.
    A count, not scaled with level.
  - **SHOCK n** (`debuff_shock`): every DEAL against the bearer deals n more,
    per hit, before VULNERABLE and unscaled by the foe's clock. It is one
    number: a new SHOCK adds to it, and it drops by 1 at the end of the
    opponent's turn (SHOCK the foe lays on you keeps its number through your
    next turn and the foe's next one). It works on either side, and only foes
    place it so far. Counter: GUARD still blocks the larger
    hit. A count, not scaled with level.
  - **UNBROKEN** is a clause on a GUARD move (`EnemyMove.unbroken`: hits, SHOCK
    or BARNACLE). If any of the GUARD is left when your turn ends (read at the
    start of the foe's turn, before that GUARD fades), the clause is held and pays at
    the start of your next turn, whether or not the foe got to act in between;
    broken GUARD pays nothing, and a partly broken GUARD pays in full. Its hits
    are DEALs: SHOCK adds to them, BLIZZARD cuts them, and the GUARD left from the foe's
    turn, then BARRIER, soak them. A foe dead before your turn starts pays
    nothing. Counter: break the GUARD.
  A foe-only counter (the Tithe-Collector's LEDGER, a hoard, the Beaconward's
  SIGNAL) is fight state
  on the pane, not a word. Every foe in the library but the Death Beholder
  carries at least one word.
- **The Act Boss tier** (`Enemy.actBoss`, beside `difficulty: 'boss'`): it
  fights as a boss and never asks for mercy (`canAskMercy`), and the node
  that stages it holds its onward road until it is won: the Lantern Deep's
  ruined city (`ld-16`, `holdRoadsUntilSettled`) keeps the deep stair
  (`ld-18`) shut. The Creditor carries it (see The foes). Its foe-only counter is
  **DEBT** (`enemyRiders.debt`, `debtOf`), on its pane from the first turn
  and always 0 at the fight's start. Its moves put a **Pledge** in your hand
  (`pledge`, outside the player library, not a Curse): FREE is GUARD 6 and
  DEAL 6 and DEBT +1; PAID takes any die and DEBT -1, never below 0; unplayed
  it holds its slot, and it can be scrapped. The DEBT riders
  (`combat.enemy-riders.ts`): +damage or +GUARD per DEBT, DEBT +1 per Pledge
  in hand, a hit per DEBT that then halves it, and a last DANGER that hits
  per DEBT or, at DEBT 0, leaves the foe VULNERABLE instead.
- **Escalation:** enemy damage rises `THREAT_ESCALATION_PER_ROUND` = 0.22 per
  round after `THREAT_ESCALATION_GRACE` = 1 round, up to
  `THREAT_ESCALATION_MAX` = ×2, and `THREAT_ESCALATION_BOSS_MULT` = 1.6×
  faster against a boss. A normal or elite foe that declares `phases` is
  exempt; the HP phases carry its ramp.
- **Live foes have scaled VITAE.** The app scales every live encounter's
  foe VITAE by the player's level when the fight starts
  (`liveEncounterHpMultiplier`, `Combat/live-encounter.ts`), a testing knob:
  ×1.5 at levels 1 to 3 (`EARLY_ENCOUNTER_ENEMY_HP_MULTIPLIER`,
  `EARLY_ENCOUNTER_MAX_LEVEL` = 3), so the opening fights end sooner, and the
  base ×2 (`LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER`) past them, the boss's fight
  among them. The prelude preview, the VITAE bar and the play log's
  `enemyHpMultiplier` read the same value. The engine's own fights use the
  authored VITAE. The pacing sim (`Combat/combat.pacing.sim.ts`) applies the
  same rule by its player's level; `npm run lane-pacing`, the Atlas and the
  Chapter 1 tuning table show the base ×2.
- **Ending:** the player wins when the foe's VITAE reaches 0, and only then. The
  player loses a fight at 0 VITAE or after round
  `ROUND_LIMIT` = 60. END shows the rounds left from round 45. A first loss does not end the run; the next one does (see Death under
  The world).

## VITAE and stats

- **VITAE is the one bar.** Player maximum: `PLAYER_VITAE_BASE` 50 + 12 ×
  body + 6 × mind + 6 × heart (`RESOURCE_MULTIPLIERS`,
  `Game/game-mechanics.constants.ts`): 170 at the starting 5/5/5.
- **Enemy VITAE:** round((30 + 8 × level) × the difficulty multiplier),
  `enemyVitae` (`Enemy/index.ts`), unless the enemy sets `vitae`.
- **Stats** are body, mind and heart. An effect scales by its family's stat:
  body for damage to the foe, mind for anything on the player, heart for
  anything on the foe (`effectFamily`, `Combat/stat-scaling.ts`).
- **S3 scaling** (`scaleAmount`): a one-shot amount is base × stat ÷ 5; a
  repeating amount is base × (stat + 5) ÷ 10. Durations do not scale. The
  result floors, minimum 1, no cap. `NEUTRAL_STAT` = 5. The card face
  prints the scaled number, worn stats counted, in the fight and on every
  screen outside it (`cardVMsFor`: the deck, the shop, the upgrade screen and
  every card offer).
- **Levels:** level 1 to 2 costs `EXPERIENCE_BASE` = 70 XP. Each later step
  costs the one before it times its band's growth (`EXPERIENCE_GROWTH`):
  10% more for the steps out of levels 2-20, 15% more out of 21-40, 20%
  more after 40, each rounded to a whole XP (`experienceToNext`,
  `Character/experience.ts`). Levels 5, 10 and 20 sit at 325, 950 and
  3,582 total; level 40 at 47,440. A level gives `STAT_POINTS_PER_LEVEL`
  = 1 stat point and does not refill VITAE (healing comes from rest and
  items). A kill gives level × `DEFAULT_XP_BY_DIFFICULTY` (simple 8, normal 16,
  elite 40, boss 160, unique 400; a fifth below the old table, T 2026-11-01).
  The Breakwater alone pays a share of the shared tables (`MAP_EXPERIENCE_SHARES`,
  `World/map-experience.ts`): normals and elites 0.45 and hazards 0.25 (a hazard gives
  `HAZARD_PUZZLE_REWARDS.xpPerLevel` = 10 x player level, half again on a full
  completion). The Saint Beneath's win pays in full, and every other map pays in full. So a
  full sim run meets the Saint at level 8 to 10
  (`docs/reports/sim/2026-12-24-chapter1-xp-cut.md`). A full Act 1 clear, counting fights
  only, ends at level 33, meeting the four doors at levels 8, 19, 26 and 30
  (`npm run act1-progression`). Level 50
  costs 229,326 XP in total, about 12 times what a full Act 1 clear's fights pay: a projection
  for Acts 2 and 3, which do not exist yet.
  How each door and fight measures at the level a full clear brings:
  `docs/reports/measured/latest.md` (a measurement, stamped with its commit).

## The foes

Thirty-two enemies (`EnemyLibrary`, `Enemy/enemy.library.ts`): Chapter 1's
foes, the cut ones that stay for the other regions, the Charcoal Wood's own
three (its two and its lord), the Beacon Crags' own three (its two and its lord), the Lantern Deep's own
three (its two and its lord, the Act Boss), and the Death Beholder, placed on no map.
Every one but the Death Beholder carries enemy words on its phase moves
(`ENEMY_KEYWORDS` lists eleven ids: GUARD, HEAL, SCOUR, BRITTLE, VULNERABLE, LEECH,
TANGLE, SEIZED, BARNACLE, SHOCK and UNBROKEN, see A fight; `enemyPhaseKeywords`
reads a foe's words back). The wandering pool draws the Chapter 1 normals;
elites and bosses are pinned per node. Past the Breakwater the pins are:
Charcoal Wood normals 10 and 11, elite 11, the Collier 21; Beacon Crags normals
12, elite 13, the Beaconward 27; Lantern Deep normals 13 and 14, elite 14, the
Creditor 31. A full clear (fights only) meets them at 19, 26 and 30, one or two
levels under each lord; their numbers were set against a player at the lord's level
(`World/MapEvents/content.ts`; measured in
`docs/reports/chapter2-4-enemies.md`). Some of them in detail:

- **Float-Eye:** level 1, normal, 38 VITAE. Out of Chapter 1 and its wandering
  pool; the Charcoal Wood, Beacon Crags and Lantern Deep still stage it.
- **Green Jelly:** level 5, a normal with HP phases (EN1g): it holds the
  next cards you play inside it, shows you your own face and throws your last
  status back. Placed on no Breakwater node since MV1d; an elite slot stages it at the elite
  tier until its own foe lands. Its second phase begins at 30% VITAE.
- **Wreck-Picker and Smokehouse Gutter:** level 6 normals with HP phases (EN1h), staged off
  the Breakwater since 321: the Gutter at the Charcoal Wood hamlet (`cw-10`, level 10) and the
  Wreck-Picker at the Lantern Deep (`ld-12`, level 14). The Wreck-Picker takes cards from your discard into its hoard
  (shown on its pane; its Hurl Flotsam and Hide in the Hoard grow with it, and its
  DANGER hands the cards back to your hand). The Gutter reads the INFERNO on it,
  mends and burns: its DANGER lights INFERNO on both sides.
- **The Tithe-Collector:** level 5, the sea cave's elite (EN1h), three phases (60%
  and 30% lines). Its LEDGER (on its pane) counts +1 for each card you scrap and each
  Conviction you spend; Audit reads it, Foreclose takes all your Conviction.
- **The Cave Choir:** level 5, an elite with three HP phases (EN1j), drawn
  at the sea cave (`bw-c1`). Its VERSE count (fight state on its pane, not
  a word) rises with each Hymn; Crescendo hits for it and its 30% DANGER,
  the Amen, spends it all, hitting and mending for each. Its Antiphon
  telegraphs UNKNOWN and answers your last turn. An elite node names one to
  three foes in `BW_ELITE_DRAWS` (`World/MapEvents/content.ts`); with several,
  the map's seeded pool roll draws one on arrival, with equal odds. The sea
  cave draws the Cave Choir, the Tithe-Collector or Saltwick Swarm, a third each.
- **Saltwick Swarm:** level 5, an elite with three HP phases (60% and 30% lines;
  MV1d), drawn at the sea cave. Many Stings (5 damage, 5 hits), Drift Apart
  (GUARD 8; UNBROKEN: SHOCK 1) and Static Bloom (SHOCK 2) make the loop: SHOCK
  adds to every hit, so Many Stings after a Static Bloom lands 35. Its DANGERs
  are Drown in Light (8 damage per card in your hand, then TANGLE 2) and The
  Whole Bloom (a hit of 4 per card in your discard, none with an empty discard).
  It is in no wandering pool.
- **The Wreckmaster:** level 8, the keep causeway's elite with the Tide-Gate
  (`bw-w5`), three HP phases (MV1d). Sabre and Pistol (38, +6 if you played 3+
  cards), Riposte (GUARD 10; UNBROKEN: DEAL 14 twice) and Press-Ganged (steals a
  banked die, or TANGLE 2). Reload Under Fire (TANGLE 3, 2 BARNACLE) at 60%;
  Take the Colours (takes up to 4 Conviction, GUARD 4 per point, BARNACLE 1) at 30%.
- **Quay-Crab, Coralback and Bilge-Stalker:** normals with two HP phases (the
  DANGER at 30%; MV1d), each with attack, defend and status moves of its own.
  The Quay-Crab: Pincer, Shell Up (UNBROKEN: BARNACLE), Grip (SEIZED on the body
  die), Clamp Down. The Coralback: Coral Spur, Crown Down, Polyp, Coral Grows Over
  (3 damage per Curse carried, or a BARNACLE with none). The Bilge-Stalker: Quick
  Claws, Into the Dark, Stagnant (BRITTLE 2), Drag Under (at most 2 cards next
  turn). The town's `bw-t2` is a Bilge-Stalker and `bw-t6` a Coralback, both level 5.
- **The Glass-Boy and the Wrecker:** level 7, elites with three HP phases
  (EN1k), drawn one per run at the lighthouse path (`bw-l4`). The
  Glass-Boy's lamp (fight state on its pane, LIT or DARK, not a word) starts
  Lit. While Dark every intent it shows reads UNKNOWN with no name and Glare is
  skipped. Its Shutter puts it Dark (in phase 2 every other time, relit the
  time between), its 60% DANGER Lure Light relights it, and its 30% DANGER The
  Lamp Goes Out leaves it Dark for the fight. The Wrecker's Bait telegraphs
  UNKNOWN and reads your GUARD as your turn ends: GUARD up and it takes GUARD,
  none and it hits. A BAIT chip stands on its pane while the Bait is next.
- **The Toll-Keeper and the Tide-Gate:** the Tide-Gate is a level 8 elite with three HP phases
  (EN1l), drawn 50/50 with the Wreckmaster at the keep causeway (`bw-w5`). The Toll-Keeper is
  a level 3 normal with two HP phases, staged at the Beacon Crags toll gate (`bc-10`, level 12).
  The Toll-Keeper's TOLL
  (fight state on its pane) rises 1 each foe turn and its Levy adds it to the
  hit; on your turn "Pay the toll (n)" pays it as a SACRIFICE equal to the
  TOLL through the card-program path (WAIVE, TETHER and the SACRIFICE Globals
  apply; refused when your VITAE is not above it), resets it to 0 and returns
  every card Distrain took. It is not a card play. The Tide-Gate's TIDE (0 to
  5) rises 1 each foe turn, 2 in its third phase, and at TIDE 0-1 the gate is
  VULNERABLE 25%; its two DANGERs set the TIDE to 5 and to 0.
- **The Tallyman and the Lampwright:** the Lantern Deep's own (spec 321). The
  Tallyman is a two-phase normal at the mushroom forest (`ld-11`): Chalk (5,
  +2 per Pledge in your hand), Advance (a Pledge into your hand) and Close the
  Book (GUARD 8; UNBROKEN: BARNACLE 1); at 30% Call It In hits 5 per Pledge you
  played this fight, FREE or PAID (the count stands on his pane). He keeps no
  DEBT. The Lampwright is a three-phase elite drawn per run against the Green
  Jelly at the central aqueduct (`ld-8`, `LD_ELITE_DRAWS`): Hammer (8), Quench
  (GUARD 12, hot: until his next turn each DEAL the GUARD soaks costs you 2
  VITAE, past your GUARD, and can kill you) and Stamp (SHOCK 2); Pour the
  Cradle (INFERNO 4 on both) at 60%, Number It (10, +3 per status on him: each
  affliction, his LEECH, INFERNO, BLIZZARD and STORM) at 30%.
- **The Rimed Climber:** the Beacon Crags' normal at the arch bridge (`bc-11`),
  two HP phases. Ice-Axe (7, +3 if you gained no GUARD this turn; GUARD a held
  GUARD carried in does not count), Rope Up (GUARD 8; UNBROKEN: SHOCK 1) and
  Whiteout (BRITTLE 2); its 30% DANGER, Fall Together, hits for a quarter of the
  VITAE it is missing, then it loses a tenth of its own (never the last).
- **The Lightless Brother:** the Beacon Crags' elite, drawn 50/50 against the
  Green Jelly at the ruined chapel (`bc-8`, `BC_ELITE_DRAWS`), three HP
  phases. Read a Name adds 1 to his NAMES (the Cave Choir's VERSE state, shown
  on his pane as Names), Vigil is GUARD 4 per NAME and Snuff hits 6, +2 per
  NAME, and SCOURs 1 when you have a status on him. His 60% DANGER, Put Down
  What You Carry, is TANGLE 3 and SEIZED on your heart die; his 30% DANGER, The
  Youngest Name Last, hits 4 per NAME, then the NAMES clear.
- **The Beaconward** (Silas Penhallow): the Beacon Crags' lord, the boss at
  the Stone Gate (`bc-15`), level 20 in the library (the door pins its own
  level), four HP phases on the boss lines and 181 VITAE at level 20. His **SIGNAL** (fight state on
  his pane, `enemyRiders.signal`, from 0) rises 1 at the start of his turn if
  you paid 3 or more dice on your turn before it (`SIGNAL_PAID_DICE`; each
  `die-spent` of a card play counts, FREE lines count nothing). Light the
  Beacon hits 6, +4 per SIGNAL; Watch the Stair is GUARD 11, UNBROKEN: SHOCK 1;
  Have You Seen Him telegraphs UNKNOWN and takes your newest banked Reserve
  die, or with none banked raises SIGNAL 1. His DANGERs: The Glass Turns
  (75%, SIGNAL +2 and SHOCK 2), Fire on the Stair (50%, 8 per SIGNAL, then
  SIGNAL clears) and He Lights It From His Piece (25%, INFERNO 4 on both);
  his last phase loops Light the Beacon twice, then Have You Seen Him.
- **The Night-Seller:** the Charcoal Wood's normal at the rock chapel (`cw-16`)
  and the east cave (`cw-19`), two HP phases. Rake the Clamp (6, +2 for every
  round past the third), Bank (GUARD 9; UNBROKEN: BARNACLE 1) and Sell the Night
  (INFERNO 2 on both sides); its 30% DANGER, The Morning Fee, hits 4 for every
  round so far, at most 24. A long fight costs more.
- **The Root-Wife:** the Charcoal Wood's elite, drawn 50/50 against the Green
  Jelly at the root graveyard (`cw-12`, `CW_ELITE_DRAWS`), three HP phases.
  Grasp (6; if it gets through your GUARD, SEIZED on your body die), Graft
  (GUARD 10; UNBROKEN: BARNACLE 1) and Bury (the top card of your discard is
  buried in her: the hoard's state, shown on her pane as Buried). Her 60%
  DANGER, Harvest, HEALs 5 per buried card and gives them back to your hand;
  her 30% DANGER, Felled for Fire, hits 4 per buried card and gives them back;
  her last loop adds Tend (HEAL 3 per buried card).
- **The Collier (Absalom Tarr):** the Charcoal Wood's lord at the Wayside Cross
  (`cw-17`, pinned at its door level), a boss with four HP phases (75%, 50% and
  25%) and 176 VITAE at level 8. His loop is Bank the Kiln (GUARD 15; UNBROKEN:
  BARNACLE 1), Rake (7, +4 if his GUARD held through your last turn) and Look (he
  takes VULNERABLE 50% for 1 turn; SEIZED on your mind die). His DANGERs are
  Smother (TANGLE 2, INFERNO 3 on both sides), Her Shoes on the Step (3 for each
  card in your discard; the third loop is Look, Rake, Rake) and Only the Looking
  (17, or 25 with no GUARD up; the last loop is Rake, Look, no more GUARD).
- **The Creditor (Obadiah Strand):** the Lantern Deep's lord and the Act Boss
  (`actBoss`) at the Ruined City (`ld-16`, pinned at its door level), four HP
  phases (75%, 50%, 25%) and 273 VITAE at level 8. DEBT opens at 0. His loop is
  Advance (a Pledge into your hand), Audit (30, +8 per DEBT) and The Books (GUARD 23,
  +11 per DEBT); the second adds Compound (DEBT +1 per Pledge in your hand). His
  DANGERs are Call the Note (15 per DEBT, then DEBT halves), Foreclose (takes every
  banked die, GUARD 15 per die; the third loop is Advance, Audit and Distrain, 23, +11
  per Pledge in your hand) and Every Lamp's Debt (60, +23 per DEBT; at DEBT 0 no
  hit, and he is VULNERABLE 50% for 2 turns; the last loop is Audit, Audit,
  Advance). The deep stair (`ld-18`) opens only once he is beaten.
- **The Death Beholder:** boss, 320 VITAE at level 8, three stages (at 75%,
  50% and 25% VITAE: the boss lines, so four phases). It holds no door now
  (the Saint Beneath holds the Breakwater's, the Collier the Wood's, the
  Beaconward the Crags', the Creditor the Deep's, each pinned at its own level in
  `World/MapEvents/content.ts`; `scaleEnemyToLevel` scales VITAE to the pin);
  the labyrinth's acts still name it. Its deck opens tier 2 on round 4 and tier 3 on round 7 (the
  default gates are 3 and 6) and its card weights sit at 0.8-1.15, so its
  damage steps up at rounds 7-8 and the fight runs about seven turns.
- **The Saint Beneath:** the Breakwater's door boss (`bw-k2`, pinned at level 8, `BW_DOOR_LEVEL`; the door asks for the keep key, never a player level),
  320 VITAE at level 8, no deck and no stages: four HP phases with the boss
  lines (75%, 50%, 25%), and the escalation clock still runs, as for every
  boss. Attack, defend and status are Communion (`COMMUNION`: 5 damage
  per Curse you carry, 8 at his level 8, or 3 BARNACLE with none), The Faithful Gather (HEAL 10, SCOUR 1) and
  Hear Me (SEIZED on the Heart and Mind dice). Its DANGERs, in order: Swell
  (3 BARNACLE, then TANGLE 1 per card in hand), Tithe of the Drowned (2
  BARNACLE, then 14 damage per card in hand, 23 at his level 8; both count the
  hand after their own BARNACLE) and Pull Under (32 damage, or 48 and HEAL 12
  under half VITAE).

## Relics and The Open Hand

- **Ten relics** (`relicLibrary`, `Items/relic.library.ts`), and a run
  starts with none: no relic is handed over at the first node (phase
  SG1). The Suppliant's Ring's signature is The Open Hand; old saves keep
  the ring they were given, and a save's copy of a relic takes the library's words on
  load (`refreshRelicText`). Blood Price's three (phase LR1d), all opening the
  `blood-price` lane while worn: the Crimson Circlet (the elite drop's; +5 Body,
  +20 max VITAE; Debt Forgiven), the Ruby Signet (a quest's; +5 Heart; Owed in
  Blood) and the Bleeding Signet (the elite drop's; +5 Mind; Settle Up: HEAL 5,
  then trigger the foe's LEECH: it loses that much VITAE now, you heal it,
  and its LEECH does not drop. The Elementalist's three (phase LR1e), opening
  the `elementalist` lane: the Signet (the elite drop's; +5 Heart, +20 max VITAE; Eye
  of the Storm), the Brooch (the elite drop's; +5 Mind; Kindle the Gale) and the Belt
  (the elite drop's; +5 Body; Thaw into Thunder). The Defender's three (phase DF1),
  opening the `defender` lane: the Thornback Signet (the elite drop's; +5
  Heart, +20 max VITAE; Lee Shore: THORNS equal to your GUARD), the Mirror
  Brooch (a quest's, paid by Chapter 1's step 3; +5 Mind; Borrowed Light: REFLECT 50%)
  and the Carapace Belt (the elite drop's, T 2026-12-03; +5 Body; Stand the Tide:
  your GUARD is not lost at the end of the foe's next turn). The Merciful's
  two quest relics (spec 115, MF1f; +5 Mind each, neither touches MERCY): the
  Brimming Locket (Brim Over ◆3: this turn, healing past your max VITAE becomes
  GUARD) and the Penitent's Brooch (Absolution ◆3: remove your debuffs, then HEAL
  2 for each). A worn relic's stat lines and signature are
  read from the library by id, so a saved copy takes the current ones; Heart,
  Body and Mind lines join the fighter's stats for each fight, `maxHp` folds
  onto `maxHealth`. The elite drop (`rollEliteRelicDrop`) draws from the
  eight elite-drop relics (every `relicSource: 'elite'` one: the Circlet, the
  Bleeding Signet, the Elementalist's Signet, Brooch and Belt, the Thornback
  Signet, the Carapace Belt and the Suppliant's Ring) the player does not carry and no quest pays
  in that same fight, unless the fight lists drops of its own; the dev menu's relic chips, which wear the relic while a
  position is free, hand over the rest; a relic
  carried unworn sits in the satchel's grid, which lists carried pieces only,
  its signature off until the player taps WEAR. A new run also wears the grey pair, the Opening Blade and
  the Bracing Coat (`createNewGameState`; a save made before them is not
  granted them). A character wears one weapon, one armor and up to three
  relics (`SLOT_CAPACITY.relic`); any relic fits any relic slot, a relic keeps
  the position it was worn in (taking one off leaves that position empty and
  moves no other, EQ3a), and the
  signature bar lists every signature the worn relics grant.
- **The Open Hand** (the Suppliant's Ring, ◆4) is MERCY 6 on the foe,
  printed after Heart scaling (`OPEN_HAND_MERCY`, `signatureText`, `Combat/combat.signature.ts`), on the MERCY rules above: it
  heals the foe, adds to its total, starts the 3-turn clock if none runs and bursts
  for twice the total, heart-scaled. It always casts when you can pay. The fight goes
  on.

## The world

- **Act 1 only:** Breakwater, Charcoal Wood, Beacon Crags, the Lantern
  Deep. Each region ends at its lord's door: the Saint Beneath, the Collier, the Beaconward, and the Creditor, the Act Boss, in the Lantern Deep. The Lantern Deep's deep stair
  (`ld-18`) and the Labyrinth vault door (`ld-15`) are sealed cutscenes.
  The Labyrinth and the other continents' maps are parked and unreachable.
- **Nodes** in play: encounter, hazard, rest, village (one per region, with
  the Anvil), loot-cache, cutscene, travel, quest (the Breakwater only) and
  the empty waypoint. Any node can also carry a scene in its slot: a
  cutscene that plays once a run, before the node's own event (the Charcoal
  Wood, Beacon Crags and Lantern Deep start nodes open on one, then are empty
  waypoints). The Breakwater has no cutscene node of its own: its 22 scenes
  play from node slots (`BW_NODE_SCENES`, `World/MapEvents/content.ts`). Act 1 has no
  NPCs; that plumbing is kept and tested with fixtures.
- **The Breakwater questline** (`World/breakwater-chapter.questline.ts`, phases
  BW1a, BW1e): one questline of four steps, each paying 20 XP (`STEP_XP`) and one reward.
  Step 1 (given by the windmill's cutscene) is to find the fishermen, turned in
  at their camp, and pays the Ruby Signet. Step 2 is to reach the lighthouse,
  paid on arrival: the keep key and a Blood Price weapon. Step 3 is to carry
  the key to the keep gate, and pays the Mirror Brooch and opens the gate.
  Step 4 is to beat the sea keep's master, turned in at the river bridge: a
  Defender armor, and it opens the bridge. The weapon and the armor are of the
  lane of the relic paid before. The quest names and log lines are T's; the
  four objective lines are still `[content]`.
- **The run log** (`GameState.runLog`, `Game/run-log.ts`) keeps this run's won
  fights, falls and finished errands, and the Chronicle lists them newest first.
  An errand is one questline step, written as it is paid (`settleQuestLog`): turned
  in, on arrival or on a won fight. So Chapter 1 leaves four.
- **Several quests at once** (`World/questline.ts`, phase MQ1a): any number
  of questlines run side by side, each reading only its own steps off the
  one quest log; a side quest is a one-step questline turned in at its own
  `turnInAt` node, which is then spent. One kill or hazard counts for every
  active objective that wants it. A step's **quest gates** (`gatesPast`) are
  roads past the node where it settles, seeded shut with the quest named and
  opened only when the step is completed (turned in, or paid on the fight),
  through the one settle seam. `questGateProblems` (`World/quest-gates.ts`)
  fails a map where roaming can walk around a gate. A step can also be
  **given from anywhere** (a dialogue choice's `giveQuestStep` effect, `giveQuestStep`:
  it counts from 0 and needs the step before it done, no quest node), **done
  on arrival** (`settle: 'on-arrival'`: entering its `reach` node completes and
  pays it, and that node then offers the next step as a turn-in node does),
  and can ask the player to **carry** an item (objective `carry`: met while
  the item is in the inventory, unmet when it leaves, one of it used up when
  the step completes). Built and proved on test fixtures only
  (`Game/fixtures/quest-chain*.fixture.ts`, phases MQ1a and MQ1b); the Breakwater
  declares no gates yet. On screen (phase MQ1c): the exploration screen carries
  a quest tracker (each active quest's name and next unmet objective with its
  count, three rows then `+n more`, a tap opens the memoir; none for an empty
  log). An eye on its corner lights lamps along the way to the first errand:
  the place its quest wants next (`questGoalNode`) and the fewest steps there
  over roads and passages, visited or not, up to a shut road (`wayTo`, both
  `World/quest-way.ts`). They change nothing and go out when the player arrives
  at another place. The eye glows after 12 s on the map without a tap on a
  place. On screen too: a tap on a node behind a shut road shows the road's reason and the
  quest holding it on the node confirm panel (no travel), and `/quest` shows
  an arrival-settled step's payout, a `carry` objective as `Bring: <item>`, and
  the nodes of any questline.
- **Currency:** shillings.
- **Death** (`Game/death.ts`, `resolveDeath`): the first time VITAE reaches 0
  in a fight or on a node hazard, the player is put back on the node they
  walked from (`MapState.arrivedFrom`) with 1 VITAE and `GameState.dying`
  set. The node they died on is open again, so it can be walked into and
  retried. A death while dying ends the run as a reset does: a fresh run and
  world, full VITAE, the character kept. `clearDying` takes
  dying off: the rest's heal choice and the village's paid rest clear it,
  and the upgrade choice does not. A player with no previous node comes back on the
  map's starting node. The store verb is `playerDied`. In the app a lost
  fight on the map calls it: a first death shows a full-screen return moment
  (`/death-return`) and then the map on the node walked from; a death while
  dying resets the run. A defeat inside the Labyrinth still resets the run.
  A lethal hazard crossing runs the same rule: the claim path calls
  `playerDied('hazard')` (`state/hazard/store-actions.ts`), so a first one
  returns the player and one while dying resets the run.
  While dying, the combat board shows a skull in place of the player's
  portrait (the footer-dock medallion and the pilgrim modal head); the
  character tab keeps the portrait. This is dying's visible effect so far; the
  rule is provisional and may gain others after playtests.
- **Rest** offers one choice (`World/RestChoice/`): heal
  `restHealFraction` = 25% of maximum VITAE, upgrade one card the player
  picks (free, no heal; the shared upgrade screen shows it before and after,
  beside a locked "???" slot). Card removal is the village's.
- **A night visitor** (`World/RestVisit/`) may come on a rest's heal or a
  village's paid rest, never on an upgrade. The night is taken at once with no
  heal; the app shows the visitor's line and three answers (CONTINUE RESTING,
  SURPRISE ATTACK, WAKE AND GREET) with no word of what they do, then what
  happened, a chip for each change. A visit cannot be backed out of and is
  saved until answered; a fight it starts opens after it, and walking away
  from that fight moves the player nowhere.
- **The village** (one per region, near its exit; `World/Village/`,
  `VILLAGE_TUNING`) is a hub of three counters. A paid rest heals 25% of
  maximum VITAE for 6 shillings, once per visit; it mends a hazard's scar
  first, so a scarred player at full VITAE may pay for it. The card shop offers three
  cards from the player's reward pool at 6 shillings each, seeded by the run
  and the node so a village offers the same three all run (each sells once a
  visit), and removes a card for 5, 10, 15 … shillings
  (`CARD_REMOVAL_PRICING`). Its equipment counter sells up to two lane
  weapons or armors the player does not carry, at 40 shillings; the harbour
  town adds the Wreck-Salvor's Harness and the Falls the Dark-Rule Habit
  (`IRON_ARMOR_NODES`, `Items/iron-trade.ts`). It buys nothing back. Every
  refusal (a short purse, rested this visit, the deck floor) is shown.
- **The Anvil** (the village's third counter; `ANVIL_VERB_PRICING`,
  `World/Blacksmith/blacksmith.engine.ts`): HONE turns a miss face to mana
  (3 shillings), TEMPER a mana face to special (5), SWAP changes a die's
  gear (8). This is the only way dice grow. Everything bought waits on one
  bill, a line for each die, one for the card, one for the iron (`billOf`);
  a line's cross takes back the last thing done on it
  (`undoBlacksmith`), and one button pays the bill and leaves
  (`settleBlacksmith`). Closing the game keeps an unpaid bill
  (`GameState.unpaidAnvil`): the run opens at the same smith, with the same
  work on it. It also upgrades one card a
  visit for 5 shillings (Phase UP1e), on the rest site's upgrade screen;
  refused when the purse is short or no card can take another upgrade. Four
  smiths also trade one weapon of their own for 40 shillings and a weapon
  handed over, one a visit (`Items/iron-trade.ts`), offered on the Anvil's
  screen on a tab of its own.
- **Items** are healing potions (`Items/consumable.library.ts`): Minor 10
  VITAE (15 below half), Healing 20 (30), Greater 50 (75).
- **Is X reachable in play?** `npm run roster-health -w axiomancer-mechanics`
  (`World/roster-health.ts`) lists dangling references and orphaned
  enemies, items, NPCs, dialogue nodes and quests.
- **The hazard minigame** (`World/Hazard/`): a ten-card deck
  (`hazardLiveDeck()`, `HAZARD_DECK` less its puzzle-only cards) and four dice rolled once; the player fills the route's meters with FORCE
  and ESCAPE cards for shillings or VITAE. A failure scars: maximum VITAE
  drops (`HAZARD_MAXHP_SCAR`) until the next rest, at a rest place or an
  inn (`mendHazardScar`).
- **The hazard puzzle demos** (`World/Hazard/puzzle/`, dev menu only): a
  hazard played as one fixed round with no roll, on the same cards and dice.
  A layout sets the hand, a reserve the DRAW cards pull from, the dice, a goal
  per route and optional stat unlocks. A puzzle has no bin: a hand card is
  staged or held, never discarded. A solver counts the distinct ways
  through (an outcome is the staged cards that change the result, the dice
  and the reserve left), and the library test holds each of the three demos
  (`HAZARD_PUZZLE_LIBRARY`) in its band (easy, medium, hard). A puzzle
  draws only from `HAZARD_PUZZLE_CARD_POOL`, the cards T approved from the
  card audit (`npm run puzzle:audit -w axiomancer-mechanics` writes
  `docs/reports/hazard-puzzle-card-audit.md`): no RE-CAST or dead card, and
  no two cards that play the same once salvage, rarity and weight are set
  aside (CLIFFRUNNER plays as SCRAMBLE). The validator refuses any other
  card; `HAZARD_DECK` and the live hazard keep every card. The pool also
  holds five puzzle-only cost cards (`puzzleOnly`; the live hazard never
  draws, offers or grants one): two Tolls, a cost on the free line that a die
  cancels (WAYFARER'S TITHE, purple, -2/-2 for DRAW 2, 0/0 powered; TURN THE
  STONES, red, -2 FORCE for a reroll, +2 FORCE and two rerolls powered), a
  Debt, a cost on both lines (PAWNED BREATH, purple, -2/-2 for a gold die, and
  DRAW 2 as well when powered), and two Overdrives, one meter for the other on
  both lines with a utility on each (BREAKNECK HAUL, red, 3 FORCE -1 ESCAPE and
  DRAW 1 free, 6 FORCE -3 ESCAPE and a blue die powered; HEADLONG DIVE, blue,
  the mirror: -1/3 and a reroll free, -3/7 and a red die powered). Every free
  line carries a utility, so no cost card plays as a plain number card.
  `npm run puzzle:report -w axiomancer-mechanics` prints, per demo and
  route, how many winning outcomes stage each card and which are required
  or unused (`hazardPuzzleCardReport`), and the solve's five difficulty
  features (`HazardPuzzleFeatures`): winning lines (the outcome count),
  opening share (the first placements, a card with its die left open or
  powered by one die kind, from which a win is still reachable), near misses
  (losing outcomes one short), shortest win (fewest moves) and draw
  dependence (the share of wins that stage a DRAW card). Calibration picks
  the one that tracks first-time solve times. Each route also prints its
  decision pressure (`hazardPuzzleDecisionPressure`): the optional cards
  (staged in some wins but not all), the required share, and how many first
  placements can still win and how many cannot. A route where every card is
  required is marked `forced` and one where every first placement still wins
  is marked `free`: findings, not failures. The library test fails, naming the
  cards, on a worse copy: a card no win stages in any demo that holds it, or
  one a pool card beats in every demo that holds it (at least as many
  winning outcomes everywhere, more in one: `hazardPuzzleDominatedCards`).
  `npm run puzzle:sim -w axiomancer-mechanics` (HP6a) plays every candidate
  on its graded route with two seeded bots, `random` and `noisy-greedy`
  (1000 plays each by default; `--plays N`), through the session's move
  functions and `hazardPuzzleLegalMoves`, the move generator the solver's
  walk shares. It ranks the candidates easiest first by the mean of the two
  win rates in `docs/reports/hazard-puzzle-curve.md`, with the solver's
  winning lines and first-play share beside the score. The seed is
  `HAZARD_PUZZLE_SIM.seed`; the curve is a rough measurement (D57), not a
  gated baseline.
  Card values are signed: a negative
  number is a cost, on either line or both, and a meter can go below 0. The
  engine also has two utilities only the cost cards carry: `gainDie` (temporary
  dice on apply) and `reroll` (dice turned to the layout's `rerollFaces`, in
  order, never rolled). Neither has a default: a card declares its counts
  unpowered and powered (and a `gainDie` card its colour). A card with a
  cost on its powered line also carries a `poweredEffect`, a second utility
  that fires after its `effect` when a die powers it. `validateHazardCardDef`
  checks these rules and a puzzle refuses a card that fails them. Neither
  utility has a keyword yet. The dev menu's
  HAZARD PUZZLES and the Breakwater's hazard nodes play them on one puzzle
  board, under a per-band clock: the goal is a road, with a step for each
  FORCE and a lamp for each ESCAPE, and each card has a free half and a half
  that takes a die. A first touch on a half shows what it would do, a second
  plays it with a die picked for the player (its own colour, else yellow), and
  a touch on a played card takes it back unless it drew, turned or gained
  something. On CONFIRM he walks the road as far as it was built: to the light,
  or to where the steps end or the first dark lamp. The outcome pays XP,
  a modest consumable and a region material; full completion adds the purse,
  and falling short costs VITAE. The Breakwater's seven hazard nodes play one
  puzzle each (`BREAKWATER_HAZARD_PUZZLES`, picked from the middle third of
  the curve, harder along the story route): entering one opens that
  candidate's board on its graded route, with no route choice, and the claim
  applies the outcome. Every other Act 1 hazard (Charcoal Wood, Beacon Crags,
  Lantern Deep) still runs the three-round board.

## Boots

A run tracks one worn pair (`GameState.boots`, `World/boots.ts`); it starts in
the penitent's own, which do nothing. Boots are not equipment: they are never
carried or dropped, count toward no lane set and change no fight. Taking the
pair standing on the current node leaves the worn pair there (`swapBoots`), so
going back changes again. A once-a-map use is spent per pair and map, and
swapping does not refill it. Every new run drops the record; a save without it
wears its own boots.

The nine pairs are data (`BOOTS_PAIRS`). All nine are `laid`: seven stand on
a node, and the Gambler's and Lamplighter's come from a night visitor. The
rules of eight are built (`World/boots-stops.ts`,
`World/boots-road.ts`, `World/boots-trades.ts`):

- **Pass Boots.** Once a map a failed hazard costs nothing: on the three-round
  board a `failure` loses its route penalty and consequences (VITAE, scar,
  CRACK), and on a puzzle a short resolve loses no VITAE and takes no scar.
  While worn a puzzle pays no XP (the three-round board pays none anyway). A
  quest a hazard completes still pays.
- **Warden's Boots.** Once a map a used camp opens again as a whole rest
  (`restByWardenBoots`). Each use costs one won fight its wage, spared or
  felled, even after the boots come off (`boots.unpaidWins`); a spared foe's
  Spare roll then pays no shillings either.
- **Patron's Boots.** With `PATRON_BOOTS_FEE` in the purse a cache offers both
  its sides for that fee beside the usual two; short of it, one.
- **Sea Boots:** once a map, `walkPast` answers a normal fight's arrival
  without a retreat (never an elite, a lord or a node that holds its road). It
  pays nothing and can be fought by walking back in; the next camp offers no
  upgrade. The fight reveal offers it, asked first.
- **Shepherd's Boots:** the map shows every stop's kind, the fight reveal names
  the foe UNKNOWN, and every intent reads UNKNOWN. The fight's own board names
  the foe.
- **Gambler's:** once a map, a normal fight's three cards are thrown back for
  two new ones. The use and the new offer are saved together.
- **Lamplighter's:** a cache names both its offers before the choice and pays
  half its shillings, rounded down.
- **Carrier's:** at a camp, the last village's card shop and equipment counter
  (`GameState.lastVillage`), each price 2 shillings more. No rest, Anvil or
  card removal; nothing with no village entered this run.

The Quiet Boots are read by `rollRestVisit` (`isWearingBoots(host, 'quiet')`):
while worn, no night visitor comes, good or bad.

## What the game does not have

These were deleted in the revamp. They are not parked and do not come back
without a ruling from T.

- No stances, no hidden read, no rock-paper-scissors check.
- No preset decks and no deck draft. Every run starts with the grey deck.
- No card pricing or power budget. The only prices are the village's
  counters and the Anvil. The trial cards keep their printed numbers, untuned.
- No themes or synergy. The only reward steering is the elite reward's one
  card from the deck's lanes (UP1f).
- No enemy keywords beyond the enemy words and the player's VULNERABLE
  and LEECH landing on you (see A fight), and no summons.
- No alternate wins: no befriending, no Exploit, no RELENT, no CONDEMN, no capitulation. Emptying VITAE is the only win.
- No alignment, GRACE or faction reputation.
- No bonus for paying with the card's own colour: the die powers the card
  and adds nothing (D79). The gold die stays wild.
- No die growth beyond the Anvil (D20, parked). The rest site and the Anvil
  grant card upgrades (Phases UP1d, UP1e), and so does an elite win (UP1f); the upgrade law (Phase UP1b, `Cards/card-upgrades.ts`):
  rarity limits upgrades (common 1, uncommon 2, rare 3) as `<id>+`, `++`,
  `+++`; each raises payoffs (Blood Price programs through `programAt`) and
  never a cost; `REPLACE_CARD` swaps one owned copy. Scarred Resolve prints no
  number to raise, so no smith, rest or reward offers it one
  (`Card.noUpgradeOffer`). Blood for Blood, a
  rare named by hand, takes three (its FREE DEAL grows; PAID's X cap rises and the
  third is 4X: the one cost an upgrade grows, by T's ruling).
- No gated balance baseline (D57). A balance question reads
  `docs/reports/measured/latest.md` and names its stamp; what it does not
  cover gets "not measured".

## Where this comes from

The revamp ([`plan/revamp/README.md`](../plan/revamp/README.md)) and its
decisions (`plan/2026-09-25-refactor-strategy.decisions.md`, D46-D80).
Where this page and the code disagree, the code is right and this page is
a bug.
