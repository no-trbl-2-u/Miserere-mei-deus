# Critique log

> Last pass: 2027-01-02 at commit ce8d730cc
> Pass count: 148

> External-observer feedback for Axiomancer. Populated by
> `/critique` (which drives the local expo-web build with the
> `playtester` agent — there is no hosted URL), drained by
> `/iterate`. See `skills/critique.md` for the contract and
> `plan/bearings.md` § Surface for the local-build adaptation.

> **[critique pass 145, 2026-12-30, commit 32ebdf14c] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the title, combat-board, dying and
> victory-levelled captures. Only the already-filed hand-card text cut-off
> at mobile width reconfirmed, not re-filed. Zero fresh findings this pass.

> **[critique pass 143, 2026-12-29, commit 9079ba2d2] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812 and desktop 1280x800,
> 38 screens, 0 nav trouble, 0 console/page errors. Read the mobile
> combat-board and exploration hub captures. Only the already-filed
> hand-card text cut-off at mobile width reconfirmed, not re-filed.
> `deploy:check`: no verify-* workflow for HEAD (plan-only). Zero fresh
> findings this pass.

> **[critique pass 142, 2026-12-28, commit 0ea85af9c] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812 and desktop 1280x800,
> 38 screens, 0 nav trouble, 0 console/page errors. Read the mobile
> combat-board and exploration hub captures. Only the already-filed
> hand-card text cut-off at mobile width reconfirmed, not re-filed.
> `deploy:check`: no verify-* workflow for HEAD (plan-only). Zero fresh
> findings this pass.

> **[critique pass 141, 2026-12-27, commit 9a5ca0bd1] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the title, combat intro, combat-board,
> exploration hub and hazard captures. Only the already-filed hand-card text
> cut-off at hand width reconfirmed, not re-filed. `deploy:check`: green for
> HEAD. Zero fresh findings this pass.

> **[critique pass 140, 2026-12-26, commit 5b9e3f1bb] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the title, combat-board, exploration
> hub and settings captures. Only the already-filed hand-card text cut-off
> at hand width reconfirmed, not re-filed. `deploy:check`: no verify-*
> workflow for HEAD (plan-only). Zero fresh findings this pass.

> **[critique pass 135, 2026-12-22, commit 2ea68ff43] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812 and desktop 1280x800,
> 38 screens, 0 nav trouble, 0 console/page errors. Read mobile combat intro,
> combat-board and exploration hub, and the desktop exploration hub. Only
> the already-filed hand-card text cut-off at mobile width reconfirmed, not
> re-filed; the quest fixture text is known placeholder content.
> `deploy:check`: no verify-* workflow for HEAD (plan-only). Zero fresh
> findings this pass.

> **[critique pass 133, 2026-12-21, commit ce3f53077] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the title, combat-board and
> exploration hub captures. Only the already-filed hand-card text cut-off at
> hand width reconfirmed, not re-filed. `deploy:check`: no verify-* workflow
> for HEAD (plan-only). Zero fresh findings this pass.

> **[critique pass 131, 2026-12-16, commit 763296f58] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812 and desktop 1280x800,
> 38 screens, 0 nav trouble, 0 console/page errors. Read mobile title,
> onboarding, combat-board, exploration hub, satchel and quest, and the
> desktop combat-board. Only the already-filed hand-card DEAL/GUARD/
> VULNERABLE cut-off at mobile width (whole at desktop) reconfirmed, not
> re-filed; the quest fixture text is known placeholder content.
> `deploy:check`: no verify-* workflow for HEAD (plan-only). Zero fresh
> findings this pass.

> **[critique pass 130, 2026-12-14, commit 1604344c3] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the title and combat-board captures.
> Only the already-filed hand-card DEAL/GUARD/VULNERABLE text cut off at
> hand width reconfirmed, not re-filed. `deploy:check`: no verify-* workflow
> for HEAD (plan-only). Zero fresh findings this pass.

> **[critique pass 129, 2026-12-04, commit 9d0d035ce] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812 and desktop 1280x800,
> 38 screens, 0 nav trouble, 0 console/page errors. Read mobile combat
> intro, exploration hub and quest; the "[content]" lines and the quest
> fixture text are known placeholder content. Zero fresh findings.

> **[critique pass 128, 2026-12-03, commit 05812a92c] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812 and desktop 1280x800,
> 38 screens, 0 nav trouble, 0 console/page errors. Read the desktop
> title and combat-board captures; card text (DEAL/GUARD/VULNERABLE) reads
> whole at desktop width. `deploy:check`: no verify-* workflow for HEAD
> (plan-only). Zero fresh findings this pass.


> Earlier pass banners (passes 13-50) and two 2026-07-18 residue notes are archived verbatim in `archive-pre-revamp:plan/archive/CRITIQUE_2026.md`.


> **Pass 123 (2026-11-27, commit e62b0bc64, mobile, `critique:drive`).** All 19
> screens captured, 0 console and 0 page errors. Filed nothing new. Reconfirmed
> and not re-filed: the covered hand-fan card text on the live board ("DEAL",
> "VUL" clipped; BT2b rewrites the fan), the "[content]" host line in the
> village fixture (placeholder content, D88).

## Pending

### [LOW] /village — the three NPC portraits sit half behind the REST, SHOP and BLACKSMITH buttons, so each figure is cut at the waist by a button bar
- pass: 148 (commit ce8d730cc)
- viewport: mobile
- category: visual
- observation: on the settlement screen the lantern-bearer, the yellow-robed figure, the red-robed merchant and the purple smith are drawn at different scales and depths, and the gilt action bars run across their bodies; the right-hand figures read as stickers pasted behind the bars, with no clear owner for each button.
- evidence: mobile/07-village.png, the three button rows
- suggested fix: give the portraits their own band above the action list, or align one figure to each button row at one scale; presentation only.
- source: critique:drive

### [LOW] /victory — the level-up panel shows "LEVEL 2" over an empty progress bar, so +70 XP and the level gained do not read as related
- pass: 148 (commit ce8d730cc)
- viewport: mobile
- category: comprehension
- observation: the reward summary says "XP +70" and the panel below is a gold-framed "LEVEL 2" with a bar that is completely empty; the player cannot tell whether that is the new level, the bar after rollover, or a bug.
- evidence: mobile/18-victory-levelled.png, the framed LEVEL 2 panel
- suggested fix: show the bar filling to the rollover point (or label it "Level 1 to 2"), so the XP line and the panel agree.
- source: critique:drive

### [LOW] /hazard — the hazard arrival is a black screen with a banner and one button, no art, no hint of what the hazard is
- pass: 147 (commit 5aa035efe)
- viewport: mobile
- category: comprehension
- observation: the "River meadow" banner floats mid-screen over empty black with a bare outlined FACE IT button; every other arrival (combat preview, cache) has art or a line saying what waits, so the player cannot tell what kind of test this is before committing
- evidence: mobile/10-hazard.png, the whole screen; the .txt holds only "River meadow" and "FACE IT"
- suggested fix: show the hazard's art or a one-line description under the banner, and give FACE IT the same gilt button frame as ENTER COMBAT
- source: critique:drive

### [LOW] combat / preview vs board — the Quay-Crab preview reads "81 VITAE" and the board opens the same foe at 92/92
- pass: 147 (commit 5aa035efe)
- viewport: mobile
- category: comprehension
- observation: the pre-fight card says LEVEL 3 with 81 VITAE, while the combat-dying capture of the same foe shows a 92 pool; if the two captures share a fixture the preview number is stale or scaled differently, and a player would read it as the foe gaining VITAE
- evidence: mobile/03-combat.png (81 VITAE) against mobile/14-combat-dying.png (92/92)
- suggested fix: confirm both read the same scaled pool; if the fixtures differ, say so here and drop the row, otherwise have the preview read the board's number
- source: critique:drive

### [LOW] /title — the "THE CHRONICLE" label under the art is a few points tall and sits on the busy rocks
- pass: 146 (commit 865ef53aa)
- viewport: mobile
- category: visual
- observation: at 375 wide a tiny caps label reading "THE CHRONICLE" floats mid-screen above LOAD GAME in a size and contrast the player cannot read against the engraving, so it reads as a smudge, and the screen's text dump shows no matching line for it
- evidence: mobile/01-title.png, label at about y 525, above the menu buttons
- suggested fix: give the label the eyebrow role at a readable size with a dark plate behind it, or drop it if it names nothing the player can use
- source: critique:drive

