# Revamp — relics and signature skills

> Part plan of [THE REVAMP](README.md). Phases **R4** (placeholders, loop)
> and **B1** (the relic pass, owner). Decision D47. Status: RATIFIED 2026-09-28 (D64).

## Where things stand

Signature skills are an always-available kit outside the deck, paid in
Conviction (◆) and granted only by the 11 signet relics
(`Items/relic.library.ts`, `grantsSignature`; defined in
`Combat/combat.signature.ts`). The card purge (P1) covered player cards
only, so all 11 survived:

| Signature | Relic slot | Cost | Effect today |
|---|---|---|---|
| Read the Entrails | armor | 1 | reveal next stance check |
| Press Fate | charm | 4 | reroll miss faces |
| Second Wind | armor | 4 | draw 2 + heal |
| Cold Counsel | charm | 4 | draw 2 |
| The Unbroken Stride | feet | 4 | surge |
| The Butcher's Bill | weapon | 6 | 2 dmg per stack of every effect on the foe |
| The Endless Labor | hands | 6 | permanent empower |
| **The Open Hand** | ring (Suppliant's Ring) | 6 | QUARTER + 6 flat damage |
| The Stilling | weapon | 8 | petrify; STAGGER vs boss/unique |
| The Oath Kept | amulet | 8 | POISON +3, never fizzles |
| The Mounting Dread | head | 9 | Creeping Doom +3 |

> **D72 (2026-09-30):** phase R7e deletes the ten non-starter relics. For
> the Act 1 checkpoint, the Suppliant's Ring is the only relic. The table
> below is the pre-R7e record that B1 starts from.

## Known issue — The Butcher's Bill is unbounded (fix in B1)

`combat.signature.ts:131,191`: 2 damage per stack of every effect on the
enemy. A Plain Word lands VULNERABLE at intensity 25+ (heart-scaled), and
player-applied statuses skip the intensity cap of 30 (`Effects/index.ts:24,70`).
One Word → the Bill hits ≈50; two → ≈100; no ceiling, at 6◆. T ruled
(2026-09-28): no stopgap; R4 removes it by making the Bill GUARD 5, and B1
must not reintroduce a per-stack reader without a cap or a distinct-effect
count. The cap bypass for player statuses is a separate latent hazard for
any future stack-reader.

## R4 — Signature placeholders (loop)

T, 2026-09-28: "let's set all their effects to GUARD 5. Then we can clean up
more keywords." Then: keep the names, flat cost.

1. **Ten signatures → GUARD 5** at one flat Conviction cost (default 4◆,
   A Plain Ward's PAID parity). Names and relics unchanged; each description
   becomes one line ("Raise GUARD 5."). The `kind` switch collapses to
   `guard` + `mercy`; delete the scout/reroll/sustain/draw/surge/empower/
   control/dot/conclude branches and their constants
   (`HARD_CONTROL_BOSS_STAGGER`, `PRESS_FATE_COST`, …).
2. **The Open Hand stays special — it becomes a real befriend.** The
   Suppliant's Ring was the first-node hand-over (removed in phase SG1, T
   2026-10-25: a run starts with no relic; the ring stays in the library for
   a later lane) and T kept it then: "Leave the starting ring with befriend." Today it applies
   QUARTER + 6 damage and *never* opens mercy; the only door into the mercy
   choice is the `befriend_attempt` card rider (`Cards/card.engine.ts:382`,
   `Combat/combat.engine.ts:2674`), which no card carries. Rewire The Open
   Hand to perform the befriend attempt itself; drop the QUARTER + damage.
   Cost stays at the flat rate unless the phase finds befriend needs its own.
3. **Befriend data on the survivors:** Brine Hag already has
   `friendshipReward`, `befriendabilityConfig`, journal and pact lines.
   Float-Eye and the Doorwarden have none. Decide per foe: befriendable
   (author minimal data — content, so R4 only *reuses* existing Brine Hag
   lines and marks the other two not befriendable) or not.
4. Relic descriptions: rewrite to what the relic now does (the Suppliant's
   Ring says "Soften the foe toward mercy" — make it true).
5. Fix the stale header comment "combat reads no stat" (false since S3).
6. Carrier sweep (D45): QUARTER, WRATH, CHAIN, STAGGER, PLEA, DRAW, HEAL
   (if no consumable keeps it), BOON/PIP (if only Press Fate carried them)
   lose their last carrier → atlas, gloss, glyph and catalog rows go.
7. Mobile: the signature bar, equip-delta sheet and relic detail read the
   new text; drop presenter branches for deleted kinds.
8. Save migration: none needed (relic ids unchanged).

Gates: README §5; an e2e that The Open Hand opens the mercy choice on the
Brine Hag and that every other signature raises GUARD 5.

## B1 — The relic pass (owner)

T will run a guided pass to "create a few relics" and re-author signatures.
Inputs for that session:

- The Butcher's Bill note above.
- Signatures are the player's only non-card actions; they must obey the
  same carrier rule and the same S3 families as cards (body/mind/heart).
- Relics' `statModifiers` now feed S3 scaling — a stat relic is a scaling
  lever, not a flat bonus.
- Relic identity is `grantsSignature !== undefined` (plus the `relic-`
  prefix); a stat-only relic would need that discriminator changed.
- **Relics open lanes (D68, D71).** Every relic B1 authors names the lane
  (or lane family) it opens; its detail view shows that name. Equipped
  relics decide the combat card-reward pool, so B1 and the card sessions
  (B6) are coupled: a lane relic needs its lane's cards.
- **Lane relics stack (D100).** 1-2 relics of one lane give 1 lane card
  in the 3-card combat reward; 3-4 give 2; all 5 relic slots give 3.
  Only three relic slots exist (D105), so the 3-of-3 row is reached, if at
  all, by a set bonus: T's design session SB1
  (`plan/phases/phase_SB1_set_bonuses.md`), not B1. SB1's draft
  (`sets.md`, 2026-12-21, stand-in for T): the table counts set pieces, a
  lane's three relics plus its weapon and armor, and the weapon and armor
  count only while a relic of the lane is worn. All five give 3.
- **Relic sources (D71), for now:** quests give designated relics;
  elites have a low chance of dropping a random relic. There is no starting relic:
  the first lane opens with the first lane relic (D71).
- **Lane relics plotted as LR1 (T, 2026-10-25).** The Bleeding Signet opens
  Blood Price; every lane relic's detail view shows "Lane: <lane name> (while worn)" (D107);
  five new relics (two Blood Price, three Elementalist), T's content, written
  by T in session (LR1b, done 2026-10-25) and recorded in "The lane relics
  (LR1b)" below; quests are the primary source, elites drop at a lower
  chance, and each lane's third relic comes only from an elite. Crimson
  Covenant is retired. Brief `plan/phases/phase_LR1_lane_relics.md`. B1
  keeps the rest of the pass.
- Relic reward sources: the hazard deck's "Bonus Relic"/"Shrine Cache" lie
  (they pay shillings) and go in R6; B1 can give relics a real source.

## The lane relics (LR1b)

Authored by T in session, 2026-10-25, verbatim. Signature costs (in
Conviction) are T's starting pitch, to revisit after playthroughs. Built by
LR1d (Blood Price) and LR1e (Elementalist). Quests (T, 2026-10-27, D111; LR1f
skipped): the Elementalist's Belt is the reward of Chapter 1's questline
(`plan/phases/phase_QL1_breakwater_questline.md`); the Ruby Signet, the Bleeding
Signet and the Brooch wait for Chapters 2-4's quest lines.

| Relic | Lane | Signature (cost in Conviction) | Stats | Source |
|---|---|---|---|---|
| Elementalist's Signet | elementalist | Clear your INFERNO; trigger the foe's STORM (6) | +5 Heart, +20 max VITAE | elite only |
| Elementalist's Brooch | elementalist | Convert the foe's INFERNO into STORM (4) | +5 Mind | quest |
| Elementalist's Belt | elementalist | Convert all BLIZZARD into STORM (3) | +5 Body | quest |
| Crimson Circlet | blood-price | Your next SACRIFICE heals you instead; it still counts as a SACRIFICE (TETHER, sacrifice-triggered Globals, anything that reads SACRIFICE) (5) | +5 Body, +20 max VITAE | elite only |
| Ruby Signet | blood-price | Your next SACRIFICE adds LEECH equal to the VITAE paid, unscaled, to the foe (3) | +5 Heart | quest |
| Bleeding Signet (existing, reworked) | blood-price | HEAL 5; trigger the foe's LEECH (4) | +5 Mind (the +20 max VITAE is removed) | quest |

**Built (LR1d).** Blood Price's three are in `relicLibrary` with
`laneId: 'blood-price'` and their `relicSource`; Crimson Covenant is gone.
Signature ids, kinds and the builder's placeholder names (`[content]`, T to
rewrite): `sig-crimson-circlet` Crimson Return (`sacrifice-heals`, ◆5),
`sig-ruby-signet` Ruby Tithe (`sacrifice-leech`, ◆3), `sig-bleeding-signet`
Open Vein (`heal-trigger-leech`, ◆4). The Open Hand keeps ◆4. Relic stat lines
now include Heart, Body and Mind, added to the fighter's stats at combat
start. An armed SACRIFICE redirect lasts across turns until a SACRIFICE
resolves, and a WAIVED SACRIFICE spends it while healing or adding nothing.

