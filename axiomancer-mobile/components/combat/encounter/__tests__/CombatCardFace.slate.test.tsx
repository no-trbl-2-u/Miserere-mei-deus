/**
 * The card in the slate look: one stone frame on every face, the Curse kept as
 * it is, nothing of the old face left, and every mark readable on all five
 * stones.
 */
import React from 'react';
import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { afterEach, describe, expect, it } from '@jest/globals';
import { CARD_LANES, nextUpgradeId } from '@mechanics';

import { CardKeywordLedger, KEYWORD_TAG_COLORS } from '@/components/card/CardKeywordLedger';
import { LaneSeal } from '@/components/card/LaneSeal';
import { artWindow, legibleInk } from '@/components/card/slate-face';
import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { glyphColor } from '@/components/keyword-glyphs';
import { CardUpgradePicker } from '@/components/upgrade/CardUpgradePicker';
import { cardUpgradeRowsVM } from '@/state/presenters/card-upgrade.engine';
import { RARITY_COLOR } from '@/state/presenters/card-rarity.engine';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { GLYPH_KEYWORDS } from '@/state/presenters/keyword-glyph.engine';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { HUE } from '@/theme/hue';
import { contrastOf } from '@/theme/palette';
import { forceSlate } from '@/theme/slate';
import { THEMES, THEME_ORDER } from '@/theme/themes';
import { BARNACLE_ID } from '@mechanics';

afterEach(() => forceSlate(null));

const ladder = (base: string): string[] => {
    const ids = [base];
    for (let id = nextUpgradeId(base); id !== undefined; id = nextUpgradeId(id)) ids.push(id);
    return ids;
};
const FOIL = CARD_LANES.flatMap((lane) => lane.cardIds).map(ladder).find((ids) => ids.length === 4)![3]!;
const FACES = [
    { name: 'the upgrade screen', width: 92, height: 135, large: false },
    { name: 'the Spoils tile', width: 100, height: 150, large: false },
    { name: 'the hand card', width: 120, height: 176, large: false },
    { name: 'the opened card', width: 264, height: 378, large: true },
];

const flat = (node: { props: { style?: unknown } }) => StyleSheet.flatten(node.props.style as ViewStyle & TextStyle) as ViewStyle & TextStyle;

function draw(id: string, face = FACES[2]!) {
    const [card] = rewardCardVMs([id]);
    const { name: _name, ...size } = face;
    return render(withAllProviders(<CombatCardFace card={card!} {...size} />).tree);
}

describe.each(FACES)('the slate face on $name', (face) => {
    it('is cut from the theme stone, with no frame line of its own and its marks kept', () => {
        forceSlate('slate-on-paper');
        draw(FOIL, face);
        for (const part of ['head', 'art', 'foot']) expect(screen.getByTestId(`card-slab-${part}`)).toBeTruthy();
        const frame = flat(screen.getByTestId('combat-card-face-slate'));
        expect(frame.borderWidth).toBe(0);
        // The stone's line keeps the room the old border took.
        expect(frame.padding).toBe(1.5);
        expect(flat(screen.getByTestId('combat-card-face-band')).backgroundColor).toBe('transparent');
        expect(flat(screen.getByTestId('combat-card-face-ledger')).backgroundColor).toBe('transparent');
        expect(flat(screen.getByTestId('combat-card-face-art-frame')).backgroundColor).toBe(HUE.black);
        expect(flat(screen.getByTestId('combat-card-face-name')).color).toBe(THEMES['slate-on-paper'].inks.stone.words);
        expect(screen.getByTestId('combat-card-face-foil-art')).toBeTruthy();
        expect(screen.getByTestId('combat-card-face-foil-frame')).toBeTruthy();
        expect(screen.getAllByTestId('combat-card-face-gold-edge').length).toBeGreaterThanOrEqual(3);
        expect(screen.queryByTestId('stance-cube-edge')).toBeTruthy();
    });

    it('is the old face, untouched, while the switch is off', () => {
        forceSlate('off');
        draw(FOIL, face);
        expect(screen.queryByTestId(/^card-slab-/)).toBeNull();
        expect(screen.queryByTestId('combat-card-face-slate')).toBeNull();
        expect(screen.queryByTestId('combat-card-face-gold-edge')).toBeNull();
        expect(screen.queryByTestId('stance-cube-edge')).toBeNull();
    });
});

it.each(THEME_ORDER)('prints the words on the %s card in that stone ink, never the ground ink', (id) => {
    forceSlate(id);
    draw('grey-strike');
    const ink = THEMES[id].inks.stone.words;
    expect(flat(screen.getByTestId('combat-card-face-name')).color).toBe(ink);
    const line = screen.getByTestId('combat-card-face-paid-line');
    const runs = line.findAll((n: { type: unknown; props: { children?: unknown } }) => n.type === 'Text' && typeof n.props.children === 'string');
    expect(runs.length).toBeGreaterThan(0);
    for (const run of runs) expect(flat(run).color).toBe(ink);
});

