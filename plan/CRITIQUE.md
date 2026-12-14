# Critique log

> Last pass: 2026-12-14 at commit 1604344c3
> Pass count: 130

> External-observer feedback for Axiomancer. Populated by
> `/critique` (which drives the local expo-web build with the
> `playtester` agent — there is no hosted URL), drained by
> `/iterate`. See `skills/critique.md` for the contract and
> `plan/bearings.md` § Surface for the local-build adaptation.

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

> **[critique pass 127, 2026-12-02, commit b2ddeb97c] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the title and combat-board
> captures. Only the already-filed hand-card DEAL/GUARD/VULNERABLE text
> cut off at hand width reconfirmed, not re-filed. `deploy:check` could
> not finish (it waits on the running march run); every other run on
> main was green. Zero fresh findings this pass.

> **[critique pass 126, 2026-12-01, commit 691abc1c0] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the title, combat-board and satchel
> captures. Only already-filed items reconfirmed and not re-filed: the
> satchel filter tabs and the hand-card DEAL/GUARD/VULNERABLE text cut off
> at hand width. Zero fresh findings this pass.

> **[critique pass 121, 2026-11-25, commit 88714df38] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the satchel, combat-board and
> rest captures plus every screen's text. Only already-filed items
> reconfirmed and not re-filed: the satchel filter tabs clipping
> "PHIALS"/"SEALED" (pass 119, still Pending) and the hand-card
> DEAL/GUARD/VULNERABLE text cut off at hand width. The `[content]`
> lines on the rest, village, cache and death screens are fixture
> placeholders, not findings. Zero fresh findings this pass.

> **[critique pass 51, 2026-09-25, commit e073bb6e] Unattended `/march`
> tick.** Used the non-MCP `critique:drive` transport (§3.5,
> `CRITIQUE_VIEWPORT=both`), mobile (375×812) and desktop (1280×800),
> against the full 11-screen set (title, onboarding, combat preview,
> live combat-board, exploration hub, dialogue, village, cutscene,
> rest, hazard, late-game hub) — 22 captures, 0 nav trouble, 0
> console/page errors. Read every screenshot directly across both
> viewports. This pass lands right after the T2a trim merge
> (`cb178978`/`e073bb6e` — legacy d20 pipeline + derived-stats cut) and
> its CI-repair follow-up; confirmed no visible regression from that
> work on any of the 11 screens. Previously-filed candidates
> reconfirmed unchanged and not re-filed: the village "Void
> Essence"/"Heart Draught" wearer wording (pass 41, still Pending), the
> dialogue reply-card label echo ("WHAT NEEDS DOING?"/"LEAVE HIM BE.",
> still Pending), the mobile and desktop combat-board's DoT paid-value
> chip mid-token wrap (`SPOILED POULTICE` → "8/p"/"ay", pass 49, still
> Pending; desktop `THE LONG LENT` "Deal 14" chip also still wraps at
> the same card width), the late-game hub's faint unlabeled desktop
> oval (declined per pass 34/39/40, still ambiguous). The relics'
> description-repeats-signature-name pattern (e.g. Gorgon Brand: "A
> blade that turns the argument to stone. Grants The Stilling.") was
> checked against `relic.library.ts` and confirmed to be the
> deliberate house format across all 11 relics, not a copy bug — not
> filed. Zero fresh findings this pass.

> **[critique pass 52, 2026-09-25, commit 2a484f98] Unattended `/march`
> tick.** Used the non-MCP `critique:drive` transport (§3.5,
> `CRITIQUE_VIEWPORT=both`), mobile (375×812) and desktop (1280×800),
> against the full 11-screen set — 22 captures, 0 nav trouble, 0
> console/page errors. Read every screenshot directly across both
> viewports. This pass lands 40 commits after pass 51 (e073bb6e), which
> is entirely the T2a-tail through T5 trim/archive cycle (dead-code and
> stale-doc removal, the Upgradeable-Dice flag collapse, a combat dice
> off-color CI fix, GLYPHS-pilot and Codex-aesthetic cuts) — no surface
> under critique's screen set was touched by any of it, and none shows
> a regression. Previously-filed candidates reconfirmed unchanged and
> not re-filed: the village "Void Essence"/"Heart Draught" wearer
> wording (pass 41, still Pending), the dialogue reply-card label echo
> (still Pending), the mobile/desktop combat-board DoT paid-value chip
> mid-token wrap (pass 49, still Pending), the late-game hub's faint
> unlabeled desktop oval (declined per pass 34/39/40, still ambiguous),
> and the relics' description-repeats-signature-name pattern (confirmed
> deliberate house format, not a bug — pass 51). Zero fresh findings
> this pass.

> **[critique pass 54, 2026-09-26, commit 5d6eca56] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. First pass
> since map revamp M3a moved the new-game start to the Breakwater. The
> title screen copy was never updated for that move (filed MED). Also
> filed LOW: the combat preview prints the opening tell twice.
> Reconfirmed and not re-filed: the DoT chip mid-token wrap (pass 49,
> Pending), the late-game hub's faint desktop oval (declined), and the
> painted "AxiomanceR" wordmark (waits on new art, per bearings).

> **[critique pass 55, 2026-09-26, commit bd517cf9] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route bounces to the title with no save, as before;
> the fixture-booted late-game hub covers that screen). 24 commits after
> pass 54: map revamp M3b/M3c, T's calls D30-D35 (#394), and the title-line
> fix. Re-verified: pass 54's MED title finding now reads "Your path begins
> on the coast, at a windmill above the breakwater." at both viewports
> (fixed at `1f5fa3b3`/`048eef75`; the row still needs moving to Done).
> Filed MED: D33 reworded two of fishing-village's "breakwater" lines, but
> its arrival scene, Old Marrow's quest offer, the quest text and a gate
> fight still send the player to "the breakwater", which is now the Act 1
> map they walked first. Reconfirmed and not re-filed: the combat
> preview's doubled opening tell (pass 54, Pending), the DoT chip
> mid-token wrap (pass 49, Pending; desktop "Dea"/"14", "POIS"/"8/p"/"ay"),
> the late-game hub's faint desktop oval (declined), and the relic
> "Grants X" echo (pass 53, Pending).

> **[critique pass 56, 2026-09-27, commit 16fb2990] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save; the
> fixture-booted late-game hub covers that screen). 12 commits after pass
> 55: map revamp M3d (the Lantern Deep) and M3e (fishing-village after Act
> 1), the card hold (D36-D38), and two baseline re-stamps. No new map
> surface is in the screen set yet, and none of the 11 screens shows a
> regression. Housekeeping: moved pass 54's title row to Done, since it
> was fixed at `1f5fa3b3` and verified on screen twice. Filed MED: all six
> hazard intros narrate the player in the third person as "he", while
> every other narrated screen says "you". Checked and not filed: the
> late-game hub states the travel instruction three times, but the chip
> fades after 5 s (`exploration/index.tsx:47`). The chart also shows
> empty space past the sheet edge, which is the deliberate no-clamp trade
> documented at `MapCanvas.tsx:323`. Reconfirmed and not re-filed: the
> fishing-village "breakwater" lines (pass 55, Pending; the arrival and
> quest strings are unchanged), the combat preview's doubled opening
> tell (pass 54, Pending), the DoT chip mid-token wrap (pass 49,
> Pending; desktop "POIS"/"8/p"/"ay"), and the relic "Grants X" echo
> (Pending).

