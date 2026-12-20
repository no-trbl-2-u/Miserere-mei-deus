/** Words on the encounter reveal's tier frame (phase ET1a). */

// The reveal has no kicker line above the foe. The tier reads off the
// portrait's frame and, for the boss, the held title card.

/** The held title card's second line, under the place: whose chapter the boss ends, by map. */
export const BOSS_CARD_SUBTITLE_BY_MAP: Readonly<Record<string, string>> = Object.freeze({
    breakwater: 'Chapter 1 boss',
    'charcoal-wood': 'Chapter 2 boss',
    'beacon-crags': 'Chapter 3 boss',
    'lantern-deep': 'Chapter 4 boss',
});

/** The Breakwater's subtitle, the one a boss off every map's table falls back to. */
export const BOSS_CARD_SUBTITLE = BOSS_CARD_SUBTITLE_BY_MAP.breakwater!;

/** The held title card's subtitle for a boss on `map`. */
export function bossCardSubtitle(map: string | undefined): string {
    return (map ? BOSS_CARD_SUBTITLE_BY_MAP[map] : undefined) ?? BOSS_CARD_SUBTITLE;
}

/** The tap hint under the held title card. */
export const BOSS_CARD_HINT = 'tap to face it';

/** The elite's tier chip. */
export const ELITE_CHIP = 'ELITE';

/** The elite's held-road line. */
export function heldRoadLine(place: string): string {
    return `Holds the road to ${place}`;
}
