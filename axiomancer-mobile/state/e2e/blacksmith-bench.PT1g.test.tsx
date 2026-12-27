/**
 * Hermetic screen test — the smith's bench: hone and temper in one place.
 *
 * Drives the real anvil screen on a real store with real touches. For every
 * state a die can be worked into, each standing face is tapped and does the
 * trade its look says where it lies, and each flat one is tapped and does
 * nothing. A face just honed rests for half a second. The rest reads what is
 * drawn round the faces: the holes that fill, the strip whose price turns red,
 * the smith's line that goes at the first touch, the words a held face says,
 * and what a screen reader hears. The last part adds up the screen's own
 * styles on the two phones it must fit.
 *
 * Hermetic = self-contained + deterministic + isolated.
 * See docs/testing.md for the full standard.
 */

import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';
import { AccessibilityInfo, StyleSheet } from 'react-native';

import {
    ANVIL_VERB_PRICING as P,
    DIE_GEAR_COLORS,
    GREY_WEAPON_ID,
    cloneEquipmentPiece,
    concreteDefaultRail,
    createMapState,
    dieSpecialCap,
    getEquipmentPieceById,
    getMapDefinition,
    validateDieGear,
    type BlacksmithSession,
    type Character,
    type DieGearColor,
} from '@mechanics';

import BlacksmithScreen from '@/app/blacksmith/index';
import { EXPLAIN_ACTION } from '@/components/blacksmith/BenchFace';
import {
    BENCH_DIE_COL, BENCH_FACE_GAP, BENCH_PAD, BENCH_ROW_PAD, BENCH_TABS_H, BENCH_TOP_H,
} from '@/components/blacksmith/bench-layout';
import { HONE_REST_MS } from '@/components/blacksmith/SmithBench';
import { SCREEN_FRAME_INSET } from '@/components/ScreenBg';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { beginBlacksmithAction } from '@/state/blacksmith/store-actions';
import { BOARD_GLOSSARY } from '@/state/combat/keywords';
import { BLACKSMITH_SMITH_LINES } from '@/state/presenters/blacksmith.copy';
import { specialFaceText } from '@/state/presenters/equipment-effect-line';
import { createAppStore, type AppStore } from '@/state/store';
import { bringToCentre, upgradeByA11yAction } from '@/test-utils/cardUpgrade';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { AXM } from '@/theme/axm';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));

afterEach(() => {
    jest.restoreAllMocks();
});

/** The harbour town's smith, who has a line of his own and iron to sell. */
const SMITH = 'bw-t4';
const BLADE = getEquipmentPieceById(GREY_WEAPON_ID)!;
const PLACES = [0, 1, 2, 3, 4, 5];

type Screen = ReturnType<typeof render>;
type Faces = { specialFaces: number; manaFaces: number };

function sessionOf(store: AppStore): BlacksmithSession {
    const session = store.getState().blacksmith.session;
    if (!session) throw new Error('expected an open anvil');
    return session;
}

function mount(store: AppStore): Screen {
    return render(
        <GameStoreProvider store={store}>
            <BlacksmithScreen />
        </GameStoreProvider>,
    );
}

/** The smith's screen on a purse of `currency`; `dice` sets the faces a die came in with. */
function anvil(currency = 200, dice: Partial<Record<DieGearColor, Faces>> = {}): { store: AppStore; r: Screen } {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const state = store.getState() as unknown as { world: object; player: Character };
    const dieGear = concreteDefaultRail();
    for (const color of DIE_GEAR_COLORS) dieGear[color] = { ...dieGear[color], ...dice[color] };
    store.setState({
        world: {
            ...state.world,
            currentMap: { ...createMapState(getMapDefinition('coastal-continent', 'breakwater')), currentNode: SMITH },
        },
        player: {
            ...state.player,
            currency,
            dieGear,
            knownCards: ['grey-strike', 'grey-strike', 'grey-ward', 'grey-word'],
            combatRewardCards: [],
            equipment: { ...state.player.equipment, weapon: cloneEquipmentPiece(BLADE) },
            inventory: [],
        },
        flags: [],
    } as never);
    expect(beginBlacksmithAction(store, { seed: 7 })).toBe(true);
    return { store, r: mount(store) };
}

