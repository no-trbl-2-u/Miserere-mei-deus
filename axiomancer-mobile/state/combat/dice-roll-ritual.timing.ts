/**
 * The Roll Ritual — the ONE presenter-adjacent home
 * for every timing/easing constant the dice tumble uses. Choreography logic
 * (the state machine in `dice-roll-ritual.ts`, the visuals in `RollingDie.tsx`)
 * reads these; nobody hard-codes a duration. Tune the feel HERE without touching
 * a line of choreography — the owner feel-rank knob (ritual duration vs. combat
 * pace) lives in `tumbleDurationMs` + `staggerMs`.
 *
 * The choreography is the HAZARD CAST: the
 * `TumblingDie` fall-in from `components/hazard/HazardOverlays.tsx` — each die
 * drops from above the tray rotated hard, lands, and micro-bounces to rest.
 * The drop geometry constants below mirror that overlay verbatim.
 *
 * They describe PRESENTATION; the engine RNG already decided every outcome — nothing here can
 * change what a settled die shows (the dice-honesty law).
 */

/**
 * A spring with every term that decides how long it runs. Reanimated 4's
 * `withSpring` fills an unset `mass` with 4 and an unset `energyThreshold`
 * with 6e-9, so a spring that names only damping and stiffness swings for
 * about 20 seconds. The tray's tap-to-skip layer stays over the dice until
 * the settle spring finishes, so it would take the player's first tap.
 */
export interface DiceSpring {
    readonly damping: number;
    readonly stiffness: number;
    readonly mass: number;
    /** The spring finishes once its energy falls to this share of the start. */
    readonly energyThreshold: number;
}

export interface DiceRollTiming {
    /** Per-die start offset so the eye can track four dice landing in sequence. */
    readonly staggerMs: number;
    /** How long a single die spends falling before its landing springs fire. */
    readonly tumbleDurationMs: number;
    /** Drop height (px) the die falls in from above the tray line. */
    readonly dropPx: number;
    /** Entry rotation (deg) the die carries at the top of the fall (unwinds to 0). */
    readonly entryRotateDeg: number;
    /** Peak micro-bounce lift (px) after the landing (the settle overshoot). */
    readonly bounceLiftPx: number;
    /** Peak micro-bounce wobble (deg) after the landing. */
    readonly bounceRotateDeg: number;
    /** Landing spring — the first bounce off the tray line. */
    readonly landSpring: DiceSpring;
    /** Settle spring — the final rest onto the engine-rolled face. */
    readonly settleSpring: DiceSpring;
    /** How long a die that missed lies on the shelf before it falls through. */
    readonly dropPauseMs: number;
    /** How long it takes to fall through. */
    readonly dropMs: number;
}

/**
 * Round-start / reroll ritual timing. A four-die stagger over a ~480ms fall
 * lands the whole ritual in about a second — the same physical beat as the
 * hazard minigame's dice-cast interstitial (fall + rotate + spring bounce).
 */
export const DICE_ROLL_TIMING: DiceRollTiming = {
    staggerMs: 130,
    tumbleDurationMs: 480,
    dropPx: 160,
    entryRotateDeg: -40,
    bounceLiftPx: 18,
    bounceRotateDeg: 14,
    landSpring: { damping: 6, stiffness: 220, mass: 1, energyThreshold: 0.01 },
    settleSpring: { damping: 9, stiffness: 180, mass: 1, energyThreshold: 0.01 },
    dropPauseMs: 260,
    dropMs: 200,
};
