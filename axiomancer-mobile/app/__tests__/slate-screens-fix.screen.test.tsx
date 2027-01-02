/**
 * The slate screens outside the fight, as their faults were fixed: the quest
 * offer laid out as the theme picture has it, the story page with told beats,
 * a long dialogue reply printed whole, the smith's finished and refused
 * answers, the boots ask and the destructive Settings row.
 */

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';
import { Polygon } from 'react-native-svg';

import { buildStateFromFixture, getStateFixtureById } from '@mechanics';

import FoesScreen from '@/app/foes';
import InventoryScreen from '@/app/(tabs)/inventory';
import DialogueScreen from '@/app/dialogue/index';
import QuestScreen from '@/app/quest/index';
import StoryScreen from '@/app/story/index';
import { giverCutout, giverFigure, GIVER_IDS } from '@/assets/images/givers';
import { SmithBench } from '@/components/blacksmith/SmithBench';
import { benchLayout } from '@/components/blacksmith/bench-layout';
import { altarpieceLayout } from '@/components/character/altarpiece';
import { BootsAskPanel } from '@/components/exploration/BootsAskPanel';
import { MenuButton } from '@/components/menu/MenuButton';
import { SlatePiece } from '@/components/slate';
import type { BlacksmithTradeVM } from '@/state/presenters/blacksmith.engine';
import { CombatModeProvider } from '@/state/combat-mode';
import { bootsAsk } from '@/state/presenters/boots.engine';
import { DISCARD_ASK_LABEL } from '@/state/presenters/satchel-panel.copy';
import { createAppStore, EMPTY_EVENT_SLICE, type AppStore } from '@/state/store';
import { createFixtureStore } from '@/test-utils/fixtureStore';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { acceptFixtureStep, fillFixtureStep, FIXTURE_LINE, FIXTURE_NODES, registerFixtureQuestline, unregisterFixtureQuestline } from '@/test-utils/questlineFixture';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { contrastOf } from '@/theme/palette';
import { forceSlate } from '@/theme/slate';
import { THEMES, THEME_ORDER } from '@/theme/themes';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => true }));

const THEME = THEMES['slate-on-paper'];

beforeAll(() => { registerFixtureQuestline(); });
afterAll(() => { unregisterFixtureQuestline(); });
beforeEach(() => forceSlate('slate-on-paper'));
afterEach(() => forceSlate(null));

const mount = (node: React.ReactElement, store: AppStore = createAppStore({ adapter: createMemoryAdapter() })) =>
    render(withAllProviders(<CombatModeProvider>{node}</CombatModeProvider>, { store }).tree);

const flat = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style) as Record<string, unknown>;
const stones = (testID: string) => within(screen.getByTestId(testID)).UNSAFE_queryAllByType(SlatePiece).length;