it('keeps a Curse as the bone card it is, on no stone', () => {
    forceSlate('slate-on-paper');
    draw(BARNACLE_ID);
    expect(screen.getByTestId('combat-card-face-bone')).toBeTruthy();
    expect(screen.queryByTestId(/^card-slab-/)).toBeNull();
});

it('frames the painting inside the stone window on every size', () => {
    for (const { width } of FACES) {
        const art = artWindow(width);
        expect(art.side).toBeGreaterThan(0);
        // The painting keeps nine tenths of the face.
        expect((width - 2 * (art.side + 1.5)) / width).toBeGreaterThan(0.85);
    }
});

describe.each(THEME_ORDER)('every mark on the %s stone', (id) => {
    const theme = THEMES[id];
    const face = theme.stone.face;
    const words = theme.inks.stone.words;

    it('prints the name, the PAID line and a struck cost readably', () => {
        expect(contrastOf(words, face)).toBeGreaterThanOrEqual(4.5);
        expect(contrastOf(legibleInk(HUE.damageRed, words, face, 4.5), face)).toBeGreaterThanOrEqual(4.5);
    });

    it('draws every keyword glyph and ledger tag readably', () => {
        for (const keyword of GLYPH_KEYWORDS) expect(contrastOf(legibleInk(glyphColor(keyword), words, face, 3), face)).toBeGreaterThanOrEqual(3);
        for (const tag of Object.values(KEYWORD_TAG_COLORS)) expect(contrastOf(legibleInk(tag, words, face, 4.5), face)).toBeGreaterThanOrEqual(4.5);
    });

    it('keeps the marks that carry their own ground readable there', () => {
        // The die cube and the gold corners are ringed dark; the rarity word and an upgrade's number sit on black.
        for (const die of [HUE.dieHeart, HUE.dieBody, HUE.dieMind]) expect(contrastOf(die, HUE.badgeInk)).toBeGreaterThanOrEqual(3);
        for (const die of [HUE.dieHeart, HUE.dieBody, HUE.dieMind]) expect(contrastOf(die, HUE.medallionBg)).toBeGreaterThanOrEqual(3);
        for (const gold of [HUE.signGold1, HUE.signGold2, HUE.signGold3, HUE.signGold4]) expect(contrastOf(gold, HUE.black)).toBeGreaterThanOrEqual(3);
        for (const rarity of Object.values(RARITY_COLOR)) expect(contrastOf(rarity, HUE.black)).toBeGreaterThanOrEqual(4.5);
        expect(contrastOf(theme.gold.fill, HUE.black)).toBeGreaterThanOrEqual(4.5);
        expect(contrastOf(HUE.markIvory, HUE.paidPill)).toBeGreaterThanOrEqual(4.5);
        expect(contrastOf(HUE.curseInk, HUE.curseBone)).toBeGreaterThanOrEqual(4.5);
        // The wax seal stands off the stone by its face or by its dark rim.
        expect(Math.max(contrastOf(HUE.waxFace, face), contrastOf(HUE.waxEdge, face))).toBeGreaterThanOrEqual(3);
    });
});

describe('around the card', () => {
    it('puts the keyword ledger on a slate panel', () => {
        forceSlate('pale-stone');
        render(<CardKeywordLedger keywords={[{ name: 'Guard', def: 'Holds a blow.' }]} />);
        expect(screen.getByTestId('card-keyword-ledger')).toBeTruthy();
        expect(flat(screen.getByText('Holds a blow.')).color).toBe(THEMES['pale-stone'].inks.stone.words);
    });

    it('grounds the seal count on the theme with no border', () => {
        forceSlate('slate-on-paper');
        render(<LaneSeal laneId={CARD_LANES[0]!.id} size={32} count={2} />);
        const count = flat(screen.getByTestId(`lane-count-${CARD_LANES[0]!.id}`));
        expect(count.backgroundColor).toBe(THEMES['slate-on-paper'].ground.other);
        expect(count.borderColor).toBe('transparent');
    });

    it('holds an upgrade on a gold block with slate cards and no kit piece', () => {
        forceSlate('slate-on-paper');
        const deck = ['grey-strike', 'grey-ward'];
        render(<CardUpgradePicker rows={cardUpgradeRowsVM(null, deck, deck)} onConfirm={() => undefined} />);
        expect(screen.getByTestId('card-upgrade-hold-block')).toBeTruthy();
        expect(screen.UNSAFE_root.findAll((n: { props: { piece?: string } }) => typeof n.props.piece === 'string' && n.props.piece.startsWith('action-button'))).toEqual([]);
        expect(screen.getAllByTestId('card-slab-art')).toHaveLength(2);
    });
});
