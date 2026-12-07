/**
 * Every image the plain components draw is hidden from the screen reader or
 * carries a label: the plates, the fog, the splatter, the campfire, the travel
 * picture, the kit's pieces and the deck's card art. A card's art in the open
 * card is the one meaningful image here and reads the card's own name.
 */

import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { SCREEN_ART_KEYS } from '@/assets/images/screens';
import { createNewGameState, type Character } from '@mechanics';
import { CampfireFrames } from '@/components/rest/CampfireFrames';
import { DeckCardTile } from '@/components/deck/DeckCardTile';
import { DeckOpenCard } from '@/components/deck/DeckOpenCard';
import { KitBackdrop, KitImage } from '@/components/experience/KitBackdrop';
import { ScreenBg } from '@/components/ScreenBg';
import { Splatter } from '@/components/Splatter';
import { TravelPicture } from '@/components/travel/TravelPicture';
import { selectDeckViewModel } from '@/state/presenters/deck.engine';
import { imageCount, images, unnamedImages } from '@/test-utils/unnamedImages';
import { withAllProviders } from '@/test-utils/withAllProviders';

function deckCard() {
    const player = createNewGameState().player as Character;
    const state = { player: { ...player, knownCards: ['grey-strike'], combatRewardCards: [] }, flags: [] } as never;
    return selectDeckViewModel(state).groups.flatMap((g) => g.cards).find((c) => c.cardId === 'grey-strike')!;
}

function expectHidden(testID: string) {
    const image = screen.getByTestId(testID);
    expect(image.props.accessible).toBe(false);
    expect(image.props.importantForAccessibility).toBe('no');
}

describe('image names', () => {
    it('the screen plate and the splatter are hidden', () => {
        render(withAllProviders(<ScreenBg art={SCREEN_ART_KEYS[0]}><Splatter seed={3} /></ScreenBg>).tree);
        expectHidden('screen-backdrop');
        expectHidden('splatter-plate');
    });

    it('the campfire frame is hidden', () => {
        render(<CampfireFrames />);
        expectHidden('rest-campfire-frame-0');
    });

    it('the travel picture is hidden whether it is a whole plate or a crop', () => {
        render(<TravelPicture scene={{ kind: 'image', source: 1 }} />);
        expectHidden('travel-image');
    });

    it('every piece of the kit is hidden, sliced or stretched', () => {
        const { UNSAFE_root } = render(<><KitBackdrop piece="action-button-vellum" /><KitImage piece="action-button-vellum" /></>);
        expect(imageCount(UNSAFE_root)).toBeGreaterThan(0);
        expect(unnamedImages(UNSAFE_root)).toEqual([]);
    });

    it('a deck tile hides its art from the reader (the tile is labelled), and the open card labels its art with the card name', () => {
        const card = deckCard();
        const tile = render(withAllProviders(<DeckCardTile card={card} onPress={() => undefined} />).tree);
        expect(imageCount(tile.UNSAFE_root)).toBeGreaterThan(0);
        expect(unnamedImages(tile.UNSAFE_root)).toEqual([]);
        tile.unmount();
        const open = render(withAllProviders(<DeckOpenCard card={card} />).tree);
        expect(unnamedImages(open.UNSAFE_root)).toEqual([]);
        const art = images(open.UNSAFE_root).filter((image) => image.contentPosition === 'top');
        expect(art).toHaveLength(1);
        expect(art[0].accessibilityRole).toBe('image');
        expect(art[0].accessibilityLabel).toBe(card.a11yLabel);
    });
});
