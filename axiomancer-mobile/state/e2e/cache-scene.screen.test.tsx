/**
 * Hermetic screen test — `/cache` stands in the place the chest was found.
 *
 * Contract asserted here: a Breakwater cache wears its scene from the table
 * (`cache-scenes.ts`) behind the chest, keeps it behind the hoard after
 * TAKE THE GOODS and shows it alone after TAKE A CARD; a cache with no row
 * shows the map's plate behind the chest and today's pictures after the
 * take; the choice is never a scroll and the scene takes the height the
 * words leave, between 200 and 488 points.
 *
 * Hermetic = self-contained + deterministic + isolated.
 * See docs/testing.md for the full standard.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

import { CUTSCENE_SCENES } from '@/assets/images/cutscenes';
import { CACHE_SCENE_BY_NODE } from '@/assets/images/treasure/cache-scenes';
import { TREASURE_CACHE_CARD_CAVERN, TREASURE_CHEST_CLOSED, TREASURE_GOLD_HOARD } from '@/assets/images/treasure';
import CacheScreen, { SCENE_MAX_HEIGHT, SCENE_MIN_HEIGHT } from '@/app/cache/index';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { arriveFromFixture, createFixtureStore } from '@/test-utils/fixtureStore';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({
        replace: jest.fn(),
        push: jest.fn(),
        back: jest.fn(),
        canGoBack: () => true,
    }),
}));

function renderCache(fixture: string) {
    const h = createFixtureStore(fixture);
    expect(arriveFromFixture(h)).toBe(true);
    return render(
        <GameStoreProvider store={h.store}>
            <CacheScreen />
        </GameStoreProvider>,
    );
}

const sourceOf = (testID: string) => {
    const source = screen.getByTestId(testID).props.source as unknown;
    return Array.isArray(source) ? source[0] : source;
};

describe('/cache - the place the chest was found', () => {
    it.each([
        ['apprentice-bw-cache', 'bw-m3', 'river-bridge'],
        ['apprentice-bw-sheds-cache', 'bw-d2', 'harbour-quay'],
    ])('%s (%s) stands on the %s scene, the chest in front', (fixture, node, sceneId) => {
        expect(CACHE_SCENE_BY_NODE[node]).toBe(sceneId);
        renderCache(fixture);
        expect(sourceOf('cache-scene')).toBe(CUTSCENE_SCENES[sceneId].source);
        expect(sourceOf('cache-picture')).toBe(TREASURE_CHEST_CLOSED);
        expect(screen.getByTestId('cache-shadow')).toBeTruthy();
        expect(screen.getByTestId('cache-fade-top')).toBeTruthy();
        expect(screen.getByTestId('cache-fade-bottom')).toBeTruthy();
    });

    it('the scene stays behind the hoard after TAKE THE GOODS', () => {
        renderCache('apprentice-bw-cache');
        fireEvent.press(screen.getByTestId('cache-choice-offer-item'));
        expect(sourceOf('cache-scene')).toBe(CUTSCENE_SCENES['river-bridge'].source);
        expect(sourceOf('cache-picture')).toBe(TREASURE_GOLD_HOARD);
    });

    it('the scene shows alone after TAKE A CARD, with no stand-in cave and no chest', () => {
        renderCache('apprentice-bw-cache');
        fireEvent.press(screen.getByTestId('cache-choice-offer-card'));
        expect(sourceOf('cache-scene')).toBe(CUTSCENE_SCENES['river-bridge'].source);
        expect(screen.queryByTestId('cache-picture')).toBeNull();
        expect(screen.queryByTestId('cache-shadow')).toBeNull();
        expect(screen.getByTestId('cache-outcome-card')).toBeTruthy();
    });

    it('a cache with no row shows no scene, and today\'s pictures after the take', () => {
        // cw-6, the Charcoal Wood cave cache, has no row.
        renderCache('apprentice-cw-cache');
        expect(screen.queryByTestId('cache-scene')).toBeNull();
        expect(sourceOf('cache-picture')).toBe(TREASURE_CHEST_CLOSED);
        fireEvent.press(screen.getByTestId('cache-choice-offer-item'));
        expect(screen.queryByTestId('cache-scene')).toBeNull();
        expect(sourceOf('cache-picture')).toBe(TREASURE_GOLD_HOARD);
    });

    it('a cache with no row keeps the stand-in cave for the card moment', () => {
        renderCache('apprentice-cw-cache');
        fireEvent.press(screen.getByTestId('cache-choice-offer-card'));
        expect(screen.queryByTestId('cache-scene')).toBeNull();
        expect(sourceOf('cache-picture')).toBe(TREASURE_CACHE_CARD_CAVERN);
    });
});

describe('/cache - both TAKE buttons stay on screen', () => {
    it('the boat sheds choice is not inside a scroll, and its scene takes the height left, 200 to 488', () => {
        renderCache('apprentice-bw-sheds-cache');
        expect(screen.getAllByText('TAKE')).toHaveLength(2);
        expect(screen.getByTestId('cache-choice-intro')).toBeTruthy();
        // The offers are plain views: no ScrollView ancestor, so nothing scrolls them off.
        let node = screen.getByTestId('cache-choice-offers').parent;
        while (node) {
            const type = node.type as unknown as { displayName?: string; name?: string } | string;
            const name = typeof type === 'string' ? type : (type.displayName ?? type.name ?? '');
            expect(name).not.toMatch(/ScrollView/);
            node = node.parent;
        }
        const band = StyleSheet.flatten(screen.getByTestId('cache-band-choice').props.style);
        expect(band.minHeight).toBe(SCENE_MIN_HEIGHT);
        expect(band.maxHeight).toBe(SCENE_MAX_HEIGHT);
        expect(SCENE_MIN_HEIGHT).toBe(200);
        expect(SCENE_MAX_HEIGHT).toBe(488);
        expect(band.flexGrow).toBe(1);
        expect(band.flexShrink).toBe(1);
    });
});