const press = (r: Screen, testID: string) => fireEvent.press(r.getByTestId(testID));
const faceId = (die: DieGearColor, place: number) => `blacksmith-die-${die}-face-${place}`;
const tapFace = (r: Screen, die: DieGearColor, place: number) => press(r, faceId(die, place));
const labelOf = (r: Screen, testID: string) => String(r.getByTestId(testID).props.accessibilityLabel);

/** What a face is, by what it says; and whether it stands up off the bench. */
const kindOf = (r: Screen, die: DieGearColor, place: number) => /of 6, (\w+)/.exec(labelOf(r, faceId(die, place)))![1]!;
const kindsOf = (r: Screen, die: DieGearColor) => PLACES.map((place) => kindOf(r, die, place));
const stands = (r: Screen, die: DieGearColor, place: number) => r.queryByTestId(`${faceId(die, place)}-stands`) !== null;

/** What a tap on a face of each kind buys, and what the face becomes. */
const TRADES: Readonly<Record<string, { verb: 'hone' | 'temper'; becomes: string }>> = {
    MISS: { verb: 'hone', becomes: 'MANA' },
    MANA: { verb: 'temper', becomes: 'BOON' },
};

/** Every state `color` can be worked into from the die a player starts with. */
function statesOf(color: DieGearColor): Faces[] {
    const found = new Map<string, Faces>();
    const visit = ({ specialFaces, manaFaces }: Faces) => {
        const key = `${specialFaces}/${manaFaces}`;
        if (found.has(key) || manaFaces < 0) return;
        if (validateDieGear({ dieColor: color, specialFaces, manaFaces }, color) !== null) return;
        found.set(key, { specialFaces, manaFaces });
        visit({ specialFaces, manaFaces: manaFaces + 1 });
        visit({ specialFaces: specialFaces + 1, manaFaces: manaFaces - 1 });
    };
    visit(concreteDefaultRail()[color]);
    return [...found.values()];
}