> **[critique pass 57, 2026-09-27, commit 409b72bf] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save; the
> fixture-booted late-game hub covers that screen). 14 commits after pass
> 56. Only M4 (the Lantern Deep's vault door into the Aporia) touched
> product. The rest were M5's map docs, the stat-model plan (D39-D42),
> three zero-diff steward passes, a digest and a baseline re-stamp. The
> Aporia door is not in the screen set, and none of the 11 screens shows a
> regression. Checked and not filed: the combat preview's five
> identically labelled "PHASE N · SURGES" rows are the Brine Hag's real
> sequence, not a render bug. The late-game hub's GRACE meter is not
> filed either, because T6 removes GRACE (D39). The mobile hand fan's
> "CHILBLA IN ..." wrap is the ratified two-line-then-ellipsis rule
> (Done, burn-day 3.13). Reconfirmed and not re-filed: the six hazard
> intros' "he"/"his" (pass 56, Pending), fishing-village's "breakwater"
> lines (pass 55, Pending), the doubled opening tell (pass 54, Pending),
> the DoT chip mid-token wrap (pass 49, Pending; desktop "Dea"/"14",
> "POIS"/"8/p"/"ay"), and the relic "Grants X" echo (Pending). Zero fresh
> findings this pass.

> **[critique pass 58, 2026-09-27, commit 36238fd8] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save; the
> fixture-booted late-game hub covers that screen). 22 commits after pass
> 57: T6 (alignment, philosophy and GRACE removed), S3 (stat scaling), P1
> (the purge: the player library is the grey office) and the keyword
> audit. The hand is now A Plain Blow / Ward / Word, and the hazard intro
> says "you" (pass 56's row is Done at `9cf50a65`). Filed MED: T6 ungated
> the four "observer recognition" replies along with the rest, so a first
> meeting with Old Marrow offers "sees who you have become" and answers
> "since we last spoke". Filed MED: A Plain Word, in every starting hand,
> shows its FREE VULNERABLE as "×24" beside its paid "+60%". Checked and not
> filed: the Brine Hag's "shakes off 4 PLEA" is live, because the starting
> Suppliant's Ring applies PLEA; "THE LEDGER" tab is the memoir, not the
> deleted alignment Ledger. Reconfirmed and not re-filed: the DoT/debuff
> chip mid-token wrap (pass 49, Pending; now also desktop "VUL"/"+6"/"%" on
> A Plain Word), fishing-village's "breakwater" lines (pass 55, Pending;
> Marrow's offer unchanged), the doubled opening tell (pass 54, Pending),
> and the relic "Grants X" echo (Pending).

> **[critique pass 59, 2026-09-28, commit 5ebc7c13] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save; the
> fixture-booted late-game hub covers that screen). 41 commits after pass
> 58. Almost all are plan and loop work: THE REVAMP (D46-D64), R0's
> archive of the content stewards, and the keyword purge (D45). Product
> changes are small: the VULNERABLE percent presenter change, the purged
> glyphs and six retired NPC lines. None of the 11 screens shows a
> regression. Old Marrow's first meeting now offers only "WHAT NEEDS
> DOING?" and "LEAVE HIM BE."; the observer replies are gone. Updated, not
> re-filed: pass 58's A Plain Word row is only half-fixed. The presenter
> now emits "+24%", but `compactFree` drops the "%", so the card face
> reads "+24" beside the paid "+60%" at both viewports (evidence added to
> the row). Reconfirmed and not re-filed: fishing-village's "breakwater"
> lines (pass 55, Pending; Marrow's crab offer at `maps.ts:62` is
> unchanged), the doubled opening tell (pass 54, Pending), the relic
> "Grants X" echo (Pending), and the desktop "VUL"/"+6"/"%" and "GUAR"
> wrap on the hand faces (the `plan/AUDIT.md` row "Post-purge: a staged
> A Plain Word wraps +25% mid-token"). Checked and not filed: the rest
> fixture greys out THE CUT for two reasons, an empty purse and a deck at
> its floor, but prints only the floor. That state is the fixture's
> starting point, not one a player earned. Zero fresh findings this pass.

> **[critique pass 60, 2026-09-29, commit 2d918845] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save; the
> fixture-booted late-game hub covers that screen). 16 commits after pass
> 59: R1 (tooling reset), R2a/R2b (the enemy roster down to three foes,
> the keyword code gone) and R3a (deep stair and vault door sealed,
> northern maps parked). The unfixtured fight is the Brine Hag, one of
> the three survivors, and her preview and board render cleanly at both
> viewports. None of the 11 screens shows a regression. Filed MED: after
> R3a, every state fixture except `fresh-start` boots onto fishing-village
> or a parked map. So five of the six fixture-booted screens show places
> no player can reach, and none shows Act 1. Three of those fixtures sit on
> the map R3b deletes. Updated, not re-filed: pass 58's A Plain Word row
> still reads "+24" beside "+60%" at both viewports (`compactFree`
> unchanged). Checked and not filed: the village shop's Clarity Serum
> ("CLEARS AFFLICTIONS") has nothing to clear now that R2a stripped the
> afflictions, and the relics' "GRANTS …" lines point at purged keywords.
> The ratified item and relic phases own both (`plan/revamp/items.md`
> carrier sweep; R4). Reconfirmed and not re-filed: the doubled opening tell
> (pass 54, Pending), fishing-village's "breakwater" lines (pass 55,
> Pending; R3b deletes the map), the relic "Grants X" echo (Pending), and
> the desktop "VUL"/"+6"/"%" wrap on the hand faces (the `plan/AUDIT.md`
> post-purge row).

> **[critique pass 61, 2026-09-29, commit 0be3bb1c] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 12
> commits after pass 60: R3b (fishing-village purged), R3c (Act 1 hygiene,
> shillings) and R4 (ten GUARD 5 signature placeholders, The Open Hand
> befriend). The rest and late-game-hub fixtures now stand on the
> Breakwater, and both render cleanly at both viewports. Filed MED: the
> Breakwater's two inn rests (`bw-9`, `bw-13`) are described as paid
> lodging, but the rest screen offers REST as "Sleep where you stand.
> Free." Updated, not re-filed: pass 60's fixture row is half addressed
> (dialogue, village, cutscene and hazard still boot onto parked maps);
> pass 58's A Plain Word row still reads "+24" beside "+60%". Checked and
> not filed: the village shop now sells three relics under three different
> "GRANTS ..." names that all "RAISE GUARD 5 FOR 4 CONVICTION." at 35s to
> 45s. That is D47's deliberate placeholder ("keep the names, flat cost",
> `plan/revamp/relics.md` R4), and B1 (owner-led) replaces it. Every
> relic-selling market sits on a parked map, which the `plan/AUDIT.md` row
> "Act 1 has no shop" already tracks. The pass 55 fishing-village
> "breakwater" row is now moot, since R3b deleted the map; `/iterate` can
> close it. Reconfirmed and not re-filed: the doubled opening tell (pass
> 54, Pending).

> **[critique pass 62, 2026-09-30, commit 3293e959] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 15
> commits after pass 61: R5 (healing potions only) and R6a (hazard reset),
> plus plan rows for D68-D71. The Glen Market's stall now carries only the
> Minor Healing Potion among consumables, with VITAE copy that reads
> cleanly. Filed MED: on the 375-wide phone the combat rail's five-mark
> phase ledger stacks as a vertical column under the hand. Reconfirmed and
> not re-filed: pass 61's inn-rest wording, pass 60's fixture row (the
> hazard capture is still caverns' Flooded Undercroft, so R6a's honest
> reward screen has not been seen by the critique lens), pass 58's A Plain
> Word "+24" beside "+60%", and pass 54's doubled opening tell.

> **[critique pass 63, 2026-09-30, commit aea7593b] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 14
> commits after pass 62: R6b (the minimal hazard deck) and the engine
> purge R7a-R7c, plus the R7e plan row. No screen shows a regression from
> the purge. Filed LOW: on the 375-wide phone the two corner medallions
> cover the effect rows of the fan's two end cards, which are the only
> cards the fan does not cover. Reconfirmed and not re-filed: pass 62's
> phase ledger column, pass 61's inn-rest wording, pass 60's fixture row,
> pass 58's A Plain Word "+24" beside "+60%", and pass 54's doubled
> opening tell. Checked and not filed: on desktop the hand faces of A Plain
> Ward and A Plain Word wrap their paid chips mid-token ("GUAR" / "12",
> "+6" / "%"). That is the `plan/AUDIT.md` row "Post-purge: a staged A
> Plain Word wraps +25% mid-token", seen here on the hand face as well as
> the staged card, so its fix should cover both. The combat preview's
> "they telegraph WHAT, not their stance", the board's "NO STANCE" and
> "Punishes HEART / Yields to BODY" chips are stance UI that R7d removes.
> The Glen Market's three GUARD 5 relics are R4's placeholders, and R7e
> strips them.

