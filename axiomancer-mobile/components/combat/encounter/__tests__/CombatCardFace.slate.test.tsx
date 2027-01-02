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
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { GLYPH_KEYWORDS } from '@/state/presenters/keyword-glyph.engine';
import { createSettingsStore } from '@/state/settings';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { HUE } from '@/theme/hue';
import { contrastOf } from '@/theme/palette';
import { forceSlate } from '@/theme/slate';
import { THEMES, THEME_ORDER } from '@/theme/themes';
import { BARNACLE_ID } from '@mechanics';

const NO_STORAGE = { getItem: async () => null, setItem: async () => undefined, removeItem: async () => undefined };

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
});

/**
 * Each mark read off the card as it is drawn in a theme: its applied colour
 * against the ground it is applied on, so a face that stopped dressing a mark
 * fails here.
 */
describe.each(THEME_ORDER)('the drawn marks on a %s card', (id) => {
    const theme = THEMES[id];
    const stone = theme.stone.face;
    type Drawn = { type: unknown; props: Record<string, unknown>; findAll: (test: (n: Drawn) => boolean) => Drawn[] };
    const within = (testID: string) => screen.getAllByTestId(testID)[0] as unknown as Drawn;
    /** An SVG prop as drawn: a hex, or the renderer's packed ARGB number. */
    const hex = (value: unknown): string | null => {
        if (typeof value === 'string') return value.startsWith('#') ? value : null;
        const payload = (value as { payload?: unknown } | null | undefined)?.payload;
        return typeof payload === 'number' ? `#${(payload % 0x1000000).toString(16).padStart(6, '0')}` : null;
    };
    const painted = (node: Drawn, key: 'fill' | 'stroke'): string[] =>
        node.findAll((n) => hex(n.props[key]) !== null).map((n) => hex(n.props[key])!);

    function drawMarks(mode: 'words' | 'glyphs', large: boolean) {
        forceSlate(id);
        const [card] = rewardCardVMs([FOIL]);
        const line = card!.face.paidLine;
        const word = /[A-Z]{3,}/.exec(line)!;
        const settings = createSettingsStore({ storage: NO_STORAGE, initial: { cardText: mode } });
        const face = large ? FACES[3]! : FACES[2]!;
        render(withAllProviders(
            <CombatCardFace card={card!} width={face.width} height={face.height} large={large} struck={{ start: word.index, end: word.index + word[0].length }} />,
            { settings },
        ).tree);
    }

    it('the struck cost, the die cube and the gold corners', () => {
        drawMarks('words', false);
        const struck = flat(screen.getAllByTestId('combat-card-face-struck')[0]!);
        expect(contrastOf(String(struck.color), stone)).toBeGreaterThanOrEqual(4.5);
        // The cube stands inside a dark ring, and reads against it.
        const ring = within('stance-cube-edge').props as { stroke?: unknown; fill?: unknown };
        expect(hex(ring.stroke)).toBe(HUE.badgeInk);
        const faces = painted(within('combat-card-face-cube'), 'fill');
        expect(faces.length).toBeGreaterThan(0);
        expect(Math.max(...faces.map((c) => contrastOf(c, HUE.badgeInk)))).toBeGreaterThanOrEqual(3);
        // Every gold corner is lined in black.
        for (const edge of screen.getAllByTestId('combat-card-face-gold-edge')) {
            const strokes = painted(edge as unknown as Drawn, 'stroke');
            expect(strokes.length).toBeGreaterThan(0);
            expect(new Set(strokes)).toEqual(new Set([HUE.black]));
        }
    });

    it('every keyword glyph, in the ink it is drawn with', () => {
        drawMarks('glyphs', false);
        const glyphs = screen.getAllByTestId('combat-card-face-glyph') as unknown as Drawn[];
        expect(glyphs.length).toBeGreaterThan(0);
        for (const glyph of glyphs) {
            const inks = glyph.findAll((n) => typeof n.props.color === 'string').map((n) => String(n.props.color));
            expect(inks.length).toBeGreaterThan(0);
            for (const ink of inks) expect(contrastOf(ink, stone)).toBeGreaterThanOrEqual(3);
        }
    });

    it('the rarity word, on its black chip', () => {
        drawMarks('words', true);
        const word = flat(screen.getByTestId('combat-card-face-rarity'));
        expect(word.backgroundColor).toBe(HUE.black);
        expect(contrastOf(String(word.color), String(word.backgroundColor))).toBeGreaterThanOrEqual(4.5);
    });

    it('the ledger tag of every keyword', () => {
        forceSlate(id);
        const tags = Object.keys(KEYWORD_TAG_COLORS);
        render(<CardKeywordLedger keywords={tags.map((name) => ({ name, def: 'A rule.' }))} typeTagFor={(i) => tags[i]!} />);
        for (const node of screen.getAllByTestId('card-keyword-tag')) expect(contrastOf(String(flat(node).color), stone)).toBeGreaterThanOrEqual(4.5);
    });

    it('the wax seal and its number', () => {
        forceSlate(id);
        const lane = CARD_LANES[0]!;
        render(<LaneSeal laneId={lane.id} size={32} count={2} />);
        const wax = painted(screen.getByTestId(`lane-seal-press-${lane.id}`) as unknown as Drawn, 'stroke');
        const fill = painted(screen.getByTestId(`lane-seal-press-${lane.id}`) as unknown as Drawn, 'fill');
        // The wax stands off the stone by its face or by its dark rim.
        expect(Math.max(...[...wax, ...fill].map((c) => contrastOf(c, stone)))).toBeGreaterThanOrEqual(3);
        const number = flat(screen.getByText('2'));
        expect(contrastOf(String(number.color), String(flat(screen.getByTestId(`lane-count-${lane.id}`)).backgroundColor))).toBeGreaterThanOrEqual(4.5);
    });
});

