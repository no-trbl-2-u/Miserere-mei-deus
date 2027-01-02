/**
 * The people and story screens in slate: each draws the slate kit, keeps its
 * words and test ids, and leaves no kit piece and no bordered box behind. The
 * one gold block on each is the thing to do there.
 */

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Polygon } from 'react-native-svg';

import type { ResolveMapEventResult } from '@mechanics';

import CutsceneScreen from '@/app/cutscene/index';
import DialogueScreen from '@/app/dialogue/index';
import QuestScreen from '@/app/quest/index';
import RestScreen from '@/app/rest/index';
import StoryScreen from '@/app/story/index';
import TravelScreen from '@/app/travel/index';
import { BrassButton } from '@/components/experience/BrassButton';
import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { NightPassing } from '@/components/rest/NightPassing';
import { SlatePiece } from '@/components/slate';
import { VisitPanel } from '@/components/visit/VisitPanel';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import type { VisitVM } from '@/state/presenters/visit.engine';
import { beginRestAction } from '@/state/rest/store-actions';
import { createAppStore, EMPTY_EVENT_SLICE, type AppStore } from '@/state/store';
import { createFixtureStore } from '@/test-utils/fixtureStore';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import {
    FIXTURE_LINE,
    FIXTURE_NODES,
    registerFixtureQuestline,
    unregisterFixtureQuestline,
} from '@/test-utils/questlineFixture';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { forceSlate } from '@/theme/slate';
import { THEMES } from '@/theme/themes';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => true }));

const THEME = THEMES['slate-on-paper'];

beforeAll(() => {
    registerFixtureQuestline();
});
afterAll(() => { unregisterFixtureQuestline(); });
beforeEach(() => forceSlate('slate-on-paper'));
afterEach(() => forceSlate(null));

function mount(node: React.ReactElement, store: AppStore = createAppStore({ adapter: createMemoryAdapter() })) {
    render(withAllProviders(node, { store }).tree);
    return store;
}

const flat = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style) as Record<string, unknown>;

/** The fills of the cut gold block inside `testID`: none for any other answer. */
const goldIn = (testID: string): string[] =>
    screen.getByTestId(testID).findAllByType(Polygon).map((p: { props: { fill: string } }) => p.props.fill);

/** Square-cornered views that still draw a border: the coded boxes slate removes. */
const boxes = () => screen.UNSAFE_getAllByType(View).filter((view) => {
    const style = (StyleSheet.flatten(view.props.style) ?? {}) as { borderWidth?: number; borderRadius?: number };
    return (style.borderWidth ?? 0) > 0 && !style.borderRadius;
});

function expectSlate(): void {
    expect(screen.UNSAFE_queryAllByType(KitBackdrop)).toHaveLength(0);
    expect(boxes()).toHaveLength(0);
}

describe('/dialogue in slate', () => {
    function seated(): AppStore {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        store.setState({
            event: {
                ...EMPTY_EVENT_SLICE,
                pending: { state: undefined as never, event: { kind: 'cutscene', lines: [] } as never },
                dialogueCursor: {
                    tree: {
                        rootId: 'root',
                        nodes: { root: { id: 'root', text: 'The tide took the good stock.', choices: [{ text: 'And the bad stock?' }] } },
                    } as never,
                    nodeId: 'root',
                },
            },
        });
        return store;
    }

    it('puts the speaker, the line and each reply on stone, over the people ground', () => {
        mount(<DialogueScreen />, seated());
        expect(screen.getByTestId('slate-scene-people')).toBeTruthy();
        expect(screen.getByTestId('dialogue-speech')).toBeTruthy();
        expect(screen.getByText('The tide took the good stock.')).toBeTruthy();
        expect(screen.getByRole('button', { name: /And the bad stock/i })).toBeTruthy();
        // Nameplate, speech and one reply: three stones, none of them gold.
        expect(screen.UNSAFE_getAllByType(SlatePiece).map((p: { props: { piece: string } }) => p.props.piece)).toEqual(['k1-panel', 'k1-panel', 'k2-tag']);
        expect(screen.UNSAFE_queryAllByType(Polygon)).toHaveLength(0);
        expectSlate();
    });

    it('keeps its shell words', () => {
        mount(<DialogueScreen />);
        expect(screen.getByTestId('dialogue-inactive')).toBeTruthy();
        expectSlate();
    });
});