> **[critique pass 64, 2026-10-01, commit c46565c3] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 15
> commits after pass 63: R7c2-R7c3 (engine purge), R7d-R7d2 (stance
> removal), R7e (the parked world's content) and D73. No screen shows a
> regression from them. Filed LOW: with stance gone, the threat sequence's
> four collapsed rows read "PHASE n · ATTACKS" word for word and hide the
> rising damage. Housekeeping: moved three rows to Done. Pass 60's fixture
> row is fixed by R7e (every gated capture is on the Breakwater now). Pass
> 54's doubled tell went with R7d's stance hint. Pass 55's fishing-village
> row has been moot since R3b deleted the map. Reconfirmed and not
> re-filed: pass 63's corner medallions over the end cards ("Dea" under
> END), pass 62's phase ledger column, pass 61's inn-rest wording, and pass
> 58's A Plain Word "+24" beside "+60%". Checked and not filed: the staged
> dialogue, shop and cutscene print R7e's placeholder copy, which is
> deliberate (D58). The mobile and desktop hazard captures show different
> hazards (Cracked Cliff Path, The Famine March) from the same fixture,
> because the hazard is drawn per arrival. The desktop hand's mid-token
> chip wraps are the AUDIT row pass 63 cited.

> **[critique pass 65, 2026-10-01, commit a6ee8167] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 13
> commits after pass 64: R7e2 (the relic strip), B4 (the card-rules
> inventory, docs only), R8 (mobile cleanup, grey card art, app label) and
> R9 (progression retune). No screen shows a regression from them. R8's
> paintings now sit on all three grey cards at both viewports. Filed LOW:
> the Minor Healing Potion restores 10 VITAE (15 below half) against
> starting pools of 160-170. It costs 12 shillings and heals about a
> quarter of what the free rest gives (43). Reconfirmed and not re-filed:
> pass 64's identical "PHASE n · ATTACKS" headers, pass 63's corner
> medallions over the end cards ("Deal" under END), pass 62's phase ledger
> column, pass 61's inn-rest wording ("Sleep where you stand. Free."
> under the customs-house line), and pass 58's A Plain Word "+24" beside
> "+60%". Checked and not filed: the painted "AxiomanceR" wordmark now
> sits beside R8's "Miserere Mei, Deus" launcher label and the load
> screen's "miserere mei, deus". The wordmark waits on new art, as
> before. The mobile hub's dark band above the chart is the documented
> no-clamp trade (pass 56). The Cut's footnote names the deck floor but
> not the empty purse. One reason is enough to explain a disabled door.

> **[critique pass 66, 2026-10-02, commit 630c40fa] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 14
> commits after pass 65: R9a (fight checkpoint), D74's rehearsal plan,
> R10 (every colour a theme token) and R10b-R10b2 (docs only). R10 is the
> one change that could show on screen. No screen shows a colour
> regression at either viewport: foe bar, dice, card faces, shop, rest,
> hazard frame and hub chrome read as in pass 65. Housekeeping: moved the
> burn-day "reload taken DURING a live encounter" row to Done. R9a shipped
> its shape (a), and engine and mobile tests pin the re-offer. A reload
> mid-fight is out of the transport's reach, so it was not seen on screen.
> Reconfirmed and not re-filed: pass 65's Minor Healing Potion "RESTORES
> 10 VITAE" against 160-170 pools, pass 64's identical "PHASE n · ATTACKS"
> headers, pass 63's corner medallions over the end cards, pass 62's phase
> ledger column, pass 61's inn-rest wording, and pass 58's A Plain Word
> "+24" beside "+60%". Zero fresh findings this pass.

> **[critique pass 67, 2026-10-02, commit 0a5a3199] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 13
> commits after pass 66: R10c, R10c2 and R10c3 (docs and code comments
> only) and a consolidate pass. None of it touches a screen, and no
> screen changed: the combat board, rest, hazard and late-game hub read
> as in pass 66 at both viewports. Reconfirmed and not re-filed: pass
> 65's Minor Healing Potion "RESTORES 10 VITAE" against 160-170 pools,
> pass 64's identical "PHASE n · ATTACKS" headers, pass 63's corner
> medallions over the end cards, pass 62's phase ledger column, pass
> 61's inn-rest wording, pass 58's A Plain Word "+24" beside "+60%", and
> the desktop "VUL"/"+6"/"%" and "GUAR"/"12" chip wraps (the
> `plan/AUDIT.md` row "Post-purge: a staged A Plain Word wraps +25%
> mid-token"). Zero fresh findings this pass.

> **[critique pass 68, 2026-10-06, commit 534b93f6] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 19
> commits after pass 67: the RC walk fixes, R10d (tutorial removal), the
> RC cut (D76) and the map perf pass (each road in its own strip). The
> hub draws its roads on the sheet at both viewports with no visible
> regression, and the first-fight coach card no longer appears on the
> combat board. Filed two LOW rows on the hazard route-select screen:
> the mobile top strip runs its three segments together, and the opening
> hand's names are clipped by the next card again. Reconfirmed and not
> re-filed: the RC walk row (the hub footer's "the paths close as you go
> deeper" is still item 1), pass 65's Minor Healing Potion, pass 64's
> identical "PHASE n · ATTACKS" headers, pass 63's corner medallions,
> pass 62's phase ledger column, pass 61's inn-rest wording, pass 58's
> A Plain Word "+24" beside "+60%", and the desktop "VUL"/"+6"/"%" and
> "GUAR"/"12" chip wraps (`plan/AUDIT.md`).

> **[critique pass 69, 2026-10-07, commit 60d52715] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 12
> commits after pass 68, mostly critique fixes. Re-verified on screen:
> the hub footer now reads "every path beside trodden ground stays open
> — tap a glowing node to travel." at both viewports (RC walk item 1),
> and the mobile combat rail's ledger reads "PHASE 1/5 · R1 · T1" on one
> row. Filed two LOW rows: the map legend is 8px text with no backing
> plate over the engraving, and the desktop main menu stretches its
> rows 1232px wide under an empty upper half. Reconfirmed and not
> re-filed: pass 68's hazard top strip and clipped hand names, pass 65's
> Minor Healing Potion, pass 64's identical "PHASE n · ATTACKS"
> headers, pass 63's corner medallions, pass 61's inn-rest wording, and
> the desktop "GUAR"/"12" and "VUL" chip wraps (`plan/AUDIT.md`).
> Checked and not filed: the mobile hub's black band above the sheet
> (the documented no-clamp trade, pass 56).

> **[critique pass 70, 2026-10-07, commit 560de043] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 13
> commits after pass 69. Re-verified on screen: the desktop main menu
> now holds its heading and rows in one centred 520px column, the map
> legend sits on its smoked plate, and the threat headers read "PHASE 2
> · ATTACKS · 16". Filed two LOW rows on the pre-fight preview: on
> desktop its threat rows stretch edge to edge under a centred portrait,
> and an opened phase repeats the header's figure as "(+11 damage)".
> Reconfirmed and not re-filed: pass 68's hazard top strip and clipped
> hand names, pass 65's Minor Healing Potion, pass 63's corner
> medallions, pass 61's inn-rest wording, and the desktop "GUAR"/"12"
> and "VUL" chip wraps (`plan/AUDIT.md`). Checked and not filed: the
> mobile title's ~180px black band between the art and the tagline (the
> documented `contain` trade in `TitleScreen.tsx`), and the fixture
> dialogue/cutscene placeholder lines (fixture content, not shipped).

> **[critique pass 71, 2026-10-08, commit 3c58c902] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 13
> commits after pass 70. Re-verified on screen: the desktop combat
> preview holds the foe and its threat rows in one centred column, an
> opened phase reads "(11 damage)" unsigned, the inn's REST reads "A bed
> for the night, on the house.", the hazard hand fan names every card
> whole ("PILGRIM'S BLESSING", "SURE FOOTING"), and the mobile hazard top
> strip keeps its segments apart. Filed a MED voice row (the Creeping Rot
> hazard's `scenario` line still says "his arm"; the pass 56 fix and its
> test cover `intro` only) and a LOW desktop row (the rest and shop rows
> stretch edge to edge, so a price sits ~1200px from its name).
> Reconfirmed and not re-filed: pass 65's Minor Healing Potion, pass 63's
> corner medallions, and the desktop "GUAR"/"12" and "VUL" chip wraps.
> Checked and not filed: the mobile hazard top strip now ellipsizes its
> instruction to "CHOOSE TO PROC…" (the pass 68 fix's accepted trade);
> the mobile hub's black band above the sheet (the no-clamp trade, pass
> 56); the mobile title's black band (`contain` trade); and the fixture
> placeholder lines in dialogue, cutscene and village (fixture content,
> not shipped). The desktop hazard route panels are also full width but
> carry a three-column threshold grid that uses the width, so they are
> left out of the LOW row.

> **[critique pass 72, 2026-10-09, commit 19459d23] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 12
> commits after pass 71. Re-verified on screen: the rest and settlement
> screens hold their rows in one centred 520px column on desktop, with
> the price beside its name. Filed one LOW visual row: the settlement
> screen's kicker and its TAKE THE ROAD bar sit on the 28px vignette
> frame, not inside it. Reconfirmed and not re-filed: pass 65's Minor
> Healing Potion ("RESTORES 10 VITAE" against "RESTORES 43 VITAE" at
> rest), pass 63's corner medallions ("Dea" under END on mobile), RC
> walk item 9 (the mobile hazard fan's PILGRIM'S BLESSING "RE-CAST +D"
> clipped), and the desktop "GUAR"/"12" and "VU"/"+" chip wraps
> (`plan/AUDIT.md`). Checked and not filed: the main menu's empty upper
> half at both viewports (`MainMenu.tsx` seats the column at the bottom
> on purpose; filling the space would take art); the mobile title's
> black band (`contain` trade) and the mobile hub's black band above the
> sheet (no-clamp trade, pass 56); the cutscene's SKIP straddling the
> frame corner (a corner control, readable); and the fixture placeholder
> lines in dialogue, cutscene and village (fixture content, not shipped).

> **[critique pass 74, 2026-10-10, commit f91bc9e8] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 12
> commits after pass 73. Re-verified on screen: the desktop hand lays its
> five cards side by side with every paid column showing, and the desktop
> hazard route select holds one centred column. Filed a MED row: that
> same desktop fix now shows the long-standing paid-column wrap on every
> A Plain Word, which reads "VU…" / "+6" / "0%" (the `plan/AUDIT.md`
> post-purge row, raised here because the fan used to hide it). Filed a
> LOW row: the desktop title's three-step scrim draws two hard horizontal
> seams across the art, one through the king's crown and one through his
> beard. Reconfirmed and not re-filed: pass 73's mobile hub black band,
> pass 65's Minor Healing Potion, pass 63's corner medallions, and RC
> walk item 9 (the mobile hazard fan's PILGRIM'S BLESSING "RE-CAST +D"
> under IRON GRIP). Checked and not filed: the main menu's empty upper
> half (bottom-seated on purpose), the mobile title's black band
> (`contain` trade), and the fixture placeholder lines in dialogue,
> cutscene and village (fixture content, not shipped).

> **[critique pass 75, 2026-10-10, commit 720ca33d] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 18
> commits after pass 74. Re-verified on screen: both desktop A Plain Word
> cards print "VULNERABLE" and "+60%" whole, the desktop title's scrim
> fades with no seam through the king, and the mobile map plate meets the
> pane's top edge with no black band. Filed a MED row: the mobile hub
> opens the Breakwater at the zoom-out floor (about 0.15x), so the 44px
> node markers draw at about 6px and "tap a glowing node" has almost
> nothing to tap. Filed a LOW row: a hazard hand card with a two-line name
> clips its paid row's effect line ("RE-CAST +DIE", "DRAW 2") at its own
> bottom edge, on desktop where no card overlaps it. Reconfirmed and not
> re-filed: pass 65's Minor Healing Potion, pass 63's corner medallions,
> and RC walk item 9. Checked and not filed: the main menu's empty upper
> half (bottom-seated on purpose), the mobile title's black band
> (`contain` trade), the mobile hazard strip's "CHOOSE TO PROC…" (pass 68
> trade), and the fixture placeholder lines in dialogue, cutscene and
> village (fixture content, not shipped).

