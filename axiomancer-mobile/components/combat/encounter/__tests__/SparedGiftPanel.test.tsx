/**
 * The spared end's panel: for each of the six things a spare can pay, a
 * picture and a name on the left, and on the right a card that lies face down,
 * burns, and leaves its outline. Pins that time and a tap end it, that reduced
 * motion shows the outline alone, what a screen reader hears, that the words
 * scroll above a panel and a CONTINUE that do not, and that nothing on the
 * screen names the card not taken.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { CombatSummary, SpareResultKind } from '@mechanics';

import { ITEM_SPRITES } from '@/components/icons/item-sprites';
import { CombatSummaryModal } from '@/components/combat/encounter/CombatSummaryModal';
import { TREASURE_FALLING_COINS } from '@/assets/images/treasure';
import {
    SPARED_LEFT_A11Y, SPARED_LEFT_ELITE_A11Y, SPARED_LEFT_ELITE_LABEL, SPARED_LEFT_LABEL,
} from '@/state/presenters/mercy-check.copy';
import { SPARED_BURN, spareGiftVM, spareRewardValue } from '@/state/presenters/spare-reward.engine';
import { SPARED_GIFTS } from '@/state/dev/spared-gifts';
import { images, unnamedImages } from '@/test-utils/unnamedImages';
import { withAllProviders } from '@/test-utils/withAllProviders';

let mockReduced = false;
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => mockReduced }));

beforeEach(() => { jest.useFakeTimers(); mockReduced = false; });
afterEach(() => { jest.useRealTimers(); });

const KINDS = Object.keys(SPARED_GIFTS) as SpareResultKind[];
const HIDDEN = { includeHiddenElements: true };
const SUMMARY: CombatSummary = {
    outcome: 'mercy',
    headline: 'Mercy — the enemy is spared',
    rows: [{ cardId: 'grey-strike', name: 'Blow', dotDamage: 0, damageDealt: 31, phases: 4, plays: 4 }],
    totalDotDamage: 0,
    directDamage: 31,
    bestCard: 'Blow',
};

function show(kind: SpareResultKind, props: Partial<React.ComponentProps<typeof CombatSummaryModal>> = {}, difficulty: 'normal' | 'elite' = 'normal') {
    const onClose = jest.fn();
    render(withAllProviders(
        <CombatSummaryModal
            summary={SUMMARY} shillings={6} mercyLine="It limps away."
            spareGift={spareGiftVM(SPARED_GIFTS[kind], { difficulty })} onClose={onClose as () => void} {...props}
        />,
    ).tree);
    return onClose;
}

const phase = () => (['lying', 'burning', 'gone'] as const).filter((p) => screen.queryByTestId(`spared-card-${p}`, HIDDEN));
const later = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
/** A touch anywhere, as the screen's root sees it. */
const touch = (testID: string) => act(() => { fireEvent(screen.getByTestId(testID), 'startShouldSetResponderCapture'); });
const inside = (testID: string, sought: string) =>
    screen.getByTestId(testID).findAll((n: { props: { testID?: string } }) => n.props.testID === sought).length;

describe('the gift', () => {
    it('covers all six results', () => {
        expect([...KINDS].sort()).toEqual(['consumable', 'gear', 'relic', 'shillings', 'transform', 'upgrade']);
        for (const kind of KINDS) expect(SPARED_GIFTS[kind].kind).toBe(kind);
    });

    it.each(KINDS)('%s: its name stands under it, and nothing says "Mercy pays"', (kind) => {
        show(kind);
        expect(screen.getByTestId('spared-gift-name')).toHaveTextContent(spareRewardValue(SPARED_GIFTS[kind]));
        expect(screen.queryByText(/Mercy pays/, HIDDEN)).toBeNull();
    });

    it.each(['consumable', 'gear', 'relic'] as const)('%s: its own picture', (kind) => {
        show(kind);
        const reward = SPARED_GIFTS[kind];
        const sprite = ITEM_SPRITES[(reward as { item: { id: string } }).item.id];
        expect(sprite).toBeDefined();
        expect(images(screen.UNSAFE_root).map((p) => p.source)).toContain(sprite);
    });

    it('shillings: a heap, and the amount', () => {
        show('shillings');
        expect(screen.getByTestId('spared-heap', HIDDEN)).toBeTruthy();
        expect(images(screen.UNSAFE_root).map((p) => p.source)).toContain(TREASURE_FALLING_COINS);
        expect(screen.getByTestId('spared-gift-name')).toHaveTextContent('+15 shillings');
    });

    it.each(['upgrade', 'transform'] as const)('%s: the new card, face up', (kind) => {
        show(kind);
        const { picture } = spareGiftVM(SPARED_GIFTS[kind], { difficulty: 'normal' });
        if (picture.kind !== 'card') throw new Error(`a ${kind} has no card to show`);
        expect(picture.card.cardId).toBe((SPARED_GIFTS[kind] as { toCardId: string }).toCardId);
        expect(screen.getByTestId('combat-card-face-name', HIDDEN)).toHaveTextContent(picture.card.name);
    });

    it.each(KINDS)('%s: no picture is left unnamed', (kind) => {
        show(kind);
        expect(unnamedImages(screen.UNSAFE_root)).toEqual([]);
    });
});

