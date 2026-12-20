/**
 * The Narrator's lines that sit on screens whose presenters are mostly logic:
 * the title footer, the event modal's fallback bodies, the hazard board's
 * outcome lines, the Story page's empty lines and the sealed node's tip. They
 * live here, in a copy file, so the prose lint reads them and a change to one
 * waits for T like any other game writing; the presenters import them.
 */

/** The title screen's footer, under the wordmark. */
export const TITLE_FOOTER_LINE = 'Your road begins on the coast, at a windmill above the breakwater, where a woman waits in the door.';

/**
 * The event modal's body when a payload carries no description, by kind; each
 * is true wherever its kind stands. Kinds that never show the modal body
 * (a cutscene, nothing) have none.
 */
export const EVENT_DEFAULT_BODIES = Object.freeze({
    encounter: 'Something here has waited a long time for whoever came next.',
    rest: 'A place to lie down that no one is using. Use it.',
    village: 'Roofs and smoke, and someone at a door already naming a price.',
    hazard: 'The ground here has taken others. I know how many.',
    lootCache: 'Goods someone meant to come back for.',
    travel: 'The road goes on, and I know the count of it.',
    labyrinth: 'A door that was not open before.',
    quest: 'Someone is waiting on an answer.',
});

/** The hazard board's outcome line under its word, by outcome. */
export const HAZARD_OUTCOME_LINES = Object.freeze({
    perfect: 'Nothing here took anything from you. I mark it, because it is rare.',
    complete: 'You come through and leave some of your blood on the way. The ground keeps it.',
    failure: 'You go down, and the ground keeps what it caught. It has kept others, and it was not hungry for you in particular.',
});

/** The Story row's line before anything is told. */
export const STORY_ROW_EMPTY_LINE = 'Nothing told yet.';

/** The Story page's line before anything is told. */
export const STORY_PAGE_EMPTY_LINE = 'Nothing is told yet. The telling starts at the sea, and it keeps the count of every step you take from there.';

/** The tip a tap on a sealed map node shows. */
export const SEALED_NODE_TIP = 'This path is sealed. I will not say for how long.';
