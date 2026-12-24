/**
 * /foes/<slug> - the entry page: a fully told entry, a felled-only entry and an
 * unmet one. The view-model's fields are asserted, then what the screen draws.
 * The Chapter 1 stories are written elsewhere, so the told entry's prose is a
 * fixture laid over the bestiary.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

import { selectBestiary } from '@mechanics';
import type { Bestiary } from '@mechanics';

import FoeEntryScreen from '@/app/foes/[slug]';
import { buildFoeEntry, swipeEntryStep } from '@/state/presenters/foes.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';

const mockReplace = jest.fn();
const mockBack = jest.fn();
let mockParams: { slug: string; region?: string } = { slug: 'net-mender' };

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: jest.fn(), replace: mockReplace, back: mockBack, canGoBack: () => true }),
    useLocalSearchParams: () => mockParams,
}));

const MOCK_LONG_STORY = Array.from({ length: 118 }, (_, i) => `word${i}`).join(' ');
const MOCK_MERCY = 'It let the net fall and said nothing more.';

jest.mock('@/state/presenters/foes.engine', () => {
    const actual = jest.requireActual('@/state/presenters/foes.engine') as typeof import('@/state/presenters/foes.engine');
    const { selectBestiary: select } = jest.requireActual('@mechanics') as { selectBestiary: (s: unknown) => Bestiary };
    const prose = (b: Bestiary): Bestiary => ({
        ...b,
        regions: b.regions.map((r) => ({
            ...r,
            entries: r.entries.map((e) => (e.slug === 'net-mender' || e.slug === 'coralback'
                ? {
                    ...e,
                    story: { id: `journal-${e.slug}`, title: e.name, body: MOCK_LONG_STORY },
                    mercyStory: e.slug === 'net-mender' ? { id: 'mercy-net-mender', title: e.name, body: MOCK_MERCY } : undefined,
                }
                : e)),
        })),
    });
    return {
        ...actual,
        selectFoeEntry: (state: unknown, slug: string, region?: string) => actual.buildFoeEntry(prose(select(state)), slug, region),
    };
});

function storeWith(foes: Record<string, { met: number; spared: number; felled: number }>) {
    const base = createAppStore({ adapter: createMemoryAdapter() });
    const state = base.getState() as unknown as { codex: object };
    base.setState({ codex: { ...state.codex, foes } } as never);
    return base;
}

const TOLD = { 'net-mender': { met: 4, spared: 1, felled: 2 } };
const FELLED_ONLY = { coralback: { met: 2, spared: 0, felled: 1 } };

function mount(foes: Record<string, { met: number; spared: number; felled: number }>, params: { slug: string; region?: string }) {
    mockParams = params;
    const { tree } = withAllProviders(<FoeEntryScreen />, { store: storeWith(foes) });
    render(tree);
}

const text = (id: string) => screen.getByTestId(id).props.children;
const at = (x: number) => ({ nativeEvent: { pageX: x, pageY: 100 } });

describe('buildFoeEntry', () => {
    const bestiary = selectBestiary({ codex: { unlockedEntries: [], foes: TOLD } } as never);

    it('a told entry carries every gate open and its position in the region', () => {
        const vm = buildFoeEntry(bestiary, 'net-mender', 'breakwater')!;
        expect(vm).toMatchObject({
            numberLabel: 'No. 003',
            positionLabel: '3 / 13',
            heading: 'No. 003 · 3 / 13',
            name: 'Net-Mender',
            silhouette: false,
            tallyLine: 'MET 4 · SPARED 1 · FELLED 2',
        });
        expect(vm.placeLine).toBe('Found at Quay end, Harbour light pier and Fishing hamlet.');
        expect(vm.description.told).toBe(true);
        expect(vm.prev?.href).toBe('/foes/coralback?region=breakwater');
        expect(vm.next?.href).toBe('/foes/brine-widow?region=breakwater');
    });

    it('an unmet entry hides name, place and every paragraph, and names what earns each', () => {
        const vm = buildFoeEntry(bestiary, 'brine-widow')!;
        expect(vm.name).toBe('???');
        expect(vm.placeLine).toBe('Not yet met.');
        expect(vm.silhouette).toBe(true);
        expect(vm.description).toMatchObject({ told: false, text: null, notTold: 'Not yet told.', condition: 'Meet it to see it.' });
        expect(vm.story).toMatchObject({ told: false, text: null, condition: 'Beat it to hear its story.' });
        expect(vm.tallyLine).toBe('MET 0 · SPARED 0 · FELLED 0');
    });

    it('the first entry has no previous and the last no next', () => {
        expect(buildFoeEntry(bestiary, 'quay-crab')!.prev).toBeNull();
        expect(buildFoeEntry(bestiary, 'saint-beneath')!.next).toBeNull();
        expect(buildFoeEntry(bestiary, 'saint-beneath')!.rankLabel).toBe('BOSS');
    });

    it('a foe with no mercy story has no mercy block at all', () => {
        const base = selectBestiary({ codex: { unlockedEntries: [], foes: { 'saint-beneath': { met: 1, spared: 0, felled: 1 } } } } as never);
        const entry = base.regions[0].entries[12];
        const noMercy = { ...base, regions: [{ ...base.regions[0], entries: [{ ...entry, mercyStory: undefined }] }] } as Bestiary;
        expect(buildFoeEntry(noMercy, 'saint-beneath')!.mercy).toBeNull();
    });

    it('a placeholder foe opens in the region the route names, else the first that lists it', () => {
        expect(buildFoeEntry(bestiary, 'float-eye', 'beacon-crags')!.regionId).toBe('beacon-crags');
        expect(buildFoeEntry(bestiary, 'float-eye')!.regionId).toBe('charcoal-wood');
        expect(buildFoeEntry(bestiary, 'nobody')).toBeNull();
    });
});

describe('/foes/<slug>: a fully told entry', () => {
    it('shows portrait, number, name, rank, place, all three paragraphs and the tallies', () => {
        mount(TOLD, { slug: 'net-mender', region: 'breakwater' });
        expect(screen.getByText('No. 003 · 3 / 13')).toBeTruthy();
        expect(text('foe-entry-name')).toBe('Net-Mender');
        expect(screen.queryByTestId('foe-entry-rank')).toBeNull();
        expect(text('foe-entry-place')).toMatch(/^Found at /);
        expect(screen.getByTestId('foe-entry-portrait-image').props.tintColor).toBeUndefined();
        expect(text('foe-entry-description-text')).toBeTruthy();
        expect(text('foe-entry-story-text')).toBe(MOCK_LONG_STORY);
        expect(text('foe-entry-mercy-text')).toBe(MOCK_MERCY);
        expect(screen.queryByText('Not yet told.')).toBeNull();
        expect(screen.getByText('MET 4 · SPARED 1 · FELLED 2')).toBeTruthy();
        expect(screen.getByTestId('foe-entry-arena')).toBeTruthy();
    });

    it('steps by arrow and by swipe, never past the ends', () => {
        mockReplace.mockClear();
        mount(TOLD, { slug: 'net-mender', region: 'breakwater' });
        fireEvent.press(screen.getByTestId('foe-entry-next'));
        expect(mockReplace).toHaveBeenLastCalledWith('/foes/brine-widow?region=breakwater');
        fireEvent.press(screen.getByTestId('foe-entry-prev'));
        expect(mockReplace).toHaveBeenLastCalledWith('/foes/coralback?region=breakwater');
        const pager = screen.getByTestId('foe-entry-pager');
        fireEvent(pager, 'touchStart', at(300));
        fireEvent(pager, 'touchEnd', at(150));
        expect(mockReplace).toHaveBeenLastCalledWith('/foes/brine-widow?region=breakwater');
        fireEvent(pager, 'touchStart', at(100));
        fireEvent(pager, 'touchEnd', at(260));
        expect(mockReplace).toHaveBeenLastCalledWith('/foes/coralback?region=breakwater');
        mockReplace.mockClear();
        fireEvent(pager, 'touchStart', at(200));
        fireEvent(pager, 'touchEnd', at(190));
        expect(mockReplace).not.toHaveBeenCalled();
    });

    it('the first entry cannot step back and the last cannot step on', () => {
        mockReplace.mockClear();
        mount({}, { slug: 'quay-crab', region: 'breakwater' });
        fireEvent.press(screen.getByTestId('foe-entry-prev'));
        expect(mockReplace).not.toHaveBeenCalled();
        expect(screen.getByTestId('foe-entry-prev').props.accessibilityState).toMatchObject({ disabled: true });
        const pager = screen.getByTestId('foe-entry-pager');
        act(() => {
            fireEvent(pager, 'touchStart', at(100));
            fireEvent(pager, 'touchEnd', at(260));
        });
        expect(mockReplace).not.toHaveBeenCalled();
    });

    it('goes back on BACK', () => {
        mount(TOLD, { slug: 'net-mender', region: 'breakwater' });
        fireEvent.press(screen.getByTestId('foe-entry-back'));
        expect(mockBack).toHaveBeenCalled();
    });
});

describe('/foes/<slug>: a felled-only entry', () => {
    it('tells the story, and holds the mercy story back with the way to earn it', () => {
        mount(FELLED_ONLY, { slug: 'coralback', region: 'breakwater' });
        expect(text('foe-entry-story-text')).toBe(MOCK_LONG_STORY);
        expect(screen.queryByTestId('foe-entry-mercy-text')).toBeNull();
        expect(screen.queryByTestId('foe-entry-mercy')).toBeNull();
        expect(screen.getByText('MET 2 · SPARED 0 · FELLED 1')).toBeTruthy();
    });

    it('with a mercy story to hear, the locked block says Not yet told. and Spare it to hear the rest.', () => {
        mount({ 'net-mender': { met: 2, spared: 0, felled: 1 } }, { slug: 'net-mender', region: 'breakwater' });
        expect(text('foe-entry-story-text')).toBe(MOCK_LONG_STORY);
        expect(screen.queryByTestId('foe-entry-mercy-text')).toBeNull();
        const locked = screen.getByTestId('foe-entry-mercy-locked');
        expect(locked.findAllByType(Text).map((t: { props: { children: string } }) => t.props.children))
            .toEqual(['Not yet told.', 'Spare it to hear the rest.']);
    });
});

describe('/foes/<slug>: an unmet entry', () => {
    it('shows a silhouette, ???, Not yet met. and every block locked', () => {
        mount({}, { slug: 'brine-widow', region: 'breakwater' });
        expect(text('foe-entry-name')).toBe('???');
        expect(text('foe-entry-place')).toBe('Not yet met.');
        expect(screen.getByTestId('foe-entry-portrait-image').props.tintColor).toBeTruthy();
        expect(screen.queryByText('Brine-Widow')).toBeNull();
        expect(screen.getByTestId('foe-entry-description-locked')).toBeTruthy();
        expect(screen.getByTestId('foe-entry-story-locked')).toBeTruthy();
        expect(screen.getByText('Meet it to see it.')).toBeTruthy();
        expect(screen.getByText('Beat it to hear its story.')).toBeTruthy();
        expect(screen.getByText('MET 0 · SPARED 0 · FELLED 0')).toBeTruthy();
    });

    it('still steps to its neighbours', () => {
        mockReplace.mockClear();
        mount({}, { slug: 'brine-widow', region: 'breakwater' });
        fireEvent.press(screen.getByTestId('foe-entry-next'));
        expect(mockReplace).toHaveBeenLastCalledWith('/foes/bilge-stalker?region=breakwater');
    });

    it('an unknown slug shows only a way back', () => {
        mount({}, { slug: 'nobody' });
        expect(screen.getByTestId('foe-entry-missing')).toBeTruthy();
    });
});

describe('swipeEntryStep', () => {
    it('steps on a long sideways drag and never on a short, vertical or diagonal one', () => {
        expect(swipeEntryStep(-120, 5)).toBe(1);
        expect(swipeEntryStep(120, -5)).toBe(-1);
        expect(swipeEntryStep(-5, 0)).toBe(0);
        expect(swipeEntryStep(0, 300)).toBe(0);
        expect(swipeEntryStep(-120, 120)).toBe(0);
        expect(swipeEntryStep(120, 400)).toBe(0);
    });
});
