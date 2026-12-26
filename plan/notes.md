Default taken: reward-lane shares credit a two-lane card to both lanes, so a state's shares can sum above 1. The pool dedupe and the character deck check already handled two lanes; tests now pin them.

Defaults taken (no question asked):

- Node levels stay at each map's existing pinned level; the band moves belong to 321.10's table, and raising them now would shift the Act 1 door levels the progression and measured-truth tests pin.
- The Toll-Keeper is a library normal with two phases (its old 60% DANGER, Compound Interest, now fires at 30%); the third phase is dropped, its `toll-seize` rider kept in the engine and still tested on a test-built elite shape.
- The seven foes' lore (descriptions, journals, mercy entries, spare, finish and cause lines) is re-pointed by word swaps to the gibbet, footbridge, toll gate, quarry, drowned temple, ossuary and fortress gate, all DRAFT for T; each foe's `mapName` follows its new map.
- The bestiary tables list the new normals after Float-Eye in each later region, so Float-Eye keeps its number.
- `cw-5` and `cw-10` node lines are rewritten as DRAFTs, since they named Float-Eye's watcher; the other five node lines already fit.

Defaults taken (no question asked; built inline, no Agent or Workflow tool in this worker):

- Node levels stay at the Wood's pinned levels (cw-12, cw-16, cw-19 at 3); the bands move in 321.10's table. Library levels sit at the spec's band starting points (the Night-Seller 10, the Root-Wife 11).
- The Root-Wife's buried cards ride the hoard's state (`enemyRiders.hoard`): Felled for Fire is the existing `hoard-return`; Bury and Harvest/Tend are new riders (`bury`, `bury-mend`). The pane labels her hoard "Buried".
- Grasp's "if it gets through, SEIZED body" is a new rider, `seize-if-through`, read from the hits that got past GUARD.
- Tend telegraphs as an attack, as the table marks it (A), though it only MENDs.
- cw-12 draws the Green Jelly first, then the Root-Wife (`CW_ELITE_DRAWS`), each weight 1; its node line no longer names anything green.
- No portrait key: the frame engine's fallback shows until T's pick (321.9).
- All of the two foes' writing (descriptions, journals, mercy entries, spare and finish lines, final-blow and cause lines) and the cw-12 node line are DRAFTs for T.

Defaults taken (no question asked; built inline, no Agent or Workflow tool in this worker):

- The Collier keeps the Death Beholder's door numbers: library level 8, 320 VITAE, pinned at the Wood's door level (2), so the door fight's VITAE is unchanged; the spec's level 19 is 321.10's to set.
- Rake's bonus is a new rider, `ward-held-bonus`: any of his WARD left when his turn starts held through yours. Only the Looking's "with no GUARD, 24" is a second new rider, `unguarded-hit`, read from your GUARD as your turn ends.
- Her Shoes on the Step is the existing `hits-per-discard` (3 a card, no minimum), as the Saltwick Swarm's Whole Bloom reads "a hit per card in your discard".
- Look's VULNERABLE is on him (the existing `self-vulnerable` rider), so it is not a player word on his pane.
- The mobile deck-boss fixture (`REAL_DECK_BOSS_FIGHT_FIXTURE`) moves from cw-17 to bc-15, where the Death Beholder still plays its deck.
- No portrait key: the frame engine's fallback shows until T's pick (321.9).
- His description is the spec's; the entry lines, journal, final-blow and cause lines are DRAFTs for T.

Defaults taken (no question asked; a builder subagent built it, the lead gated it):

- Node levels stay as pinned (bc-8 at 3, bc-11 at 4); the two foes' library levels sit at the Chapter 3 band (Rimed Climber 12, Lightless Brother 13). 321.10 owns the level table.
- NAMES is stored in the Cave Choir's verse count (`enemyRiders.verse`); the pane shows it as a "Names" chip, the Choir still shows "Verse".
- "Gained no GUARD this turn": the foe's turn end records GUARD a held-GUARD card carries over; Ice-Axe counts only GUARD above that mark.
- Fall Together hits for a quarter of the Climber's missing VITAE (rounded down), then it loses a tenth of its current VITAE, never its last point.
- "A status on him" means what SCOUR can strip: LEECH, your INFERNO on him, a STORM or an affliction.
- bc-8 draws the Green Jelly or the Lightless Brother per run (`BC_ELITE_DRAWS`, half each); its node line no longer names anything green.
- No portrait key: the frame engine's fallback shows until T's pick (321.9).
- All new writing (descriptions, journals, mercy entries, spare and finish lines, final-blow and cause lines, the bc-8 node line) is DRAFT for T.
- Seen, not fixed: `moveKeywords` omits WARD for `hoard-ward`, `tide-ward` and `debt-ward` moves.

- Defaults taken: Call It In counts every Pledge played (FREE or PAID); the Tallyman shows a Pledged count, not DEBT; the hot WARD's return of 2 scales with level and skips GUARD; node levels unchanged (321.10 owns them); no portraits (frame fallback); ld-8 and ld-11 carry no node line.
- All names, move names and words for both foes are DRAFT for T.

Defaults taken (no question asked; a builder subagent built it, the lead gated it):