describe('/travel in slate', () => {
    function onTheBridge() {
        const handle = createFixtureStore({
            id: 'slate-bridge', seed: 'slate-bridge',
            world: { continent: 'coastal-continent', map: 'breakwater', node: 'bw-b2' },
        });
        handle.actions.resolveCurrentMapEvent('travel');
        mount(<TravelScreen />, handle.store);
    }

    it('makes MOVE the gold block and STAY underlined words', () => {
        onTheBridge();
        expect(screen.getByTestId('slate-scene-map')).toBeTruthy();
        expect(screen.getByTestId('travel-light')).toBeTruthy();
        expect(new Set(goldIn('travel-move'))).toEqual(new Set([THEME.gold.fill]));
        expect(goldIn('travel-stay')).toEqual([]);
        expectSlate();
    });
});

describe('/cutscene in slate', () => {
    it('holds the line on a stone, in the stone ink, and lights the picture', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        const event: ResolveMapEventResult = { state: undefined as never, event: { kind: 'cutscene', lines: ['The tide goes out.'], scene: 'windmill-headland' } };
        store.setState({ event: { ...EMPTY_EVENT_SLICE, pending: event } });
        mount(<CutsceneScreen />, store);
        expect(flat('cutscene-line-0').color).toBe(THEME.inks.stone.words);
        expect(screen.getByTestId('cutscene-light')).toBeTruthy();
        expect(screen.getByTestId('cutscene-narrator')).toBeTruthy();
        expect(screen.getByTestId('cutscene-panel').findAllByType(SlatePiece)).toHaveLength(1);
        expect(screen.getByTestId('cutscene-skip').findAllByType(SlatePiece)).toHaveLength(1);
        expectSlate();
    });
});

describe('/story in slate', () => {
    it('heads the page on stone, with no vellum header or ink divider', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        mount(<StoryScreen />, store);
        expect(screen.getByTestId('story-header')).toBeTruthy();
        expect(screen.getByTestId('story-empty')).toBeTruthy();
        expectSlate();
    });
});

describe('/quest in slate', () => {
    it('stands the card on stone, ACCEPT in gold and LEAVE underlined', () => {
        const handle = createFixtureStore({
            id: 'slate-quest',
            seed: 'slate-quest',
            world: { continent: 'coastal-continent', map: 'breakwater', node: FIXTURE_NODES[0] },
        });
        handle.actions.resolveCurrentMapEvent(undefined, {
            kind: 'quest', questline: FIXTURE_LINE, node: 1, description: 'A line.', lockedLine: 'Not yet.',
            giver: { name: '[content] The Ferryman', portrait: 'fishermen-elder' },
        });
        mount(<QuestScreen />, handle.store);
        expect(screen.getByTestId('quest-offer').findAllByType(SlatePiece)).toHaveLength(1);
        expect(screen.getByTestId('quest-nameplate')).toBeTruthy();
        expect(screen.getByTestId('quest-giver-line')).toBeTruthy();
        expect(new Set(goldIn('quest-accept-button'))).toEqual(new Set([THEME.gold.fill]));
        expect(goldIn('quest-leave-button')).toEqual([]);
        expectSlate();
    });
});

