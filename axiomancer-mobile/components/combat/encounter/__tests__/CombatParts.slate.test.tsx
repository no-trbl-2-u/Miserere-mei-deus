/**
 * The fight's smaller parts in the slate look, each drawn alone: the skill
 * column, the Conviction box, the exile list, the discard prompt, the sign's
 * slip, the VITAE callout, the boss's title card and the end line.
 */

import React from 'react';
import { Animated, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { AftermathLine, type AftermathReveal } from '@/components/combat/encounter/AftermathLine';
import { BossTitleCard } from '@/components/combat/encounter/BossTitleCard';
import { DiscardPrompt } from '@/components/combat/encounter/DiscardPicker';
import { ExilePile } from '@/components/combat/encounter/ExilePile';
import { IntentSlip } from '@/components/combat/encounter/IntentSlip';
import { ScrapBox } from '@/components/combat/encounter/ScrapBox';
import { SignatureColumn, SignatureDetails } from '@/components/combat/encounter/SignatureColumn';
import { VitaeSacrificeCallout } from '@/components/combat/encounter/VitaeSacrificeCallout';
import { rewardCardVMs, type CombatSignatureVM } from '@/state/presenters/combat-encounter.engine';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { contrastOf } from '@/theme/palette';
import { forceSlate } from '@/theme/slate';
import { THEMES, THEME_ORDER } from '@/theme/themes';

const flat = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style) as ViewStyle & TextStyle;

const skill = (id: string, affordable: boolean): CombatSignatureVM =>
    ({ id, name: id, icon: '✦', cost: 2, description: 'A rule.', affordable, refused: null }) as unknown as CombatSignatureVM;
const touch = {
    fill: { value: 0 }, open: null, onTap: () => undefined, onHoldBegin: () => undefined, onHoldFull: () => undefined,
    onHoldEnd: () => undefined, onAction: () => undefined, keepTouch: () => false,
} as never;

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { forceSlate(null); jest.useRealTimers(); });

describe.each(THEME_ORDER)('the fight parts in %s', (id) => {
    const theme = THEMES[id];

    it('stands a castable skill on gold and a short one on stone', () => {
        forceSlate(id);
        render(<SignatureColumn conviction={2} signatures={[skill('a', true), skill('b', false)]} touch={touch} names onConviction={() => undefined} />);
        expect(screen.getByTestId('slate-skill-gold-a')).toBeTruthy();
        expect(screen.getByTestId('slate-skill-stone-b')).toBeTruthy();
        expect(screen.getByTestId('slate-conviction')).toBeTruthy();
        for (const rune of ['a', 'b']) expect(flat(`combat-skill-rune-${rune}`).borderColor).toBe('transparent');
        expect(flat('combat-skill-name-a').color).toBe(theme.inks.ground.words);
    });

    it('draws the skill details on a stone panel in its inks', () => {
        forceSlate(id);
        render(<SignatureDetails signatures={[skill('a', true)]} conviction={2} touch={{ ...(touch as object), open: { id: 'a', hold: 'rest' } } as never} names floor={0} />);
        expect(screen.getByTestId('slate-skill-details')).toBeTruthy();
        expect(flat('combat-skill-details-what').color).toBe(theme.inks.stone.words);
        expect(flat('combat-skill-details').borderColor).toBe('transparent');
    });

    it('opens the Conviction box on stone', () => {
        forceSlate(id);
        render(<ScrapBox target={() => undefined} open conviction={3} offer={{ paying: 1, trades: false } as never} paidKey={1} />);
        expect(screen.getByTestId('slate-scrap-box')).toBeTruthy();
        expect(flat('combat-scrap-left').color).toBe(theme.inks.stone.words);
        expect(flat('combat-scrap-box').borderColor).toBe('transparent');
    });

    it('opens the exile list on a stone panel', () => {
        forceSlate(id);
        render(withAllProviders(<ExilePile cards={rewardCardVMs(['grey-strike'])} />).tree);
        expect(screen.getByTestId('slate-exile')).toBeTruthy();
        fireEvent.press(screen.getByTestId('combat-exile'));
        expect(screen.getByTestId('slate-exile-list')).toBeTruthy();
        expect(flat('combat-exile-list').borderColor).toBe('transparent');
    });

    it('asks for a discard in the ground inks, the way out underlined', () => {
        forceSlate(id);
        render(<DiscardPrompt title="DISCARD 1" playedName="A card" top={0} side={null} onBack={() => undefined} />);
        expect(flat('combat-discard-title').color).toBe(theme.inks.ground.title);
        expect(flat('combat-discard-back').borderColor).toBe('transparent');
        expect(StyleSheet.flatten(screen.getByText(/back/i).props.style).textDecorationLine).toBe('underline');
    });

    it('puts the sign’s slip on stone, its words readable there', () => {
        forceSlate(id);
        render(<IntentSlip slip={{ kind: 'ATTACK', name: 'A move', line: 'A line.', words: ['GUARD'], holding: 'Holds.' }} color="#d8503f" boss={false} top={0} />);
        expect(screen.getByTestId('slate-intent-slip')).toBeTruthy();
        for (const part of ['kind', 'line', 'words']) {
            expect(contrastOf(String(flat(`combat-intent-slip-${part}`).color), theme.stone.face)).toBeGreaterThanOrEqual(4.5);
        }
    });

    it('names the unpaid SACRIFICE on the ground with no box line', () => {
        forceSlate(id);
        render(<VitaeSacrificeCallout cost={6} vitae={4} max={100} />);
        expect(flat('combat-vitae-tag').borderColor).toBe('transparent');
        expect(contrastOf(String(flat('combat-vitae-tag').color), theme.ground.fight)).toBeGreaterThanOrEqual(4.5);
    });

    it('titles the boss on the fight ground, with no gold', () => {
        forceSlate(id);
        render(<BossTitleCard name="A Boss" place="A place" eyebrow="BOSS" level={8} vitae={640} hint="tap" art={1} instant onPress={() => undefined} />);
        expect(flat('combat-reveal-boss-card').backgroundColor).toBe(theme.ground.fight);
        expect(flat('combat-reveal-boss-name').color).toBe(theme.inks.ground.title);
        expect(flat('combat-reveal-boss-eyebrow').color).toBe(theme.inks.ground.words);
    });

    it('writes the end line in the ink of what it stands on', () => {
        forceSlate(id);
        const reveal = { opacity: new Animated.Value(1), skip: () => undefined } as unknown as AftermathReveal;
        render(<AftermathLine text="It fell." reveal={reveal} testID="line" />);
        expect(flat('line').color).toBe(theme.inks.ground.words);
    });
});

it('keeps each part as it was while the switch is off', () => {
    forceSlate('off');
    render(<ScrapBox target={() => undefined} open conviction={3} offer={{ paying: 1, trades: false } as never} paidKey={0} />);
    render(<SignatureColumn conviction={2} signatures={[skill('a', true)]} touch={touch} names onConviction={() => undefined} />);
    expect(screen.queryByTestId(/^slate-/)).toBeNull();
});
