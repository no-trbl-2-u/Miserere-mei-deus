/**
 * The chapter complete screen's labels (phase CE1a). Labels only: no
 * narration lives here (that is the Narrator's).
 */

export const CHAPTER_COMPLETE_TITLE = 'CHAPTER COMPLETE';
/** The chapter's name under the title, by the map the chapter ends on. */
export const CHAPTER_COMPLETE_CHAPTER_NAMES: Readonly<Record<string, string>> = Object.freeze({
    breakwater: 'THE BREAKWATER',
    'charcoal-wood': 'THE CHARCOAL WOOD',
    'beacon-crags': 'THE BEACON CRAGS',
    'lantern-deep': 'THE LANTERN DEEP',
});

/** The Breakwater's name: the chapter the screen stands in front of today, and the fallback off the table. */
export const CHAPTER_COMPLETE_CHAPTER_NAME = CHAPTER_COMPLETE_CHAPTER_NAMES.breakwater!;

/** The chapter's name for the map the player is leaving. */
export function chapterCompleteChapterName(map: string | undefined): string {
    return (map ? CHAPTER_COMPLETE_CHAPTER_NAMES[map] : undefined) ?? CHAPTER_COMPLETE_CHAPTER_NAME;
}
export const CHAPTER_COMPLETE_CONTINUE_LABEL = 'CONTINUE';

export type ChapterStatId = 'level' | 'vitae' | 'nodes' | 'fights' | 'quests' | 'shillings' | 'deck' | 'relics';

export const CHAPTER_COMPLETE_STAT_LABELS: Record<ChapterStatId, string> = {
    level: 'LEVEL REACHED',
    vitae: 'VITAE',
    nodes: 'NODES RESOLVED',
    fights: 'FIGHTS WON',
    quests: 'QUEST STEPS',
    shillings: 'SHILLINGS',
    deck: 'CARDS IN DECK',
    relics: 'RELICS ACQUIRED',
};

/** "n of m" figure: the value column's text for a count out of a total. */
export const chapterStatOf = (n: number, of: number): string => `${n} / ${of}`;