describe('the card you left', () => {
    it('lies face down for about three seconds, burns, and leaves its outline', () => {
        show('gear');
        expect(screen.getByTestId('spared-left-name')).toHaveTextContent(SPARED_LEFT_LABEL);
        expect(phase()).toEqual(['lying']);
        expect(screen.getByTestId('spared-card-back', HIDDEN)).toBeTruthy();
        later(SPARED_BURN.lieMs - 1);
        expect(phase()).toEqual(['lying']);
        later(1);
        expect(phase()).toEqual(['burning']);
        later(SPARED_BURN.burnMs);
        expect(phase()).toEqual(['gone']);
        expect(screen.queryByTestId('spared-card-back', HIDDEN)).toBeNull();
        expect(screen.getByTestId('spared-card-outline', HIDDEN)).toBeTruthy();
        expect(screen.getByTestId('spared-left-name')).toHaveTextContent(SPARED_LEFT_LABEL);
        expect(SPARED_BURN.lieMs).toBe(3000);
    });

    it('the burning edge is out before the burn ends, so none of it hangs over the empty outline', () => {
        show('gear');
        later(SPARED_BURN.lieMs);
        later(SPARED_BURN.burnMs - 50);
        expect(phase()).toEqual(['burning']);
        expect(screen.getByTestId('spared-card-glow', HIDDEN)).toHaveStyle({ opacity: 0 });
    });

    it('a tap anywhere skips to the outline and shows the foe\'s line, lying or burning', () => {
        show('gear');
        touch('combat-summary-mercy-line');
        expect(phase()).toEqual(['gone']);
        expect(screen.getByTestId('combat-summary-mercy-line')).toHaveStyle({ opacity: 1 });
        later(10_000);
        expect(phase()).toEqual(['gone']);
        screen.unmount();

        show('gear');
        later(SPARED_BURN.lieMs);
        touch('combat-summary-spare-reward');
        expect(phase()).toEqual(['gone']);
    });

    it('a gift that lands a moment after the screen starts its own three seconds', () => {
        const at = (gift: boolean) => withAllProviders(
            <CombatSummaryModal summary={SUMMARY} spareGift={gift ? spareGiftVM(SPARED_GIFTS.gear, { difficulty: 'normal' }) : undefined} onClose={() => undefined} />,
        ).tree;
        render(at(false));
        expect(screen.queryByTestId('combat-summary-spared-panel')).toBeNull();
        later(SPARED_BURN.lieMs * 2);
        screen.rerender(at(true));
        expect(phase()).toEqual(['lying']);
    });

    it('reduced motion draws the outline alone, from the first', () => {
        mockReduced = true;
        show('gear');
        expect(phase()).toEqual(['gone']);
        expect(screen.queryByTestId('spared-card-back', HIDDEN)).toBeNull();
        expect(screen.getByTestId('spared-card-outline', HIDDEN)).toBeTruthy();
    });

    it('a spared elite says "What you left"', () => {
        show('gear', {}, 'elite');
        expect(screen.getByTestId('spared-left-name')).toHaveTextContent(SPARED_LEFT_ELITE_LABEL);
        expect(screen.getByTestId('combat-summary-spare-left').props.accessibilityLabel).toBe(SPARED_LEFT_ELITE_A11Y);
        expect(screen.queryByText(SPARED_LEFT_LABEL)).toBeNull();
    });
});

describe('a screen reader', () => {
    it.each<[(typeof KINDS)[number], string]>([
        ['gear', 'Mercy gave you Bloodward Mail.'],
        ['shillings', 'Mercy gave you 15 shillings.'],
    ])('%s: hears the gift, then that a card was passed on', (kind, heard) => {
        show(kind);
        const stops = screen.getByTestId('combat-summary-spared-panel')
            .findAll((n: { type: unknown; props: { accessible?: boolean } }) => typeof n.type === 'string' && n.props.accessible === true)
            .map((n: { props: { accessibilityLabel?: string } }) => n.props.accessibilityLabel)
            .filter((label: string | undefined) => label === heard || label === SPARED_LEFT_A11Y);
        expect(stops).toEqual([heard, SPARED_LEFT_A11Y]);
    });
});

describe('a short screen', () => {
    it.each(KINDS)('%s: the words scroll; the panel and CONTINUE stand outside the scroll and keep their height', (kind) => {
        const onClose = show(kind, { mercyLine: 'A long line. '.repeat(60), spareLines: [{ key: 'journal', label: 'Journal:', value: 'Quay-Crab' }] });
        expect(inside('combat-summary-scroll', 'combat-summary-mercy-line')).toBeGreaterThan(0);
        expect(inside('combat-summary-scroll', 'combat-summary-spare-journal')).toBeGreaterThan(0);
        for (const fixed of ['combat-summary-spared-panel', 'combat-summary-close']) expect(inside('combat-summary-scroll', fixed)).toBe(0);
        for (const kept of ['combat-summary-spared-panel', 'combat-summary-continue-row']) expect(screen.getByTestId(kept)).toHaveStyle({ flexShrink: 0 });
        expect(screen.getByTestId('combat-summary-scroll')).toHaveStyle({ flex: 1 });
        fireEvent.press(screen.getByTestId('combat-summary-close'));
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});

describe('an ending with no spare', () => {
    it('draws no panel', () => {
        show('gear', { spareGift: undefined });
        expect(screen.queryByTestId('combat-summary-spared-panel')).toBeNull();
        expect(screen.queryByText(SPARED_LEFT_LABEL)).toBeNull();
    });
});
