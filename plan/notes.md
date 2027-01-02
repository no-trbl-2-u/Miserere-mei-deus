- A whole road takes 2.4 seconds to walk and he stands 0.9 before the result; a shorter one takes its share. With reduced motion he only stands.
- The words of the sign live in `hazard-puzzle.copy.ts`, so this PR waits for T.
- The hand gallery (`/devart/roads?hand=`) walks after CONFIRM too, with no result panel.

- The three rules lines are the plan's drafts, word for word. New words, so this PR waits for T.
- The old foot line about time running out stays in `hazard-rules.copy.ts` until 341.9 takes the old puzzle board out.

- `HazardPuzzleBoard` holds the clock, the touches, the walk and the result; the node board and the dev menu each own their session and mount it.
- The dev menu's move log still records the session's own moves; a touch's stage, die and apply share one time.
- `scripts/lib/hazard-meadow-line.json` is the winning line the browser walk plays, checked against the engine by a test.
- A removed line of rules copy, so this PR waits for T.

- The fit is computed from `ABOVE_PLAY` (311), an estimate of the header, meters and tray heights, not a device measurement; a real 360 by 740 and 390 by 844 screenshot with four staged cards would settle it.
- The strip shrinks before the hint does; the hint drops from two lines to one only when the strip alone cannot make room.

- `components/icons/set-signs.ts` is now `lane-signs.ts`: `LANE_SIGNS` and `laneSign(laneId)`. The five drafts are drawn paths in `lane-sign-drafts.ts`, no library's art; a picked sign changes its row in `LANE_SIGNS`.
- `cardLane(cardId)` in `lane-set.engine.ts` finds a card's lane; `LaneSeal` takes `laneId`, `size`, and an optional `label` (what a hold and a screen reader say), `onPress` and `style`. The held words grow to the left from the seal and are not kept on the screen, so long words on the first offer tile need a look (344.10).
- Defaults taken: in the deck the seal stands on the opened card's face and not on the closed row, as the deck's picture shows no seal on a row. A cache's won card wears one too, as a reward. The shop's peeking neighbours, the offer's full-size preview and the upgrade pickers have none. The name shows only while the finger is held.
- The look-alike test compares ink at 12 points, the satchel cell's sign and the smallest drawn; two signs closer than 0.3 of the lighter one's ink fail. The closest pair of the drafts, the drop and the flame, measures 0.40.

Defaults taken: the sheet covers the page down to the dock; the arch shows "from N" in place of the old "+N"; the browser fit check (`npm run e2e:levelup`) is not wired into CI. The smoke route taps `ascend-strip`, which 342.5 replaces, so it must change that route's `tapTestId`.

- The reopened card pick (`/card-reward`) moves from the vellum panel to the victory screen's dark ground, as the chunk's Owns line asks. The quest's card pick (`app/quest/index.tsx`) keeps the vellum.
- While the removal list is open, KEEP THEM ALL stands in LEAVE THE SHOP's place, and REMOVE A CARD and the CARDS / GEAR button are away. No new words: REMOVE A CARD heads the list.
- The list and the wares each open at their top.
- The foot clears the phone's own bottom bar by 12 points on the card pick and on the village counters. CONTINUE on the victory and defeat screens still sits 20 points up whatever the bar is; not in this chunk.
- `/devvictory?elite=1&line=long&levelled=1` draws the longest victory page. `npm run e2e:fixture` measures all three screens at 360 by 740 and 390 by 844.

- A won fight that pays an errand now logs the fight first, then the errand.
- Finishing a chest, a rest or a hazard passes the run log through with the quests, so an errand paid there is kept.

- Seventeen named places keep their plates and every other place its region's default (spec 343, accepted at merge). No layout file changed.

- `resolveCardTap` decides a tap; `stageFromHand` in `CombatBoard.tsx` is the one path for a drop and a second tap. `onBoardTouch` lays the card down on a touch off the hand.
- The standing card keeps its height and its neighbours sink `STAND_RISE`, so its FREE pill covers no die.
- `aria-selected` marks the standing card; `accessibilityState` does not reach the web page.

- Both lines are the spec's drafts; T approves them by merging.

- The lettering's credit reads "the launch screen lettering in Uncial Antiqua", new words for T to confirm.
- Two calls stay on the audit row: the fight sounds that overlap, and the Relics total that went from 0/6 to 0/10.

- The bill's new words are drafts, listed in the pull request for T.
- The iron's price is paid by the trade itself, so `SettleBlacksmithResult.spent` still leaves it out.
- With no work on the bill, leaving writes nothing on the player.

Defaults taken: seated portraits are the Biwa Priest and the Hooded Pilgrim, flying ones the Bard, the Elf Fighter, the Air Elemental Lord, the Haniel and the Fairy, and the other eight stand. The brass looks F-01, F-02, F-03 and F-05 are retired and their ids kept, as T-01 is. The browser fit check (`npm run e2e:levelup`) now covers this screen and runs in CI.

- The new lines are drafts, listed in the pull request for T.
- Holding END opens the round 60 line at any round; the number and the running glass show only from round 45.
- `ROUND_LIMIT` is now exported by the engine, so the screen never keeps its own 60.

