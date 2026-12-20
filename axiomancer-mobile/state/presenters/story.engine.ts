/**
 * The Story page's presenter: `selectStorySoFar` (mechanics) shaped for the
 * journal's STORY row and the page behind it.
 *
 * The page tells the beats the player has been told and never one not yet told;
 * that gate is `selectStorySoFar`'s. Every line of copy is a field below, so
 * the screens hold no literal.
 */

import { selectStorySoFar } from '@mechanics';
import type { GameState, StoryBeat } from '@mechanics';
import { freezeViewModel } from './freeze';

/** The slice of the game state the Story page reads. */
export type StoryInput = Pick<GameState, 'codex'>;

export const STORY_TITLE = 'STORY';
export const STORY_BACK_LABEL = 'BACK';
export const STORY_ROW_EMPTY_LINE = 'Nothing told yet.';
export const STORY_PAGE_EMPTY_LINE = 'Nothing is told yet. The telling starts at the sea, and it keeps the count of every step you take from there.';
export const STORY_ROW_HINT = 'Open the story so far';
export const STORY_UNREAD_LABEL = 'NEW';

/** The chapters' names, keyed `act-chapter`; a chapter not listed is headed by its number alone. */
const CHAPTER_NAMES: Readonly<Record<string, string>> = {
    '1-1': 'THE BREAKWATER',
    '1-2': 'THE CHARCOAL WOOD',
    '1-3': 'THE BEACON CRAGS',
    '1-4': 'THE LANTERN DEEP',
};

/** `ACT 1 · CHAPTER 1 · THE BREAKWATER`. */
export function storyChapterHeading(act: number, chapter: number): string {
    const name = CHAPTER_NAMES[`${act}-${chapter}`];
    const head = `ACT ${act} · CHAPTER ${chapter}`;
    return name ? `${head} · ${name}` : head;
}

/** The journal tab's STORY row. */
export interface StoryRowViewModel {
    eyebrow: string;
    /** The newest told beat's title, or the empty line while none is told. */
    title: string;
    /** True while a told beat is unread: the small mark on the row. */
    unread: boolean;
    unreadLabel: string;
    accessibilityLabel: string;
}

export interface StoryBeatViewModel {
    id: string;
    title: string;
    body: string;
    newest: boolean;
    unread: boolean;
}

export interface StoryChapterViewModel {
    key: string;
    /** `ACT 1 · CHAPTER 1 · THE BREAKWATER`. */
    heading: string;
    beats: readonly StoryBeatViewModel[];
}

export interface StoryPageViewModel {
    title: string;
    backLabel: string;
    chapters: readonly StoryChapterViewModel[];
    /** The newest told beat, where the page opens; null while none is told. */
    newestId: string | null;
    /** Shown in place of the chapters while none is told. */
    emptyLine: string;
    /** The ids unread in `state`: the marks to draw on a visit that opens with them. */
    unreadIds: readonly string[];
}

/** The STORY row for `state`. */
export function buildStoryRow(state: StoryInput, beats?: readonly StoryBeat[]): StoryRowViewModel {
    const so = beats ? selectStorySoFar(state, beats) : selectStorySoFar(state);
    const newest = so.chapters.flatMap((c) => c.beats).find((b) => b.newest);
    const unread = so.unread > 0;
    return freezeViewModel({
        eyebrow: STORY_TITLE,
        title: newest ? newest.title : STORY_ROW_EMPTY_LINE,
        unread,
        unreadLabel: STORY_UNREAD_LABEL,
        accessibilityLabel: unread ? `${STORY_ROW_HINT}, a beat unread` : STORY_ROW_HINT,
    });
}

/** The Story page for `state`. */
export function selectStoryPage(state: StoryInput, beats?: readonly StoryBeat[]): StoryPageViewModel {
    const so = beats ? selectStorySoFar(state, beats) : selectStorySoFar(state);
    const chapters = so.chapters.map((c) => ({
        key: `${c.act}-${c.chapter}`,
        heading: storyChapterHeading(c.act, c.chapter),
        beats: c.beats.map((b) => ({ id: b.id, title: b.title, body: b.body, newest: b.newest, unread: b.unread })),
    }));
    const unreadIds = chapters.flatMap((c) => c.beats).filter((b) => b.unread).map((b) => b.id);
    return freezeViewModel({
        title: STORY_TITLE,
        backLabel: STORY_BACK_LABEL,
        chapters,
        newestId: so.newestId,
        emptyLine: STORY_PAGE_EMPTY_LINE,
        unreadIds,
    });
}