describe('the quest offer in slate', () => {
    function offer(): AppStore {
        const handle = createFixtureStore({
            id: 'slate-fix-quest',
            seed: 'slate-fix-quest',
            world: { continent: 'coastal-continent', map: 'breakwater', node: FIXTURE_NODES[0] },
        });
        handle.actions.resolveCurrentMapEvent(undefined, {
            kind: 'quest', questline: FIXTURE_LINE, node: 1, description: 'A line.', lockedLine: 'Not yet.',
            giver: { name: '[content] The Ferryman', portrait: 'gate-warden' },
        });
        return handle.store;
    }

    it('stands the cut figure on its stone, the name on a slab past both edges, and the quest on one stone', () => {
        mount(<QuestScreen />, offer());
        // The cut figure, never the one painted on black.
        expect(screen.getByTestId('quest-giver-portrait').props.source).toEqual([giverCutout('gate-warden')]);
        expect(screen.getByTestId('quest-giver-portrait').props.contentPosition).toMatchObject({ bottom: 0 });
        expect(screen.getByTestId('quest-giver-portrait').props.accessibilityLabel).toBe('[content] The Ferryman');
        expect(stones('quest-giver-stone')).toBe(1);
        expect(flat('quest-nameplate').marginHorizontal).toBeLessThan(-14);
        // The slab rides up over the feet.
        expect(flat('quest-nameplate').marginTop).toBeLessThan(0);
        const panel = within(screen.getByTestId('quest-offer'));
        expect(panel.getByTestId('quest-card-name')).toBeTruthy();
        expect(panel.getByTestId('quest-card-pay')).toBeTruthy();
        expect(panel.queryByTestId('quest-giver-portrait')).toBeNull();
        expect(screen.getByTestId('quest-beads')).toBeTruthy();
    });

    it('has a cut figure for every giver that is not the painted one', () => {
        for (const id of GIVER_IDS) expect(giverCutout(id)).toBeDefined();
        expect(giverCutout('nobody')).toBe(giverCutout('fishermen-elder'));
        expect(typeof giverFigure('nobody')).toBe(typeof giverCutout('nobody'));
    });

    it('makes TURN IN the gold block once the work is done', () => {
        const handle = createFixtureStore({
            id: 'slate-fix-turn-in',
            seed: 'slate-fix-turn-in',
            world: { continent: 'coastal-continent', map: 'breakwater', node: FIXTURE_NODES[1] },
        });
        acceptFixtureStep(handle.store, 1);
        fillFixtureStep(handle.store, 1);
        handle.actions.resolveCurrentMapEvent(undefined, {
            kind: 'quest', questline: FIXTURE_LINE, node: 2, description: 'A line.', lockedLine: 'Not yet.',
        });
        mount(<QuestScreen />, handle.store);
        expect(screen.getByTestId('quest-turn-in')).toBeTruthy();
        expect(screen.getByTestId('quest-turn-in-tick-goal')).toBeTruthy();
        expect(screen.getByTestId('quest-card-pay-lit')).toBeTruthy();
        const fills = screen.getByTestId('quest-turn-in-button').findAllByType(Polygon).map((p: { props: { fill: string } }) => p.props.fill);
        expect(new Set(fills)).toEqual(new Set([THEME.gold.fill]));
        expect(screen.queryByTestId('quest-accept-button')).toBeNull();
    });
});

describe('the story page with told beats, in slate', () => {
    it('prints each beat in the ground ink under a stone head', () => {
        const state = buildStateFromFixture(getStateFixtureById('wanderer-story-told')!);
        const store = createAppStore({ adapter: createMemoryAdapter() });
        store.setState({ codex: state.codex });
        mount(<StoryScreen />, store);
        expect(screen.getByTestId('story-header')).toBeTruthy();
        expect(screen.queryByTestId('story-empty')).toBeNull();
        for (const id of ['bw-lamp', 'bw-sold-light', 'bw-wreck', 'bw-master']) {
            expect(flat(`story-beat-${id}-body`).color).toBe(THEME.inks.ground.words);
        }
        expect(flat('story-end-rule').backgroundColor).toBe(THEME.inks.ground.words);
    });
});

describe('a dialogue reply in slate', () => {
    const LONG = 'I will carry it down the stair myself, past the drowned men and the keeper of the door, and I will not look into the light while I do it, whatever it says to me.';

    function seated(): AppStore {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        store.setState({
            event: {
                ...EMPTY_EVENT_SLICE,
                pending: { state: undefined as never, event: { kind: 'cutscene', lines: [] } as never },
                dialogueCursor: {
                    tree: { rootId: 'root', nodes: { root: { id: 'root', text: 'Well?', choices: [{ text: LONG }] } } } as never,
                    nodeId: 'root',
                },
            },
        });
        return store;
    }

    it('prints the whole reply, on as many lines as it needs', () => {
        mount(<DialogueScreen />, seated());
        expect(screen.getByText(LONG.toUpperCase()).props.numberOfLines).toBeUndefined();
    });
});

describe('the smith in slate', () => {
    const trade = (verb: 'hone' | 'temper', finished: boolean): BlacksmithTradeVM => ({
        verb, price: 3, short: false, finished, a11yLabel: verb,
    });

    it('turns a finished trade quiet, fading its faces and never its words', () => {
        mount(<SmithBench dice={[]} trades={[trade('hone', true), trade('temper', false)]} layout={benchLayout(390, 700)} onWork={() => {}} onExplain={() => {}} />);
        expect(flat('blacksmith-trade-hone').opacity).toBeUndefined();
        expect(flat('blacksmith-trade-hone-faces').opacity).toBeLessThan(1);
        expect(flat('blacksmith-trade-temper-faces').opacity).toBeUndefined();
        expect(flat('blacksmith-trade-hone-price').color).toBe(THEME.inks.ground.quiet);
        expect(flat('blacksmith-trade-temper-price').color).toBe(THEME.inks.ground.words);
    });
});