**Built (LR1e).** The Elementalist's three are in `relicLibrary` with
`laneId: 'elementalist'`: `relic-elementalist-signet` (`'elite'`, +5 Heart, +20
max VITAE; `sig-elementalist-signet` Eye of the Storm, `clear-yours-trigger-storm`,
◆6), `relic-elementalist-brooch` (`'quest'`, +5 Mind; `sig-elementalist-brooch`
Kindle the Gale, `foe-inferno-to-storm`, ◆4: only `infFoe` becomes STORM, the
shared stack stays) and `relic-elementalist-belt` (`'quest'`, +5 Body;
`sig-elementalist-belt` Thaw into Thunder, `blizzard-to-storm`, ◆3). The
signature names are placeholders `[content]` for T. The engine helpers are
`programWeatherSignature` and `programWeatherSignatureLive` in
`combat.card-program.ts`. "Your INFERNO" for the refusal is `yourInferno`, so a
lone shared stack of 1 (you lose 0) does not make the Signet live.

**Built (DF1e).** The Defender's three are in `relicLibrary` with `laneId:
'defender'`: `relic-thornback-signet` (`'elite'`, +5 Heart, +20 max VITAE;
`sig-defender-signet` Thorn Mantle, `guard-to-thorns`, ◆5: THORNS equal to your
GUARD, unscaled, refused at 0 GUARD), `relic-mirror-brooch` (`'quest'`, +5 Mind;
`sig-defender-brooch` Mirror Ward, `reflect-half`, ◆3: REFLECT 50%, adds and
refreshes, never refused) and `relic-carapace-belt` (`'quest'`, +5 Body;
`sig-defender-belt` Hold the Line, `hold-guard`, ◆4: sets the same
`guardHoldRound` M-04 PAID sets, refused once held this round). Names are
placeholders `[content]` for T; no icons picked (fallback glyph). No quest hands
out the Brooch or Belt yet. Helpers: `programSpikeSignature` and
`programSpikeSignatureLive`. The sim witness's `ALL_SIGNATURE_KINDS` is left
without the three kinds so the witness stays as measured.

## B1 — the relic pass, sat (stand-in, 2026-12-21)

Sat on 2026-12-21 by a stand-in for T during T's overnight heads-down,
together with SB1 (`sets.md`). DRAFT until T merges the PR that carries it;
chunk 134.2 stays open and Held until then. Sources: this file's B1 inputs
above, D47, D68, D71, D73, D88, D99, D100, D105, D107, D108, D124, D129;
the code at main b311a0c1f (`Items/relic.library.ts`,
`Items/equipment.library.ts`, `Combat/combat.signature.ts`,
`Character/roster.ts`). Prior art: Slay the Spire keeps relics independent
and deals them from Relic and Boss Relic decks
(kb:slay-the-spire-the-board-game/rules/setup (src-002)); Dawncaster counts
pieces of one family (kb:dawncaster/cards/0024-aeternal-mitre-20988
(src-001)).

What the pass found: the inputs above were mostly answered by later phases.
R7e deleted the Butcher's Bill with the other placeholder relics. LR1, DF1
and the Merciful plot authored twelve relics, three per lane, each with a
lane, a stat line and a signature with a name. EQ2 and EQ3 added one weapon
and one armor per lane. So the pass is mostly a ruling that the roster is
whole, plus the set rule and one guard.

The roster as it stands (data from the libraries; names are T's or already
shipped):

| Lane | Relics (source) | Weapon | Armor |
|---|---|---|---|
| Blood Price | Crimson Circlet (elite), Ruby Signet (quest), Bleeding Signet (elite) | Siphoning Blade | Bloodward Mail |
| Elementalist | Elementalist's Signet (elite), Elementalist's Brooch (elite), Elementalist's Belt (elite) | Stormcaller Staff | Flame Guard |
| Defender | Thornback Signet (elite), Mirror Brooch (quest), Carapace Belt (elite) | Bulwark Mace | Scavenger's Coat |
| Merciful | Suppliant's Ring (elite; the Chosen's starting relic), Brimming Locket (quest), Penitent's Brooch (quest) | Humbling Rod | Mending Vestments |

The calls:

- **B1.1** Stand-in for T (2026-12-21): the roster is whole. B1 authors no
  new relic, weapon or armor. A new relic comes with a new lane, through
  the lane-creator flow (D102), three per lane. — why: three relics per lane
  fill the three relic slots exactly, and with the lane's weapon and armor
  each lane is a five-piece set (`sets.md` S1).
- **B1.2** Stand-in for T (2026-12-21): there is no stat-only relic. Every
  relic names a lane and grants a signature. The discriminator stays as it
  is. — why: a relic with no lane sits outside every set and the reward
  pool. It would take a slot and give the lane nothing, a mechanism for one
  stat line.
- **B1.3** Stand-in for T (2026-12-21): the starting ring stays. The
  Suppliant's Ring is the Chosen's starting relic, in the Merciful lane, and
  The Open Hand lays MERCY. R4's "real befriend" above is historical:
  befriending was cut (D129). — why: T cut befriending; the ring already
  works without it.
- **B1.4** Stand-in for T (2026-12-21): the Butcher's Bill rule outlives the
  Bill. No signature may read "per stack" without a cap or a count of
  distinct effects. — why: the Bill is gone; the trap is not.
- **B1.5** Stand-in for T (2026-12-21): signature costs stay at T's pitch
  (3 to 6 Conviction, `combat.signature.ts`). Nothing is retuned here. —
  why: T set them "to revisit after playthroughs", and engine numbers move
  only inside a ratified phase.
- **B1.6** Stand-in for T (2026-12-21): relic sources stay as the library
  tags them. The LR1b table above is T's first pitch; D111 and D124 moved
  the quest payouts since. Every lane keeps at least one elite-only relic.
  — why: the library is the truth, and the quest line (D124) already pays
  the Ruby Signet and the Mirror Brooch.
- **B1.7** Stand-in for T (2026-12-21): the set rule is SB1's
  (`sets.md`): a lane's three relics plus its weapon and armor are one set.
  The weapon and armor count only while a relic of the lane is worn. — why:
  it makes D100's top row reachable with the gear that already exists.
- **B1.8** Stand-in for T (2026-12-21): one guard ships with the set rule.
  A library test fails if a relic has no lane or no signature, or if a lane
  with relics lacks exactly three relics, one weapon and one armor. — why:
  the set rule assumes five pieces per lane, and a new lane must not ship
  half a set by accident.

Calls for T from this pass: none beyond `sets.md`'s two. Build rows: spec
320 (`plan/320-ls1-lane-sets.md`); B1.8 is part of 320.1.
