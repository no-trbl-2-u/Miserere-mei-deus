import { Card } from '../Cards/types';
import { MapName } from '../World/map.library';
import { BaseStats } from '../Character/types';
import { ActiveEffect } from '../Effects/types';
// CodexEntry's semantic home is src/Game/types.ts (alongside CodexState +
// the Game-loop persistence surface). It's re-exported here so
// `Enemy.journalEntry?: CodexEntry` decoration works at the per-foe content
// site without import churn for consumers reading from the Enemy barrel.
import type { CodexEntry } from '../Game/types';
export type { CodexEntry };
import type { EnemyKeyword, EnemyStage } from './enemy-keywords';
export type { EnemyKeyword, EnemyStage };

/**
 * Decision-making label an enemy carries. Data only: nothing reads it. The
 * Hazard-Pattern engine drives every foe through its authored threat
 * sequence.
 */
export type EnemyLogic =
    | 'random' | 'aggressive' | 'defensive' | 'balanced' | 'strategic' | 'boss';

/**
 * Difficulty classification used by the world to seed encounters.
 */
export type EnemyDifficulty = 'simple' | 'normal' | 'elite' | 'boss' | 'unique';

/**
 * A foe's own story, granted when it is spared at the mercy check.
 */
export interface SpareStory {
    /**
     * Optional world-flag appended to `state.flags` when the foe is spared.
     * Reuses the existing flag-gate machinery (`DialogueChoice.requires.flag`,
     * `visibleChoices`); downstream content (dialogue branches, quest objectives)
     * can gate on the flag without extending the engine. Convention:
     * `spared-<enemy-id-stem>`. De-duplicated on append.
     */
    flagSet?: string;
}

/**
 * Chronicle-voice prose for the victory final-blow
 * aftermath panel. Three variants; consumer (mobile presenter, CLI,
 * etc.) picks which to render based on the outcome shape (typically
 * damage-tier: brutal = overkill burst, quiet = exact cap, ironic =
 * self-inflicted / mirror-effect KO). Strings are complete prose as
 * authored; engine does no interpolation and no variant selection.
 */
export interface FinalBlowLines {
    brutal: string;
    quiet: string;
    ironic: string;
}

/**
 * The two lines a normal foe says at the mercy check: one for Spare, one for
 * Finish. The end screen shows the one for the choice made, and only when the
 * check was answered; the prompt shows neither, so the choice stays blind.
 */
export interface MercyLines {
    spare: string;
    finish: string;
}

/**
 * Chronicle-voice prose for the defeat aftermath panel
 * ("cause of loss"). Three variants matching how the player went
 * down (brutal = enemy unloaded a burst, broken = attrition over
 * many rounds, quiet = exact-cap or single-tick KO).
 */
export interface CauseLines {
    brutal: string;
    broken: string;
    quiet: string;
}

/**
 * An adversary that can be encountered in combat.
 *
 * @property id           - Unique identifier (used for save/load and tracking).
 * @property mapName      - The map this enemy belongs to.
 * @property logic        - AI strategy.
 * @property difficulty   - Optional encounter classification.
 * @property cards        - Optional card rotation the enemy can use.
 * @property effects      - Active status effects on the enemy.
 */