describe('the boots ask in slate', () => {
    it('is a stone with the use in gold and the way back in words', () => {
        mount(<BootsAskPanel ask={bootsAsk('carrier')} onUse={() => {}} onBack={() => {}} />);
        expect(stones('boots-ask')).toBeGreaterThan(0);
        expect(screen.getByTestId('boots-ask-use').findAllByType(Polygon).length).toBeGreaterThan(0);
        expect(screen.getByTestId('boots-ask-back').findAllByType(Polygon)).toHaveLength(0);
        expect(screen.getByTestId('boots-ask-price')).toBeTruthy();
    });
});

describe('a destructive row in slate', () => {
    it.each(THEME_ORDER)('wears a red bar and readable red words in %s', (id) => {
        forceSlate(id);
        const theme = THEMES[id];
        mount(<><MenuButton label="RESET" danger onPress={() => {}} testID="wipe" /><MenuButton label="CREDITS" onPress={() => {}} testID="plain" /></>);
        expect(flat('wipe-danger').backgroundColor).toBe(theme.bars.foe);
        expect(screen.queryByTestId('plain-danger')).toBeNull();
        const red = (StyleSheet.flatten(screen.getByText('RESET').props.style) as { color: string }).color;
        const plain = (StyleSheet.flatten(screen.getByText('CREDITS').props.style) as { color: string }).color;
        expect(red).not.toBe(plain);
        expect(contrastOf(red, theme.stone.face)).toBeGreaterThanOrEqual(3);
    });
});

describe('what you carry, in slate', () => {
    it('gives the VITAE line and the Ascend block their room at larger text, and only in slate', () => {
        const phone = { width: 360, height: 640, insetTop: 0, hasEffects: false };
        const stat = (textScale: number, slate: boolean) => altarpieceLayout({ ...phone, textScale, slate }).stats[0]!.y
            + altarpieceLayout({ ...phone, textScale, slate }).stats[0]!.height;
        const at = (textScale: number, slate: boolean) => altarpieceLayout({ ...phone, textScale, slate });
        expect(at(1, true)).toEqual(at(1, false));
        // 44 becomes two lines of Ascend and VITAE gains its larger line, out of the arch's height.
        expect(at(1.3, false).archHeight - at(1.3, true).archHeight).toBe((2 * 29 + 16 - 44) + 6);
        expect(stat(1.3, true)).toBeLessThanOrEqual(phone.height);
    });

    it('stands an elite rank on the picture, out of the name\'s way', () => {
        mount(<FoesScreen />);
        const ranked = screen.getAllByTestId(/^foes-tile-.*-rank$/);
        expect(ranked.length).toBeGreaterThan(0);
        const slug = (ranked[0]!.props.testID as string).replace(/^foes-tile-|-rank$/g, '');
        expect(within(screen.getByTestId(`foes-tile-${slug}-picture`)).getByTestId(`foes-tile-${slug}-rank`)).toBeTruthy();
        expect(within(screen.getByTestId(`foes-tile-${slug}-picture`)).queryByTestId(`foes-tile-${slug}-name`)).toBeNull();
    });

    it('asks before it discards in words small enough for their slot', () => {
        const handle = createFixtureStore('satchel-full');
        mount(<InventoryScreen />, handle.store);
        fireEvent.press(screen.getAllByTestId(/^item-weapon-/)[0]!);
        const size = () => (StyleSheet.flatten(screen.getByText(/^Discard/).props.style) as { fontSize: number }).fontSize;
        const before = size();
        fireEvent.press(screen.getByTestId('panel-discard'));
        expect(screen.getByText(DISCARD_ASK_LABEL)).toBeTruthy();
        expect(size()).toBeLessThan(before);
        expect(size()).toBeGreaterThanOrEqual(13);
    });
});