- `struckDiscard` finds the word to strike in the paid line; `cardTagText` gives the tag. The drag ghost wears both.

- The gift's caption keeps the words the "Mercy pays:" line printed ("+15 shillings", "Blow becomes Blow+"); only the label went.
- The shillings' heap is the foot of the falling coins' painting, framed; the face-down card and its burn are drawn in code.
- A spared elite's card says "What you left", the spec's default; T edits the new words on the PR.
- A gifted card prints its numbers with worn gear counted, as a fight would.
- `/devspare?gift=` stands up each gift; `combat-round-e2e` measures all six at 360 by 740 and 390 by 844 on the longest page.
- The `spared-end` picture has no baseline until CI stamps one.

- What a held face says comes from `BOARD_GLOSSARY` and `specialFaceText`, so the anvil no longer names a Conviction payload.
- The bench's fit is computed by `benchLayout`, and the act 1 walk measures it in a browser at 390 by 844 and 360 by 740, with an empty bill and with work on each die.
- The new words are drafts, listed in the pull request for T.

- `cardStuck(card, dice)` gives the reason or null, and `resolveCardDrop` answers `stand` for it. `refuse` is gone.
- iOS draws no grayscale filter here, so `GreyCard` lays a dark wash there.
- "Tangled: needs a die" was not built: a grey-stance card takes any die, so it is never tangled.

- `DiceShelf` draws the board and nothing else; a picture replaces it there. `shelfRows` sets the gap and the second row.
- `dieFallsThrough` is true for a MISS alone. `RollingDie` draws the falling cube over the real die, whose box, label and hold never change.

- The new lines are drafts, listed in the pull request for T.
- The slip names a move only when it is a DANGER already seen. Numbers held behind a WARD stay in the chip's own popup.

- The upgrade line names every stat that hides the change, with worn gear counted: "The same for now, at HEART 1 and MIND 1". When any printed number moves, the change line stays alone.
- The victory screen's offer reads the saved player through `cardVMsFor`; the fight's copy already holds the worn stats and would count them twice.
- 27 upgrades change only the card's name at every stat (such as `bp-e-02d`, `df-m-06b`, `mc-e-04b`): the AUDIT row on Scarred Resolve is one of a class. No stat hides them, so the picker stays silent, as it did.

- The new lines are drafts, listed in the pull request for T.
- A hold is 1000 ms in all; a press under 200 ms is a tap. The length is a guess for the phone try.
- The play log's `ui-signature-refused` now means a hold on a refused skill.

- The new lines are drafts, listed in the pull request for T.
- `scrapOffer` says what a scrap would get, and the discard pays by it. With a full pool a scrap now logs +0; it logged +1 before, though the total was capped.

- `laneCardCount(laneId, cardIds)` is the engine's count: every copy, an upgraded card as its base. `heldLane(cardId, deck)` in `lane-set.engine.ts` gives an offer's lane, count and words. `CombatRewardsOverlay` and `VictoryScreen` take a required `deck`, so a new screen with an offer cannot leave the number out.
- A cache's TAKE puts the card in the deck before the screen shows it, so its number is the deck less that one copy.
- The held words stay on the screen: the offer works out where each seal stands and moves the words right by what they would lose at the left edge. `LaneSeal` takes the move as `wordsShift`.
- Defaults taken: the shop's card has a seal and no number, since A19 names four screens and the shop is not one. In a cache the number stands on the seal's right, off the card, because on the left it would lie over the card's rules line. The tile's spoken label keeps the lane's name and adds the count as its own sentence. A 0 is drawn a shade dimmer, as in the picture. The held words with a number use the count face.
- The seal now has an elevation, so Android draws it and its words over the card's face. Not seen on a phone.

- The row's words live in `deck.engine.ts` (`NO_DIE_HEAD`, `WITH_DIE_HEAD`), as the deck's words do today. A row grows as far as its line needs: by an estimate at 390 wide, a little over half of the lines take one or two rows and the longest (Globals) six, because no word is cut and the card text is unchanged.
- Defaults taken: a card whose two lines are the same (low stats round some of them together) says it once, under "No die", with no die drawn. The opened card keeps both of its lines and today's labels, "◇ No die" and "◆ +Die"; the picture's "Any die" there is not built. The heads stand over every group, as the spec says, though the picture draws them once.
- The starters' free lines print DEAL in capitals on the deck, to match the paid line beside them. The row's screen-reader sentence says both columns.
- A21 is held in jest by the words' widths in the font file, and in the browser by case D of `scripts/fixture-e2e.mjs`, which opens the new `deck-full` fixture at 390 and 360. `test-utils/fontAdvance.ts` is the font guard's own reader, moved out so both use it.

- The spec puts the field beside a saved village visit, but no village visit is saved. The bill is its own optional field, `GameState.unpaidAnvil`, with the village's node, and the reload opens the village again and then its smith.
- A reopened visit does each saved work again through its own verb, so work the purse or the dice no longer allow is left off.
- The save version does not move.