export interface Enemy {
    id: string;
    name: string;
    description: string;
    level: number;
    health: number;
    maxHealth: number;
    baseStats: BaseStats;
    mapName: MapName;
    logic: EnemyLogic;
    difficulty?: EnemyDifficulty;
    cards?: Card[];
    /** Flat experience-point award on kill. Defaults computed by difficulty. */
    xpReward?: number;
    effects: ActiveEffect[];
    /** The story a spared foe grants. See {@link SpareStory}. */
    spareStory?: SpareStory;
    /**
     * Optional per-foe victory final-blow chronicle
     * prose. See {@link FinalBlowLines}. Three variants; consumer
     * picks based on damage-tier shape. Undefined falls through to
     * consumer-side defaults (e.g. mobile presenter's
     * derive*Phrase helpers).
     */
    finalBlowLines?: FinalBlowLines;
    /** What a normal foe says at the mercy check. See {@link MercyLines}. */
    mercyLines?: MercyLines;
    /**
     * Optional per-foe defeat / cause-of-loss chronicle
     * prose. See {@link CauseLines}. Three variants matching the
     * KO shape.
     */
    causeLines?: CauseLines;
    /**
     * Optional per-foe codex / journal entry. Auto-fires when the foe is
     * spared: the engine appends the entry's id to
     * `state.codex.unlockedEntries` (de-duped) and surfaces `{ id, title }` on
     * `CombatEndReport.journalEntryUnlocked`. See {@link CodexEntry}.
     */
    journalEntry?: CodexEntry;
    /**
     * Optional second paragraph of the foe's story, told only to a player who
     * has spared it (what mercy shows of it). A foe that cannot be spared has
     * none. Read by the foes ledger (`selectBestiary`); the engine never
     * writes it into the codex.
     */
    mercyEntry?: CodexEntry;
    /**
     * Content-provenance metadata. `addedIn` is an ISO date / phase tag;
     * `tags` are freeform labels (e.g. `'late-game'`, `'boss'`). Both
     * optional and ignored by the combat engine.
     */
    addedIn?: string;
    tags?: string[];
    /**
     * Asset id for the enemy's combat portrait. Mobile resolves
     * it via the portrait registry; absent → fallback silhouette. Kebab-case
     * (e.g. `coastal-tyrant`).
     */
    portraitAsset?: string;
    /**
     * The foe's combat keywords. A `phases` foe's words come from its moves
     * (`enemyPhaseKeywords`); this optional slot is not read by the engine.
     * See {@link EnemyKeyword}.
     */
    keywords?: EnemyKeyword[];
    /**
     * Boss/unique STAGES: the VITAE (or
     * round) thresholds at which this foe becomes a different fight. Checked at
     * phase boundaries; each fires at most once. See {@link EnemyStage}.
     */
    stages?: EnemyStage[];
    /**
     * HP PHASES: the foe's moves, one entry per phase. Inside a phase the
     * foe plays `moves` in order, repeating; it changes phase only when its
     * VITAE crosses a line of its tier (`PHASE_LINES`, `Enemy/enemy-phases.ts`),
     * at most one change per turn boundary, and plays the entered phase's
     * `danger` move first. A foe with `phases` bypasses the enemy deck, its
     * round gates and its `stages`; a normal or elite one also skips the
     * escalation clock. See {@link EnemyPhase}.
     */
    phases?: EnemyPhase[];
    /**
     * The tier this foe's `phases` numbers were authored at, set when a node
     * stages it at another tier (`sourceAtTier`: the Green Jelly as an elite).
     * The move-scaling baseline reads it, so the same hit lands the same at
     * either tier. Absent = the foe's own `difficulty`.
     */
    authoredDifficulty?: EnemyDifficulty;
    /**
     * The Act Boss: the one fight that ends the act. Set only beside
     * `difficulty: 'boss'`, so it fights as a boss (four phases, never a
     * mercy check). The node that stages it holds its onward road until it is
     * beaten (`holdRoadsUntilSettled`), so nothing past it plays first.
     */
    actBoss?: true;
}

/** The telegraph kind of an enemy move: what the board says it will do. */
export type EnemyMoveKind = 'attack' | 'defend' | 'status' | 'danger' | 'unknown';

/**
 * What an UNBROKEN clause pays out: e.g. `{ damage: 4, hits: 2 }`,
 * `{ shock: 1 }` or `{ barnacle: 1 }`. `damage` is per hit at the authored
 * level and scales with the foe; `hits`, `shock` and `barnacle` are counts.
 */
export interface UnbrokenPayout {
    damage?: number;
    hits?: number;
    shock?: number;
    barnacle?: number;
}

/**
 * One move a `phases` foe plays. Numbers are authored at
 * `PHASES_AUTHORED_LEVEL` for the foe's tier and scale with its level
 * (`scaleMoveNumber`, `Combat/combat.threat.ts`).
 */
