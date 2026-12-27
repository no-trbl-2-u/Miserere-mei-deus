/**
 * What END says about the round limit once its hourglass runs.
 *
 *   held(limit)      the line a hold on END opens.
 *   spoken(left)     what a screen reader hears after END's name.
 */
export const ROUND_LIMIT_COPY = {
    held: (limit: number): string => `Every fight is lost at round ${limit}.`,
    spoken: (left: number): string => (left === 0
        ? 'This is the last round.'
        : `${left} ${left === 1 ? 'round' : 'rounds'} left after this one.`),
} as const;