### [LOW] victory — the LEVEL 2 panel shows an empty XP bar above a full-width level number
- pass: 146 (commit 865ef53aa)
- viewport: mobile
- category: comprehension
- observation: after "XP +70" and a level-up, the panel draws a bar with no fill and the word LEVEL 2 in a gold frame; the empty bar reads as no progress toward level 3 (or as a broken fill), and nothing says what the level gave
- evidence: mobile/18-victory-levelled.png, the framed LEVEL 2 panel under the reward line
- suggested fix: fill the bar to the carried-over XP toward the next level, or hide it on the level-up beat and print the one thing the level gave
- source: critique:drive

### [LOW] /exploration — the region blurb's first line runs to the parchment border
- pass: 137 (commit 4c37afb9d)
- viewport: mobile
- category: visual
- observation: on The Breakwater the blurb panel's first line ("A harbour walled against a reef, a tower") starts at the very left ink border, so the drop "A" touches the frame while the lines below sit inset
- evidence: mobile/05-exploration-hub.png, blurb panel under the title card
- suggested fix: give the blurb panel the same horizontal padding as its inner ornament so the first line clears the border
- source: critique:drive

### [LOW] /exploration — the active quest strip cuts its objective with an ellipsis mid-name
- pass: 137 (commit 4c37afb9d)
- viewport: mobile
- category: comprehension
- observation: the quest strip reads "Find the men of the boat that did not come in. Ann Greave's ..." and stops before saying what is wanted
- evidence: mobile/05-exploration-hub.png, bottom strip above the dock
- suggested fix: allow the strip's objective a second line, or take the short objective text
- source: critique:drive

### [LOW] combat / web — the APPLY button's text is cut off
- pass: playtest screenshots, 2026-12-23 (session 004320ff)
- viewport: mobile, web export
- category: visual
- observation: with a die on the card the button's label ends in "…", so it reads "APPLY · BODY …" and the word DIE is lost.
- evidence: `applyLabel` in `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx`. Not checked on a phone.
- suggested fix: a shorter label or a smaller step, so the whole text fits.
- source: session 004320ff

### [LOW] combat — one attack frame of the Night-Seller and of the Creditor has a mark on the frame edge
- pass: PR #2200 check, 2026-12-24
- viewport: n/a (read from the cells)
- category: visual
- observation: in cell 19 (the strike) a spark of the Night-Seller's coals and an ink drop of the Creditor's quill touch the edge of the 176 px cell, so they can look cut. Not visible in a played fight.
- evidence: `axiomancer-mobile/assets/images/enemies/anim/night-seller/night-seller-19.webp` and `anim/creditor/creditor-19.webp`: alpha above 60 on the outer pixel row or column.
- suggested fix: only if the sheets are cut again: a slightly smaller fit in `clean-ai-sheet.py`. No new art.
- source: attended session

### [LOW] rewards — a card upgraded three times may put its top right gold corner under the picked badge
- pass: PR #2198 review, 2026-12-24 (LOW, so the merge job did not file it)
- viewport: mobile
- category: visual
- observation: the corner overhangs the card by about 6 pt, and the Spoils tick badge sits at top -9, right -9. Nobody has looked at them together, and no committed screenshot shows two or three corners, or foil.
- evidence: `UpgradeSign.tsx:322` and `CombatRewardsOverlay.tsx:389` (`pickedBadge`), both under `axiomancer-mobile/components/combat/encounter/`.
- suggested fix: render a picked Spoils tile with a three-times upgraded card. If they clash, move the badge or drop that corner's overhang. Keep the shot as a baseline, so foil is covered too.
- source: review

### [LOW] a11y — six gear pictures are labelled with the item's name, so a screen reader says it twice
- pass: PR #2196 review, 2026-12-23 (LOW, so the merge job did not file it)
- viewport: n/a
- category: a11y
- observation: `ITEM_SPRITE_LABELS` says what each picture shows ("Heart flask"), but the six smith's pieces repeat the item name.
- evidence: the last six rows of `ITEM_SPRITE_LABELS` in `axiomancer-mobile/components/icons/item-sprites.ts`. PR #2203 (open on 2026-12-24) edits one of these rows: land after it.
- suggested fix: describe the picture, for example "Iron hook with a wrapped grip".
- source: review

### [MED] combat / mobile — Transfusion's PAID line is cut off on the hand card
- pass: 326.3 blind read (web export, 2026-12-23); not caused by PR #2164
- viewport: mobile
- category: visual
- observation: on the 120 by 176 pt hand card Transfusion's PAID line needs 4 rows in a 3-row clamp, so it ends "at the start of your ne / turn".
- evidence: web export hand card. Likely place: `paidLineFit`, as used in `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx`.
- suggested fix: fit the line into three rows (a smaller step or shorter wrap) so no word is cut.
- source: blind read

