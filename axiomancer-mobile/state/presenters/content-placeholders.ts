/**
 * The slots whose words are placeholders on purpose. Any check that refuses
 * a placeholder marker in shipped text reads this list and lets these through;
 * a slot leaves the list the moment its words land. Empty: the hazard rules
 * lines, the last four, are written.
 */

export interface ContentPlaceholderSlot {
    /** The slot's id, as the file names it. */
    id: string;
    /** Repo-relative path of the file the slot lives in. */
    file: string;
}

export const CONTENT_PLACEHOLDER_SLOTS: readonly ContentPlaceholderSlot[] = Object.freeze([]);