describe('a tap on a face of the bench', () => {
    it.each([...DIE_GEAR_COLORS])('does the trade its look says, in every state the %s die can reach', (color) => {
        const states = [{ specialFaces: 0, manaFaces: 0 }, ...statesOf(color)];
        expect(states.length).toBeGreaterThan(3);
        let worked = 0;
        for (const state of states) {
            const { store, r } = anvil(200, { [color]: state });
            const lay = kindsOf(r, color);
            const full = state.specialFaces === dieSpecialCap(color);

            for (const place of PLACES) {
                const kind = lay[place]!;
                const finished = kind === 'BOON' || place === 5 || (kind === 'MANA' && full);
                const at = `${color} ${state.specialFaces}/${state.manaFaces}, face ${place}, ${kind}`;
                expect([at, stands(r, color, place)]).toEqual([at, !finished]);
                expect(r.getByTestId(faceId(color, place)).props.accessibilityState).toMatchObject({ disabled: finished });

                const before = sessionOf(store);
                tapFace(r, color, place);
                if (finished) {
                    expect(sessionOf(store)).toBe(before);
                    continue;
                }
                worked += 1;
                const { verb, becomes } = TRADES[kind]!;
                expect(sessionOf(store).phase).toBe('forging');
                expect(sessionOf(store).work.map((w) => [w.verb, 'color' in w && w.color, w.cost])).toEqual([[verb, color, P[verb]]]);
                // It turned over where it lay, and nothing else moved.
                expect(kindsOf(r, color)).toEqual(lay.map((k, i) => (i === place ? becomes : k)));
                press(r, `blacksmith-undo-${color}`);
                expect(kindsOf(r, color)).toEqual(lay);
            }
            r.unmount();
        }
        expect(worked).toBeGreaterThan(5);
    }, 30_000);

    it('lays a face flat when the purse is short of its trade, and turns that price red', () => {
        const { store, r } = anvil(P.hone + 1);
        const priceColour = (verb: string) =>
            StyleSheet.flatten(r.getByTestId(`blacksmith-trade-${verb}-price`).props.style).color;

        expect(priceColour('hone')).toBe(AXM.sulfur);
        expect(priceColour('temper')).toBe(AXM.blood);
        const opened = sessionOf(store);
        for (const die of DIE_GEAR_COLORS) {
            for (const place of PLACES.filter((i) => kindOf(r, die, i) === 'MANA')) {
                expect(stands(r, die, place)).toBe(false);
                tapFace(r, die, place);
            }
        }
        expect(sessionOf(store)).toBe(opened);
        expect(labelOf(r, faceId('heart', 1))).toMatch(/Lies flat: costs 5 SHILLINGS\b/);

        // The hone it can still pay for leaves nothing standing anywhere.
        tapFace(r, 'heart', 3);
        expect(sessionOf(store).work).toHaveLength(1);
        expect(priceColour('hone')).toBe(AXM.blood);
        for (const die of DIE_GEAR_COLORS) for (const place of PLACES) expect(stands(r, die, place)).toBe(false);

        // Taking it back stands them up again.
        press(r, 'blacksmith-undo-heart');
        expect(priceColour('hone')).toBe(AXM.sulfur);
        expect(stands(r, 'heart', 3)).toBe(true);
    });

    it('turns over the face tapped on a visit that is opened again, not the first that fits', () => {
        const { store, r } = anvil();
        tapFace(r, 'heart', 3);
        r.unmount();
        const again = mount(store);
        expect(kindsOf(again, 'heart')).toEqual(['BOON', 'MANA', 'MANA', 'MANA', 'MISS', 'MISS']);
        tapFace(again, 'heart', 2);
        expect(kindsOf(again, 'heart')).toEqual(['BOON', 'MANA', 'BOON', 'MANA', 'MISS', 'MISS']);
    });
});

describe('a face just honed', () => {
    /** A clock the test moves by hand. */
    function clock() {
        let now = 10_000;
        jest.spyOn(Date, 'now').mockImplementation(() => now);
        return { wait: (ms: number) => { now += ms; } };
    }
    const verbs = (store: AppStore) => sessionOf(store).work.map((w) => w.verb);

    it('rests for half a second: a double tap hones once and tempers never', () => {
        expect(HONE_REST_MS).toBe(500);
        const time = clock();
        const { store, r } = anvil();
        tapFace(r, 'heart', 3);
        for (const ms of [0, 120, HONE_REST_MS - 121]) {
            time.wait(ms);
            tapFace(r, 'heart', 3);
            expect(verbs(store)).toEqual(['hone']);
        }
        expect(kindOf(r, 'heart', 3)).toBe('MANA');

        time.wait(1);
        tapFace(r, 'heart', 3);
        expect(verbs(store)).toEqual(['hone', 'temper']);
        expect(kindOf(r, 'heart', 3)).toBe('BOON');
    });

    it('rests alone: every other face can be worked at once, and none of them wakes it', () => {
        const time = clock();
        const { store, r } = anvil();
        tapFace(r, 'heart', 3);
        time.wait(100);
        tapFace(r, 'body', 3);
        time.wait(100);
        tapFace(r, 'mind', 1);
        expect(verbs(store)).toEqual(['hone', 'hone', 'temper']);
        tapFace(r, 'heart', 3);
        tapFace(r, 'body', 3);
        expect(verbs(store)).toEqual(['hone', 'hone', 'temper']);

        time.wait(HONE_REST_MS - 200);
        tapFace(r, 'body', 3); // honed a tenth of a second later, so still resting
        expect(verbs(store)).toHaveLength(3);
        tapFace(r, 'heart', 3);
        expect(verbs(store)).toEqual(['hone', 'hone', 'temper', 'temper']);
    });
});

