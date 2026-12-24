/**
 * What an upgraded card wears on the shared face: one gold corner per upgrade,
 * foil at three, words untouched, and nothing moving under reduced motion.
 */
import { withAllProviders } from '@/test-utils/withAllProviders';
import React from 'react';
import { NavigationContext } from '@react-navigation/native';
import { act, render, screen, within } from '@testing-library/react-native';
import { CARD_LANES, nextUpgradeId, upgradeLevel } from '@mechanics';

import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { movingSigns } from '@/components/combat/encounter/useUpgradeClock';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { upgradePhrase } from '@/state/presenters/card-upgrade.copy';
import { createSettingsStore } from '@/state/settings';

/** Every id from the base up to its last upgrade. */
function ladder(base: string): string[] {
    const ids = [base];
    for (let id = nextUpgradeId(base); id !== undefined; id = nextUpgradeId(id)) ids.push(id);
    return ids;
}
const RARE = CARD_LANES.flatMap((lane) => lane.cardIds).map(ladder).find((ids) => ids.length === 4)!;

const NO_STORAGE = { getItem: async () => null, setItem: async () => undefined, removeItem: async () => undefined };
const FACES = [
    { name: 'the Spoils tile', width: 80, height: 118, large: false },
    { name: 'the hand card', width: 120, height: 176, large: false },
    { name: 'the large face', width: 264, height: 378, large: true },
];

function draw(id: string, face = FACES[1], reducedMotion: 'on' | 'off' = 'off') {
    const [card] = rewardCardVMs([id]);
    const { name: _name, ...size } = face;
    const settings = createSettingsStore({ storage: NO_STORAGE, initial: { reducedMotion } });
    return { card, ...render(withAllProviders(<CombatCardFace card={card} {...size} />, { settings }).tree) };
}

const corners = () => screen.queryAllByTestId(/^combat-card-face-gold-(bottomLeft|bottomRight|topRight)$/);

describe.each(FACES)('the upgrade sign on $name', (face) => {
    it.each([0, 1, 2, 3])('at %i upgrades: that many corners, foil only at three', (level) => {
        const { card } = draw(RARE[level], face);
        expect(upgradeLevel(card.cardId)).toBe(level);
        expect(corners()).toHaveLength(level);
        const foil = level === 3 ? 1 : 0;
        expect(screen.queryAllByTestId('combat-card-face-foil-art')).toHaveLength(foil);
        expect(screen.queryAllByTestId('combat-card-face-foil-frame')).toHaveLength(foil);
        // Nothing the card prints is lost.
        expect(screen.getByTestId('combat-card-face-name')).toHaveTextContent(card.name);
        expect(screen.getByTestId('combat-card-face-paid-line').props.accessibilityLabel).toBe(card.face.paidLine);
    });
});

describe('the upgrade sign', () => {
    it('gives every foil gradient its own id, so two foil cards of different sizes never share one', () => {
        const [card] = rewardCardVMs([RARE[3]]);
        const settings = createSettingsStore({ storage: NO_STORAGE, initial: { reducedMotion: 'off' } });
        const { tree } = withAllProviders(
            <>
                <CombatCardFace card={card} width={120} height={176} large={false} />
                <CombatCardFace card={card} width={264} height={378} large />
            </>,
            { settings },
        );
        const { UNSAFE_root } = render(tree);
        const gradientId = (n: { type: unknown; props: Record<string, unknown> }) => {
            const id = n.props.id;
            return typeof id === 'string' && 'gradientUnits' in n.props && typeof n.type !== 'string' && /^axmFoil(?!Rays)/.test(id) ? id : undefined;
        };
        const ids = UNSAFE_root.findAll((n: never) => gradientId(n) !== undefined).map((n: never) => gradientId(n)!);
        expect(ids.length).toBeGreaterThan(0);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('keeps the foil on the painting: none in the name band or the PAID line', () => {
        draw(RARE[3]);
        expect(within(screen.getByTestId('combat-card-face-art-frame')).getByTestId('combat-card-face-foil-art')).toBeTruthy();
        for (const id of ['combat-card-face-band', 'combat-card-face-ledger']) {
            expect(within(screen.getByTestId(id)).queryByTestId(/foil/)).toBeNull();
        }
    });

    it('tells a screen reader how many times, and says nothing for a base card', () => {
        expect(RARE.map(upgradePhrase)).toEqual(['', 'upgraded once', 'upgraded twice', 'upgraded three times']);
        draw(RARE[2]);
        expect(screen.getByTestId('combat-card-face-rarity-a11y').props.accessibilityLabel).toBe('Rare, upgraded twice');
    });

    it('moves off one clock that stops with the last sign', () => {
        expect(movingSigns()).toBe(0);
        const base = draw(RARE[0]);
        expect(movingSigns()).toBe(0);
        base.unmount();
        const foil = draw(RARE[3]);
        expect(movingSigns()).toBeGreaterThan(0);
        expect(screen.getAllByTestId('combat-card-face-gold-light').length).toBeGreaterThan(0);
        foil.unmount();
        expect(movingSigns()).toBe(0);
    });

    it('stops on a screen that is not in front, and starts again when it is', () => {
        const listeners: Record<string, () => void> = {};
        const navigation = {
            isFocused: () => false,
            addListener: (event: string, fn: () => void) => { listeners[event] = fn; return () => undefined; },
        } as unknown as React.ContextType<typeof NavigationContext>;
        const [card] = rewardCardVMs([RARE[1]]);
        const settings = createSettingsStore({ storage: NO_STORAGE, initial: { reducedMotion: 'off' } });
        const { unmount } = render(withAllProviders(
            <NavigationContext.Provider value={navigation}><CombatCardFace card={card} width={120} height={176} /></NavigationContext.Provider>,
            { settings },
        ).tree);
        expect(movingSigns()).toBe(0);
        act(() => listeners.focus());
        expect(movingSigns()).toBe(1);
        act(() => listeners.blur());
        expect(movingSigns()).toBe(0);
        unmount();
    });

    it('is still under reduced motion, corners and foil both shown', () => {
        draw(RARE[3], FACES[1], 'on');
        expect(movingSigns()).toBe(0);
        expect(corners()).toHaveLength(3);
        expect(screen.queryByTestId('combat-card-face-gold-light')).toBeNull();
        expect(screen.queryByTestId('combat-card-face-foil-moving')).toBeNull();
        expect(screen.getAllByTestId('combat-card-face-foil-still').length).toBeGreaterThan(0);
    });
});