export interface EnemyMove {
    /** The move's name, e.g. `Long Look`. */
    name: string;
    /** The telegraph kind (a DANGER move is `danger`). */
    kind: EnemyMoveKind;
    /** One player-facing line of what the move does. */
    text: string;
    /** Damage per hit at the authored level. */
    damage?: number;
    /** Number of hits (default 1). */
    hits?: number;
    /** A status the move puts on the player (an effects-library id). */
    effectId?: string;
    /** Intensity of `effectId` (default 1). */
    intensity?: number;
    /** Duration override for `effectId`. */
    duration?: number;
    /** VITAE the foe heals itself (MEND), at the authored level. */
    enemyHeal?: number;
    /** Statuses the foe strips off itself (SCOUR): its LEECH, INFERNO, STORM
     *  and afflictions, in that order, the last one included. */
    enemyCleanse?: number;
    /** WARD n, at the authored level: the foe's GUARD against your DEALs,
     *  gone at the start of its next turn. */
    ward?: number;
    /** BRITTLE n, at the authored level: each GUARD you gain is cut by n until
     *  the end of your next turn; it drops by 1 at the end of the foe's turn, not
     *  counting the turn that laid it. */
    brittle?: number;
    /** VULNERABLE on you: you take `pct`% more from its next `turns` attacks.
     *  Neither number scales with level. */
    vulnerable?: { pct: number; turns: number };
    /** LEECH n on you, at the authored level: adds n to your
     *  LEECH; at the start of your turn you lose that much, it heals the same, and LEECH drops by 1. */
    leech?: number;
    /** TANGLE n: your next n cards cannot use their FREE line (a count, not scaled by level). */
    tangle?: number;
    /** UNDERTOW: the named die does not roll on your next turn; a pair names two; `random` is the gull-call's pick. */
    undertow?: 'heart' | 'body' | 'mind' | 'random' | readonly ['heart' | 'body' | 'mind', 'heart' | 'body' | 'mind'];
    /** BARNACLE n: n Barnacle Curses join your hand (a count, not scaled by level). */
    barnacle?: number;
    /** SHOCK n: each DEAL against you deals n more, per hit; drops by 1 at the end of the foe's turn (a count, not scaled by level). */
    shock?: number;
    /** UNBROKEN: on a WARD move, what pays out at the start of your next turn
     *  if any of the WARD is left when your turn ends. See {@link UnbrokenPayout}. */
    unbroken?: UnbrokenPayout;
    /** The move's one conditional effect, resolved in `Combat/combat.enemy-riders.ts`.
     *  See {@link EnemyMoveRider}. */
    rider?: EnemyMoveRider;
}