describe('what stands round the faces', () => {
    const filled = (r: Screen, die: DieGearColor) => Array.from(
        { length: dieSpecialCap(die) },
        (_, i) => within(r.getByTestId(`blacksmith-die-${die}-hole-${i}`)).queryByText('✦') !== null,
    );

    it('a die\'s holes are as many as the BOON faces it takes, and a temper fills one', () => {
        const { r } = anvil();
        for (const die of DIE_GEAR_COLORS) {
            expect(r.queryByTestId(`blacksmith-die-${die}-hole-${dieSpecialCap(die)}`)).toBeNull();
        }
        expect(filled(r, 'heart')).toEqual([true, false]);
        expect(filled(r, 'wild')).toEqual([true]);
        expect(labelOf(r, 'blacksmith-die-heart-holes')).toBe('1 of 2 BOON faces made');

        tapFace(r, 'heart', 3); // a hone fills none
        expect(filled(r, 'heart')).toEqual([true, false]);
        tapFace(r, 'heart', 1);
        expect(filled(r, 'heart')).toEqual([true, true]);
        expect(labelOf(r, 'blacksmith-die-heart-holes')).toBe('2 of 2 BOON faces made');
        press(r, 'blacksmith-undo-heart');
        expect(filled(r, 'heart')).toEqual([true, false]);
    });

    it('the strip shows both trades with the engine\'s prices', () => {
        const { r } = anvil();
        const strip = within(r.getByTestId('blacksmith-strip'));
        expect(strip.getByTestId('blacksmith-trade-hone-price')).toHaveTextContent(`${P.hone}`);
        expect(strip.getByTestId('blacksmith-trade-temper-price')).toHaveTextContent(`${P.temper}`);
        expect(labelOf(r, 'blacksmith-trade-hone')).toBe('Hone a MISS face to MANA: 3 shillings');
        expect(labelOf(r, 'blacksmith-trade-temper')).toBe('Temper a MANA face to BOON: 5 shillings');
        r.unmount();

        const poor = anvil(1).r;
        expect(labelOf(poor, 'blacksmith-trade-hone')).toBe('Hone a MISS face to MANA: 3 shillings, more than you have left');
    });

    it('has three tabs and none for a single trade, each named for a screen reader', () => {
        const { r } = anvil();
        const tabs = r.getAllByRole('button').filter((b) => String(b.props.testID).startsWith('blacksmith-tab-'));
        expect(tabs.map((t) => [t.props.testID, t.props.accessibilityLabel])).toEqual([
            ['blacksmith-tab-dice', 'Work your dice'],
            ['blacksmith-tab-card', 'Upgrade a card'],
            ['blacksmith-tab-iron', "The smith's iron"],
        ]);
    });

    it('reads each face out: its die, what it is, and what a tap does and costs', () => {
        const { r } = anvil();
        expect(PLACES.map((place) => labelOf(r, faceId('body', place)))).toEqual([
            'BODY die, face 1 of 6, BOON. Finished.',
            'BODY die, face 2 of 6, MANA. Tap to temper it to BOON for 5 shillings.',
            'BODY die, face 3 of 6, MANA. Tap to temper it to BOON for 5 shillings.',
            'BODY die, face 4 of 6, MISS. Tap to hone it to MANA for 3 shillings.',
            'BODY die, face 5 of 6, MISS. Tap to hone it to MANA for 3 shillings.',
            'BODY die, face 6 of 6, MISS. This one must stay.',
        ]);
        expect(labelOf(r, faceId('wild', 1))).toMatch(/^WILD die, face 2 of 6, MANA\. Lies flat: .*capped at 1 BOON face\.$/);
    });
});

