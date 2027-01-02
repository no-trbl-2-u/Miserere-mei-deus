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
import { EffectChips } from '@/components/combat/encounter/CombatCombatantPane';
import { BossTitleCard } from '@/components/combat/encounter/BossTitleCard';
import { DiscardPrompt } from '@/components/combat/encounter/DiscardPicker';
import { ExilePile } from '@/components/combat/encounter/ExilePile';
import { IntentSlip } from '@/components/combat/encounter/IntentSlip';
import { ScrapBox } from '@/components/combat/encounter/ScrapBox';
import { SignatureColumn, SignatureDetails } from '@/components/combat/encounter/SignatureColumn';
import { VitaeSacrificeCallout } from '@/components/combat/encounter/VitaeSacrificeCallout';
import { rewardCardVMs, type CombatEffectChipVM, type CombatSignatureVM } from '@/state/presenters/combat-encounter.engine';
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

it.each(THEME_ORDER)('writes the refused x in an ink that reads on the ground it stands on, in %s', (id) => {
    forceSlate(id);
    const refused = { ...skill('a', false), refused: 'No' } as unknown as CombatSignatureVM;
    render(<SignatureColumn conviction={2} signatures={[refused]} touch={touch} names onConviction={() => undefined} />);
    const ink = screen.getByTestId('combat-signature-refused-a').findAll((n: { type: unknown }) => n.type === 'Text')[0]!;
    expect(contrastOf(String(StyleSheet.flatten(ink.props.style).color), THEMES[id].ground.fight)).toBeGreaterThanOrEqual(4.5);
});

it('lays the hold strip along the foot, not across the top', () => {
    forceSlate('slate-on-paper');
    render(<SignatureDetails signatures={[skill('a', true)]} conviction={2} touch={{ ...(touch as object), open: { id: 'a', hold: 'holding' } } as never} names floor={0} />);
    const strip = flat('combat-skill-details-fill');
    expect(strip.top).toBe('auto');
    expect(strip.bottom).toBe(0);
});

it('draws the slip\'s stone to its frame, with no bare strip at the pointer', () => {
    forceSlate('slate-on-paper');
    render(<IntentSlip slip={{ kind: 'ATTACK', name: null, line: 'A line.', words: [], holding: null } as never} color="#d8503f" boss={false} top={0} />);
    const slip = screen.getByTestId('slate-intent-slip').parent!;
    let node = slip;
    while (!StyleSheet.flatten(node.props.style)?.borderRadius) node = node.parent!;
    const style = StyleSheet.flatten(node.props.style) as ViewStyle;
    expect(style.borderWidth).toBe(0);
    expect(style.borderLeftWidth).toBe(0);
});

it.each(THEME_ORDER)('keeps a one-use chip\'s dotted edge and inks its drawn icon, in %s', (id) => {
    forceSlate(id);
    const theme = THEMES[id];
    const chip = {
        effectId: 'weather-frozen', name: 'Frozen', glyph: { glyph: '✦', color: theme.stone.face }, icon: 'hourglass',
        intensity: 1, duration: 0, noBadge: true,
    } as unknown as CombatEffectChipVM;
    render(<EffectChips effects={[chip]} />);
    const edge = flat('combat-effect-weather-frozen');
    expect(edge.borderStyle).toBe('dotted');
    for (const side of [edge.borderTopColor, edge.borderRightColor, edge.borderBottomColor, edge.borderLeftColor]) {
        expect(side).toBe(theme.inks.ground.words);
    }
    const drawn = screen.getByTestId('effect-mark-hourglass').findAll((n: { props: { fill?: unknown } }) => typeof n.props.fill === 'string');
    const ink = String(drawn[0]!.props.fill);
    // The glyph's own colour is the stone's here, so the drawn mark must take the ink.
    expect(ink).not.toBe(theme.stone.face);
    expect(contrastOf(ink, theme.stone.face)).toBeGreaterThanOrEqual(3);
});

it('keeps each part as it was while the switch is off', () => {
    forceSlate('off');
    render(<ScrapBox target={() => undefined} open conviction={3} offer={{ paying: 1, trades: false } as never} paidKey={0} />);
    render(<SignatureColumn conviction={2} signatures={[skill('a', true)]} touch={touch} names onConviction={() => undefined} />);
    expect(screen.queryByTestId(/^slate-/)).toBeNull();
});