/**
 * A move's conditional effect: the part no plain field covers. One kind per
 * shape, each resolved in one place (`Combat/combat.enemy-riders.ts`). Fields
 * named `damage`, `mend` and `ward` are authored at the tier's level and scale
 * like the move's damage; counts, percentages and thresholds do not.
 *
 *   unplayed-card-bonus      +`damage` per card you leave unplayed in your hand.
 *   hand-size-damage         one hit of `damage` per card in your hand, counting the BARNACLE the same move adds.
 *   hand-size-tangle         TANGLE `per` per card in your hand, counting the BARNACLE the same move adds.
 *   half-dealt-last-turn     one hit of half what you dealt it last turn.
 *   below-half-vitae         under half VITAE: the hit becomes `damage` and it MENDs `mend`.
 *   if-tangled               TANGLE left at the end of your turn: the hit becomes `damage`.
 *   hits-per-discard         one hit of the move's damage per `per` cards in your discard, at least `min`.
 *   half-guard               your GUARD counts half against its hits.
 *   steal-conviction-per-hit each hit that gets through takes `amount` Conviction.
 *   guard-to-ward            if your GUARD blocks all of it, it gains your GUARD as WARD.
 *   self-vulnerable-on-block if you block all of it, it takes VULNERABLE `pct`% for `turns`.
 *   lengthen-next-status     until its next turn, the next status you put on it lasts `turns` longer; LEECH, SHOCK, BLIZZARD
 *                            and STORM, which are one number, gain `turns` instead.
 *   unhit-next-attack-bonus  if you do not hit it on your next turn, its next attack gains `damage`.
 *   steal-banked-die         takes your newest banked die; with none banked, TANGLE `tangle`.
 *   delayed-hit              a `damage` hit on its next turn unless you deal it `unless`+ first.
 *   double-if-status         the hit doubles if you carry any status (an affliction, LEECH or INFERNO).
 *   veil                     until its next turn, your HEAL is halved.
 *   strip-weather-hits       strips your THORNS, REFLECT and INFERNO, then one hit of `damage` per one stripped.
 *   leech-damage             one hit of `damage` per LEECH on you, then the LEECH lets go.
 *   engulf-hold              the next `cards` you play are HELD inside it (out of your discard) until its DANGER or its death.
 *   mirror-dealt             one hit of what you dealt it last turn, up to `cap`.
 *   copy-last-status         the last status you put on it lands on you.
 *   spit-held                every HELD card drops into your discard, one hit of `damage` per card.
 *   toll-count               +`damage` on the hit for every Toll already rung this fight; ringing one adds to the count.
 *   many-plays-bonus         +`damage` on the hit if you played `cards`+ cards this turn.
 *   curfew                   on your next turn you can play at most `cards` cards.
 *   hoard-pick               after its hit, takes `cards` cards from your discard into its hoard (`random` or the `top` one).
 *   hoard-hurl               one hit of `damage` per card in its hoard.
 *   hoard-ward               WARD `ward` per card in its hoard.
 *   hoard-return             one hit of `damage` per card in its hoard, then the hoard goes back to your hand.
 *   inferno-feed             adds the INFERNO on it to the hit and gains that much WARD.
 *   barnacle-on-hit          a BARNACLE Curse if a hit got through your GUARD.
 *   self-vulnerable          it takes VULNERABLE `pct`% for `turns` turns.
 *   inferno-both             INFERNO `amount` on both sides.
 *   assess                   +`perScrap` per card you scrapped this turn (and +`perLien` per Barnacle in your hand).
 *   garnish                  takes `take` Conviction; with none to take the hit gains `bonus` (and +`perLien` per Barnacle in your hand).
 *   ward-per-conviction      WARD `per` for each Conviction you hold.
 *   audit                    one hit of `damage` per LEDGER, then the LEDGER clears.
 *   take-conviction-ward     takes up to `conviction` of your Conviction (no dice), WARD `ward` per point taken.
 *   foreclose                takes all your Conviction: one hit of `damage` and WARD `ward` per point taken.
 *   verse-gain               adds `verse` to the foe's VERSE count.
 *   verse-hit                one hit of `damage` per VERSE.
 *   verse-amen               spends every VERSE: one hit of `damage` per VERSE, and it MENDs the same.
 *   antiphon                 answers your last turn: you dealt it damage, WARD `ward`; else `hits`
 *                            hits of `damage` and +`verse` VERSE.
 *   lamp                     the Lamplighter's lamp: goes `lit`, goes `dark`, `flip`s (Lit to Dark, Dark
 *                            to Lit), or goes `out` (Dark for the rest of the fight).
 *   wick-lash                if Lit, INFERNO `inferno` on you after the hit; if Dark, +`dark` on the hit.
 *   lit-only                 while Dark the move does nothing (it is skipped).
 *   bait                     reads your turn end: GUARD up, it takes WARD `ward`; none, one hit of `damage`.
 *   barnacle-if-through      if a hit gets through your GUARD, `barnacle` Barnacles join your hand.
 *   strip-wreck              takes your banked dice and up to `conviction` Conviction, WARD `ward` per
 *                            die and per point taken.
 *   toll-levy                +`damage` on the hit per TOLL owed.
 *   toll-seize               TOLL doubles, then one hit of `damage` per TOLL.
 *   curse-count-hit          one hit of `damage` per Curse in your hand, draw pile and discard;
 *                            with none, `barnacleIfNone` Barnacles join your hand instead.
 *   distrain                 takes a random card (not a Curse) from your hand until you pay the TOLL.
 *   tide-wash                +`damage` on the hit per TIDE; at TIDE `twiceAt`+ it hits twice; TIDE
 *                            rises `rise` a turn in the phase that carries it (default 1).
 *   tide-ward                WARD `ward` per TIDE.
 *   tide-surge               TIDE jumps to `to`, then one hit of `damage` per TIDE.
 *   tide-ebb                 TIDE drops to `to`, then the foe takes VULNERABLE `pct`% for `turns`.
 *   pledge-advance           `pledges` Pledge cards join your hand (FREE: DEBT +1; PAID, any die: DEBT -1).
 *   debt-hit                 +`damage` on the hit per DEBT.
 *   debt-ward                +`ward` WARD per DEBT on the move's WARD.
 *   debt-compound            DEBT rises `per` for each Pledge in your hand.
 *   debt-call                one hit of `damage` per DEBT, then DEBT halves (round down).
 *   debt-every-lamp          +`damage` on the hit per DEBT; at DEBT 0 there is no hit and the foe
 *                            takes VULNERABLE `pct`% for `turns` instead.
 *   pledge-hand-hit          +`damage` on the hit per Pledge in your hand.
 *   pledge-call              one hit of `damage` per Pledge you played this fight (FREE or PAID).
 *   hot-ward                 until its next turn, each DEAL its WARD soaks costs you `damage` VITAE.
 *   foe-status-hit           +`damage` on the hit per status on the foe (each affliction, its LEECH,
 *                            its INFERNO, BLIZZARD and STORM).
 *   no-guard-bonus           +`damage` on the hit if you gained no GUARD this turn.
 *   missing-vitae-hit        one hit of its missing VITAE divided by `per`; then it loses its own
 *                            VITAE divided by `self` (never the last of it).
 *   names-read               adds `names` to the foe's NAMES (the VERSE count's state).
 *   names-ward               WARD `ward` per NAME.
 *   names-snuff              +`damage` on the hit per NAME; with a status of yours on it, SCOUR `scour`.
 *   names-call               one hit of `damage` per NAME, then NAMES clear.
 *   signal-hit               +`damage` on the hit per SIGNAL.
 *   signal-ask               takes your newest banked die; with none banked, SIGNAL +`signal`.
 *   signal-gain              SIGNAL +`signal`.
 *   signal-call              one hit of `damage` per SIGNAL, then SIGNAL clears.
 *
 * A foe with a SIGNAL rider also gains SIGNAL 1 at the start of its turn if
 * you paid `SIGNAL_PAID_DICE` or more dice on your turn before it.
 *
 *   round-bonus              +`damage` on the hit for every round past `after`.
 *   round-fee               one hit of `damage` per round so far, at most `cap`.
 *   bury                     the top `cards` cards of your discard are buried in the foe (its hoard).
 *   bury-mend                it MENDs `mend` per buried card; with `returns`, the buried cards then come back to your hand.
 *   seize-if-through         if a hit gets through your GUARD, SEIZED on your `die` die.
 *   ward-held-bonus          +`damage` on the hit if its WARD held through your last turn (some was left at its turn).
 *   unguarded-hit            with no GUARD up as your turn ends, the hit becomes `damage`.
 */