describe('the words over his picture', () => {
    /** A finger comes down anywhere on the screen above the bill. */
    function touch(r: Screen): unknown {
        let taken: unknown;
        act(() => { taken = r.getByTestId('blacksmith-room').props.onStartShouldSetResponderCapture({}); });
        return taken;
    }
    const smithLine = (r: Screen) => r.queryByTestId('blacksmith-smith-line');

    it('are the smith\'s own line, until the first touch', () => {
        const { r } = anvil();
        expect(smithLine(r)).toHaveTextContent(BLACKSMITH_SMITH_LINES[SMITH]!);
        // The touch goes on to whatever it was meant for.
        expect(touch(r)).toBe(false);
        expect(smithLine(r)).toBeNull();
        press(r, 'blacksmith-tab-card');
        press(r, 'blacksmith-tab-dice');
        expect(smithLine(r)).toBeNull();
        expect(r.getByTestId('blacksmith-smith')).toBeTruthy();
    });

    it('are never cut by the picture: longer ones run on past its foot', () => {
        const { r } = anvil();
        const flat = (testID: string) => StyleSheet.flatten(r.getByTestId(testID).props.style) as Record<string, unknown>;
        expect(flat('blacksmith-picture').overflow).toBeUndefined();
        expect(flat('blacksmith-picture').zIndex).toBe(1);
        expect(flat('blacksmith-greeting')).toMatchObject({ top: 0, minHeight: '100%' });
        expect(flat('blacksmith-greeting').bottom).toBeUndefined();
    });

    it.each([faceId('heart', 3), 'blacksmith-tab-card'])('go with the press of %s too', (testID) => {
        const { r } = anvil();
        press(r, testID);
        expect(smithLine(r)).toBeNull();
    });

    const HELD: [string, DieGearColor, number, 'boon' | 'mana' | 'miss'][] = [
        ['a finished face', 'heart', 0, 'boon'],
        ['a standing bright face', 'heart', 1, 'mana'],
        ['a standing dark face', 'heart', 4, 'miss'],
        ['the nailed face', 'heart', 5, 'miss'],
    ];

    it.each(HELD)('say what %s does while it is held, and work nothing', (_what, die, place, term) => {
        const { store, r } = anvil();
        const opened = sessionOf(store);
        const { title, def } = BOARD_GLOSSARY[term];

        fireEvent(r.getByTestId(faceId(die, place)), 'longPress');

        const note = within(r.getByTestId('blacksmith-face-note'));
        expect(note.getByText(title)).toBeTruthy();
        expect(note.getByText(def)).toBeTruthy();
        if (term === 'boon') expect(note.getByText(specialFaceText(BLADE.effect?.special))).toBeTruthy();
        expect(smithLine(r)).toBeNull();
        expect(sessionOf(store)).toBe(opened);

        // The next touch puts it away, and his line does not come back.
        touch(r);
        expect(r.queryByTestId('blacksmith-face-note')).toBeNull();
        expect(smithLine(r)).toBeNull();
    });

    it('come to a screen reader by an action on the face, and are said aloud', () => {
        const said = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
        said.mockClear();
        const { store, r } = anvil();
        const face = r.getByTestId(faceId('heart', 3));
        expect(face.props.accessibilityActions).toEqual([{ name: EXPLAIN_ACTION, label: 'Say what MISS does' }]);

        fireEvent(face, 'accessibilityAction', { nativeEvent: { actionName: 'something-else' } });
        expect(said).not.toHaveBeenCalled();
        fireEvent(face, 'accessibilityAction', { nativeEvent: { actionName: EXPLAIN_ACTION } });

        const { title, def } = BOARD_GLOSSARY.miss;
        expect(said.mock.calls).toEqual([[`${title}. ${def}`]]);
        expect(within(r.getByTestId('blacksmith-face-note')).getByText(def)).toBeTruthy();
        expect(sessionOf(store).work).toEqual([]);
    });
});