it.each(THEME_ORDER)('prints a zero seal count dimmer than a real one on %s, and still readable', (id) => {
    forceSlate(id);
    const lane = CARD_LANES[0]!;
    render(<><LaneSeal laneId={lane.id} size={32} count={0} /><LaneSeal laneId={lane.id} size={32} count={3} /></>);
    const zero = String(flat(screen.getByText('0')).color);
    expect(zero).not.toBe(flat(screen.getByText('3')).color);
    expect(contrastOf(zero, THEMES[id].ground.other)).toBeGreaterThanOrEqual(4.5);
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

/** One card for each kind of corner mark: the plain pill, the split tile, a hexagon, a multiplier. */
const MARKED = ['pill', 'tile', 'hex', 'multiplier'].map((mark) => {
    const ids = CARD_LANES.flatMap((lane) => lane.cardIds);
    const id = ids.find((cardId) => (rewardCardVMs([cardId])[0]!.face.freeFace?.mark ?? 'pill') === mark && rewardCardVMs([cardId])[0]!.face.freeGlyph)!;
    return [mark, id] as const;
});

describe.each(THEME_ORDER)('the corner mark on the %s card', (id) => {
    it.each(MARKED)('%s: stands on a stone tag at its old size, with no black plate, its numbers readable', (mark, cardId) => {
        const stone = THEMES[id].stone.face;
        forceSlate('off');
        draw(cardId);
        const before = flat(screen.getByTestId('combat-card-face-free-corner'));
        screen.unmount();
        forceSlate(id);
        draw(cardId);
        const corner = screen.getByTestId('combat-card-face-free-corner');
        const after = flat(corner);
        for (const key of ['top', 'left', 'height', 'minWidth', 'borderWidth'] as const) expect(after[key]).toBe(before[key]);
        expect([undefined, 'transparent']).toContain(after.backgroundColor);
        // A hexagon is its own tag; every other mark lies on the painted one.
        if (mark !== 'hex') expect(screen.getByTestId('slate-free-tag')).toBeTruthy();
        const numbers = corner.findAll((n: { type: unknown; props: { testID?: string } }) => n.type === 'Text' && n.props.testID === 'combat-card-face-free-value');
        expect(numbers.length).toBeGreaterThan(0);
        for (const n of numbers) {
            let half: typeof n | null = n;
            // A multiplier's number stands on its own red hexagon.
            let on = mark === 'multiplier' ? HUE.paidPill : stone;
            while (half && half !== corner) {
                if (String(half.props.testID).startsWith('free-mark-half-')) {
                    const fill = flat(half).backgroundColor;
                    if (fill && fill !== 'transparent') on = String(fill);
                }
                half = half.parent;
            }
            expect(contrastOf(String(flat(n).color), on)).toBeGreaterThanOrEqual(4.5);
        }
    });
});