> **[critique pass 76, 2026-10-11, commit 69971f5c] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 13
> commits after pass 75, and none of them changes a screen in the set
> apart from the hazard crack overlay's highlight offset (`7c256e72`). The
> route cards' crack strokes draw as before, and the capture logs no
> `translateX`/`translateY` warning. Reconfirmed and not re-filed: pass
> 75's mobile hub zoom floor (the Breakwater's nodes still draw as specks
> at 375 wide), pass 75's hazard hand-card effect-line clip (desktop
> PILGRIM'S BLESSING "RE-CAST +DIE", SURE FOOTING "DRAW 1"), pass 65's
> Minor Healing Potion, pass 63's corner medallions, and RC walk item 9.
> Checked and not filed: the customs-house line "The clerk takes
> shillings, not names" above a FREE rest (pass 61's fix chose "on the
> house", which squares the two), the main menu's empty upper half
> (bottom-seated on purpose), the mobile title's black band (`contain`
> trade), the mobile hazard strip's "CHOOSE TO PROC…" (pass 68 trade), and
> the fixture placeholder lines in dialogue, cutscene and village (fixture
> content, not shipped). Zero fresh findings this pass.

> **[critique pass 77, 2026-10-11, commit cb1f6e41] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 22 commits
> after pass 76. Most of them are off the screen set: Blood Price revision
> 2 and its relics, card programs on the board (no program card in the
> fixture hand), the pacing sim, the dev menu, Open Vein's TETHER order,
> the Doorwarden's ramp, and the cache/Anvil plate fix (neither screen is
> in the set). On screen, the Brine Hag board's hand still reads A Plain
> Word "+24%" free / "VULNERABLE +60%" paid and A Plain Blow "Deal 12",
> both whole on desktop. Reconfirmed and not re-filed: pass 75's mobile
> hub zoom floor, pass 75's hazard hand-card effect-line clip (desktop
> BALANCE POLE "RE-CAST +DIE", SURE FOOTING "DRAW 1"), pass 65's Minor
> Healing Potion, pass 63's corner medallions, and RC walk item 9. Checked
> and not filed: the free row naming its effect by glyph alone ("+24%"
> beside the VULNERABLE glyph, "+4" beside the GUARD shield). That is the
> card face's own grammar, the same on every card, not a regression. Also
> checked and not filed: the customs-house line above a FREE rest, the main
> menu's empty upper half, the mobile title's black band, the mobile hazard
> strip's "CHOOSE TO PROC…", and the fixture placeholder lines. Zero fresh
> findings this pass.

> **[critique pass 78, 2026-10-11, commit a944d1a3] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 14 commits
> after pass 77; two touch the screen set. The hub's map node marks hold
> their 28px floor (pass 75's zoom-floor row, fixed in e6970c5c) and read
> clearly at both viewports. On desktop the hazard hand's utility cards now
> print their whole effect line ("DRAW 1", "DRAW 2", fixed in 05665523).
> That fix was vertical. On the mobile hazard (Hunted by Bandits), Read the
> Wind's effect line is cut short sideways by an ellipsis, so one fresh
> LOW is filed. Reconfirmed and not re-filed: pass 65's Minor Healing
> Potion, pass 63's corner medallions ("Dea" under END), and RC walk item
> 9. Checked and not filed: the cold `/(tabs)/exploration` capture landing
> on the title (the drive opens it with no save, by design) and the
> fixture placeholder lines. One fresh finding this pass.

> **[critique pass 79, 2026-10-12, commit f2065459] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 21 commits
> after pass 78; the one that touches the screen set is #499, the new
> title sequence (the Doré shore plate, the "Miserere Mei, Deus" wordmark
> carried from splash to menu). Three fresh LOWs, all on that screen: the
> faded title copy stays in the accessibility tree under the menu, the
> drive captures the title before its 2.65s intro reaches EMBARK, and the
> desktop menu rows overhang the 464px plate. Checked and not filed: the
> cold `/(tabs)/exploration` capture landing on the title (no save, by
> design), the fixture placeholder lines, the hazard strip's "CHOOSE TO
> PROC…" and the hub's "tap a glowing node" hint (RC2 walk item 13).
> Three fresh findings this pass.

> **[critique pass 80, 2026-10-12, commit 01d3ce8d] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 15 commits
> after pass 79, all loop and plan work (R11 reopening the loop); none
> touches app or engine code (only the mechanics lexicon and CLAUDE.md),
> so every screen matches pass 79. Reconfirmed and not re-filed: pass
> 79's three title LOWs (the drive still captures the wordmark alone at
> 0.7s; the desktop menu rows still overhang the plate), pass 65's Minor
> Healing Potion ("RESTORES 10 VITAE, 15 BELOW HALF"), and pass 63's
> corner medallions over the mobile fan's end cards. Checked and not
> filed: the cold `/(tabs)/exploration` capture landing on the title (no
> save, by design), the fixture placeholder lines, the mobile hazard
> strip's "CHOOSE TO PROC…" (pass 68 trade), and the desktop combat
> board's card faces (no chip wraps mid-token). Zero fresh findings this
> pass.

