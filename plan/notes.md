- 2026-12-23 · 134.7 · T's pick: "ship the Ledger layout". Defaults taken: the list opens with every row closed; Android back keeps the tab navigator's behaviour and does not close an open row; `RarityMark.tsx` had no user before this chunk and is left in place.

- The DRAFT mark for names and item text is in `axiomancer-mechanics/docs/equipment.md`: `Items/` is under the comment ratchet, so the library takes no comment.
- The once-a-turn flags and the unpaid-scrap count are cleared by one shared helper, `Combat/iron/worn.ts`, so no rule file has to.

- The search never takes a lord's VITAE under half of his first number, so he stays a lord's fight.

- A foe that counts spent Conviction reads the drop between two states, so a broken chain's cost is taken off it through `ironConvictionForfeited`.
- `iron.chain` holds the colours under the live Surge chain; `momentumV2` still says whether a chain is live.

- `resolveCombatPhase` resolves the threat without `endTurn`, so like the dice bank, the Harness levy is not paid on that batch path. The app and the sim's play phase call `endTurn`.
- The levy opens no program ledger: a fight with none counts damage taken nowhere either.

- The board asks `secondDieOffer(state, uid, secondDieId, firstDieId, x)` and passes the second die as the seventh argument of `playCombatCard`.
- A gold die the Habit leaves dead is written as a rolled miss, with `deadened: true` to say why.

- For 327.6: seed the Anvil with `ironOfferFor(player, nodeId)` as `createBlacksmithSession`'s sixth argument. At claim call `applyIronTrade(player, outcome.ironTrade)` before taking `outcome.spent`: the swap charges its own price, so `spent` leaves it out.

- The witness adds the Hammer's second die whenever it adds a DEAL, and trades with the Hook only when the top of the discard ranks higher. The other seven policies share the same steps, so no policy plays a piece differently.
- The Rake and the Harness need no step of their own: `endTurn` applies them.
- To count firings, read `iron-fired` off `state.log`. `runOneEncounter` does not return the log, so a report drives `playSimPhase`, `resolveThreatPhase` and `chooseMercyCheck` itself, or the run result grows a field.

- `CombatDieVM.deadened` marks the die the Habit kills; the tray draws a gold bar and DEAD under it. The long-press still opens the MISS gloss (`state/combat/keywords.ts` was closed to this chunk).
- Under the Irons `CombatMomentumV2VM` has `next: null` and the advancing colours in `anyOf`, read from `ironSurgeReading`.
- The gear chips are still hidden (`SHOW_COMBAT_GEAR` false), so the `iron-fired` chip light shows only once they are mounted again.

- `docs/reports/measured/smiths-iron.md`: the Cradle Hammer is over its single-play limit (blood-price and defender at body); the other five are inside. T's to tune.
- A side run with the witness never adding the second die kept both decks under the single-play limit and won no more door fights than with it: the over comes from the second landing, and the weaker win rates from the rest of the swap.

- The board asks `secondDieOffer` through a `secondDie` prop the panel gives only while `vm.takesSecondDie`; `playCombatCard` gets the die as its 7th argument.
- One second die is staged at a time across the board, since the use is once a turn.
- END states no VITAE loss, so it does not name the Harness's turn-end levy; that readout is still only the dead-tray line.

- Blind read (9 Sonnet readers, 3 rounds, HTML replica of the shipped geometry, not the component): round 1 mean 3.50 with two weak cards; the TWO HEXAGONS glossary entry was reworded, rounds 2 and 3 mean 3.94, no confident wrong reading. Weakest: Bristling Blow 3.0, Purifying Light 3.67. A real `verify:visual` screenshot read stays worth doing.
- Defaults: hex 30 pt wide, 2 pt gap, 13 pt text (10 pt past two characters); the glossary, not the hexagons, was the one redraw.
- Bristling Blow has one boxed PAID pill but two hexes (its second amount is the unwritten once of "your THORNS"), so the BOXED NUMBER entry's "a boxed PAID amount is one the FREE hexagon swaps" is not true for that implied amount.

- Proof: backend-deploy run 51694084575 and preview-build run 51694087497, both from main at 1449efecc. T played one fight on that APK: fight row 24790 (human, build 1449efecc), run 7d47f55f2f929d87.
- The old token gets 401 on the four GETs and five POSTs probed; the tester token gets 401 on the GETs and the ballot POST, and passes auth on the five app POSTs. The feedback and run-end POSTs were not probed live (`backend/test/tester-token.test.ts` covers them).

Defaults taken: the guard step sits right after Checkout (it needs the script), before the verify gate and the build; the build's commit is matched on EAS's `gitCommitHash`, full hash only. `release:apk` was not run on v0.7.0: no EAS credentials in the cloud tick.