- He is `beaconward`, a region boss at `bc-15`; the Death Beholder stays in the library and still holds `cw-17` and `ld-16` until 321.4 and 321.8. The node keeps its pinned level 3; his library level is 20 (Chapter 3 band). 321.10 owns the level table.
- SIGNAL counts each `die-spent` event of the player's card plays this turn; at the start of his turn it rises by 1 if 3 or more were paid, then the count resets. Four new riders: `signal-hit`, `signal-ask`, `signal-gain`, `signal-call`.
- Have You Seen Him with no die banked on a turn you paid 3 dice raises SIGNAL by 2 (turn-start +1 and the ask's +1), as the table reads.
- The pane shows a Signal chip with "n of 3 dice paid this turn".
- All new writing (description, journal, phase entries, final-blow and death lines, move texts) is DRAFT for T.
- Seen, not fixed: the story overview's Chapter 3 cast table still lists the Beaconward's portrait as `death-beholder` (canon, T's).

- Defaults taken (no question asked; built inline by the pilot worker, gated by it): he is `creditor`, `actBoss: true`, 420 VITAE at library level 8 (the Collier's and the Saint's parity); `ld-16` keeps its pinned level 4 (321.10 owns the level table). No portrait (frame fallback; 321.9).
- Foreclose reuses `strip-wreck` with no Conviction taken (every banked die, WARD 4 per die). Distrain, which the table names without numbers, is 6 damage, +3 per Pledge in your hand (`pledge-hand-hit`). No new rider kind.
- Phase 1's entry, THE BOOKS ARE OPEN, is not authored: the engine plays no entry for the opening phase.
- The Death Beholder is benched: in the library, placed on no map, pinned as a roster-health orphan. Mobile deck-foe tests fight it at `ld-16` through a new `foe` option on `startRealFight` (`DECK_BOSS_FOE`); no assertion loosened.
- The `ld-16` node line is unchanged: it already names the Creditor.
- All new words (description, journal, phase entries, move texts, final-blow and death lines) are DRAFT for T.

- Defaults taken: the credit list is the provenance records and `docs/licences/`; no Credits screen built (#1).
- `UPGRADE_FIGURE_STANDIN` renamed `UPGRADE_FIGURE` across nine files.
- Seven cutscene scenes carry `replace` (2026-12-21), not the five the spec names; the report follows the records.
- Left for a later pass: the `BW_NODE_SCENES` comment in `axiomancer-mechanics/src/World/MapEvents/content.ts` still says "until T supplies art"; `chapter1-missing-content.md` section 3 still says the locket icon is T's pick.

- Defaults taken (no question asked): normals at 10 and 11 (Wood), 12 (Crags), 13 and 14 (Deep); elites at 11, 13 and 14; the Collier at 19, the Beaconward at 20. The lords keep the spec's single values although a full clear now arrives higher.
- The Creditor is pinned at 67: the lowest level with the smallest total shortfall from the band, at the measured report's foe VITAE and the even spread.
- The measured report was rerun in the branch so the retune files no drift rows on main.
- The starting deck cannot beat the Act Boss, so the door-winnability test plays him with the half-upgraded Blood Price deck instead.

- A11 is unmet on the plain half only. The CRITIQUE row 321.10 filed covers it; no second row.
- The test pins the report's boss row and its two Blood Price columns, not the band.

- The draft lane line shows on the post-combat draft only, not on a quest's card draft.
- The line shows whenever a set fills a slot, relics alone included.

Defaults taken: the HazardCard `GOTHIC_CAP_EM` constant is kept (measured, not font-bound); only its comment was reworded.

- Defaults taken: [T to confirm #1] accepted at merge (the canon's R2 draft and one alternative; R2 stays T's to rule in `open.md`); [T to confirm #2] accepted at merge (the folder sits under `axiomancer-mechanics/content/story/canon/`).
- The canon names the Beaconward's master as the Keeper; `open.md` lists the optional swap for "the thing below".
- Swap candidate SC-34 (the Collier's daughter's grave) is a real contradiction, listed in `open.md`, no game line changed.

- Released from Held by T (2026-12-22); 190.7 and 190.8 stay held.
- Result: nothing proposed. The judge is not measurable: the ledgers hold 6 held-out pairs and the floor asks for 20, so no round can propose until more narrator ballots add pairs, however well a candidate scores.
- One candidate scored 80% against the current skill's 40% on 5 held-out slots; it is not proposed, and at 20 points a slot it may be noise. 190.7 reads the drafts in `plan/ballots/tuning/narrate-2026-12-22.md`.
- Defaults taken: a new runner `scripts/skill-tune/narrate-tune.mjs` writes the proposal, leaving the engine trial's report as it was; the judge's agreement is quoted from its 2026-12-06 report, not measured again.

- Defaults: a "both" or multiplier card pills only amounts the PAID line prints (Bristling Blow: one pill); Purifying Light pills "all".

- A11 is met. A12 is not: no searched Creditor setting gives the band on both seeds. He ships at the nearest (VITAE x0.65, digits x3.75) and the CRITIQUE row stays open, as the chunk line allows.

- Defaults: the glossary explains two hexagons before 326.3 draws them; the six "both" cards keep today's pill but box their PAID amounts; a tile's amounts sit toward the split so a fanned neighbour hides less.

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