> **[critique pass 81, 2026-10-13, commit 63c8a6f1] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 23 commits
> after pass 80: R12a (measured truth) and CS1 (card-spec lint) plus
> telemetry and digest. No `axiomancer-mobile` change; the one engine
> edit that touches play code (`walkAct1` now also returns
> `fightLevels`) is read only by the measurement, so every screen
> matches pass 80. Reconfirmed and not re-filed: pass 79's title LOWs
> (the desktop menu rows still overhang the plate), pass 65's Minor
> Healing Potion ("RESTORES 10 VITAE, 15 BELOW HALF"), and pass 63's
> corner medallions over the mobile fan's end cards. Checked and not
> filed: the cold `/(tabs)/exploration` capture landing on the title (no
> save, by design), the mobile hazard strip's "CHOOSE TO PROC…" (pass 68
> trade) and the hub's "tap a glowing node" hint (RC2 walk item 13).
> Zero fresh findings this pass.

> **[critique pass 82, 2026-10-13, commit 330ec3e2] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 12 commits
> after pass 81: RH1 (roster-health lenses, a mechanics CLI and its
> engine test), the R12a truth run, expand pass 32 and telemetry. No
> `axiomancer-mobile` change and no play-code edit, so every screen
> matches pass 81. Reconfirmed and not re-filed: pass 79's title LOWs,
> pass 63's corner medallions over the mobile fan's end cards. Checked
> and not filed: the inn's "takes shillings" scene line beside REST's
> "on the house" (pass 72's chosen copy), the dialogue fixture's
> placeholder lines, and THE CUT dimmed at the 10-card floor (its reason
> prints beneath it). Zero fresh findings this pass.

> **[critique pass 84, 2026-10-14, commit dd61ec90] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 39 commits
> after pass 83: GS1 (Globals stack), BT2a (one card face, D91) and SF1
> (SACRIFICE floor) merged. The live combat board was read but nothing
> filed on it: BT2b (board layout, D92) is rewriting the fan, footer,
> portrait and END, so the mobile hand cards running under the portrait
> and END medallions belong to that PR (same root as pass 63's corner
> medallions row). Reconfirmed and not re-filed: pass 83's capture-settle
> row (fourth die still airborne in both `04-combat-board.png`), pass
> 82's inn-line and THE CUT floor calls, the unfixtured exploration hub
> bouncing to the title (no state, by design). Two fresh findings.

> **[critique pass 85, 2026-10-14, commit 93f05dfe] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 16 commits
> after pass 84: BT2b (combat board layout, D92: footer dock, full-width
> hand, intent top-left) merged as #529, plus the pr-resolve fix (#526).
> The only play-code change is the combat board, so the pass read the
> live board closely; every other screen matches pass 84. Pass 63's
> corner-medallion and the fan-hint rows are gone (closed by #529).
> Reconfirmed and not re-filed: pass 83's capture-settle row (fourth die
> still tilted in both `04-combat-board.png`), pass 84's sealed node mark
> (claimed by #528) and village "12s" price, the antagonist's VITAE
> double-announce row. Checked and not filed: the covered fan cards
> cutting their names and effect rows (each card is whole when lifted)
> and the top-left intent reading "−11" (D92 placement). Three fresh
> findings.

> Earlier pass banners (passes 13-50) and two 2026-07-18 residue notes are archived verbatim in `archive-pre-revamp:plan/archive/CRITIQUE_2026.md`.

> **[critique pass 86, 2026-10-14, commit eb4b804b] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 12 commits
> after pass 85: the sealed node mark (#528) and the village SHILLINGS
> prices (#531) merged, plus expand pass 34. Verified on screen: the
> stalls read "12 SHILLINGS" at both viewports, and every road on the
> walked sheet now ends on a mark. Reconfirmed and not re-filed: pass
> 83's capture-settle row (fourth die still airborne), pass 85's Blow
> FREE pill and dock VITAE width (claimed by #534 and #535), the
> unfixtured exploration hub bouncing to the title. Banner placed below
> the archive note, not after pass 85, so it does not touch the lines
> #534 and #535 rewrite. One fresh finding.

> **[critique pass 87, 2026-10-14, commit a397d3a0] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 17 commits
> after pass 86: the Blow FREE pill (#534), the dock VITAE cap (#535),
> the drive settle (#537), the ledger label (#539), forge SHILLINGS
> (#541), union merge moves (#543) and the hazard springs (#545).
> Verified on screen: the title is captured at full opacity with EMBARK
> lit, all four dice sit flat in both `04-combat-board.png`, and both
> A Plain Blow cards carry a "+4" sword pill. Pass 83's capture-settle
> row is closed by #537. Reconfirmed and not re-filed: the unfixtured
> exploration hub bouncing to the title, the legend's SEALED key (pass
> 86 row), the Minor Healing Potion (pass 65), the covered fan cards
> cutting their names on a phone (each is whole when lifted). One fresh
> finding: on desktop the capped VITAE column leaves END beside it, not
> at the right.

> **[critique pass 88, 2026-10-15, commit 1df5499e] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 13 commits
> after pass 87: PF4 (no exploration map under live combat, #553), the
> size and area/review PR labels, the repo rename and expand pass 35.
> PF4 is not on screen here: the drive opens `/combat-encounter` on its
> own, not through the hub's overlay. Every other screen matches pass 87.
> Reconfirmed and not re-filed: pass 87's desktop END row (END still at
> x~440-550), the unfixtured exploration hub bouncing to the title, the
> top-left intent column far from the foe on desktop (D92 placement,
> pass 85), the covered fan cards cutting their names and effect rows
> on a phone (each is whole when lifted). One fresh finding: the board's
> phase line is 9px, does not scale, and spells ROUND and TURN as "R"
> and "T".

> **[critique pass 89, 2026-10-15, commit 2927472f] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 14 commits
> after pass 88: the dock END row (#555), the HUD phase line (#557),
> the SACRIFICE-floor announce (#559) and the any-rest scar mend
> (#562). Verified on screen: desktop END sits at the far right, and
> the phase line reads "PHASE 1/5 · ROUND 1 · TURN 1" in both
> viewports, so pass 87's and pass 88's rows are closed. The scar mend
> is not on screen (the rest fixture carries no scar); its rest-shelter
> comment and the Scarred desc ("until you next rest") agree with it.
> Reconfirmed and not re-filed: the unfixtured exploration hub bouncing
> to the title, the mobile hazard strip's "CHOOSE TO PROC…" (pass 68
> trade), the legend's SEALED key (pass 86 row), the covered fan cards
> cutting their names on a phone. One fresh finding: the rest and cache
> screens' line "The node is spent the moment you stopped here" mixes
> tenses.

> **[critique pass 90, 2026-10-16, commit 6b5e2b6d] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 14 commits
> after pass 89: the combat route and the overlay-era delete (CR1a,
> CR1b), the level curve (LV1), the parent-replay eval (EV1b), Sentry
> perf (PF3) and two plots. No screen in the set changed shape; the
> drive opens `/combat-encounter` on its own, so CR1b's route is not on
> screen, and the SELF level-up modal is not in the set. Reconfirmed
> and not re-filed: pass 89's "you stopped here" tense row (both rest
> captures), the unfixtured exploration hub bouncing to the title, the
> mobile hazard strip's "CHOOSE TO PROC…" (pass 68 trade), the legend's
> SEALED key (pass 86 row). One fresh finding: after LV1 the late-game
> hub's Sage reads LVL 15 with 680 VITAE, a pool no level-15 pilgrim
> can reach.

> **[critique pass 91, 2026-10-16, commit ef1d1dd3] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 19 commits
> after pass 90: the hazard puzzle engine (B3a-B3d, no screen yet),
> EV1c/EV1d, the dev-section collapse and map wheel zoom (#590), and the
> RV1 plot. Only #590 reaches a screen in the set. Reconfirmed and not
> re-filed: pass 90's level-15 Sage at 680 VITAE (both hub captures),
> pass 89's "you stopped here" tense row (both rest captures), the
> unfixtured exploration hub bouncing to the title, and the mobile hazard
> strip's "CHOOSE TO PROC..." (pass 68 trade). One fresh finding: the map
> gesture line still reads "drag · pinch" on desktop, where #590 made
> the mouse wheel the zoom.

> **[critique pass 92, 2026-10-17, commit c49902c7] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 19 commits
> after pass 91: B3e hazard demo puzzles (dev-menu board, not in the
> set), the /dev menu slim, RV1a verify-gate, the map gesture line
> (#598) and the preset stat curve (#600). Confirmed fixed: pass 90's
> level-15 Sage now reads 290/290 VITAE in both hub captures, and the
> desktop chart reads "drag · scroll to zoom". Reconfirmed and not
> re-filed: pass 89's "you stopped here" tense row (both rest captures),
> the unfixtured exploration hub bouncing to the title, and the mobile
> hazard strip's "CHOOSE TO PROC..." (pass 68 trade). Two fresh
> findings, both born of #598: the transport's mobile viewport reports a
> mouse, so mobile captures now show the desktop gesture line; and the
> desktop hub and hazard still tell a mouse player to "tap".

> **[critique pass 93, 2026-10-18, commit 1a0e7b58] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 12 commits
> after pass 92: the drive's touch context (#606), pointer-neutral verbs
> (#604), the RV1b shadow reviewer and telemetry. Confirmed fixed: the
> mobile hub capture now reads "drag · pinch" and desktop keeps "drag ·
> scroll to zoom"; the desktop hub drawer reads "choose a glowing node"
> and the hazard hand "CHOOSE A CARD TO READ IT". Reconfirmed and not
> re-filed: pass 89's "you stopped here" tense row (both rest captures),
> the desktop title menu overhanging its plate (Pending, PR #614 open),
> the unfixtured exploration hub bouncing to the title, and the mobile
> hazard strip's "CHOOSE TO PROC..." (pass 68 trade). Two fresh
> findings: the cutscene still prints "· tap ·" to a mouse player, the
> remainder #604 did not reach; and the CONVICTION caption under the
> rune column's ◆ chip is 6px with font scaling off.

> **[critique pass 94, 2026-10-18, commit 757d79ff] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 15 commits
> after pass 93: the cutscene pointer verbs (#621), the CONVICTION
> caption (#618), the desktop title menu plate (#614), the Global copy
> label (#616), the VITAE double announce (#612), the B3e2 live puzzle
> UI (dev board, not in the set), RV1c and the HP1 plot. Confirmed
> fixed: the cutscene reads "· continue ·" at both viewports, the
> desktop title menu sits inside its plate, and the CONVICTION caption
> under the rune column's chip is legible at both viewports. Checked and
> not filed: the faint strokes across the hazard risk-route card are the
> deliberate `Cracks` overlay (`RouteSelect.tsx`), and the threat rows'
> "PHASE n · ATTACKS · N" is the 2026-10-07 resolution. Reconfirmed and
> not re-filed: pass 89's "you stopped here" tense row (both rest
> captures), the unfixtured exploration hub bouncing to the title, and
> the mobile hazard strip's "CHOOSE TO PROC..." (pass 68 trade). Zero
> fresh findings this pass.

> **[critique pass 95, 2026-10-19, commit 5b2059cb] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 19 commits
> after pass 94: HP1a, HP1b and HP1c (hazard puzzle engine: no bin,
> signed costs; the puzzle board is a dev surface, not in the set), the
> HP2/HP3/CT1/RS1 plots, the deadline reminder and the measured truth
> runs. None of it reaches a screen in the set, and none of the 22
> captures shows a regression against pass 94. Checked and not filed:
> UNBROKEN OATH printing "DRAW 2" on both lines of the desktop hazard
> hand is its data (`drawBase` = `drawPowered`, a gold major effect in
> `hazard.content.ts`). Reconfirmed and not re-filed: pass 89's "you
> stopped here" tense row (both rest captures), the unfixtured
> exploration hub bouncing to the title, the mobile hazard strip's
> "CHOOSE TO PROC..." (pass 68 trade), and the covered fan cards
> cutting their names on a phone (pass 88; whole when lifted). Zero
> fresh findings this pass.

> **[critique pass 96, 2026-10-19, commit 01b69c66] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 14 commits
> after pass 95: HP1c2 (cost card rules), HP2a (card audit pool), HP3a
> (puzzle roll and draw), a CI fixture fix and the measured truth runs.
> All of it lands in the hazard puzzle engine and its dev board
> (`/devpuzzle`, not in the set); the one live-screen diff is
> `HazardOverlays.tsx` naming its 1700ms roll timeout
> `DICE_ROLL_OVERLAY_MS`, no behaviour change. No capture shows a
> regression against pass 95. Reconfirmed and not re-filed: the village
> Minor Healing Potion row, the exploration legend's SEALED key, the
> covered fan cards cutting their names on a phone (pass 88), and the
> mobile hazard strip's "CHOOSE TO PROC..." (pass 68 trade). Zero fresh
> findings this pass.

> **[critique pass 97, 2026-10-19, commit c9e41d58] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 14 commits
> after pass 96: HP3b (puzzle rerolls replay the cast tumble), HP1d,
> RV2, the potential-assets seal, the VE1 and TP1 plots and the measured
> truth run. The one live-component diff is `HazardBoard.tsx` taking an
> optional `dieRolls` prop that only the dev puzzle board passes, and
> `TumblingDie` now wrapping the shared `DieTumble`; the live hazard tray
> and cast interstitial render as before. No capture shows a regression
> against pass 96. Reconfirmed and not re-filed: the rest/cache tense
> row, the village Minor Healing Potion row, the exploration legend's
> SEALED key, the covered fan cards cutting their names on a phone (pass
> 88), the mobile hazard strip's "CHOOSE TO PROC..." (pass 68 trade) and
> the unfixtured exploration hub bouncing to the title. Zero fresh
> findings this pass.

> **[critique pass 98, 2026-10-20, commit f8058ad6] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 22 commits
> after pass 97: VE1a (one shared web export), VE1b (the web ready
> signal), HP2b and HP2c (dev puzzle board, not in the set), the TP1a
> title plate docs, the RV review fixes and a labyrinth e2e race fix.
> The one live-app diff is `_layout.tsx` setting `data-axm-ready` once
> the fonts settle; no player-facing screen changed, and the title,
> combat, board, hub, village, dialogue, cutscene, rest and hazard
> captures show no regression against pass 97. Reconfirmed and not
> re-filed: the rest/cache tense row, the village Minor Healing Potion
> row, the covered fan cards cutting their names on a phone (pass 88),
> the mobile hazard strip's "CHOOSE TO PROC..." (pass 68 trade) and the
> unfixtured exploration hub bouncing to the title (now caught on the
> boot splash). One fresh finding, born of VE1b: the onboarding capture
> no longer waits out the menu's fade-in, so both viewports show the
> CHRONICLE menu ghosted under the title plate.

> **[critique pass 99, 2026-10-21, commit 02f94d07] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 13 commits
> after pass 98: HP4a to HP4d (the thirty candidate hazard puzzles,
> decision pressure and the dev board's candidate groups, none of it in
> the set), IT1a (item glyph resolver; satchel, not in the set), ML1a,
> OV1b and the DL1/UP1/ML1/OV1 plots. No player-facing screen in the set
> changed, and the title, combat, board, hub, village, dialogue,
> cutscene, rest and late-game hub captures show no regression against
> pass 98. No fresh row: the one new observation (the hazard route
> select caught mid-stagger, its risk route and right-hand fan cards
> ghosted at both viewports) shares pass 98's root cause, so it is
> folded into that row, which is raised MED to HIGH because the lens is
> now blind on three screens. Reconfirmed and not re-filed: the
> rest/cache tense row, the village Minor Healing Potion row, the
> covered fan cards cutting their names on a phone (pass 88), the
> mobile hazard strip's "CHOOSE TO PROC..." (pass 68 trade), the
> per-arrival hazard draw (pass 64), and the unfixtured exploration hub
> caught on the boot splash.

> **[critique pass 101, 2026-10-25, commit 83975010] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 13 commits
> after pass 100: the hazard strip fit (#901), the rest/cache tense
> (#912) and the hazard seed (#916) fixes, EM1 and AW1a (measurement and
> the Act 1 walk audit, not in the set), and the plot PRs. The hazard
> strip, hand fan and route cards render whole at both viewports, and
> the rest screen reads in one tense. One fresh row (LOW, a11y): the
> combat preview's "forfeit the path" line under WITHDRAW. Reconfirmed
> and not re-filed: the covered fan names on a phone (pass 100, waiting
> on T's BT2a call), the village Minor Healing Potion row, the map
> legend's SEALED key, and the customs-house "takes shillings" line
> above the free inn REST (pass 72's chosen copy).

> **[critique pass 102, 2026-10-26, commit 4b316aa2] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 12 commits
> after pass 101: BC1 (board cues: your own INFERNO, the BLIZZARD cut,
> END on a dead tray, the float timing) and SG1 (no starting ring), plus
> the plot PRs (LR1, EQ2, SG1 rework, IO1, RW1, PH1, TQ1, BC1). The BC1
> cues need an Elementalist fight or an all-MISS tray, and the set's
> Float-Eye opening board shows neither; its intent pill, chips, hand
> and footer dock render as in pass 101 at both viewports. SG1 leaves no
> mark on the fresh hub. No fresh row. Reconfirmed and not re-filed: the
> WITHDRAW sub-line contrast (pass 101), the covered fan names on a phone
> (pass 100, waiting on T's BT2a call), and the customs-house "takes
> shillings" line above the free inn REST (pass 72's chosen copy).

> **[critique pass 103, 2026-10-26, commit 79ecad63] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 13 commits
> after pass 102: RW1b (the cache's card offer prints its face), PH1a-c
> (the playtest session tool), IO1a/IO1c (iOS beta config and submit),
> the lane-creator skill and the plot PRs (ER1, LR1e, SB1). The only
> player-facing diff is `app/cache/index.tsx`, and `/cache` is not in
> the set, so RW1b shipped unseen by any pass: one fresh row (LOW,
> process). The 11 screens render as in pass 102 at both viewports.
> Reconfirmed and not re-filed: the WITHDRAW sub-line contrast (pass
> 101), the covered fan names on a phone (pass 100, waiting on T's BT2a
> call), the village Minor Healing Potion row and the map legend's
> SEALED key.

> **[critique pass 104, 2026-10-27, commit f7f5530f] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 46 first-parent
> commits after pass 103 (LR1e relics, EQ2a relic slot, art CLI fixes,
> the truth run). Zoomed crops of the small numerals found one fresh
> row: Pirata One's zero is a barred slab that reads as an 8, and three
> screens print a live 0 in it (MED, comprehension). Reconfirmed and not
> re-filed: the covered fan names on a phone (pass 100), the WITHDRAW
> sub-line contrast (pass 101), the `/cache` gap (pass 103), the village
> Minor Healing Potion row and the map legend's SEALED key. The
> pre-fight "PHASE n · ATTACKS · N" header was checked against its
> 2026-10-07 resolution and left alone.

> **[critique pass 105, 2026-10-27, commit 02372412] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 12 first-parent
> commits after pass 104: IT1b (T's relic icons with colour accents on
> the item cards), DF1a/DF1b (the Defender's spikes engine, verbs and
> keywords, with no card in the starter hand), the expand pass and two
> truth runs. IT1b's only surface is the satchel's item cards, and no
> screen in the set opens the satchel, so like RW1b's cache face it
> shipped unseen. That is the `/cache` row's cause again, not a new one:
> the row now names the satchel too and is raised LOW to MED. No fresh
> row. Reconfirmed and not re-filed: the barred zero ("◆ 8 CONVICTION",
> the rest screen's "PURSE 8"), the covered fan names on a phone, the
> WITHDRAW sub-line contrast, the village Minor Healing Potion row and
> the map legend's SEALED key. The dialogue and cutscene "A placeholder
> line." and the "Fixture Shop" names are the fixtures' own content, not
> findings.

> **[critique pass 106, 2026-10-28, commit 4edd5433] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 24 first-parent
> commits after pass 105: the pass-104 zero fix (#1005), DF1c-DF1e (the
> Defender's spikes board, cards and relics), QL1's map-scoped kills,
> three `plot` merges and the truth runs. The fix reached its three named
> readouts (CONVICTION reads "◆ 0", the rest PURSE reads "0"), but an
> enlarged crop of the hazard route ladder shows "RI 28" for a threshold
> of 20: the same barred zero, in a style the fix did not touch. A grep
> finds about a dozen more numeric styles still in `FONTS.gothic`. Filed
> as one MED row for the sweep and a guard, not one per screen. Reconfirmed and not
> re-filed: the covered fan names on a phone, the WITHDRAW sub-line
> contrast, the `/cache` and satchel gap, the village Minor Healing
> Potion row and the map legend's SEALED key. No screen in the set shows
> a Defender card or relic, so DF1d/DF1e also shipped unseen. That is the
> same coverage gap as the `/cache` row, so it gets no new row.

> **[critique pass 107, 2026-10-28, commit bf5bae72] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 19 first-parent
> commits after pass 106: QL1a-QL1c (the quest kind, step rules and the
> new `/quest` screen), DY1a-DY1d (the death rule, the revive and its new
> `/death-return` screen, the dying skull on the combat panes), MD1a/MD1b
> (merge tooling) and the truth runs. No regression on any of the 11
> screens. Both new routes are off the set: `/quest` has a registry
> fixture (`apprentice-staged-quest`, `arrive` pushes it) and
> `/death-return` has a `?preview=1` dev view, yet neither is a SCREENS
> entry, and no fixture boots the board dying, so the DY1d skull went
> unseen too. That is the `/cache` row's cause a fourth pass running, so
> the row names both routes and is raised MED to HIGH; no fresh row.
> Reconfirmed and not re-filed: the barred zero sweep, the covered fan
> names on a phone, the WITHDRAW sub-line contrast.

> **[critique pass 108, 2026-10-28, commit 850ce863] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), the full 15-screen
> set for the first time (#1033 added `/cache`, the satchel, `/quest` and
> `/death-return`): 30 captures, 0 nav trouble, 0 console/page errors. 21
> first-parent commits after pass 107: QL1d (Breakwater quest steps),
> QL1g (the death seam), DY1c (hazard death), DL2a/DL2b and MD1c (tooling)
> and the truth runs. No regression on the 11 known screens. Three rows
> filed, all on the newly reached screens: the cache's column runs the
> full desktop width where rest and quest cap at 520 (MED), TAKE THE GOODS
> hides the rolled goods while the card offer prints its face (LOW), and a
> satchel item tile on desktop is a 390px black well round a 28px glyph
> (LOW). Checked and not filed: `/death-return` prints "[content] YOU
> FELL" and a "[content]" body on purpose (`death-return.copy.ts`; the
> copy waits on T, D88); `/quest` shows the fixture's placeholder giver
> line and step name (fixture data, not shipped copy); the satchel's
> "bare" WEAPON/ARMOR slots (RC2 row 16, accepted). Reconfirmed and not
> re-filed: the barred zero sweep, the covered fan names on a phone, the
> WITHDRAW sub-line contrast, the mobile hub's black band (the no-clamp
> trade).

> **[critique pass 109, 2026-10-29, commit 1250f1d9] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), the 15-screen set:
> 30 captures, 0 nav trouble, 0 console/page errors. 16 first-parent
> commits after pass 108: the cache column and goods reveal, the satchel
> tile width, the gothic figures, the WITHDRAW contrast, the opening-hand
> recorder and #1046 (the map plate always covers the pane). Pass 108's
> three rows read as fixed in the captures. Three rows filed: on desktop
> the level-15 hub opens with the pilgrim's own node above the frame
> (MED), TAKE THE GOODS prints two identical potions as two chips where
> the satchel says x6 (LOW), and the cache's card offer is rolled from
> `Math.random`, not the cache seed, so the two viewports offered
> different cards (LOW). Checked and not filed: `/death-return`'s
> "[content]" copy and `/quest`'s fixture lines (on purpose, as pass
> 108); the Minor Healing Potion's "15 BELOW HALF" (open LOW row);
> THE CUT dimmed with only the deck floor named while the purse is also
> 0 (the floor is the binding reason). Reconfirmed and not re-filed: the
> covered fan names on a phone (waits on T).

> **[critique pass 111, 2026-10-29, commit 3a8c0821] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), the 15-screen set:
> 30 captures, 0 nav trouble, 0 console/page errors. 13 first-parent
> commits after pass 110: IT2 (T's potion icons, #1088), the Merciful
> plan PRs and the docs drift fix. The satchel's Healing Potion tile now
> draws the red-liquid flask at both viewports; no regression elsewhere.
> Two rows filed: the hub's footer line still tells a desktop player to
> "tap a trodden one" (LOW), and the quest pay prints "+40 XP" over
> "+10 shillings" in two cases (LOW). Checked and not filed: the cache's
> goods chips stay text-only beside the new icon (IT2's brief does not
> name the cache); `/death-return` and `/quest` placeholder copy (on
> purpose, as pass 108). Reconfirmed and not re-filed: the covered fan
> names on a phone, the Anvil label twice, the rest "full" twice, the
> cache's repeated potion chips.

> **[critique pass 112, 2026-10-30, commit 0f0727a8] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), the 15-screen set:
> 30 captures, 0 nav trouble, 0 console/page errors. 12 first-parent
> commits after pass 111: HD1a (the mechanics residue: the shop reducer
> deleted, the Breakwater's Anvil villages named), the Merciful plan PRs,
> the lane-creator spells plan and a measured truth run; nothing under
> `axiomancer-mobile/` changed, and every capture matches pass 111. One
> row filed: the satchel's purse prints "⚜ 75", a mark no other screen
> uses, and its PURSE and BURDEN · STONE labels are typed into the screen
> (LOW). Checked and not filed: `/death-return` and the fresh hub's
> "[content]" quest lines and the "Player" name (placeholder content,
> D88); "STONE" as the burden unit (voice, and the tooltip explains it).
> Reconfirmed and not re-filed: the covered fan names on a phone, the
> Anvil label twice (its desktop row still sits under the pinned TAKE THE
> ROAD bar), the rest "full" twice, the cache's repeated potion chips,
> the hub's "tap a trodden one", the quest pay's two cases.

> **Pass 123 (2026-11-27, commit e62b0bc64, mobile, `critique:drive`).** All 19
> screens captured, 0 console and 0 page errors. Filed nothing new. Reconfirmed
> and not re-filed: the covered hand-fan card text on the live board ("DEAL",
> "VUL" clipped; BT2b rewrites the fan), the "[content]" host line in the
> village fixture (placeholder content, D88).

## Pending

### [LOW] /cache — the chest art sits in a hard black square over the parchment map band, so it reads as a pasted image
- pass: 125 (commit ceb3bb7f5)
- viewport: mobile
- category: visual
- observation: the red chest is drawn on an opaque black 160px square centred on the sepia map header; the square's edges cut across the map at both viewports.
- evidence: `mobile/12-cache.png`, the square at roughly x 108-267, y 65-222.
- suggested fix: ship the chest with a transparent background (or mask it to the band's vignette) so it sits on the map like the arena plates do.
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
- category: visual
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

### [x] [LOW] docs — `plan/revamp/card-rules-inventory.md` §17 still says a Global is "unique in play" — RESOLVED 2026-11-13 (annotated "superseded by GS1" in the inventory row)
- pass: antagonist on PR #520 (GS1, commit fc4aa159)
- viewport: n/a
- category: comprehension
- observation: GS1 marks the stacking rule experimental in `cards.md`, `card-spec.md`, `game-model.md`, the atlas and the gloss. The B4 inventory's "Ratified, not built" table still lists "Global: FREE 3 turns, PAID rest of combat, unique in play". The inventory is a dated snapshot, so this may be intended, but it is the one remaining line that states the old rule.
- evidence: `plan/revamp/card-rules-inventory.md:343`
- suggested fix: either annotate the row "(superseded by GS1, experimental)" or leave it as history and say so in the file header.
- source: antagonist, PR #520

### [x] [LOW] critique / coverage — MU1 shipped the background music and its Settings MUSIC slider, but no critique pass can see `/settings`: the screen set never opens it — RESOLVED 2026-11-13 (critique-drive.mjs: a cold-enterable `settings` entry)
- pass: 114 (commit ef02913e)
- viewport: mobile (375x812) and desktop (1280x800)
- category: navigation
- observation: the only player-facing change since pass 113 is MU1, whose single control is the MUSIC volume row on the Settings screen (`musicVolume`, default 70). The title menu offers SETTINGS ("theme · motion · text · sound", `02-onboarding.txt`), and `/settings` is pushed straight from it (`app/index.tsx:53`) with no game-state gate. Even so, none of the 15 `critique:drive` entries opens it. So the music and sound rows, the theme and text-size steps and the reset copy have never been looked at by an unattended pass. The SOUND EFFECTS note ("sound effects are still to come") now sits beside a MUSIC slider that does play sound, and no pass has checked how the two rows read together.
- evidence: `axiomancer-mobile/scripts/critique-drive.mjs:154` (`SCREENS`, no `settings` entry); `.critique-artifacts/manifest.json` (15 screens per viewport, none `/settings`); `axiomancer-mobile/state/presenters/settings.engine.ts:42-44` (`music: 'MUSIC'`, `sfx`, `soundNote`).
- suggested fix: add a cold-enterable `{ name: 'settings', path: '/settings' }` entry to `SCREENS` (door 1 in the file's own header comment) that captures after fonts settle, and list it in `skills/critique.md` §3. This is tooling only and changes no game code.
- source: critique:drive (unattended)

### [x] [LOW] settings presenter — the header still says the music volume is "kept for the audio build (nothing plays yet)", one tick after MU1 made it play the theme — RESOLVED 2026-11-13 (618361ae5, header rewritten)
- pass: 114 (commit ef02913e)
- viewport: n/a (source)
- category: voice
- observation: `settings.engine.ts` opens with the list of what a new player can change, and why each row exists. Its MUSIC / SOUND line says both volumes are kept for a future audio build and that nothing plays yet. Since MU1, `components/BackgroundMusic.tsx` loops the theme at `musicVolume` and pauses it for fights and hazards. Only the sound-effects half is still to come, which the player-facing `soundNote` already says correctly. The next tick that reads this header to change a settings row will take the music slider for a dead control.
- evidence: `axiomancer-mobile/state/presenters/settings.engine.ts:13`; `axiomancer-mobile/state/settings.ts:52` (`musicVolume` doc names `BackgroundMusic.tsx`); `axiomancer-mobile/components/BackgroundMusic.tsx`.
- suggested fix: rewrite the line as "MUSIC / SOUND  the theme's volume (MU1); sound effects are still to come". This is a comment only.
- source: critique:drive (unattended)

### [x] [MED] general — /pilot: worktree fallback, content-PR holds, RAM — RESOLVED 2026-11-13 (skills/pilot.md: Step 3 marks content-PR chunks that wait on T's merge; §5 gains the manual-worktree fallback and a free-RAM check)
- pass: user-jot (commit 4421cbd8)
- viewport: unspecified
- auth_state: anonymous
- category: observation
- observation: /pilot 178 (2026-11-12) hit three gaps skills/pilot.md does not cover. (1) The Agent tool's isolation: "worktree" failed twice ("Could not read the repository git config to neutralize filter drivers") while git read the config fine; the run went on with a hand-made `git worktree add -b loop/next-<id> ../wt-<id> origin/main` and an absolute-path brief, which §4 and §5 never mention. (2) Every chunk touching `World/MapEvents/content.ts` was held by pr-merge for T's hand merge (content PR), so wave 3 waited hours on #1633 and #1638 too; the Step 3 gate never told T which chunks would need a hand merge. (3) A UI worker skipped its shots at 0.2 GB free RAM, and was sent back once RAM freed; pilot launches workers with no RAM check.
- evidence: pilot 178 ledger and digest (PRs #1628, #1632, #1633, #1638); the pr-merge notice "PR 1633 not merged: content PR (changes axiomancer-mechanics/src/World/MapEvents/content.ts): T approves game writing by merging it"
- suggested fix: in skills/pilot.md, add the manual-worktree fallback to §5; have the Step 3 table mark chunks whose files pr-merge holds for T (content paths), and tell T at the gate that those waves start on T's merge; add a free-RAM check before each wave launch (under 6 GB, say so and launch fewer workers).
- source: user