- The scroll bar over the definitions is always drawn on Android; iOS shows it while a list moves.
- The hazard's opened card keeps the 112 point cap, as the spec says.

- Upgrades follow the magnitude step from 5: 7, then 10.

- Defaults: seeds 1-300; "one retry" is the run's own second-death rule; baseline bcd114f9.
- A fifth row, the elementalist with its signet, was added: the plain row barely sees that lane.

- Defaults: the whole Deck row turns bone, not only its thumbnail; a Curse's PAID glyphs and rarity word print in ink; the `CURSE · NO SCRAP` tag and the FREE pill keep their own dark grounds.

- A foe's "INFERNO n on both sides" lands the printed n on each side, so you burn for all of it.
- INFERNO 3 "on you" is a cost: an upgrade does not grow it.
- Laying INFERNO on yourself still counts as laying INFERNO for the Flame Guard, so Burn Together PAID pays it twice.
- INFERNO laid after the Float-Eye's Shut Lid lands with 1 more, by the spec's "no timer" rule.
- The Collier's numbers stand; his grey-band test allows 1 point under the floor until T rules.

- Defaults: SHOCK on you drops at the end of the foe's turn only if you carried it into that turn, so SHOCK 2 adds 2 then 1.
- "The next status lasts 1 turn longer" adds 1 to LEECH, SHOCK, BLIZZARD or STORM (the last two added at the lead's word).
- No load-time cleanup: a save holds no fight, so neither old shape is ever stored.
- A foe's Unravel rider kind is now leech-damage: 4 damage per LEECH on you.

- Its id is `el-e-11n`; its rank is 3 (Uncommon), from `rankForCard`, so it takes two upgrades.
- Each upgrade adds 1 to the INFERNO on both lines (12, 13, 14); the SACRIFICE stays 10.
- The Spell law's baseline is recorded as INFERNO 8; T's 12 is past its floor of 11.
- It is not in T's 20-card test deck.

- A play that names no card has one picked at random, as before; the app runs on this until 346.9.
- "DISCARD your hand" (Shed the Shell) takes a Barnacle too, and counts it.
- A bot throws the card with the cheapest FREE line; a Barnacle is worth nothing, so it goes first on a tie.
- Rummage can return a Barnacle from EXILE until 346.10 skips Curses.
- A hand card whose PAID line would lose its last row prints smaller, 8 px at least, when that shows it whole; the rest wait for T's layout call.

- The hand's own cards rise from the fan into rows under the card being paid for; cards shrink into more rows as the hand grows, so none overlaps.
- It opens at APPLY (or END on a staged card), with the die still on the card. Taking it back returns the card and its die.
- Take-back during END stops END; cards already played stay played.
- On a 375x667 screen "Take it back" stands beside the card, since there is no room above it.

- Defaults: the list shows one opened card per copy, oldest first; it closes by the cross or the backdrop; the only new words are EXILE and the count.

- A18 is not fully met. MERCY prints no turn count (a second MERCY keeps the clock, so a count on the card would be false) and Lacquer the Plate keeps "REFLECT 15%" (the Global card rule rejects a duration).

- Debt Forgiven and Owed in Blood are drops that carry the HEAL and LEECH glyphs where the number stands, after a blind read could not tell them apart by colour.
- WAIVE uses the drop, not the padlock; the longer-status badge uses the hourglass.

- Pass: "failed" is a failure tier on the three-round board, a short resolve on a puzzle. A forgiven failure also adds no CRACK. A quest a hazard completes still pays its XP. The use is automatic.
- Warden: a spared win is a won fight, so its wage is forfeit too; each use owes one wage, kept after the boots come off.
- Patron: both offers is a third button beside the two single takes, so the fee can be declined.
- No pair is laid. 347.5 adds the Warden's way in (`restByWardenBoots` has no button yet).

Defaults taken in the build:
- A theme also holds a "refused" fill and ink, and a quiet ink, each an opaque colour measured at 4.5:1, so no slate word fades by opacity.
- Pale stone's light is a plain grey wash: the spec gives its map as grey and names no colour for its paintings.
- In Old colors every kind of map node has its own marker; five hues the art branch had no cut of were made with the same recolour script.
- The switch is honoured only with dev tools on, so a player's build cannot turn it on.

Defaults taken under the loop:
- TRAVEL HERE is the gold yes block; the resting-map gold test covers goal, hero ring, errand eye and lamps, and the current tab.
- Hazard and warning words use the words ink, not red, which fails contrast on stone.
- A selected node is ringed in the ground ink, not gold.
- Built on the 349.2 branch before PR #2622 merged; main has since been merged in.
- The boots ask and finding, the chapel step, the tap toast, the event badge and the recentre button are dressed too.

- The stone frame on a hazard card is `SlateRim` (`components/hazard/slate.tsx`): the card piece's outer edge drawn behind the card; 349.12 can fold it with the combat card's frame.
- A clear or a perfect run wears the title ink in slate, not gold.
- CONFIRM is the gold block once the goal is reached, and stone until then.
- The dev-menu puzzle list, log and strip are not dressed: no player sees them.
