# UX
| sev | screen | expected | happened | shot | fix |
|---|---|---|---|---|---|
| 2 | combat | enemy intent shows a number | top-right icon shows only a sword/shield/skull; hold and tap add nothing | shots/019-fight1-turn3-intent.webp | show damage number, tap to explain |
| 2 | combat | which colour a card wants and what each die colour means is stated | learned by trial (red=BODY, blue=MIND, purple=HEART, gold=WILD) | shots/017-fight1-die-staged.webp | label dice on first fight |
| 2 | combat | dragging from a card picks that card | heavily overlapped hand; drags often picked a neighbour | shots/029-reward-fight2.webp (GUESS: web driver may differ from touch) | wider fan or tap-to-lift |
| 3 | combat | a turn with usable dice | several turns with all dice blank or no match; nothing to decide but END | shots/037-problem-no-usable-dice.webp | reroll or fewer blank faces |
| 2 | reward | something for my family | 4 rewards in a row offered only "Merciful" | shots/041-reward-fight4-levelup.webp | show the other families or say when they appear |
| 2 | level-up (390x844) | COMMIT visible | COMMIT is below the fold, no scroll cue; only +/- and reset visible | shots/044-bug-ascend-commit-invisible.webp | pin COMMIT |
| 3 | level-up | what HEART / BODY / MIND do is stated | no description, tap on a stat shows nothing | shots/043-ascend-open.webp | one line per stat |
| 3 | hazard | learn the rules before the clock runs | 60-second timer on first hazard; new layout (two meters, APPLY, die reserve) with no practice; timed out at 38 percent | shots/072, 073, 074 | untimed first hazard |
| 3 | hazard | dragging a die on a card says why it is refused | die drag did nothing, no message; tapping a staged card pulled it back out. Web driver drag, so touch may differ (GUESS) | shots/073-hazard-timer-running.webp | state matching colour, show refusal |
| 3 | map | a way back without stepping node by node; taps give feedback | walking from the lighthouse to the quay took about 15 single taps; taps on non-adjacent nodes do nothing and say nothing; no fast travel seen; no marker for where the quest goes | shots/091, 095, 096 | tap a cleared node to travel; show quest marker; say why a node is closed |
| 3 | hazard (The wreck) | powered cards and die drag learnable inside 60s | die needs a drag onto the card (tap die + APPLY did nothing for me); play area holds 4 cards, a bad card staged cannot be tapped out; fell short at 37 percent | shots/099, 100 | state the gesture; allow unstaging; longer first timer |
| 2 | combat | a staged card can be taken back | dragging it down did not work; only the small circle at the card's top right did (learned late) | shots/019, bug shot | label it, support drag back |
| 2 | map | hold a node shows its type (good) | only found by accident; nothing says it | - | show icons/labels on unvisited nodes |
| 3 | hazard (River meadow) | a die on a matching card applies | four drag/tap attempts left READY 2 unchanged; APPLY under a card stayed pressed-looking with no effect (web driver drag; may differ on touch, GUESS) | shots/110 | clear feedback when a die is refused |
| 3 | hazard | score reflects cards played | Manor Road ended "0% of the goal" with four cards locked in; penalty faces cancel; no way to see which staged card subtracts, locked cards cannot be removed | shots/112 | show per-card signed contribution, allow unlock |
| 2 | treasure cache "Take a card" | see the card, then accept or leave | card is granted on tap, one fixed Merciful card, no skip | shots/138 | offer Take / Leave |
| 3 | combat mercy | understand what peace/mercy does before using | playing a Mercy card healed the foe, then a burst took 90+ HP off with no explanation on screen | shots/150, 152 | show the mercy countdown and the burst amount |

## What delighted me
- Place narration and foe death lines (e.g. moored hulk, the keep gate serjeant).
- Map art and per-place pictures.
- Rest choice (sleep or work a card) reads at once.
