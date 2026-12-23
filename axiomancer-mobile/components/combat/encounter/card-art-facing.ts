import { baseCardId } from '@mechanics';

/**
 * Which way round a card's painting is drawn: about half the cards show theirs
 * mirrored, so cards that share a painting do not look alike. An upgraded card
 * faces the way the card it came from does.
 *
 * Input: a card id, upgraded or not. Output: true when the painting is flipped.
 */
export function artMirrored(cardId: string): boolean {
    const id = baseCardId(cardId);
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
    return (h & 1) === 1;
}