describe('the whole screen on a small phone', () => {
    const styleOf = (r: Screen, testID: string) =>
        StyleSheet.flatten(r.getByTestId(testID).props.style) as Record<string, number>;

    /** The space over the bill and under the button. */
    const footHeight = (r: Screen) => 8 + styleOf(r, 'blacksmith-bill-row').height! + styleOf(r, 'blacksmith-bill-row').marginBottom!
        + styleOf(r, 'blacksmith-settle').minHeight! + SCREEN_FRAME_INSET;

    /** Gives the screen the phone's room, as its first layout does. */
    function layOut(r: Screen, width: number, height: number): number {
        const room = height - footHeight(r);
        fireEvent(r.getByTestId('blacksmith-room'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width, height: room } } });
        return room;
    }

    /** The height of everything above the bill, off the styles it is drawn with. */
    function benchHeight(r: Screen): number {
        const column = StyleSheet.flatten(r.getByTestId('blacksmith-scroll').props.contentContainerStyle) as Record<string, number>;
        const picture = styleOf(r, 'blacksmith-picture');
        return column.padding! + column.paddingBottom! + BENCH_TOP_H + BENCH_TABS_H
            + picture.marginTop! + picture.height!
            + styleOf(r, 'blacksmith-bench').borderTopWidth! + styleOf(r, 'blacksmith-strip').height!
            + DIE_GEAR_COLORS.reduce((sum, die) => sum + styleOf(r, `blacksmith-die-${die}`).height!, 0);
    }

    /** Something on each of the bill's six lines. */
    function fillTheBill(r: Screen): void {
        for (const [die, place] of [['heart', 3], ['body', 3], ['mind', 1], ['wild', 4]] as const) tapFace(r, die, place);
        press(r, 'blacksmith-tab-card');
        press(r, 'blacksmith-offer-upgrade');
        bringToCentre('grey-strike', r);
        upgradeByA11yAction(r);
        press(r, 'blacksmith-tab-iron');
        press(r, 'blacksmith-iron-offer');
        press(r, `blacksmith-iron-weapon-${GREY_WEAPON_ID}-worn`);
        press(r, 'blacksmith-iron-yes');
        press(r, 'blacksmith-tab-dice');
    }

    it.each([[390, 844], [360, 740]])('fits %i by %i with nothing scrolling, on an empty bill and a full one', (width, height) => {
        const { r } = anvil();
        const inside = width - BENCH_PAD * 2;
        const fits = () => {
            const room = layOut(r, width, height);
            expect(benchHeight(r)).toBeLessThanOrEqual(room);
            for (const die of DIE_GEAR_COLORS) {
                for (const place of PLACES) {
                    const face = styleOf(r, faceId(die, place));
                    expect(face.width).toBeGreaterThanOrEqual(44);
                    expect(face.height).toBeGreaterThanOrEqual(44);
                    expect(BENCH_ROW_PAD * 2 + BENCH_DIE_COL + face.width! * 6 + BENCH_FACE_GAP * 5).toBeLessThanOrEqual(inside);
                }
            }
            return [benchHeight(r), footHeight(r)];
        };
        const empty = fits();
        fillTheBill(r);
        // Six marks and the sum, each a finger wide, on one row.
        const marks = r.getAllByTestId(/^blacksmith-undo-/);
        expect(marks).toHaveLength(6);
        const across = marks.reduce((sum, m) => sum + (StyleSheet.flatten(m.props.style) as { width: number }).width, 0);
        expect(across + styleOf(r, 'blacksmith-bill-toggle').minWidth!).toBeLessThanOrEqual(inside - 2);
        // The bill takes the same room full as empty, folded as open.
        expect(fits()).toEqual(empty);
        press(r, 'blacksmith-bill-toggle');
        expect(r.getAllByTestId(/^blacksmith-bill-line-(heart|body|mind|wild|card|iron)$/)).toHaveLength(6);
        expect(fits()).toEqual(empty);
    });
});