### [HIGH] combat / Act Boss — no searched Creditor setting gives the boss check on both seeds
- pass: 321.11
- viewport: n/a (measured, not observed)
- category: balance
- observation: at L31 (the player's level) and the app's VITAE, the band (Blood Price half-upgraded above 50%, plain at or below 25%, even spread, two seeds of 600 runs) is met by none of 72 VITAE and digit settings. He ships at the nearest, VITAE x0.65 and digits x3.75: seed 1 plain 23.8% and half 49.3%, seed 1001 plain 24.5% and half 51.5%. The two decks are only about 25 to 28 points apart wherever plain is near 25%, so run noise (about 2 points) decides the last point. The grey deck wins 0%.
- evidence: docs/reports/chapter2-4-enemies.md, "The Act Boss's numbers"
- suggested fix: T's call. Widen the band (plain 25% or less with half 45% or more), or change something outside the chunk's limits (his DEBT or Pledge numbers, or the cards).
- answered: T, 2026-12-23 (`/oversight`): rework his DEBT, by a sim search for the best numbers. Plotted on spec 321 (alias EN4m); not `/iterate`'s to fix.
- source: chunks 321.10, 321.11

### [LOW] /satchel — the worn relic's grant line is cut off with an ellipsis ("GRANTS THE OPEN HA...")
- pass: 132 (commit d62a1b046)
- viewport: mobile
- category: visual
- observation: on the Inventory screen the Suppliant's Ring row prints its grant in one line that ends "GRANTS THE OPEN HA..." at 375px, so the player cannot read what the relic grants without opening it.
- evidence: mobile/13-satchel.png, RELIC I row
- suggested fix: let the grant line wrap to two lines in the relic row, or shorten the label, instead of truncating.
- source: critique:drive

### [MED] quest / card offer, village shop — the 80px vellum offer tile and the ~84px shop peek faces cannot hold VULNERABLE at a readable size, so the keyword still clips
- pass: 119 (commit 4ab7d18d)
- viewport: mobile (375x812)
- category: visual
- observation: the PAID line fit takes the measured path on every face narrower than the hand card, and floors at 6.5px; the vellum offer tile (`VELLUM_OFFER_W` 80, text room about 45px) and the shop carousel peek faces (about 84px at the minimum stage) need more than that for VULNERABLE (10 capitals at about 0.79 em), so the word runs past the face edge on a card whose paid line holds it.
- evidence: `app/quest/index.tsx` (offer tile, `VELLUM_OFFER_W` in `components/combat/encounter/spoils-ink.ts`), `components/village/ShopCarousel.tsx` (`peekW`); fit in `state/presenters/paid-line.engine.ts` (`paidLineFit`, `PAID_LINE_MEASURED_FLOOR`).
- suggested fix: give these two faces more width, or print a long keyword as its glyph or a shorter form on a face under 90px; pin the fit in the quest and shop tests at the real widths.
- source: review on #1717

### [LOW] satchel — the purse prints "⚜ 75", a currency mark no other screen uses, and the PURSE and BURDEN · STONE labels are typed into the screen
- pass: 112 (commit 0f0727a8)
- viewport: mobile (375x812) and desktop (1280x800)
- category: voice
- observation: every other place that shows money spells the unit: the settlement header reads "240 SHILLINGS", stall and forge prices read "6 SHILLINGS", the cache reads "+6 SHILLINGS". The satchel alone prints the purse as a fleur-de-lis and a bare figure, so a first-time player meets a second currency mark for the same shillings. The screen's "PURSE" label and the burden bar's "BURDEN · STONE" are string literals in the component, beside a presenter that already owns the section header (`SECTION_HEADER` in `inventory.engine.ts`), against the package rule that player-facing copy lives outside components.
- evidence: `.critique-artifacts/mobile/13-satchel.png` and `desktop/13-satchel.png` (top right, "PURSE ⚜ 75"); `axiomancer-mobile/app/(tabs)/inventory/index.tsx:136-137` (`PURSE`, `⚜ {vm.shilling}`) and `:151` (`label="BURDEN · STONE"`); `state/presenters/inventory.engine.ts:246`.
- suggested fix: move the purse label, its figure line ("75 SHILLINGS") and the burden label into the inventory presenter's copy, render them as given, and pin the purse line in the inventory screen test; copy only, no rule change.
- source: critique:drive (unattended)

### [MED] balance / Act 1 ledger — the rebuilt Breakwater's 19 fights make the Beacon Crags door free on a full clear (BW1b, 2026-10-29)
- source: phase BW1b, `axiomancer-mechanics/src/Game/act1-progression.test.ts`.
- detail: the new Breakwater stages 15 fights, 3 elites and the sea keep's boss (19, against 6 on the old map), so
  the Act 1 ledger has 39 fights and a full clear meets the four doors at levels 6, 13, 16 and 19 (was 4, 9, 14,
  18). At level 16 the placeholder Death Beholder at the Beacon Crags door (bc-15, level 3) is won about 92% of
  the time, over the test's 90% "not free" ceiling. The test now names bc-15 in `FREE_UNTIL_RETUNED` and pins that
  it is still free, so the exception fails loudly once the retune lands.
- next: T's call with Chapter 1's real foes (enemy sessions 1-2, B2): fewer XP on the Breakwater's placeholder
  fights, a later door level, or the curve. Then drop bc-15 from the set.

### [LOW] /village — at full VITAE the rest counter says it is full twice, once in the row and again in the refusal line under it
- pass: 110 (commit c8b1e1a8)
- viewport: mobile (375x812) and desktop (1280x800)
- category: comprehension
- observation: with VITAE 230/230 the REST row reads "RESTORES NOTHING: VITAE IS FULL" and the refusal line under the row reads "your VITAE is already full". The two lines say the same thing in two registers (caps mono, then lower-case italic), and the refusal starts with a lower-case "your" that reads like a clipped sentence. The card and removal counters print a refusal only when the row itself does not already explain why it is dim.
- evidence: `.critique-artifacts/mobile/07-village.txt` lines 9 and 12; `axiomancer-mobile/state/presenters/village.copy.ts:25` (`restores nothing: VITAE is full`) and `axiomancer-mechanics/src/World/Village/village.engine.ts:77` (`your VITAE is already full`).
- suggested fix: when the refusal is the full-VITAE one, print only the row's effect (drop the refusal line, keep the dimmed price), or keep the refusal and let the effect read "restores nothing"; presentation only, pinned in the village presenter test.
- source: critique:drive (unattended)

### [LOW] /rest and /cache — "there is no walking back out" now reads against the hub's new "tap a trodden one to walk back"
- pass: 110 (commit c8b1e1a8)
- viewport: mobile (375x812) and desktop (1280x800)
- category: comprehension
- observation: since WR1 (D113) the hub's footer teaches "walk back" as a real verb ("choose a glowing node, or tap a trodden one to walk back"). The rest and cache screens still say "Pick one — there is no walking back out." It means "you must choose before you leave", but after WR1 a first-time player can read it as "you cannot walk back to this node", which is now false (they can; a revisited rest heals nothing, WR1 brief rule 5). The same verb now says yes on one screen and no on the next.
- evidence: `.critique-artifacts/mobile/09-rest.png` and `mobile/05-exploration-hub.txt` (footer); `axiomancer-mobile/state/presenters/rest.copy.ts:12` and `cache.copy.ts:10`; `plan/phases/phase_WR1_walk_the_roads.md` rule 5.
- suggested fix: reword both lines so they do not reuse the hub's verb, e.g. "The node is spent the moment you stop here. Pick one before you go; it will not offer again."; copy only, pinned where the presenter tests read the line.
- source: critique:drive (unattended)

### [LOW] /cache — TAKE THE GOODS prints two identical potions as two "+ GREATER HEALING POTION" chips, where the satchel stacks the same item as "x6"
- pass: 109 (commit 1250f1d9)
- viewport: mobile (375x812) and desktop (1280x800)
- category: comprehension
- observation: the goods offer lists "+ GREATER HEALING POTION", "+ GREATER HEALING POTION", "+12 SHILLINGS" as three chips. At 375 they stack on three lines, so the repeat reads as a rendering echo rather than two potions. The satchel prints a stack as one tile with a "x6" badge, so the game already has a count idiom the cache does not use.
- evidence: `.critique-artifacts/mobile/12-cache.png` and `desktop/12-cache.png` (goods row); `axiomancer-mobile/app/cache/index.tsx:74` maps `offer.goods` one chip per item name, and the outcome ledger at :150 does the same with `itemNames`.
- suggested fix: fold repeats in the presenter into one chip with a count ("+ GREATER HEALING POTION x2"), in both the offer and the outcome ledger; presentation only, pinned in the cache presenter test.
- source: critique:drive (unattended)

### [MED] combat / mobile — at 375 wide the hand fan cuts four of five card names to "A PLAIN" plus one letter, so Blow, Word and Ward look the same
- pass: 100 (commit ee9c5b83)
- viewport: mobile (375x812)
- category: comprehension
- observation: on the opening Float-Eye board the five-card hand overlaps so much that every covered card's name band shows only "A PLAIN" and the first letter of the second word ("A PLAIN W", "A PLAIN U", "A PLAIN B"), and the effect rows are cut too ("Deal", "♥ VULN", "★ GU"). The starter deck's three grey cards differ only by that second word, so a first-time player cannot tell Blow from Word from Ward by name; only the right-end card prints whole. Phase 97 (2026-09-19) had the covered names wrap inside their visible strip; at 1280 the fan no longer overlaps and every name prints.
- evidence: `.critique-artifacts/mobile/04-combat-board.png` (hand row) against `desktop/04-combat-board.png`; `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:428` `handFanLayout` (`HAND_FAN_MIN_STEP` 28).
- suggested fix: size a covered card's name to the strip it shows, as `handNameFontSize` does for hazard hand cards, or print the name's last word first, so the distinguishing word (BLOW / WORD / WARD) is always readable; presentation only, pinned in a CombatBoard hand-fan test at 375.
- loop note (iterate 2026-10-25): not picked. Both suggested fixes cap or reorder the covered name, which reverses T's ruling in `plan/phases/phase_BT2a_card_face.md` A3 (one uncapped line that runs on under its neighbour; T 2026-10-13, itself reversing the old wrap-in-the-sliver fix). The loop does not overturn a T call; this row waits on T's word.
- source: critique:drive (unattended)


### [LOW] ci / pr-resolve — a hand dispatch with a non-`loop/` branch exits green having done nothing
- pass: antagonist on PR #526 (commit efc7f371)
- viewport: n/a
- category: infra
- observation: with `branch` set to anything outside `loop/` (a typo, `main`), `scan` is skipped (`inputs.branch != ''`) and `resolve` is skipped (`startsWith(inputs.branch, 'loop/')` fails), so the run shows green with no jobs run. Separately, `inputs.branch` is spliced into the `pre_run`/`post_run` shell inside single quotes; a refname may contain `'`. Only writers can dispatch, so this is hygiene, not exposure.
- evidence: `.github/workflows/pr-resolve.yml` `scan.if` and `resolve.if`, `pre_run`.
- suggested fix: a tiny guard job that fails loudly when `branch` is set but does not start with `loop/`; pass the branch through `env:` rather than inline `${{ }}` in the script.
- source: antagonist, PR #526


### [LOW] combat / die tap — a die tapped onto a card refused at the SACRIFICE floor flags the VITAE ring, but gets no haptic or reject line
- pass: antagonist on PR #523 (SF1, commit 04e5ebb6)
- viewport: mobile
- category: feedback
- observation: the die-tap path (`dieTapRef` in `CombatBoard.tsx`) still refuses an illegal pairing silently, by design ("a tap has no card to shake"). SF1 adds the VITAE-ring callout on that path for the floor only. So a floor refusal on tap shows the ring callout with no error haptic and no reject line, while the same refusal by drag shows all three, and a tap refused for any other reason (off-colour, printed condition) stays silent.
- evidence: `CombatBoard.tsx` `dieTapRef.current` (`if (!target) { ... flagShortfall(...); return; }`) against the drop path's `setDropReject` and `juiceHaptics.notify`.
- suggested fix: give a refused tap the same reject line and error haptic as a refused drop (owner doctrine: illegal actions prevented loudly).
- source: antagonist, PR #523

### [LOW] combat / perf — `programPlayVM` now probes every hand card's lines twice more per view-model build
- pass: antagonist on PR #523 (SF1, commit 04e5ebb6)
- viewport: n/a
- category: performance
- observation: `programShortfall` re-runs `programIllegalReason` and then `programLineCost` for each line, on top of the two `programLineBlock` calls, so each program card in hand costs about four extra line probes per `buildCombatViewModel`. Small at today's hand sizes, but it is on the board's render path.
- evidence: `axiomancer-mobile/state/presenters/card-program.engine.ts` `programPlayVM`; `axiomancer-mechanics/src/Combat/combat.card-program.ts` `programShortfall`.
- suggested fix: one engine read returning `{ block, shortfall }` per line, so the VM probes each line once.
- source: antagonist, PR #523

### [LOW] RC2 walk 2026-10-11 — copy, feedback and consistency findings (one row per item, accepted for v0.2.0)
- pass: RC2 walk, four `playtester` legs (attended, T present) on eb75f451 with the Blood Price test deck
- viewport: playwright default (desktop)
- category: comprehension / polish
- observation (each its own `/iterate` fix; none blocks v0.2.0; the four rules bugs are AUDIT rows):
  1. [ ] No aftermath panel after a victory, spare or exploit: XP, loot and level-ups show only later on SELF/SATCHEL (carried from RC; accepted).
  2. [ ] The Doorwarden's stage change ("WHAT SHUTS, STAYS SHUT") heals it 15% (47 at 312, 55 at 368) with no toast, banner or number pop; only the LOG overlay says so, and the reveal never mentions the stage.
  3. [ ] The threat numbers disagree with what lands: the Hag's reveal lists phase 3 as 15, the HUD says "Deals 22"; a Float-Eye phase listed at 13 hit 19, 22 and 24.
  4. [ ] The DECK tab prints base numbers while the hand prints scaled ones (P-01a: DECK "SACRIFICE 4, DEAL 16", hand "-2 / Deal 22", dealt 22; P-05b: DECK +50%, hand +28%/+70%).
  5. [ ] Card faces mix the free and paid lines (P-09b "-4 / Foe -12"; Bloodletting "+4" gave 2 Conviction played free); hand cards show only the paid line, so a free play does something the face does not say (P-10c).
  6. [ ] "Same, and gain 2 Conviction" (E-07b) and "Same, max 15." (M-10A) refer to a line shown only in the card detail.
  7. [ ] SPARE and EXPLOIT carry no explanation; their accessibility labels are just "Spare" and "Exploit". (EXPLOIT: victory, a 76-damage finishing blow, +150 XP, a card pick.)
  8. [ ] The combat summary credits every LEECH tick to the card that applied it and counts ticks as plays ("Open Vein 28 dmg, 7 plays" after 2 plays; "P-10c 123 dmg, 16 plays"); the EXPLOIT blow appears in no row.
  9. [ ] The hazard reward sheet shows the route penalty ("-2 VITAE") and the dice reserve but the +6 VITAE reward only as a numberless icon, so the sheet does not add up; at full VITAE the net is capped and nothing changes. Show one net VITAE line.
  10. [ ] An unpowered Global gets a 3-turn chip although the text says "in play for the rest of combat"; a second copy of a Global can never be played and clogs the hand (its reject is already loud).
  11. [ ] Treasure "TAKE A CARD" adds a card with no preview or choice, while the goods option is itemised.
  12. [ ] After a lost hazard round the card pick has no SKIP (the flawless one does), so a card is forced into the deck.
  13. [ ] At the end of a region with every node walked, the hint still says "tap a glowing node to travel" and none glow; the counter says "18 nodes, 0 sealed" while two doors are told as sealed.
  14. [ ] The Vault Door and the Deep Stair are labelled "quest" / "QUEST" before travel and resolve to one-line sealed omens.
  15. [ ] "Momentum" names both the combat chain chip and the hazard surplus; "payload" (Anvil "Sanguine Fitting (+3 payload)") and "the jar holds 4 souls" (THE LEDGER) are unexplained.
  16. [ ] WEAPON and ARMOR satchel slots always read "bare"; nothing in Act 1 fits them.
  17. [ ] Dev only: the `/dev` ENEMY PICKER opened from SELF mounts two encounters (two `beginHazardEncounter` / `encounter-mounted`, every map node listed twice); loading `/dev` by URL avoids it.
  18. [ ] Console (dev only): React 19 "Accessing element.ref was removed" once per load, from react-native-gesture-handler 2.28.0 `web/utils.js:218` (`node.ref?.rngh`) via GestureDetector; upgrading RNGH clears it. Reanimated "may be overwritten by a layout animation" bursts on /hazard.

### [LOW] RC walk 2026-10-02 — copy, label and console findings (one row per item, all presentation)
- pass: RC checkpoint walk, four `playtester` legs (attended, T present), commits a493eaf7 → 169b6dbc
- viewport: playwright default (desktop)
- category: comprehension / polish
- observation (each its own `/iterate` fix; none blocks RC):
  1. [x] (commit ae281b4d, issue #450; the drawer now says paths beside trodden ground stay open) The map footer says "the paths close as you go deeper", but frontier roaming keeps every node next to a resolved node open (`world.reducer.ts` `frontierNodes`). The copy should say what the map does. (`state/presenters/exploration.engine.ts:428`)
  2. [x] (commit 444f5a38, issue #462; travel doors are a `door` node type reading PATH ONWARD in the panel and the accessibility label; the scroll glyph stays until a door icon is drawn, which is art; ld-18 is the sealed stair, a cutscene, not a door) Exit doors (bw-18, cw-20, bc-17, ld-18) are labelled "QUEST" with a scroll icon in the node panel and the accessibility label ("open, quest").
  3. [x] (commit 444f5a38, issue #462; the panel reads THE ANVIL, matching its tooltip and screen) bw-16 says "BLACKSMITH" in the node panel; the screen it opens is "THE ANVIL".
  4. [x] (commit bcb76681, issue #466; the combat die's label says BOON face and the TEMPER refusal reads "the heart die is capped at 2 BOON faces"; the primer went in R10d) The good die face is "SPECIAL face" in the combat primer and "BOON" at the Anvil; the Anvil's TEMPER refusal says a die at its cap "exceeds its special-face cap".
  5. [x] (spoils half shipped in commit 01834312, issue #465; the offer scales with the player's stats through the hand's card builder. Notation half in commit 59edd577, issue #467; the detail's die line was the last surface printing the ×N count and now reads +N% like the face, the FREE line and DECK) A Plain Word's VULNERABLE reads "+10" / "+25%" on the hand face, "vulnerable +10% · 1 turn" / "VULNERABLE ×25 · 2 turns" in detail and spoils, "+25% · 2 turns" on DECK. A Plain Blow reads "Deal 6" in hand but "Deal 5" on SPOILS (the spoils preview appears unscaled).
  6. [x] (commit 72d3bdb1, issue #470; rows read "N plays", the DoT total prints only when DoT dealt damage, and the list is headed DAMAGE BY CARD since GUARD deals none) The fight summary's rows read "92 dmg · 12ph" ("ph" unexplained), print "TOTAL DOT DAMAGE: 0" with no DoT in play, and omit A Plain Ward.
  7. [filed for B3, 2026-10-09: no node names its hazard; `beginHazardAction` draws one of the six library hazards from the seed, so any hazard node can open as any of them. Matching hazards to nodes is hazard design, owned by B3 (T's session), not a copy fix] The Sea Cave hazard (bw-12) opens as "CRACKED CLIFF PATH".
  8. [x] (moot since R10d, commit 859cef19: every tutorial window, the first-fight coach included, was removed) The first-fight coach card ("FIRST FIGHT · 1/4") draws over the card-detail modal and hides the card's name.
  9. [x] (commit 7b4d0cb0, issue #496; the detail card's effect line ran beside the stats and pushed MANA and the socket off the section, on every utility card. It now has its own line and the card grows by the two lines. Seen while checking it: the detail card's own keyword rows and flavor line were already cut off below the salvage line at 330px, before and after; both modals that show it list the keywords outside the card) The Pilgrim's Blessing hazard reward preview: the "RE-CAST +DIE MANA" line overlaps a square glyph.
  10. [x] (commit 48e80293, issue #488; the cache and the Anvil stand on the plate of the map they open from, `mapBackdropFor` into ScreenBg's `regionPlate`; Ludgate Hill stays only off any mapped region) Cache (cw-13) and Anvil (cw-18) screens in the Charcoal Wood draw over a city skyline backdrop.
  11. [x] (commit 8c8b1701, issue #473; the Ascend strip, the ASCEND READY strip and the level-up screen print the level in arabic, as SELF, the combat line and every accessibility label already did) The SELF header says "LVL 4"; the Ascend strip and screen say "level iv".
  12. [nested-button half x] (commit 46f7f3b8, issue #471; the socketed die is no longer its own button and the staged card's label names it; the item card's expand button and USE / DISCARD are siblings, which also puts them in a native screen reader's reach. The `translateX`/`translateY` warning went in commit 7c256e72, issue #487: the hazard `Cracks` overlay offsets its highlight strokes with a `transform`. The `element.ref` warning remains) Console: React 19 "Accessing element.ref was removed"; nested `<button>` hydration errors from the staged combat card (`combat-staged-*` contains `combat-staged-die-face`) and the Satchel potion card (`item-*` contains `use-*`); `translateX`/`translateY` passed to a DOM element on the hazard route-select screen.
  13. Dev only: a hot reload white-screens the app (`useGameState/useGameActions must be used inside <GameStoreProvider>`, thrown from `SaveSlotsProvider`); a reload recovers.
- not filed (by design or owned elsewhere): the Doorwarden's placeholder pictogram (art, B2/B8); no end-of-act screen after the deep stair (`MapEvents/content.ts`: no end-of-run state); the grey-deck Momentum chip (accepted until BT).
- evidence: the four leg reports in the RC session; `plan/revamp/checkpoint.md` → "The walk, 2026-10-02".
- source: playtester (attended)

### [LOW] exploration / map — the sealed node now prints as a dark dot, so the legend's ◌ SEALED key still matches nothing drawn
- pass: 86 (commit eb4b804b)
- viewport: both (375x812 and 1280x800)
- category: comprehension
- observation: #528 made the twelve sealed nodes of the walked Breakwater sheet visible again, and the roads now end on a mark. But the mark reads as a small solid dark dot, the same tone as the black road casing it sits on. The dashed ash ring inside the disc is not legible at either viewport, so the sealed node looks like a filled dot, while the legend keys SEALED as an empty broken ring (◌) and TRODDEN as the solid one (●). On the desktop sheet's darkest stretch (the wreck, about 55,565) the dot melts into the engraving.
- evidence: `.critique-artifacts/mobile/11-late-game-hub.png` (dots at about 160,470, 95,540, 255,505); `desktop/11-late-game-hub.png` (about 55,565); `axiomancer-mobile/components/NodeMark.tsx` locked branch (deepBg disc at `SEALED_MARK_OPACITY.disc` 0.7 under an ash, `strokeWidth` 1.4 dashed ring); the legend's glyph contract in `state/presenters/exploration.engine.ts` (~:424, "◌ SEALED — an EMPTY broken ring").
- suggested fix: let the ring carry the mark: draw it in bone (or a lighter ash) at a slightly heavier stroke over a fainter disc, so a sealed node reads as a hollow broken ring the way the legend draws it, still the smallest and faintest of the kinds. Pin the ring's stroke colour and weight in `ExplorationNode.test.tsx`.
- source: critique-drive (unattended)

### [LOW] village / rest — the Minor Healing Potion restores 10 VITAE against a 160-170 pool, a quarter of the free rest
- pass: 65 (commit a6ee8167)
- viewport: both (375x812 and 1280x800)
- category: comprehension
- observation: the staged shop sells one consumable, the Minor Healing
  Potion: "RESTORES 10 VITAE, 15 BELOW HALF" for 12 shillings. The
  combat board shows a starting pool of 160 VITAE and the rest screen
  170. That is 6% of the bar, or 9% when below half. The rest screen on
  the same pass offers "RESTORES 43 VITAE" for free. A first-time player
  comparing the two reads the potion as not worth buying. The amounts
  predate the VITAE pools. R5 kept the potion ladder but did not resize
  it.
- evidence: `.critique-artifacts/mobile/07-village.{png,txt}`,
  `mobile/04-combat-board.txt` ("♥ 160 / 160"), `mobile/09-rest.txt`
  ("VITAE 20/170", "RESTORES 43 VITAE");
  `axiomancer-mechanics/src/Items/consumable.library.ts:32-38`
  (`healAmount: 10`, `healAmountBelowHalf: 15`).
- suggested fix: resize the existing potions' `healAmount` /
  `healAmountBelowHalf` against the Act 1 VITAE pools, so the minor
  potion at least matches a rest. Pin the ratio with a test. Number
  change on existing items only, no new content. If heal magnitudes
  belong to B2's balance pass, route it there rather than tune it in
  `/iterate`.
- source: critique:drive (unattended)

### [MED] combat — the only SUMMON carrier cannot reach wave 2, so half the spawn rule is dead on the roster
- pass: burn-day audit 2026-09-19 (row 3.9)
- viewport: n/a — engine reach, not layout
- category: design-reach / coverage
- observation: Phase 102 shipped SUMMON with a two-wave rule: wave 1 at the
  first phase boundary, wave 2 only at a boundary where a STAGE fires. The
  roster's sole carrier is The Jeweled Tree, an elite. Elites get no stages
  — `defaultEnemyStages` hands its two-stage floor to bosses and uniques
  only — and the tree authors none, so it can never enter a stage, so the
  only door to wave 2 never opens. `ADD_WAVE_CAP = 2` is live engine and
  dead roster: a player can meet the brood, but never the second wave. It
  is not an engine bug; the rule is correct and tested. The tests simply
  never asked a shipped enemy.
- evidence: `axiomancer-mechanics/src/Enemy/enemy.library.ts` — `JeweledTree`
  is `difficulty: 'elite'`, `keywords: [hide 5, summon 2]`, no `stages` key;
  `Enemy/index.ts` — `stages: stages ?? defaultEnemyStages(difficulty, …)`,
  which returns `[]` for anything that is not a boss or unique;
  `Combat/combat.engine.ts` — `ADD_WAVE_CAP = 2`, and `processBetweenPhases`
  gates every wave after the first on `stageFiredNow`. Driven against the
  real library enemy over eight phase boundaries, damaged past 50% VITAE and
  undamaged, `addWavesSpawned` tops out at 1. Counterfactual, same harness:
  `RawheadRex` with SUMMON 2 reaches wave 2/2 at its `vitaePct: 0.6` stage.
  `summon` appears in no branch of `defaultEnemyKeywords` and nothing
  outside the library calls `createEnemy` in production, so no other shipped
  foe carries it. Every SUMMON suite builds its own foe:
  `Combat/e2e/summon.engine.test.ts` uses `makeEnemy({ keywords, stages })`;
  `axiomancer-mobile/state/e2e/summon-surface.engine.test.ts` retrofits
  `createMockEncounterEnemy()`.
- suggested fix: a second carrier that has `stages` — the audit's §8 Block 2
  item 2, a one-keyword retrofit on `RawheadRex` or `Mirac`, both already in
  the mid-stage matrix roster beside the tree. `RawheadRex` is the better
  data point: its `UP FROM UNDER THE STAIRS` stage grants SWIFT at the same
  boundary that would fire wave 2, so the SWIFT path row 3.2 fixed gets
  exercised on a real foe. Two gates first — row 3.2 must be in (it is), and
  the deck-matrix baseline must be re-stamped in the same tick naming both
  causes (Phase 102 risk row 8), since the trade moves a rostered mid-profile
  foe. Ship it with a guard that sweeps `EnemyLibrary` for SUMMON carriers,
  opens a real encounter, damages the foe past its stage threshold and
  asserts some carrier reaches `ADD_WAVE_CAP` — reachability only, no
  magnitudes, so retunes leave it alone. Explicitly rejected: authoring
  `stages` onto the elite carrier (it repeals the boss/unique stage floor
  for the whole roster) and loosening `stageFiredNow` to a round or
  emptiness check (the engine comment refuses the emptiness check by name —
  it makes the player's own clear cause the respawn).
- source: burn-day audit 2026-09-19

### [MED] ui-fresh-eyes SWARM 2026-09-12 — the 309-row candidate set is drained
- pass: swarm follow-up to the 2026-09-12 sweep, run from
  `archive-pre-revamp:plan/archive/2026-09-25-trim-t4/plan/2026-09-12-ui-fresh-eyes-swarm.prompt.md`
- viewport: 375x812 and 1280x800
- auth_state: fixture-booted, static preview export (no Docker in the container)
- category: meta
- observation: every one of the 309 candidate rows that sweep #301 left
  unverified now carries a disposition. The rows collapsed to 187 semantic
  clusters; 149 reached a three-lens adversarial panel; 30 findings shipped as
  `FE-029`..`FE-058`, one genuine scope wall remains open, and the rest were
  refuted, already fixed by #301, settled by an owner decision, or were capture
  harness artifacts. Two regression readers then found ten regressions the sweep
  had caused itself, and a repair fleet closed all ten. Two harness facts worth
  carrying forward: the capture driver dismisses the combat tutorial coach, so
  no screenshot shows a first-time player's first fight; and every cross-screen
  naming cluster was refuted on the ground that the competing senses never
  co-occur on one screen.
- report: `axiomancer-mobile/docs/reports/UI_FRESH_EYES_SWARM_2026-09-12.md`,
  row-by-row ledger alongside it as `.ledger.md`
- source: ultracode swarm run, 96 agents across five workflows, 0 errors

### [MED] ui-fresh-eyes sweep 2026-09-12 — 21 rows shipped, a large candidate set still open
- pass: dedicated UI fresh-eyes sweep (not a `/critique` pass — no 6-finding cap), archive-pre-revamp:plan/archive/2026-09-25-trim-t4/plan/2026-09-12-ui-fresh-eyes.prompt.md adjusted for ultracode
- viewport: 375x812 and 1280x800
- auth_state: fixture-booted, static preview export (no Docker, no dev server in the container)
- category: meta
- observation: a full 27-route x 2-viewport walk plus an eight-lens observation
  fleet. Twenty-one findings were verified individually and fixed in the same
  sitting, each with a guarding test and a re-exported before/after capture —
  among them a raw float in a stat readout, engine slugs printed to the player,
  a character sheet whose grace and alignment were never wired to the state
  they read, a DERIVED table with three headers over two columns, and the six
  console errors the build has carried for several passes. Console is now clean
  at every captured cell. The sweep's own candidate set is much larger than
  what shipped and is NOT verified; the report keeps it separate on purpose.
  Full write-up, gate results, refuted rows and the deferred decisions:
  axiomancer-mobile/docs/reports/UI_FRESH_EYES_2026-09-12.md, with the raw
  candidate table beside it in the same directory.

### [LOW] mobile — combat die/card-face components accrete hex literals against the AXM-token doctrine
- pass: combat declutter residue (PR #135, 2026-07-19)
- viewport: n/a
- auth_state: n/a
- category: engineering
- observation: the package doctrine says "no hex literals (use AXM tokens)", but CombatDie's cube greys, the card face's scrim/rarity/glyph-pop colors, and HazardDie's palette all carry raw hex — the cube recut + glyph-pop pass (PR #135) extended an already-widespread pattern rather than fixing it.
- evidence: CombatDie.tsx (cube greys, rim colors), CombatBoard.tsx (READ_ACCENT, rarity colors, lighten/darken helpers), components/hazard/palette.ts.
- suggested fix: a token-hygiene pass folds the recurring combat/hazard colors into the AXM runtime palette; new code then has a token to reach for.
- source: owner session 2026-07-19 (press-fate/momentum/dice PR)

### [MED] engine hooks missing for two ratified-adjacent bridge shapes
- pass: session-closeout 2026-07-12 (commit ffadca96)
- viewport: n/a
- category: engine-gap
- observation: two ratified-adjacent bridge shapes have no engine hook:
  (1) player-side affliction-expiry → Soul (the Soul economy counts
  ENEMY afflictions only), and (2) a rungs-denied ledger for
  STAGGER → REPRISE causality. Both bridge cards were shipped
  nearest-buildable instead; the killed bridges barbed-compliment and
  interest-on-the-flesh point at the re-homes.
- evidence: session A/B report + card notes in
  `archive-pre-revamp:plan/archive/2026-09-25-trim-t4/plan/tuning/2026-07-11-honest-rebaseline-and-evidence.md`.
- suggested fix: add the two hooks as small engine substrate items in
  the next engine phase, then revisit the killed bridge designs.
- source: session closeout

### [MED] UI-communication testing gap — sim evidence is text-blind
- pass: session-closeout 2026-07-12 (commit ffadca96)
- viewport: mobile
- category: process
- observation: the sim/evidence loop cannot see player-facing WORDING.
  The user caught a three-surface contradiction (keyword gloss vs
  detail modal vs card face) that no agent test covered — fixed in
  8c25374e, and this closeout fixed another (stale RUPTURE cap gloss
  in `axiomancer-mobile/state/combat/keywords.ts`), but the class is
  ungated.
- evidence: fix commit 8c25374e; the card-face-honesty guard test
  covers face formatting, not cross-surface numeric consistency.
- suggested fix: run a /deep-playtest pass post-merge focused on
  copy consistency, and add the WS9.3 "why did the enemy change
  plan?" question to the next /combat-playtest brief. Consider a
  guard test that derives every printed cap/constant gloss from the
  engine constants.
- source: user + session closeout

### [LOW] `web:container` dev-server script is broken
- pass: 1 (commit 6e23724a)
- viewport: n/a
- category: infra
- observation: `axiomancer-mobile/scripts/dev-server-container.sh`
  (`npm run web:container`) pulls Expo via `npx --yes expo start`
  inside a throwaway `node:20-alpine` container, which resolves a
  different/incompatible Expo CLI version than the repo's pinned
  one and fails immediately with `SyntaxError: Error reading Expo
  config at /app/app.config.ts: Unexpected token '{'`, exiting
  before it ever binds the port (`web:container:wait` then fails
  with "container is not running"). Worked around this pass by
  running `npx expo start --web --port 8081` directly on the host
  from `axiomancer-mobile/`, which uses the repo's already-installed
  Expo 54.0.35 and bundles cleanly.
- evidence: container log —
  `SyntaxError: Error reading Expo config at /app/app.config.ts`.
- suggested fix: pin the container's Expo CLI to the repo's
  installed version (e.g. run `node_modules/.bin/expo` from the
  mounted repo instead of `npx --yes expo`), or drop the container
  path in favor of the host-run command until fixed.
- source: critique pass 1

> Seeded 2026-07-03 from the retired `/archive` critique history —
> only the recurring *patterns* were carried; stale one-off rows
> were dropped. Each maps to category `external-critique`.

### [LOW] aftermath — the parley "Heart Opens" reward panel is a pixel-art heart, style outlier
- pass: session-critic 2026-08-31 (Phase V8 closure `/critic-loop`
  screenshot pass, `axiomancer-mobile/screenshots/audit-2026-06/after/27-aftermath-parley.png`)
- viewport: 390x844 (audit-capture rig)
- category: visual / aesthetic cohesion
- observation: the "an accord" heart art is a chunky 16-bit pixel-art
  sprite, sharply out of style against the ink-woodcut/engraving art
  every other screen uses — reads as a placeholder that never got
  swapped when the Woodcut Codex direction landed.
- suggested fix: replace with a woodcut-style bleeding/sacred-heart
  illustration matching the engraving direction (candidate for a
  `/forge` art tick or the V-sequence's PixelEmblem carve-out review —
  confirm whether this is the intentional PixelEmblem exception before
  swapping).
- source: loop

## Done

### [x] [LOW] /settings — the TEXT SIZE row wraps and leaves LARGER alone on a second line — RESOLVED 2026-12-31 (branch loop/iterate-settings-text-size-row: the segment chips share one line)
- pass: 144 (commit cbfcda2a6)
- viewport: mobile
- category: visual
- observation: at 375 wide the four text-size chips (SMALL, DEFAULT, LARGE, LARGER) do not fit one row, so LARGER sits by itself under SMALL, which reads as a stray control rather than the fourth step of a scale
- evidence: mobile/16-settings.png, TEXT SIZE panel
- suggested fix: give the chips equal flex width so the four share one row, or lay them out two by two
- source: critique:drive

### [x] [LOW] /settings — the sound note says effects are still to come, and seven play — RESOLVED 2026-12-26 (branch loop/next-343.3: the note says what plays and that the music switch leaves it alone)
- pass: session 2026-12-25 (commit 67a5b0e2c)
- viewport: both
- category: copy
- observation: under SOUND EFFECTS the Settings screen says "sound effects are still to come — the slider is kept for the build that brings them", while the game plays seven effects (card, die, hit, block, fall, win, reward) at that slider's volume
- evidence: `axiomancer-mobile/state/presenters/settings.engine.ts:55` (`soundNote`), drawn at `components/settings/SettingsBody.tsx:185`; `state/presenters/sound.engine.ts` (`SOUND_EFFECTS`), played by `playEffect` in `lib/platform/audio.ts`
- suggested fix: game copy, so T's words: drop the note, or have it say what the slider does now
- source: user + session closeout

### [x] [LOW] /cache — the chest art sits in a hard black square over the parchment map band, so it reads as a pasted image — RESOLVED 2026-12-25 (commit 367eee2a6, branch loop/next-337.2; the chest is re-keyed clear of its black box and a soft shadow is drawn under it)
- pass: 125 (commit ceb3bb7f5)
- viewport: mobile
- category: visual
- observation: the red chest is drawn on an opaque black 160px square centred on the sepia map header; the square's edges cut across the map at both viewports.
- evidence: `mobile/12-cache.png`, the square at roughly x 108-267, y 65-222.
- suggested fix: ship the chest with a transparent background (or mask it to the band's vignette) so it sits on the map like the arena plates do.
- source: critique:drive

### [x] [MED] docs / loop — four files still say the loop is off until NX1i, which T closed — RESOLVED 2026-12-24 (branch loop/iterate-nx1i-wording)
- pass: `/oversight`, 2026-12-23
- viewport: n/a
- category: docs
- observation: `march` and `night` are enabled on GitHub, but the text still says they are disabled and that nobody runs `/next` unattended.
- evidence: AGENTS.md ("From the cut-over until NX1i"), `.github/workflows/README.md` (the `march.yml` and `night.yml` rows), and the NX1i comments in those two workflows.
- suggested fix: say the loop is on, and drop the NX1i wording.
- source: T, via `/oversight`

### [x] [LOW] /quest — THE PAY prints "+40 XP" over "+10 shillings", so two lines of one ledger use two cases, where the cache, village and forge spell the unit "SHILLINGS" — RESOLVED 2026-11-30 (branch loop/iterate-copy-case-footer: questShillingsLine returns "+N SHILLINGS"; pinned in quest.engine.test.ts and quest.screen.test.tsx)
- pass: 111 (commit 3a8c0821)
- viewport: mobile (375x812) and desktop (1280x800)
- category: visual
- observation: the quest's pay lines sit in one mono column; the XP line is upper case and the shillings line lower case. Every other price or reward on the road (cache chips "+6 SHILLINGS", stall and rest "6 SHILLINGS", the forge) reads upper case since the pass 84 shilling sweep.
- evidence: `.critique-artifacts/mobile/14-quest.png`; `axiomancer-mobile/state/presenters/quest.copy.ts:46` returns `+${amount} shillings`.
- suggested fix: return `+${amount} SHILLINGS` in `quest.copy.ts` and pin it in the quest presenter test; copy only.
- source: critique:drive (unattended)

### [x] [LOW] exploration / desktop — the hub's footer line still says "tap a trodden one to walk back" to a mouse player, in the same sentence that says "choose a glowing node" — RESOLVED 2026-11-30 (branch loop/iterate-copy-case-footer: the drawer line reads "choose a glowing node, or a trodden one to walk back."; pinned in exploration.engine.test.ts)
- pass: 111 (commit 3a8c0821)
- viewport: desktop (1280x800), also mobile
- category: voice
- observation: WR1a's new walk-back clause reintroduced the touch verb the pointer-neutral sweep (pass 92 row, c6daa798) removed from this very drawer line. One sentence now uses "choose" for one node and "tap" for the other, and on desktop there is nothing to tap.
- evidence: `.critique-artifacts/desktop/11-late-game-hub.png` (footer); `axiomancer-mobile/state/presenters/exploration.engine.ts:605`; pinned in `state/e2e/exploration.engine.test.ts:587`.
- suggested fix: "choose a glowing node, or a trodden one to walk back." in the presenter and its test; copy only.
- source: critique:drive (unattended)

### [x] [LOW] combat preview — a `phases` foe's threat rows open to repeat the move name already in the header, and an unbeaten DANGER row opens to nothing
- pass: 113 (commit 594a0d81)
- viewport: mobile (375x812) and desktop (1280x800)
- category: comprehension
- observation: on the Float-Eye preview, the first row is open by default. Under "PHASE 1 · ATTACK · LONG LOOK" its body says only "Long Look". Every row keeps its chevron and "tap to read this phase" hint, but once the EN1 telegraph drops the numbers (A4), a `phases` move has nothing more to read. The unbeaten DANGER row (A5) expands to an empty body. So the accordion promises detail it no longer has, and the open first row costs a line of the fold on a screen whose ENTER COMBAT button is already below it at both sizes.
- evidence: `.critique-artifacts/mobile/03-combat.png` and `desktop/03-combat.png` (row 1 body "Long Look"); `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:799-833` (the `p.enemyMove` branch renders `moveName` or `null`).
- suggested fix: for an `enemyMove` row, drop the chevron, the open state and the hint, and render it as a static header, keeping the branch and deck-foe rows as accordions. Pin it in `combat-encounter.screen.test.tsx`. Presentation only, no new copy.
- source: critique:drive (unattended)
- closed 2026-11-30 (stale on main): no file under `axiomancer-mobile` carries the "tap to read this phase" hint or a phase-row accordion now; the combat preview the row describes is gone, so there is nothing to change.

### [x] [LOW] /village — the Anvil says its name twice ("THE ANVIL" label over a "THE ANVIL" row), and it is the one counter whose copy is typed into the screen
- pass: 110 (commit c8b1e1a8)
- viewport: mobile (375x812) and desktop (1280x800)
- category: voice
- observation: every other counter pairs a section label with a different row name ("A BED FOR THE NIGHT" over REST, "THE CARD SHOP" over the cards). The Anvil prints "THE ANVIL" as its label and again as its row name, so the text reads "THE ANVIL / THE ANVIL / HONE, TEMPER, SWAP A DIE, UPGRADE A CARD". It is also the one counter whose label, line and price copy sit as literals in the component rather than in `village.copy.ts` (the package rule: no hardcoded player-facing copy in components). At both viewports it sits under the fold, and at 1280 only its bare label peeks above the exit bar.
- evidence: `.critique-artifacts/mobile/07-village.txt` ("THE ANVIL" twice); `desktop/07-village.png` (label alone above TAKE THE ROAD); `axiomancer-mobile/app/village/index.tsx` the `vm.anvil` block (`THE ANVIL` at the section label and the row name, "hone, temper, swap a die, upgrade a card", `FROM ... SHILLINGS`) against `state/presenters/village.copy.ts` (`VILLAGE_CARD_SHOP_LABEL`, `VILLAGE_REST_LINE`).
- suggested fix: move the Anvil's label, line and price string into `village.copy.ts` (a `VILLAGE_ANVIL_LABEL` in the "A BED FOR THE NIGHT" register, e.g. "THE SMITH", over the THE ANVIL row), so the label and the row say different things; presentation only, pinned in the village screen test.
- closed 2026-11-30 (stale on main): the hub has no label-over-row pair now; the Anvil is one `KeeperButton` labelled `VILLAGE_HUB_SMITH_LABEL` (`BLACKSMITH`, in `village.copy.ts`), so the repeat and the typed copy are gone.
- source: critique:drive (unattended)

### [x] [LOW] satchel / mobile — at 375 wide the filter tabs clip their own labels: PHIALS reads "HIALS" and SEALED reads "EALED" under the frame's corner filigree
- pass: 119 (commit 4ab7d18d)
- viewport: mobile (375x812)
- observation: the five filter tabs (ALL, GEAR, PHIALS, STUFF, SEALED) are each about 70px wide; the label plus its count overruns the plate, the first letters of PHIALS and SEALED sit under the left corner ornament and the counts touch the right edge. Desktop is fine.
- evidence: `.critique-artifacts/mobile/13-satchel.png` (tab row at y ~510); tab labels from `state/presenters/inventory.engine.ts`, plate from `components/experience/looks.ts`.
- suggested fix: at phone width drop the letter spacing and the plate's side ornaments (or let the row scroll), so each label clears the frame; pin the fit in the inventory screen test.
- source: critique:drive (unattended)
- fixed: tab labels one line, shrink to 70%, vellum tab padding 4 (PR #1763, 2026-11-29)

### [x] [MED] exploration / desktop — the level-15 hub opens with the pilgrim's own node above the frame, so the first view shows open roads leading from somewhere off-screen — RESOLVED 2026-11-23 (stale: `computeFocusTransform` now centres the current node on both axes (`tx = w/2 - cx*scale`, `ty = h/2 - cy*scale`) at a contain floor (`minScaleFor`, T 2026-10-31); the focus box and `settleAxis` the row describes are gone. Branch loop/iterate-hub-focus-node pins it in MapCanvas.test.tsx at 1260x500 with the node at the sheet top, middle and bottom; critique:drive shows the dotted node centred on both hubs at 1280 and 375)
- pass: 109 (commit 1250f1d9)
- viewport: desktop (1280x800)
- category: navigation
- observation: on the `sage-bw-door-gate` hub at 1280 the camera's first frame shows eight open (gold-ringed) nodes and several roads running up off the pane's top edge, but no dotted "you are here" node anywhere; the pilgrim's node sits above the frame. The same fixture at 375 shows it at about (200, 248), and the level-1 hub at 1280 shows it only 40px under the pane's top edge. A first-time player sees choices with no origin until they press the recentre button, which runs the same fit and lands in the same place.
- evidence: `.critique-artifacts/desktop/11-late-game-hub.png` (no dotted current node; roads exit the top near x 680) against `mobile/11-late-game-hub.png`; `desktop/05-exploration-hub.png` (windmill node at y about 210, the pane's top at 170). `axiomancer-mobile/components/exploration/MapCanvas.tsx` `computeFocusTransform`: the scale is floored at `minScaleFor` (the plate covers the pane, #1046, T 2026-10-28), and on the wide, short desktop pane that floor is likely above the scale that fits the focus box's height, so the box overflows the pane and the vertical centre can drop the current node out. The `settleAxis` comment promises it never takes a focus node off-screen; that holds only when the box fits.
- suggested fix: keep the cover floor (T's ruling), but when the floored scale cannot fit the whole focus box, centre the overflowing axis on the current node instead of the box's middle (still clamped by `settleAxis`), so the pilgrim's node is always in the first frame; pin it in `MapCanvas.test.tsx` with a 1260x500 viewport and a focus box taller than the pane.
- pass 110 note: not reproduced at 1280 on the rebuilt Breakwater (BW1b): the `sage-bw-door-gate` hub now frames the dotted current node at about (500, 495). The fixture moved, not the fit: `computeFocusTransform` still floors the scale at `minScaleFor` with no overflow rule, so the row stands.
- source: critique:drive (unattended)

### [x] [MED] combat / phases foe — the preview and board number each loop move as a "PHASE", so Float-Eye reads as an 8-step fight whose DANGER lands on turn 5, where the rule gives it 2 phases and a DANGER at 30% — RESOLVED 2026-11-23 (stale: no component renders the THREAT SEQUENCE preview, `phaseBadge` or the dock ledger pips since the board and reveal redesign; `threatPhaseHeader` and `revealDangers` are read only by tests and `CombatFooterDock.tsx` prints no phase count. A view-model fix with per-phase sections was built on branch loop/iterate-phase-labels (7909f292f) and kept unmerged, since nothing on screen would read it; reopen if a phase preview returns)
- pass: 113 (commit 594a0d81)
- viewport: mobile (375x812) and desktop (1280x800)
- category: comprehension
- observation: since EN1a/EN1f, Float-Eye is a `phases` foe: it loops Long Look, Afterimage, Shut Lid and Stare until its VITAE crosses 30%, then plays its DANGER and loops its second phase (D116; brief `phase_EN1_chapter1_enemies.md`, "normals 2 phases"). The screens instead show the engine's flat move list as numbered phases. The THREAT SEQUENCE preview lists "PHASE 1 · ATTACK · LONG LOOK" through "PHASE 8 · STATUS · STARE", with "PHASE 5 · DANGER" in the middle as though it were the fifth turn. The board header reads "PHASE 1/8 · ROUND 1 · TURN 1", and the dock ledger under VITAE draws 8 pips. A first-time player plans around a DANGER on turn 5 and a fight that ends at phase 8. In fact the loop repeats, so the header goes back to "PHASE 1/8" after Stare, and the DANGER fires only when the foe reaches its HP line. The word "phase" now means two different things on one screen.
- evidence: `.critique-artifacts/mobile/03-combat.png`, `desktop/03-combat.png` (8 rows, DANGER at row 5); `mobile/04-combat-board.png` (header "PHASE 1/8", 8 ledger pips); `axiomancer-mechanics/src/Combat/combat.threat.ts:404-424` (`resolveEnemyPhases` flattens the loops plus DANGERs, numbering `index: out.length + 1`) and `:434` (`nextEnemyPhaseIndex` loops and jumps); `axiomancer-mobile/state/presenters/combat-encounter.engine.ts:1058` (`PHASE ${phase.index}`) and `:2317-2320` (`PHASE ${idx + 1}/${total}`).
- suggested fix: for a `phases` foe, label from `enemyMove`, not the list index. Group the preview under one header per real phase ("PHASE 1 · loops", then "PHASE 2 · below 30%" led by its DANGER row), and have the board header and ledger count `enemyMove.phase + 1` of the foe's phase count. Leave the boss and deck foes on today's labels. Presentation only, no number shown (A4); pin it in `threat-phase-header.test.ts` and `combat-encounter.screen.test.tsx`.
- source: critique:drive (unattended)

### [x] [MED] combat rewards / mobile — at 375 wide the reward card face clips its keyword line, so the Word card reads "VULNERABL" over "25% for 2 turn" — RESOLVED 2026-11-23 (branch loop/iterate-reward-keyword-fit: faces narrower than the hand (reward tiles, the compact staged card) fit the paid line by the faces' measured font advances, half-pixel steps to a floor of 7, never clipping a word; the Word tile reads VULNERABLE / 25% for 2 turns at 375; pinned in paid-line.engine.test.ts and CombatRewardsOverlay.test.tsx)
- pass: 119 (commit 4ab7d18d)
- viewport: mobile (375x812)
- category: mobile
- observation: on the victory screen (`18-victory-levelled`, `19-victory-plain`) the three reward cards sit side by side; the third card's keyword line is cut at the right edge to "VULNERABL" and its line under it to "25% for 2 turn". The Blow and Ward lines fit. The player chooses a card it cannot read in full; desktop shows the whole line.
- evidence: `.critique-artifacts/mobile/18-victory-levelled.png`, `mobile/19-victory-plain.png` (third card); copy from `state/presenters/combat-reward.copy.ts`.
- suggested fix: let the reward face's keyword and detail lines shrink or wrap to the face width (`adjustsFontSizeToFit` with a floor, or two lines) at phone width, as the hand faces already fit their names; pin the 375 case in the reward screen test.
- source: critique:drive (unattended)

### [x] [HIGH] ci / critique-drive — the `combat-board` and `combat-dying` captures stop on the pre-fight preview, and `combat` captures a blank frame, so no pass since 2e1050b91 has seen the live board, the hand or the DY1d skull — RESOLVED 2026-11-23 (branch loop/iterate-critique-drive-board: `live-fight-entry.mjs` gains `revealSettled` and `enterBoard`, a press only after the reveal entrance ends and a rejection when no board mounts; the drive uses them with no catch; both viewports capture the live board and the dying skull; pinned in critique-drive.test.mjs)
- pass: 119 (commit 4ab7d18d)
- viewport: mobile (375x812) and desktop (1280x800)
- category: performance
- observation: `mobile/04-combat-board.png` and `mobile/14-combat-dying.png` (and both desktop copies) show the Quay-Crab preview with ENTER COMBAT and WITHDRAW, where the entries say they show the live board and the dying player's skull portrait. Their `.txt` holds only the preview text ("Quay-Crab / LEVEL 2 92 VITAE / ENTER COMBAT / WITHDRAW"). `03-combat.png` is an all-black frame at both viewports while its `.txt` holds the preview text, so it was taken mid-fade. The manifest marks all three "captured, 0 errors": the drive cannot tell.
- evidence: `axiomancer-mobile/scripts/critique-drive.mjs:186-187` and `:274-275` (the `combat-enter` click and the `combat-board` wait each end in `.catch(() => {})`, so a missed click or a board that never shows is swallowed); the `combat` entry (`:172-178`) has no `settle`.
- suggested fix: drop the two `.catch`es so a board that never shows marks the entry `navError`; wait for the preview to be opaque before the click (the `menuSettled` pattern) and give `combat` the same settle; pin it in `critique-drive.test.mjs`.
- source: critique:drive (unattended)
