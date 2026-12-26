/**
 * No screen is a dead end (339 A11).
 *
 * A session screen opened by its address, with no session and nothing below
 * it, ends on the map; the menus' screens end on the title. A reload in a
 * browser opens a screen exactly so.
 */

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

const mockDismissTo = jest.fn();
const mockBack = jest.fn();
let mockCanGoBack = false;
const mockRouter = { push: jest.fn(), replace: jest.fn(), back: mockBack, canGoBack: () => mockCanGoBack, dismissTo: mockDismissTo };
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => mockRouter,
    useLocalSearchParams: () => ({}),
}));

import BlacksmithScreen from '@/app/blacksmith';
import CacheScreen from '@/app/cache';
import ChapterCompleteScreen from '@/app/chapter-complete';
import CharacterSelectScreen from '@/app/character-select';
import CombatEncounterScreen from '@/app/combat-encounter';
import CutsceneScreen from '@/app/cutscene';
import DeathReturnScreen from '@/app/death-return';
import DialogueScreen from '@/app/dialogue';
import HazardScreen from '@/app/hazard';
import ItemRewardScreen from '@/app/item-reward';
import LabyrinthScreen from '@/app/labyrinth';
import QuestScreen from '@/app/quest';
import RestScreen from '@/app/rest';
import SaveSlotsScreen from '@/app/saves';
import TravelScreen from '@/app/travel';
import VillageScreen from '@/app/village';
import VillageRestScreen from '@/app/village/rest';
import VillageShopScreen from '@/app/village/shop';
import { withAllProviders } from '@/test-utils/withAllProviders';

const SESSION_SCREENS: readonly [string, React.ComponentType][] = [
    ['/hazard', HazardScreen],
    ['/cache', CacheScreen],
    ['/rest', RestScreen],
    ['/quest', QuestScreen],
    ['/travel', TravelScreen],
    ['/chapter-complete', ChapterCompleteScreen],
    ['/blacksmith', BlacksmithScreen],
    ['/village', VillageScreen],
    ['/village/rest', VillageRestScreen],
    ['/village/shop', VillageShopScreen],
    ['/dialogue', DialogueScreen],
    ['/cutscene', CutsceneScreen],
    ['/combat-encounter', CombatEncounterScreen],
    ['/item-reward', ItemRewardScreen],
    ['/death-return', DeathReturnScreen],
];

beforeEach(() => {
    mockDismissTo.mockClear();
    mockBack.mockClear();
    mockCanGoBack = false;
});

const open = (Screen: React.ComponentType) => render(withAllProviders(<Screen />).tree);

describe('a session screen opened by its address, with no session', () => {
    it.each(SESSION_SCREENS)('%s ends on the map when nothing is below it', (_route, Screen) => {
        open(Screen);
        expect(mockDismissTo.mock.calls).toEqual([['/exploration']]);
        expect(mockBack).not.toHaveBeenCalled();
    });

    it.each(SESSION_SCREENS)('%s steps back when something is', (_route, Screen) => {
        mockCanGoBack = true;
        open(Screen);
        expect(mockBack).toHaveBeenCalledTimes(1);
        expect(mockDismissTo).not.toHaveBeenCalled();
    });

    it('/labyrinth shows its acts, and LEAVE ends on the map', () => {
        open(LabyrinthScreen);
        expect(mockDismissTo).not.toHaveBeenCalled();
        fireEvent.press(screen.getByTestId('labyrinth-leave'));
        expect(mockDismissTo.mock.calls).toEqual([['/exploration']]);
    });
});

describe('a menu screen with nothing below it', () => {
    it.each<[string, React.ComponentType, string]>([
        ['/character-select', CharacterSelectScreen, 'character-select-back'],
        ['/saves', SaveSlotsScreen, 'saves-back'],
    ])('%s ends on the title', (_route, Screen, back) => {
        open(Screen);
        fireEvent.press(screen.getByTestId(back));
        expect(mockDismissTo.mock.calls).toEqual([['/']]);
    });
});
