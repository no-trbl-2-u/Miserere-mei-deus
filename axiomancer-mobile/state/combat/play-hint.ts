/**
 * The first-fight "how to play a card" hint (phase CA1a, A1-A3).
 *
 * One resting line shown on the empty play region and under the card detail's
 * effect text until the player stages a card for the first time in a run. The
 * "staged once" fact rides `GameState.flags` (a generic string flag, per run,
 * persisted with the slot), so a reload of the same run keeps it hidden and a
 * new run shows it again. No window or overlay (R10d, D76).
 */
export const PLAY_HINT_COPY = 'drag a card up to play it';

/** The `GameState.flags` entry set by the first stage of a run. */
export const PLAY_HINT_SEEN_FLAG = 'ui:card-staged';

/** True while the run has not yet staged a card. */
export const playHintDue = (flags: readonly string[] | undefined): boolean =>
    !(flags ?? []).includes(PLAY_HINT_SEEN_FLAG);
