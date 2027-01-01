/**
 * The foe's name never runs under the VITAE shield.
 *
 * The widths are the font file's own (Grenze Gotisch at 24 points, 0.2 letter
 * spacing): "Smokehouse Gutter" 183.7 (the longest of the library), "The Death
 * Beholder" 181.6, "The Tithe-Collector" 176.4. The name row measured 366 at 390
 * wide, so the room left of the shield is 144. A name stepped under 20 points is
 * set in Grenze bold. The shield and the bar sit where they sat, so the row keeps
 * its height as the name shrinks.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { CombatCombatantPane } from '@/components/combat/encounter/CombatCombatantPane';
import type { CombatEnemyPaneVM, CombatPlayerPaneVM } from '@/state/presenters/combat-encounter.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { withAllProviders } from '@/test-utils/withAllProviders';

function foe(name: string): CombatEnemyPaneVM {
    return {
        name, artKey: 'death-beholder', isBoss: true, artNonce: 3,
        hp: 300, maxHp: 320, hpPct: 0.94, effects: [],
        intent: {
            type: 'attack', icon: 'blade', label: 'stares', damage: 9, branch: null, next: null,
            wallMath: { projectedDamage: 9, netDamage: 9, willDeny: false, guard: 0, barrier: 0 },
        } as unknown as CombatEnemyPaneVM['intent'],
        stagesEntered: 0, pendingDot: 0, roundsToKill: null, isLethalInFlight: false,
    };
}

const PLAYER: CombatPlayerPaneVM = { name: 'Pilgrim', hp: 40, maxHp: 50, hpPct: 0.8, guard: 0, effects: [] };

const layout = (width: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width, height: 23 } } });

function drawName(name: string, natural: number, row: number) {
    const { tree } = withAllProviders(<CombatCombatantPane enemy={foe(name)} player={PLAYER} region="the Lantern Deep" />);
    render(tree);
    act(() => {
        fireEvent(screen.getByTestId('combat-enemy-name-probe', { includeHiddenElements: true }), 'layout', layout(natural));
        fireEvent(screen.getByTestId('combat-enemy-name'), 'layout', layout(row));
    });
    const drawn = screen.getByTestId('combat-enemy-name');
    return { text: drawn.props.children, flat: StyleSheet.flatten(drawn.props.style), lines: drawn.props.numberOfLines };
}

describe('the foe name beside the VITAE shield', () => {
    it.each([
        ['The Death Beholder', 181.6],
        ['The Tithe-Collector', 176.4],
        ['Smokehouse Gutter', 183.7],
    ])('draws %s whole on one line at %d wide, stepped down in the bold text face', (name, natural) => {
        const { text, flat, lines } = drawName(name, natural, 366);
        expect(text).toBe(name);
        expect(lines).toBe(1);
        expect(flat.fontSize).toBeLessThan(20);
        expect(flat.fontSize).toBeGreaterThanOrEqual(13);
        expect(natural * ((flat.fontSize as number) / 24)).toBeLessThanOrEqual(144);
        expect(flat.fontFamily).toBe(TYPE_ROLES.smallTitle.fontFamily);
    });

    it('leaves a short name at its full size, in Grenze Gotisch', () => {
        const { flat } = drawName('Float-Eye', 91.5, 366);
        expect(flat.fontSize).toBe(24);
        expect(flat.fontFamily).toBe(TYPE_ROLES.foeName.fontFamily);
    });

    it('keeps the name row one height at every size, so the bar does not move', () => {
        const big = drawName('Float-Eye', 91.5, 366).flat;
        const small = drawName('The Death Beholder', 181.6, 366).flat;
        expect(small.lineHeight).toBe(big.lineHeight);
        expect(big.lineHeight).toBeGreaterThan(0);
    });
});
