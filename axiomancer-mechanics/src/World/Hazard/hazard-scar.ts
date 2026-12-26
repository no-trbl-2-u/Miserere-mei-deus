/**
 * The hazard scar: max VITAE a failed crossing takes "until you next rest".
 *
 * The loss is baked into `player.maxHealth` when the hazard is claimed; a
 * `hazard-scar:<n>` flag is the record of how much. A night anywhere, at a rest
 * place or at an inn, mends it: `mendHazardScar` is the one rule both read.
 */

/** Flag prefix for an unhealed hazard scar; the suffix is the max VITAE it took. */
export const HAZARD_SCAR_FLAG_PREFIX = 'hazard-scar:';

/** Sum the banked max-VITAE loss across all unhealed scar flags. */
export function bankedScarMagnitude(flags: readonly string[]): number {
    let total = 0;
    for (const flag of flags) {
        if (!flag.startsWith(HAZARD_SCAR_FLAG_PREFIX)) continue;
        const magnitude = Number.parseInt(flag.slice(HAZARD_SCAR_FLAG_PREFIX.length), 10);
        if (Number.isFinite(magnitude) && magnitude > 0) total += magnitude;
    }
    return total;
}

/**
 * Mends every banked scar: the limit it took comes back and its flags go.
 *
 * @param maxHealth - the scarred max VITAE.
 * @param flags - the run's flags.
 * @returns the mended max VITAE, the flags left and how much came back (0 with no scar).
 */
export function mendHazardScar(
    maxHealth: number,
    flags: readonly string[],
): { maxHealth: number; flags: string[]; mended: number } {
    const mended = bankedScarMagnitude(flags);
    return {
        maxHealth: maxHealth + mended,
        flags: flags.filter((f) => !f.startsWith(HAZARD_SCAR_FLAG_PREFIX)),
        mended,
    };
}
