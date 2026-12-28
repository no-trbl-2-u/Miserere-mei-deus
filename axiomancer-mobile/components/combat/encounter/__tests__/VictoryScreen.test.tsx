/**
 * The victory screen (phase FE1b, A3/A4): the top band, the headline, the paid
 * line, the level panel and the card offer on the dark ground with its
 * buttons on the brass plate; CONTINUE where the offer sits when there is
 * none. The offer keeps its testIDs, its inspect and the elite's upgrade.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { CARD_LANES, cardLibrary, getCardById, upgradeLimit } from '@mechanics';

import { PINNED_CONTINUE_BOTTOM, PINNED_CONTINUE_ROW, PINNED_CONTINUE_SCROLL } from '@/components/combat/encounter/pinned-continue';
import { AFTERMATH_FADE } from '@/state/presenters/aftermath-line.engine';
import { VictoryScreen, type VictoryScreenProps } from '@/components/combat/encounter/VictoryScreen';
import { BrassButton } from '@/components/experience/BrassButton';
import { cardUpgradeRowsVM } from '@/state/presenters/card-upgrade.engine';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { fightPaidFrom, selectFightEndVM, victoryChapterName } from '@/state/presenters/fight-end.engine';
import { upgradeByA11yAction } from '@/test-utils/cardUpgrade';
import { LANE_STEP_DECK } from '@/test-utils/laneDeck';
import { imageCount, unnamedImages } from '@/test-utils/unnamedImages';
import { withAllProviders } from '@/test-utils/withAllProviders';

let mockReduced = false;
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));

// The level panel's bar runs on timers: hold them, so no fill lands after a test.
beforeEach(() => { jest.useFakeTimers(); mockReduced = false; });
afterEach(() => { jest.useRealTimers(); });

const OFFER_IDS = ['grey-strike', 'grey-ward', 'grey-word'];
const PAID = fightPaidFrom({ experience: 20, level: 1 }, { experience: 40, level: 1 }, 15);

function mount(over: Partial<VictoryScreenProps> = {}) {
    const onPick = jest.fn<(cardId: string | null) => void>();
    const onUpgrade = jest.fn<(cardId: string) => void>();
    const onContinue = jest.fn<() => void>();
    const props: VictoryScreenProps = {
        headline: 'Victory — the enemy falls',
        paid: PAID,
        chapter: victoryChapterName('The Breakwater'),
        purse: 41,
        arena: 1,
        foeArt: 2,
        foeName: 'Quay-Crab',
        offers: rewardCardVMs(OFFER_IDS),
        deck: [],
        onPick,
        onUpgrade,
        onContinue,
        ...over,
    };
    render(withAllProviders(<VictoryScreen {...props} />).tree);
    return { onPick, onUpgrade, onContinue };
}

describe('the victory screen', () => {
    it('hides its arena plate and the fallen foe from the reader, which the foe wrapper already names', () => {
        mount();
        expect(imageCount(screen.UNSAFE_root)).toBeGreaterThan(0);
        expect(unnamedImages(screen.UNSAFE_root)).toEqual([]);
    });

    it('shows the band, the headline, the paid line and the level panel over the offer', () => {
        mount();
        expect(screen.getByTestId('combat-victory-chapter').props.children).toBe('BREAKWATER');
        expect(screen.getByTestId('combat-victory-purse').props.children).toBe('Shillings 41');
        expect(screen.getByTestId('combat-victory-arena')).toBeTruthy();
        expect(screen.getByTestId('combat-victory-foe').props.accessibilityLabel).toBe('Quay-Crab, fallen');
        expect(screen.getByTestId('combat-victory-headline').props.children).toBe('Victory — the enemy falls');
        expect(screen.getByTestId('combat-victory-paid').props.children).toBe('Shillings +15 · XP +20');
        expect(screen.getByTestId('victory-level-panel')).toBeTruthy();
        expect(screen.getByTestId('combat-rewards')).toBeTruthy();
        expect(screen.queryByTestId('combat-victory-continue')).toBeNull();
    });

    it('the fallen foe is never rotated', () => {
        mount();
        const flat = (s: unknown): Record<string, unknown> => (Array.isArray(s) ? Object.assign({}, ...s.map(flat)) : (s as Record<string, unknown>) ?? {});
        expect(flat(screen.getByTestId('combat-victory-foe').props.style).transform).toBeUndefined();
    });

    it('TAKE NOTHING and TAKE CARD sit on the brass plate and report the pick', () => {
        const { onPick } = mount();
        const plates = screen.UNSAFE_getAllByType(BrassButton).map((b) => b.props.testID);
        expect(plates).toEqual(expect.arrayContaining(['combat-reward-skip', 'combat-reward-confirm']));
        // TAKE CARD waits for a pick.
        fireEvent.press(screen.getByTestId('combat-reward-confirm'));
        expect(onPick).not.toHaveBeenCalled();
        fireEvent.press(screen.getByTestId('combat-reward-grey-ward'));
        fireEvent.press(screen.getByTestId('combat-reward-confirm'));
        expect(onPick).toHaveBeenLastCalledWith('grey-ward');
        fireEvent.press(screen.getByTestId('combat-reward-skip'));
        expect(onPick).toHaveBeenLastCalledWith(null);
    });

    it('a second tap on a card opens its inspect', () => {
        mount();
        fireEvent.press(screen.getByTestId('combat-reward-grey-word'));
        fireEvent.press(screen.getByTestId('combat-reward-grey-word'));
        expect(screen.getByTestId('combat-reward-preview')).toBeTruthy();
    });

    it('after an elite, UPGRADE INSTEAD opens the shared upgrade screen and commits', () => {
        const rare = cardLibrary.find((card) => upgradeLimit(card) === 3)!.id;
        const { onUpgrade } = mount({ upgradeRows: cardUpgradeRowsVM(null, [rare], [rare]) });
        expect(screen.getByText(`chance picked ${getCardById(rare)!.name}`)).toBeTruthy();
        fireEvent.press(screen.getByTestId('combat-reward-upgrade-open'));
        expect(screen.getByTestId('card-upgrade-sheet')).toBeTruthy();
        upgradeByA11yAction();
        expect(onUpgrade).toHaveBeenCalledWith(rare);
    });

    it('draws the deck it is given: each offered card\'s seal counts that lane in it', () => {
        const ids = CARD_LANES.map((lane) => lane.cardIds[1]!);
        mount({ offers: rewardCardVMs(ids), deck: LANE_STEP_DECK });
        CARD_LANES.forEach((lane, step) => {
            expect(screen.getByTestId(`lane-count-${lane.id}`)).toHaveTextContent(String(step));
        });
    });

    it('a win with no offer shows CONTINUE on the brass plate where the offer sits', () => {
        const relicPaid = fightPaidFrom({ experience: 20, level: 1 }, { experience: 20, level: 1 }, 15);
        const { onContinue } = mount({ offers: [], paid: relicPaid });
        expect(screen.queryByTestId('combat-rewards')).toBeNull();
        expect(screen.getByTestId('combat-victory-paid').props.children).toBe('Shillings +15');
        expect(screen.getByTestId('victory-level-line').props.children).toBe(selectFightEndVM(relicPaid).levelLine);
        const plates = screen.UNSAFE_getAllByType(BrassButton).map((b) => b.props.testID);
        expect(plates).toEqual(['combat-victory-continue']);
        fireEvent.press(screen.getByTestId('combat-victory-continue'));
        expect(onContinue).toHaveBeenCalledTimes(1);
    });

    it('no plate: no arena picture, and no map: no chapter name', () => {
        mount({ arena: null, chapter: victoryChapterName(undefined) });
        expect(screen.queryByTestId('combat-victory-arena')).toBeNull();
        expect(screen.getByTestId('combat-victory-chapter').props.children).toBe('');
    });
});


const flat = (s: unknown): Record<string, unknown> => (Array.isArray(s) ? Object.assign({}, ...s.map(flat)) : (s as Record<string, unknown>) ?? {});
const opacityOf = (testID: string) => flat(screen.getByTestId(testID).props.style).opacity;

describe('the aftermath line', () => {
    const LINE = 'The sea will strip this one too.';

    it('shows the one line under the paid line, above the level panel', () => {
        mount({ line: LINE });
        expect(screen.getByTestId('combat-victory-line').props.children).toBe(LINE);
        expect(screen.queryByTestId('combat-victory-finish-line')).toBeNull();
        const order = screen.getByTestId('combat-victory').findAll((n: { props: { testID?: unknown } }) => typeof n.props.testID === 'string').map((n: { props: { testID?: unknown } }) => n.props.testID);
        expect(order.indexOf('combat-victory-paid')).toBeLessThan(order.indexOf('combat-victory-line'));
        expect(order.indexOf('combat-victory-line')).toBeLessThan(order.indexOf('victory-level-panel'));
    });

    it('shows none for a foe without one', () => {
        mount();
        expect(screen.queryByTestId('combat-victory-line')).toBeNull();
    });

    it('fades in: hidden at first, fully shown once the fade has run', () => {
        mount({ line: LINE });
        expect(opacityOf('combat-victory-line')).toBe(0);
        act(() => { jest.advanceTimersByTime(AFTERMATH_FADE.delayMs + AFTERMATH_FADE.durationMs + 100); });
        expect(opacityOf('combat-victory-line')).toBe(1);
    });

    it('with reduced motion the line is fully shown at once, with no fade', () => {
        mockReduced = true;
        mount({ line: LINE });
        expect(opacityOf('combat-victory-line')).toBe(1);
    });

    it('a settled screen (the dev preview) draws the line fully shown, with no fade', () => {
        mount({ line: LINE, settled: true });
        expect(opacityOf('combat-victory-line')).toBe(1);
    });

    it('a tap anywhere on the screen skips the fade to fully shown at once', () => {
        mount({ line: LINE, offers: [] });
        expect(opacityOf('combat-victory-line')).toBe(0);
        act(() => { fireEvent(screen.getByTestId('combat-victory-headline'), 'startShouldSetResponderCapture'); });
        expect(opacityOf('combat-victory-line')).toBe(1);
    });

    it('a tap on a card offer skips it too and still reaches the card', () => {
        mount({ line: LINE });
        expect(opacityOf('combat-victory-line')).toBe(0);
        act(() => { fireEvent(screen.getByTestId('combat-reward-grey-ward'), 'startShouldSetResponderCapture'); });
        expect(opacityOf('combat-victory-line')).toBe(1);
        fireEvent.press(screen.getByTestId('combat-reward-grey-ward'));
        fireEvent.press(screen.getByTestId('combat-reward-confirm'));
    });

    it('a tap on the line itself skips it', () => {
        mount({ line: LINE });
        act(() => { fireEvent.press(screen.getByTestId('combat-victory-line')); });
        expect(opacityOf('combat-victory-line')).toBe(1);
    });

    it('the skip watches the touch and never claims it: the capture says no', () => {
        mount({ line: LINE, offers: [] });
        let claimed: unknown = null;
        act(() => { claimed = screen.getByTestId('combat-victory-screen').props.onStartShouldSetResponderCapture(); });
        expect(claimed).toBe(false);
    });
});

describe('CONTINUE', () => {
    it('is pinned to the bottom of the screen, whatever the line or the panels above it', () => {
        mount({ offers: [] });
        const short = flat(screen.getByTestId('combat-victory-continue-row').props.style);
        screen.unmount();
        mount({ offers: [], line: 'A long line. '.repeat(40) });
        const long = flat(screen.getByTestId('combat-victory-continue-row').props.style);
        expect(short).toEqual(long);
        expect(short).toMatchObject({ width: '100%', paddingBottom: PINNED_CONTINUE_BOTTOM });
        expect(short).toEqual(expect.objectContaining({ ...PINNED_CONTINUE_ROW }));
    });

    it('sits outside the scrolling content, so a long line scrolls and the plate stays', () => {
        mount({ offers: [], line: 'A long line. '.repeat(40) });
        const scroll = screen.getByTestId('combat-victory-scroll');
        expect(flat(scroll.props.style)).toMatchObject({ ...PINNED_CONTINUE_SCROLL });
        expect(scroll.findAll((n: { props: { testID?: string } }) => n.props.testID === 'combat-victory-continue')).toHaveLength(0);
    });
});