- On a shared home colour, a set's place is its leftmost worn relic.
- `wornSets`, `ownedSets` and `pieceSet` take optional registry arguments so tests can pass invented sets.

- The sign table moved here from 336.3 (T, 2026-12-25): `components/icons/set-signs.ts`, `setSign(laneId)`; 336.3 reuses it.
- The window's data is `selectSatchelWindow(player, previewRow)`; 336.5 previews by passing a copied player and the row to outline.
- `no-inline-svg.IT2b` exempts `SatchelWindow.tsx`: its glass, arches and lead lines are a surface drawn in code, not an icon.
- Pane names use the card-name face, stepping from 12 down to a floor of 8 on up to three lines.
- The slot rows' "grants" and effect lines left the screen; a long press shows them.
- The draft words ship (Satchel, Empty), and the header's eyebrow and PURSE label are gone.
- The old dock, its slots and the slot banner are unmounted and stay until 336.6, which also edits `scripts/experience-kit.test.mjs`.

Defaults taken under the loop:

- The stray white mark on `saint-beneath.webp` is NOT cleared here. Any byte change to the portrait trips `frame-set-portraits.test.mjs` (the Saint's frame set was drawn from it) and moves the byte totals in `frames.ts` and the anim provenance. Clearing it means retiring or redrawing that set, which is T's art call. Left for a follow-up.
- The `combat-boss` baseline screenshot is not regenerated: no browser in this run. It needs `baseline:approve` where a browser exists.
- A2 is pinned by a layout-props test (hint in flow, after the stage, 44 pt tall); the 360x740 and 390x844 pixels are not measured.

- The satchel opens on Gear; the All tab is gone and the set row's All covers gear.
- On Phials, Sealed or Stuff the set row dims but still answers: a press goes back to the gear with that filter.
- The satchel no longer draws the B-05 vellum tabs; `LOOKS['B-05']` and `HUE.vellumInkQuiet` are left for 336.6.
- `act1-walk-e2e.mjs` taps the Phials tab before it drinks.

- The satchel's `items` hold carried pieces only; ask `equipmentDock.slots` or `player.equipment` what is worn.
- Until 336.5, a tapped phial or sealed thing opens the old expanded card above the grid.
- With nothing carried the grid gives way to "nothing in the satchel.", so `inventory-scroll` is absent; aim a walk at `satchel-drop-zone`.
- A cell stops growing at 72 points and the grid is centred on a wide window.
- The row fields `equipped` and `wornLabel`, and ItemCard's badges, are no longer drawn in the satchel and are left for 336.6.

- The panel is `SatchelPanel.tsx` over `selectSatchelPanel`; the window's preview is `selectSatchelPreview`, a `{ player, row }` handed to `selectSatchelWindow`.
- With a relic place free, a relic fills it and nothing comes off, even with a full pane picked.
- The button says Wear, Equip, Unequip or Drink; "In place of" names the piece it replaces.
- A worn piece cannot be discarded until it comes off.
- A set the swap would stop counting keeps its line at "0 of 5" in the preview.
- Gear, Phials and Sealed are hidden while a weapon, armor or relic is open; the previewed pane cannot be dragged.
- Below 780 points tall the panel closes up, so the swap shows without a scroll.
- Discard takes one tap, as the picture shows it; T is asked on the PR.
- The next tier of a set ("At 3: ...") is no longer said in the satchel; T is asked on the PR.
- For 336.6: `ItemModal`, `EquipmentDetailModal` and the presenter's `expandedItemId` are unused now; keep `phialLines` and `selectEquipmentDetailViewModel`.

Defaults taken: black means max channel 30 or less; edge softened with a Gaussian of sigma 0.8 on the alpha; WebP q80 with lossless alpha; the shadow hides in the card moment's whole picture. The `cache` visual baseline is re-stamped by CI.

- State fixtures gained `character`, `player.gear` and `player.worn`; `satchel-run-start` and `satchel-full` use them.
- The old dock, its slots, the slot banner, both pop-ups, `ItemCard` and `rarityAffordance` are deleted; `ItemCard.tsx` holds only `ItemGlyph`.
- The inventory view model no longer carries the dock or the row fields `equipped`, `wornLabel`, `replacePreview` and `equipDelta`; ask `selectSatchelWindow` or `player.equipment` what is worn.
- `LOOKS['B-04']` is `normal` with no pieces; B-05 stays vellum, because the Foes region tabs draw its piece.
- `selectItemModalViewModel` is now read only by tests; its suite is the broad cover for `phialLines`.
- A comment in `lane-set.copy.ts` still names the dock: that path is game writing, so it was left alone.

- Defaults taken: losses are capped at the VITAE left; a foe hit fully stopped by GUARD or BARRIER is a loss of 0 with its blocked amount; the barrels export CombatTurnRecord and CombatTurnLoss for 337.5.
- Seen outside scope: playCombatCard does not end the fight when the player's own card takes their last VITAE; a lethal foe hit logs its full swing, not the VITAE taken.

- Defaults taken: a tab with nothing in it (Gear all worn while phials are held) also says "nothing here fits."; the asking words are set smaller (13 pt) so Wear does not move.

Defaults taken: open questions 1 and 2 accepted (a far quiet walk goes on one tap; visited places only). `walkTo` also refuses an unvisited target even when a route exists. A6 is only weakly testable on the Breakwater: every place that acts again is a dead end, so no route crosses one. A visited place with no route keeps "walked already" until 338.2.

Built inline by the lead. Defaults taken: "a fight or an owed screen is open" is read from `pendingArrival`, so a hold ends when the place is settled, answered or left. The saved state has no new field and `GAME_STATE_VERSION` did not move. The minigame seed fallback draws from the run's random state, not the clock, or a reload could not deal the same chest, hazard or rest. An open chest, hazard or rest still answers its arrival when it opens; 339.3 keeps it owed. `sim/run-breaks` moved from seed 2 to 3: the new stream loses that seed's run before the river bridge.

Defaults taken: open question 1 accepted (a row waiting on a person gets a dated note and is skipped 30 days). The real sweep (A7) ran in this PR on six mobile rows: two fixed, four noted. Row paths come from the title and body, so a row that names a pipeline file in its detail is held even when its fix is elsewhere.

Built inline by the lead. Defaults taken: a chest, a hazard or a rest counts for a `reach` quest when it is finished, not when it opens. Counting at the opening would count it again on every reload, and a marker for it would be a new save field. No live quest names such a place (both `reach` steps name other kinds). The chest's TAKE pays, spends and saves; MOVE ON only closes. A puzzle hazard is spent when CONFIRM settles it, so closing on its result does not open it again. A fatal crossing still opens its node again, as the death rule says. The dev skip spends the place with nothing paid, as before. The engine-only path (`resolveMapEvent` alone, the CLI) still spends these places as it resolves them. No new save field and `GAME_STATE_VERSION` did not move: an older save taken between the move and the screen still opens it.

Defaults taken: a fight Back takes away in a browser starts over, as after a reload; Back out of a won fight's spoils leaves them, as today (339.4 keeps the pick), and now frees the map; Back out of the Labyrinth stays as it is, since the spec does not name it. The saves, settings, foes and story screens' own back buttons get the same way out.

Default taken: the stopped sound is answered in the audio seam, on the player's own element, and not by its message in the crash handler, because Safari gives an aborted request the same words. The crash handler is unchanged.

Built inline by the lead. Defaults taken: open question 2 (a floor of 6 rows) as written. When GitHub does not answer, the lane is not due, since a sweep lands by pull request and a second one could start on a day that had its own. The row count is read before GitHub is asked, so a short queue costs no call. The six rows are counted in the one area the pick would take, not over the whole queue. The day is the UTC day, as the branch name's date is.

Built inline by the lead. Defaults taken: open question 3 (a foe's level counts as a ledger move too) as written. The table has a spread column, since one fight and deck can drift on several spreads. The title counts cells, so two metrics of one cell are one cell and two table lines. The table stops at 100 lines and the commit list at 30, each saying how many it leaves out, so one broad change cannot put AUDIT over its size budget. Merge commits are left out of the commit list. A report made again on a newer main reuses the open issue that names the same measured commit. The workflow's report job now checks out the whole history, which the commit list needs. A history line from before the levels were recorded is compared as before.

Defaults taken: open questions 3 and 4 accepted (damage by card and Best card leave the defeat screen; the new words ship as drafts). The screen keeps the combat-summary and combat-summary-close ids so the walk and e2e drivers still end a fight on them. A turn "the foe lost" reads as a turn the foe did not act. The defeat-panel baseline is re-stamped by CI.

Built inline by the lead. The spec names no screen for a pick with no fight behind it, so a small route (`/card-reward`) shows the same draft the victory screen shows, with no new words. `OwedRewardGate` opens it on the map, or in the Labyrinth for a run saved there, and opens it again if a back press leaves it unanswered. An elite's relic was already kept in the satchel; its screen now comes back too, once. The pick is written when it is rolled, with the win already in the state; a win whose whole reward is a relic now saves as well. A lane piece an elite drops beside the cards is still only kept, not shown again: the spec does not name it. Additive field, `GAME_STATE_VERSION` did not move.

Defaults taken: `ticked` is a `run` dependency (run must know the echoes before it calls `write`); name matching is case-sensitive substring on the test path, base name and tested file. The git lookup in `ticked()` finds the merge by subject in 300 first-parent commits and returns none (files as before) when it cannot. The root test `measured-land` fails only in this sandbox (`safe.bareRepository`), unrelated.

Built inline by the lead. Defaults taken: open question 4 (not draining past 60 open rows with more filed than closed) as written. The last 7 days are the 7 finished UTC days; today's rows so far are printed beside them and not counted in the line. A day needs a commit from before it began, so the day of a clone's first commit is not measured either. A row folded away or cut counts as closed, and a reopened one as filed, so filed less closed is always the move in the open count. The line opens the Needs you panel, which the public site holds back; when the queue is not draining that panel is the entry's first section. The review of 340.3 asked that Sweep mode say its branch date is the UTC day; it does now. If 340.1 merges after this one, its close is the spec's last and has no `absorb:` line, so settle will hold it until it gets one.

Defaults taken: the words and sentences of the spec's table shipped as drafts for T to edit on this PR. Where the engine and the table differ the engine won: TURN counts a blocked die as an unspent one, and a major CONVERT turns every blocked die, spent or not. A yellow die prints "+1 YELLOW DIE" when it is a half's only effect and "+1 ◆" beside others. The close-up now grows to fit its sentences, and the "Play free" rules line under each half may want merging with the new sentence in 341.5.

- One goal with a total below zero: the points owed come off the other kind's pieces, so the road is whole exactly when the goal is reached.
- One goal overfilled: steps keep their ground and lamps give way.

- The undrawn cards of each side sit at its foot, so no gap opens between two named cards.
- A side that already holds four sends its next card across. None of the seven hazards needs it.

- River meadow stands on the toll bridge's painting until T paints a meadow, as the spec says.

Defaults taken: open question 3 accepted (the two lines ship as drafted; T edits them on this PR). "Too far" is said only when a walk from here really reaches the place beside it (the engine's `roadReachable`); with an elite back on the only road, a place beyond it says no road leads there, since "walk to the place beside it" could not be followed. The spoken label of a far visited place now says "a road back", as a neighbour's does, because its tap walks there. The unshown map legend keeps its word SEALED for the mark.

Defaults taken: `bends` holds a list of points for each road, not the one point the contract drew, because the Root Graveyard to Rock Chapel road has to pass two places on opposite sides. Six roads bend: two on the Breakwater, two on the Charcoal Wood, two on the Beacon Crags. Each clears every place by 35 units or more. A road's line is now sampled in one place (`components/exploration/roadPath.ts`, `pointAlong`), so anything set on a road later follows the bend.

Defaults taken: the heal is measured after the mend, so a scarred player at full VITAE gets the limit back filled (95 of 95 becomes 100 of 100). A rest place still measures its heal before the mend; its numbers are unchanged. `villageRestQuote` now takes the run's flags, so no caller can quote a rest without reading the scar. No new words: the counter prints the heal it already printed.

Built inline by the lead. Defaults taken: the card families' lines are empty with nothing in their place (default 3 of the spec). A state chip with no number prints no span line in its popup. ANY/WILD breaks at the slash by a zero-width space. A lingering effect's summary row counts no plays.

- The place's own line and the stat-unlock line show over the stakes card until 341.8 moves them into it.
- A used die already leaves the post; its slot stays until 341.6 closes the gap.
- Card names print in upper and lower case on the flat card, as in the picture.

Built inline by the lead. Defaults taken: `playCombatCard` still refuses a Barnacle, so the app cannot charge the price before 339.6 shows it; the sim's player keeps two Barnacles and does not pay into a lethal hit while a card still fits its hand. With a Barnacle payable at 15 the run-sim bots beat the Saint in nearly every run, so his two late attacks were raised with it: Tithe of the Drowned 3 to 14 damage per card, Pull Under 16 and 24 to 32 and 48. Eight run-sim bots, 799 runs, one retry counted: 69% (main 69%, 15 VITAE without this change 96%). A foe may add at most 3 BARNACLE in one move, or A2 breaks.

Built inline by the lead, on 339.1's branch. Defaults taken: the staged button reads "SACRIFICE 15" without "APPLY", which would not fit the 112pt ribbon (146pt of text in 109pt of room, measured from the font file); the spoken label says Apply. A Barnacle always stages, whatever the tray holds. Its own cost note says it takes what is there and leaves 1, where the SACRIFICE gloss says an unpayable line is refused. The Pledge reached the same placeholder and now prints its own sentence.

- The road's height comes from every card the hazard can show, all of them open, so it does not change while a hazard is played.
- The road shows 294 of its 303 high at its shortest; twelve open cards need the rest.
- A side takes up to half of the cards once there are more than eight, so twelve make two columns of six.
- `crowd` and `crowd-13` in the hand gallery are the test hands of A15.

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