export type EnemyMoveRider =
    | { kind: 'unplayed-card-bonus'; damage: number }
    | { kind: 'hand-size-damage'; damage: number }
    | { kind: 'hand-size-tangle'; per: number }
    | { kind: 'half-dealt-last-turn' }
    | { kind: 'below-half-vitae'; damage: number; mend: number }
    | { kind: 'if-tangled'; damage: number }
    | { kind: 'hits-per-discard'; per: number; min: number }
    | { kind: 'half-guard' }
    | { kind: 'steal-conviction-per-hit'; amount: number }
    | { kind: 'guard-to-ward' }
    | { kind: 'self-vulnerable-on-block'; pct: number; turns: number }
    | { kind: 'lengthen-next-status'; turns: number }
    | { kind: 'unhit-next-attack-bonus'; damage: number }
    | { kind: 'steal-banked-die'; tangle: number }
    | { kind: 'delayed-hit'; damage: number; unless: number }
    | { kind: 'double-if-status' }
    | { kind: 'veil' }
    | { kind: 'strip-weather-hits'; damage: number }
    | { kind: 'leech-damage'; damage: number }
    | { kind: 'engulf-hold'; cards: number }
    | { kind: 'mirror-dealt'; cap: number }
    | { kind: 'copy-last-status' }
    | { kind: 'spit-held'; damage: number }
    | { kind: 'toll-count'; damage: number }
    | { kind: 'many-plays-bonus'; damage: number; cards: number }
    | { kind: 'curfew'; cards: number }
    | { kind: 'hoard-pick'; cards: number; from: 'random' | 'top' }
    | { kind: 'hoard-hurl'; damage: number }
    | { kind: 'hoard-ward'; ward: number }
    | { kind: 'hoard-return'; damage: number }
    | { kind: 'inferno-feed' }
    | { kind: 'barnacle-on-hit' }
    | { kind: 'self-vulnerable'; pct: number; turns: number }
    | { kind: 'inferno-both'; amount: number }
    | { kind: 'assess'; perScrap: number; perLien?: number }
    | { kind: 'garnish'; take: number; bonus: number; perLien?: number }
    | { kind: 'ward-per-conviction'; per: number }
    | { kind: 'audit'; damage: number }
    | { kind: 'foreclose'; damage: number; ward: number }
    | { kind: 'take-conviction-ward'; conviction: number; ward: number }
    // The Cave Choir (phase EN1j).
    | { kind: 'verse-gain'; verse: number }
    | { kind: 'verse-hit'; damage: number }
    | { kind: 'verse-amen'; damage: number }
    | { kind: 'antiphon'; ward: number; damage: number; hits: number; verse: number }
    // The lighthouse path: the Lamplighter and the Wrecker (phase EN1k).
    | { kind: 'lamp'; to: 'lit' | 'dark' | 'flip' | 'out' }
    | { kind: 'wick-lash'; inferno: number; dark: number }
    | { kind: 'lit-only' }
    | { kind: 'bait'; ward: number; damage: number }
    | { kind: 'barnacle-if-through'; barnacle: number }
    | { kind: 'strip-wreck'; conviction: number; ward: number }
    // The Toll-Keeper (phase EN1l).
    | { kind: 'toll-levy'; damage: number }
    | { kind: 'toll-seize'; damage: number }
    | { kind: 'curse-count-hit'; damage: number; barnacleIfNone?: number }
    | { kind: 'distrain' }
    // The Tide-Gate (phase EN1l).
    | { kind: 'tide-wash'; damage: number; twiceAt?: number; rise?: number }
    | { kind: 'tide-ward'; ward: number }
    | { kind: 'tide-surge'; damage: number; to: number }
    | { kind: 'tide-ebb'; to: number; pct: number; turns: number }
    // The Act Boss's DEBT and the Pledge (`Combat/combat.enemy-riders.ts`, "DEBT").
    | { kind: 'pledge-advance'; pledges: number }
    | { kind: 'debt-hit'; damage: number }
    | { kind: 'debt-ward'; ward: number }
    | { kind: 'debt-compound'; per: number }
    | { kind: 'debt-call'; damage: number }
    | { kind: 'debt-every-lamp'; damage: number; pct: number; turns: number }
    // The Lantern Deep's Tallyman and Lampwright (`Combat/combat.enemy-riders.ts`, "The Deep").
    | { kind: 'pledge-hand-hit'; damage: number }
    | { kind: 'pledge-call'; damage: number }
    | { kind: 'hot-ward'; damage: number }
    | { kind: 'foe-status-hit'; damage: number }
    // The Beacon Crags: the Rimed Climber's rope and the Lightless Brother's NAMES.
    | { kind: 'no-guard-bonus'; damage: number }
    | { kind: 'missing-vitae-hit'; per: number; self: number }
    | { kind: 'names-read'; names: number }
    | { kind: 'names-ward'; ward: number }
    | { kind: 'names-snuff'; damage: number; scour: number }
    | { kind: 'names-call'; damage: number }
    // The Beaconward's SIGNAL.
    | { kind: 'signal-hit'; damage: number }
    | { kind: 'signal-ask'; signal: number }
    | { kind: 'signal-gain'; signal: number }
    | { kind: 'signal-call'; damage: number }
    // The Charcoal Wood: the Night-Seller's clock and the Root-Wife's buried cards.
    | { kind: 'round-bonus'; damage: number; after: number }
    | { kind: 'round-fee'; damage: number; cap: number }
    | { kind: 'bury'; cards: number }
    | { kind: 'bury-mend'; mend: number; returns?: boolean }
    | { kind: 'seize-if-through'; die: 'heart' | 'body' | 'mind' }
    // The Collier: his banked kiln and the looking.
    | { kind: 'ward-held-bonus'; damage: number }
    | { kind: 'unguarded-hit'; damage: number };

/** A rider's kind, e.g. `half-guard`. */
export type EnemyMoveRiderKind = EnemyMoveRider['kind'];

/**
 * One HP phase of a `phases` foe. `moves` is the loop played inside the
 * phase. `danger` is the DANGER move the foe plays on entering this phase;
 * the first phase's `danger` is never played (a fight opens on the loop).
 */
export interface EnemyPhase {
    moves: EnemyMove[];
    danger?: EnemyMove;
    /** A stage title and line spoken when the foe enters this phase (a `stage-entered` event). */
    entry?: { name: string; text: string };
}
