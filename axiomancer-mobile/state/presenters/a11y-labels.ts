/**
 * Screen-reader wording shared by more than one screen. A scrim with no button
 * of its own reads what it covers and then says how to leave, so a label never
 * hides the words under it.
 */

export const DISMISS_A11Y = 'Dismiss';

/** The non-empty parts, in order, one sentence each. A part that already ends
 *  in a stop is not given a second one. */
export function a11yLines(...parts: ReadonlyArray<string | null | undefined>): string {
    return parts
        .filter((p): p is string => !!p)
        .reduce((out, p) => (out === '' ? p : `${out}${/[.!?…]$/.test(out) ? ' ' : '. '}${p}`), '');
}

/** What a tap-anywhere scrim says: the words it covers, then the way out. */
export function dismissA11y(...parts: ReadonlyArray<string | null | undefined>): string {
    return a11yLines(...parts, DISMISS_A11Y);
}