describe('/rest in slate', () => {
    afterEach(() => { delete (globalThis as { __AXM_JUICE_INSTANT__?: unknown }).__AXM_JUICE_INSTANT__; });

    function camp(): AppStore {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        const { player } = store.getState();
        store.setState({ player: { ...player, maxHealth: 160, health: 30 }, flags: [] } as never);
        expect(beginRestAction(store, { seed: 7, shelter: 'camp' })).toBe(true);
        return store;
    }

    it('offers two stone rows, then a gold block to move on', () => {
        (globalThis as { __AXM_JUICE_INSTANT__?: unknown }).__AXM_JUICE_INSTANT__ = true;
        mount(<RestScreen />, camp());
        expect(screen.getByTestId('statbar-value-alarmed').props.children).toBe('30/160');
        // Screened over the ground, the black the frames are painted on is no disc.
        expect(flat('rest-campfire-lift').mixBlendMode).toBe('screen');
        expect(flat('rest-campfire-ground').backgroundColor).toBe(THEME.ground.people);
        const offers = screen.getByTestId('rest-choice-offers').findAllByType(SlatePiece);
        expect(offers.map((p: { props: { piece: string } }) => p.props.piece)).toEqual(['k2-tag', 'k2-tag']);
        expect(screen.UNSAFE_queryAllByType(Polygon)).toHaveLength(0);
        expectSlate();

        fireEvent.press(screen.getByTestId('rest-choice-offer-rest'));
        expect(screen.getByTestId('rest-outcome')).toBeTruthy();
        expect(new Set(goldIn('rest-claim'))).toEqual(new Set([THEME.gold.fill]));
        expectSlate();
    });

    it('runs the night with no bordered sky', () => {
        jest.useFakeTimers();
        render(<NightPassing dream="A dream." onDone={() => {}} />);
        act(() => { jest.advanceTimersByTime(2000); });
        expect(boxes()).toHaveLength(0);
        jest.useRealTimers();
    });
});

describe('the night visit in slate', () => {
    const vm = (over: Partial<VisitVM>): VisitVM => ({
        name: 'The peddler', arriving: 'Someone comes.', answers: [], answered: null, ask: null, ...over,
    } as VisitVM);

    it('lays the answers as stone rows', () => {
        mount(<VisitPanel vm={vm({ answers: [{ id: 'a', label: 'Let him sit' }, { id: 'b', label: 'Send him on' }] as never })} />);
        expect(screen.getByTestId('visit-panel').findAllByType(SlatePiece).map((p: { props: { piece: string } }) => p.props.piece)).toEqual(['k2-tag', 'k2-tag']);
        expectSlate();
    });

    it('sells with a gold block and declines with words, and removes by stone rows', () => {
        mount(<VisitPanel vm={vm({ ask: { kind: 'sale', name: 'Lamp', price: 0 } as never })} />);
        expect(new Set(goldIn('visit-buy'))).toEqual(new Set([THEME.gold.fill]));
        expect(goldIn('visit-decline')).toEqual([]);
        screen.unmount();
        mount(<VisitPanel vm={vm({ ask: { kind: 'remove-card', cards: [{ cardId: 'x', name: 'Blow', count: 2 }] } as never })} />);
        expect(screen.getByText('Blow ×2')).toBeTruthy();
        expect(screen.getByTestId('visit-remove-card-x').findAllByType(SlatePiece)).toHaveLength(1);
        expectSlate();
    });
});

describe('the shared plate in slate', () => {
    it('is a stone row that keeps its price id and its refusal', () => {
        mount(<BrassButton label="BUY" detail="30" testIDDetail="the-price" disabled onPress={() => {}} testID="plate" />);
        expect(screen.getByTestId('the-price').props.children).toBe('30');
        expect(screen.getByTestId('plate').findAllByType(SlatePiece)).toHaveLength(1);
        expect(screen.getByRole('button', { name: 'BUY' }).props.accessibilityState).toMatchObject({ disabled: true });
        expectSlate();
    });

    it('is the old plate again with the switch off', () => {
        forceSlate('off');
        mount(<View><Text>x</Text><BrassButton label="BUY" onPress={() => {}} /></View>);
        expect(screen.UNSAFE_queryAllByType(SlatePiece)).toHaveLength(0);
        expect(screen.UNSAFE_getAllByType(KitBackdrop)).toHaveLength(1);
    });
});
