/**
 * The post-combat card draft overlay.
 *
 * What this pins:
 *   · the tiles render REAL card faces (the card's own name off `CombatCardVM`,
 *     not a bespoke mini-tile's re-derivation of it);
 *   · a tap on a tile selects it, and a second tap on the selected tile opens
 *     the full inspect preview (Phase TQ1);
 *   · TAKE CARD is inert until something is selected, then reports that id;
 *   · SKIP always works and reports `null` — a lean deck is a real play;
 *   · nothing the overlay prints invents a number the presenter did not give it
 *     (P0-truth at the reward screen).
 *
 * Offers come from the real presenter (`rewardCardVMs`) over real library card
 * ids, so a face-shape regression fails here rather than at runtime.
 */

import React from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { BARNACLE_ID, CARD_LANES, cardLibrary, getCardById, nextUpgradeId, upgradeLimit } from '@mechanics';
import { UPGRADE_FIGURE } from '@/assets/images/keepers';
import { ledgerMaxHeight } from '@/components/card/CardKeywordLedger';
import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { CombatRewardsOverlay } from '@/components/combat/encounter/CombatRewardsOverlay';
import { UPGRADE_A11Y_ACTION } from '@/components/upgrade/CardUpgradePicker';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { cardUpgradeRowsVM } from '@/state/presenters/card-upgrade.engine';
import { RARITY_LABEL, rarityFor } from '@/state/presenters/card-rarity.engine';
import { SPOILS_SKIP_A11Y, SPOILS_TAKE_A11Y } from '@/state/presenters/combat-reward.copy';
import { OFFER_TILE_CHROME, SPOILS_INK, VELLUM_OFFER_W, VELLUM_PANEL_PAD } from '@/components/combat/encounter/spoils-ink';
import { centreBeadLabel, upgradeByA11yAction } from '@/test-utils/cardUpgrade';
import { LANE_STEP_DECK, laneStep } from '@/test-utils/laneDeck';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { DEFAULT_THEME_ID, THEME_SPECS } from '@/theme/palette';

// The three real library cards the reward draft offers: the grey office.
const OFFER_IDS = ['grey-strike', 'grey-ward', 'grey-word'];

function renderOverlay(onPick: (cardId: string | null) => void = () => undefined) {
    const offers = rewardCardVMs(OFFER_IDS);
    return { offers, ...render(withAllProviders(<CombatRewardsOverlay offers={offers} deck={[]} onPick={onPick} />).tree) };
}

describe('CombatRewardsOverlay', () => {
    it('renders one real card face per offer', () => {
        const { offers } = renderOverlay();
        expect(screen.getByTestId('combat-rewards')).toBeTruthy();
        expect(offers.length).toBe(3);
        for (const id of OFFER_IDS) {
            expect(screen.getByTestId(`combat-reward-${id}`)).toBeTruthy();
            // The face prints the card's OWN name, in its own case.
            const name = getCardById(id)?.name ?? '';
            expect(screen.getAllByText(name).length).toBeGreaterThan(0);
        }
    });

    it('an upgraded offer tells a screen reader how many times on its tile', () => {
        const up = nextUpgradeId('grey-strike')!;
        render(withAllProviders(<CombatRewardsOverlay offers={rewardCardVMs([up])} deck={[]} onPick={() => undefined} />).tree);
        expect(screen.getByTestId(`combat-reward-${up}`).props.accessibilityLabel).toContain(', upgraded once, ');
    });

    it('the reward tiles size their paid line by the measured fit', () => {
        renderOverlay();
        const sizeOf = (id: string) => {
            const line = within(screen.getByTestId(`combat-reward-${id}`)).getByTestId('combat-card-face-paid-line');
            return StyleSheet.flatten(line.props.style).fontSize as number;
        };
        // The vellum tile (80pt) takes the Word line to the measured floor; Blow and Ward keep the full size.
        expect(sizeOf('grey-word')).toBe(7.5);
        expect(sizeOf('grey-strike')).toBe(11.5);
        expect(sizeOf('grey-ward')).toBe(11.5);
    });

    describe('a Word face by width', () => {
        const paidLine = (width: number) => {
            const offer = rewardCardVMs(['grey-word'])[0]!;
            render(withAllProviders(<CombatCardFace card={offer} width={width} height={Math.round(width * 1.45)} />).tree);
            return screen.getByTestId('combat-card-face-paid-line');
        };
        const textOf = (node: unknown): string => {
            if (typeof node === 'string') return node;
            if (Array.isArray(node)) return node.map(textOf).join('');
            const kids = (node as { props?: { children?: unknown } } | null)?.props?.children;
            return kids === undefined ? '' : textOf(kids);
        };

        it.each([
            [100, 10.5],
            [92, 9],
            [112, 11.5],
            [120, 11.5],
        ])('the %ipx face prints "VULNERABLE 25% for 2 turns" at %ipx', (width, size) => {
            const line = paidLine(width);
            expect(StyleSheet.flatten(line.props.style).fontSize).toBe(size);
        });

        it('keeps the tail of the line on the face', () => {
            const text = textOf(paidLine(100));
            expect(text).toContain('25%');
            expect(text).toContain('turns');
        });
    });

    it('every offer tile carries the card it actually offers in its label', () => {
        const { offers } = renderOverlay();
        for (const offer of offers) {
            const label = screen.getByTestId(`combat-reward-${offer.cardId}`).props.accessibilityLabel as string;
            expect(label).toContain(offer.name);
            // The label names the band in the player's own words ('Uncommon'),
            // not the raw VM field ('uncommon'). Compared case-insensitively so
            // this pins the FACT (the label says which band) and not the
            // casing, which is the renderer's call.
            expect(label.toLowerCase()).toContain(offer.rarity ?? 'common');
        }
    });

    it('TAKE CARD is disabled until an offer is selected', () => {
        const onPick = jest.fn();
        renderOverlay(onPick as (cardId: string | null) => void);
        const confirm = screen.getByTestId('combat-reward-confirm');
        expect(confirm.props.accessibilityState.disabled).toBe(true);
        fireEvent.press(confirm);
        expect(onPick).not.toHaveBeenCalled();
    });

    it('a tap on a tile selects it and enables TAKE CARD, two taps in all (Phase TQ1)', () => {
        const onPick = jest.fn();
        renderOverlay(onPick as (cardId: string | null) => void);
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[1]}`));
        expect(screen.queryByTestId('combat-reward-preview')).toBeNull();
        expect(screen.getByTestId(`combat-reward-${OFFER_IDS[1]}`).props.accessibilityState.selected).toBe(true);
        const confirm = screen.getByTestId('combat-reward-confirm');
        expect(confirm.props.accessibilityState.disabled).toBe(false);
        fireEvent.press(confirm);
        expect(onPick).toHaveBeenCalledWith(OFFER_IDS[1]);
    });

    it('a second tap on the selected tile opens the inspect preview with the full face', () => {
        renderOverlay();
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[0]}`));
        expect(screen.queryByTestId('combat-reward-preview')).toBeNull();
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[0]}`));
        expect(screen.getByTestId('combat-reward-preview')).toBeTruthy();
        // The preview must show the authored flavor — the reason to read it.
        expect(screen.getByTestId('combat-reward-preview-flavor')).toBeTruthy();
    });

    it.each(['Kind Cut', 'Salve', 'Brimming', 'Cornered', 'Transfusion', 'Full Tally', 'Siphon', 'Callus'])('the preview of %s explains no mark, and gives the mark its room inside the scroll view', (name) => {
        const id = cardLibrary.find((c) => c.name === name)!.id;
        render(withAllProviders(<CombatRewardsOverlay offers={rewardCardVMs([id])} deck={[]} onPick={() => undefined} />).tree);
        fireEvent.press(screen.getByTestId(`combat-reward-${id}`));
        fireEvent.press(screen.getByTestId(`combat-reward-${id}`));
        const preview = within(screen.getByTestId('combat-reward-preview'));
        expect(preview.queryByText(/SPLIT TILE|HEXAGON/)).toBeNull();
        // A scroll view clips what stands above its content, and the mark stands MARK_OVERHANG_LARGE above the card.
        const content = StyleSheet.flatten(preview.getByTestId('combat-reward-preview-scroll').props.contentContainerStyle);
        const mark = StyleSheet.flatten(preview.getByTestId(/^combat-card-face-(free-corner|global-plate)$/).props.style);
        expect(content.paddingTop).toBeGreaterThanOrEqual(-mark.top);
    });

    it('the preview caps its definitions by the height of the window', () => {
        const id = cardLibrary.find((c) => c.name === 'Kind Cut')!.id;
        render(withAllProviders(<CombatRewardsOverlay offers={rewardCardVMs([id])} deck={[]} onPick={() => undefined} />).tree);
        fireEvent.press(screen.getByTestId(`combat-reward-${id}`));
        fireEvent.press(screen.getByTestId(`combat-reward-${id}`));
        expect(StyleSheet.flatten(within(screen.getByTestId('combat-reward-preview')).getByTestId('card-keyword-scroll').props.style).maxHeight)
            .toBe(ledgerMaxHeight(Dimensions.get('window').height));
    });

    it('the preview floats the keyword ledger above and outside the card panel', () => {
        renderOverlay();
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[2]}`));
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[2]}`));
        const preview = screen.getByTestId('combat-reward-preview');
        const ledger = screen.getByTestId('combat-reward-preview-keywords');
        // Outside: the panel is not an ancestor of the ledger.
        for (let p = ledger.parent; p; p = p.parent) {
            expect(p.props?.testID).not.toBe('combat-reward-preview-panel');
        }
        // Above: the ledger precedes the panel in render order.
        const order: string[] = [];
        const walk = (n: unknown): void => {
            if (n === null || typeof n !== 'object') return;
            const el = n as { props?: Record<string, unknown>; children?: unknown[] };
            if (typeof el.props?.testID === 'string') order.push(el.props.testID);
            for (const c of el.children ?? []) walk(c);
        };
        walk(preview);
        expect(order.indexOf('combat-reward-preview-keywords')).toBeGreaterThanOrEqual(0);
        expect(order.indexOf('combat-reward-preview-keywords')).toBeLessThan(order.indexOf('combat-reward-preview-panel'));
        // BACK and CHOOSE THIS stay inside the panel.
        expect(screen.getByTestId('combat-reward-preview-close')).toBeTruthy();
        expect(screen.getByTestId('combat-reward-preview-select')).toBeTruthy();
    });

    it('BACK and CHOOSE THIS sit outside the preview scroll view, so a short phone never scrolls them away', () => {
        renderOverlay();
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[2]}`));
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[2]}`));
        for (const id of ['combat-reward-preview-close', 'combat-reward-preview-select']) {
            const ids: unknown[] = [];
            for (let p = screen.getByTestId(id).parent; p; p = p.parent) ids.push(p.props?.testID);
            expect(ids).toContain('combat-reward-preview-panel');
            expect(ids).not.toContain('combat-reward-preview-scroll');
        }
    });

    it('each tile says how it answers a tap', () => {
        const { offers } = renderOverlay();
        for (const offer of offers) {
            const label = screen.getByTestId(`combat-reward-${offer.cardId}`).props.accessibilityLabel as string;
            expect(label).toContain('Tap to choose; tap again to read it in full');
        }
    });

    it('BACK closes the preview and keeps the selection', () => {
        const onPick = jest.fn();
        renderOverlay(onPick as (cardId: string | null) => void);
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[1]}`));
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[1]}`));
        fireEvent.press(screen.getByTestId('combat-reward-preview-close'));
        expect(screen.queryByTestId('combat-reward-preview')).toBeNull();
        expect(screen.getByTestId(`combat-reward-${OFFER_IDS[1]}`).props.accessibilityState.selected).toBe(true);
        expect(onPick).not.toHaveBeenCalled();
    });

    it('CHOOSE THIS keeps the read card selected and closes the preview', () => {
        const onPick = jest.fn();
        renderOverlay(onPick as (cardId: string | null) => void);
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[1]}`));
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[1]}`));
        fireEvent.press(screen.getByTestId('combat-reward-preview-select'));
        expect(screen.queryByTestId('combat-reward-preview')).toBeNull();
        const tile = screen.getByTestId(`combat-reward-${OFFER_IDS[1]}`);
        expect(tile.props.accessibilityState.selected).toBe(true);
        fireEvent.press(screen.getByTestId('combat-reward-confirm'));
        expect(onPick).toHaveBeenCalledWith(OFFER_IDS[1]);
    });

    it('a tap on another tile moves the selection without opening a read', () => {
        const onPick = jest.fn();
        renderOverlay(onPick as (cardId: string | null) => void);
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[0]}`));
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[2]}`));
        expect(screen.queryByTestId('combat-reward-preview')).toBeNull();
        expect(screen.getByTestId(`combat-reward-${OFFER_IDS[0]}`).props.accessibilityState.selected).toBe(false);
        expect(screen.getByTestId(`combat-reward-${OFFER_IDS[2]}`).props.accessibilityState.selected).toBe(true);
        fireEvent.press(screen.getByTestId('combat-reward-confirm'));
        expect(onPick).toHaveBeenCalledWith(OFFER_IDS[2]);
    });

    it('SKIP reports null, and stays available after a card was selected', () => {
        const onPick = jest.fn();
        renderOverlay(onPick as (cardId: string | null) => void);
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[0]}`));
        const skip = screen.getByTestId('combat-reward-skip');
        expect(skip.props.accessibilityState?.disabled).toBeFalsy();
        fireEvent.press(skip);
        expect(onPick).toHaveBeenCalledWith(null);
    });

    it('SKIP reads as a real choice, not a greyed-out escape hatch', () => {
        renderOverlay();
        const label = screen.getByTestId('combat-reward-skip').props.accessibilityLabel as string;
        expect(label.toLowerCase()).toContain('lean');
        // Same visual weight as TAKE: both are bordered buttons in the same row.
        expect(screen.getByText('TAKE NOTHING')).toBeTruthy();
        expect(screen.getByText('TAKE CARD')).toBeTruthy();
    });

    it('the two plate buttons are buttons that carry a name', () => {
        renderOverlay();
        const named: Array<[string, string]> = [
            ['combat-reward-skip', SPOILS_SKIP_A11Y],
            ['combat-reward-confirm', SPOILS_TAKE_A11Y],
        ];
        for (const [id, label] of named) {
            const plate = screen.getByTestId(id);
            expect(plate.props.accessibilityRole).toBe('button');
            expect(plate.props.accessibilityLabel).toBe(label);
        }
    });

    it('prints no eyebrow, no sub-line and no note under the two buttons', () => {
        renderOverlay();
        expect(screen.getByText('Add a card to your deck')).toBeTruthy();
        expect(screen.queryByText(/SPOILS/)).toBeNull();
        expect(screen.queryByText(/your deck grows as you fight/)).toBeNull();
        expect(screen.queryByText(/the best of what there is/)).toBeNull();
        expect(screen.queryByText(/a lean deck draws/)).toBeNull();
        expect(screen.queryByText(/choose a card first/)).toBeNull();
        fireEvent.press(screen.getByTestId(`combat-reward-${OFFER_IDS[0]}`));
        expect(screen.queryByText(/it joins your deck/)).toBeNull();
        // The buttons keep their meaning for a screen reader.
        expect(screen.getByTestId('combat-reward-skip').props.accessibilityLabel).toBe('Take nothing — keep the deck lean');
        expect(screen.getByTestId('combat-reward-confirm').props.accessibilityLabel).toBe('Take the selected card');
    });

    it('renders nothing at all when the draft is empty', () => {
        render(withAllProviders(<CombatRewardsOverlay offers={[]} deck={[]} onPick={() => undefined} />).tree);
        expect(screen.getByTestId('combat-rewards')).toBeTruthy();
        for (const id of OFFER_IDS) expect(screen.queryByTestId(`combat-reward-${id}`)).toBeNull();
    });
});

/**
 * Rarity is never colour alone. The draft is the screen where a colour-only
 * rarity signal would cost the most: three cards side by side, one kept for
 * the rest of the run. The tile carries the named label under the face and
 * the frame colour, and the face says the band to a screen reader; the word
 * must be legible with the colour channel ignored.
 */
describe('CombatRewardsOverlay — D4 rarity, never colour alone', () => {
    it('prints the band by NAME under every offer', () => {
        const { offers } = renderOverlay();
        for (const offer of offers) {
            const tag = screen.getByTestId(`combat-reward-rarity-${offer.cardId}`);
            expect(String(tag.props.children)).toBe(RARITY_LABEL[rarityFor(offer)].toUpperCase());
        }
    });

    it('the printed word agrees with what the face says to a screen reader on the same tile', () => {
        // Two legs, one truth: if the caption and the face could disagree, the
        // screen would be teaching the player a hue that means nothing. The
        // face draws no pips (one card face, everywhere); it says the band.
        const { offers } = renderOverlay();
        const spoken = screen.getAllByTestId('combat-card-face-rarity-a11y').map((n) => n.props.accessibilityLabel);
        for (const offer of offers) {
            const band = rarityFor(offer);
            expect(String(screen.getByTestId(`combat-reward-rarity-${offer.cardId}`).props.children))
                .toBe(RARITY_LABEL[band].toUpperCase());
            expect(spoken).toContain(RARITY_LABEL[band]);
        }
        expect(screen.queryByTestId('combat-card-face-rarity-pips')).toBeNull();
    });

    it('names the band in the tile’s accessibility label, in the player’s words', () => {
        const { offers } = renderOverlay();
        for (const offer of offers) {
            const label = screen.getByTestId(`combat-reward-${offer.cardId}`).props.accessibilityLabel as string;
            expect(label).toContain(RARITY_LABEL[rarityFor(offer)]);
        }
    });

    it('carries the rarity into the inspect preview, where the large face prints it', () => {
        // The preview is the last surface before the commit. It renders the
        // `large` face, which is the size that has room for the named tag.
        const { offers } = renderOverlay();
        const first = offers[0]!;
        fireEvent.press(screen.getByTestId(`combat-reward-${first.cardId}`));
        fireEvent.press(screen.getByTestId(`combat-reward-${first.cardId}`));
        expect(screen.getByTestId('combat-reward-preview')).toBeTruthy();
        const tags = screen.getAllByTestId('combat-card-face-rarity');
        expect(tags.some((t) => String(t.props.children) === RARITY_LABEL[rarityFor(first)].toUpperCase())).toBe(true);
    });
});

// Phase UP1f — the elite reward's second option: one upgrade, read on the
// shared upgrade screen before it commits.
describe('CombatRewardsOverlay — the elite upgrade', () => {
    const RARE = cardLibrary.find((card) => upgradeLimit(card) === 3)!.id;

    function renderElite(rows = cardUpgradeRowsVM(null, [RARE], [RARE])) {
        const onPick = jest.fn<(cardId: string | null) => void>();
        const onUpgrade = jest.fn<(cardId: string) => void>();
        render(withAllProviders(
            <CombatRewardsOverlay offers={rewardCardVMs(OFFER_IDS)} deck={[]} onPick={onPick} upgradeRows={rows} onUpgrade={onUpgrade} />,
        ).tree);
        return { onPick, onUpgrade };
    }

    it('no upgrade rows: no upgrade option', () => {
        renderOverlay();
        expect(screen.queryByTestId('combat-reward-upgrade-open')).toBeNull();
        renderElite([]);
        expect(screen.queryByTestId('combat-reward-upgrade-open')).toBeNull();
    });

    it('names the card chance picked, and opens the shared upgrade screen on it', () => {
        const { onUpgrade, onPick } = renderElite();
        const name = getCardById(RARE)!.name;
        expect(screen.getByText(`chance picked ${name}`)).toBeTruthy();
        fireEvent.press(screen.getByTestId('combat-reward-upgrade-open'));
        expect(screen.getByTestId('card-upgrade-sheet')).toBeTruthy();
        // One card: a single bead, already on the centre, and nothing to turn to.
        expect(centreBeadLabel().startsWith(name)).toBe(true);
        expect(screen.queryAllByTestId(/^card-upgrade-bead-/)).toHaveLength(0);
        expect(within(screen.getByTestId('card-upgrade-now')).getByTestId('combat-card-face-name')).toHaveTextContent(name);
        expect(within(screen.getByTestId('card-upgrade-after')).getByTestId('combat-card-face-name'))
            .toHaveTextContent(getCardById(`${RARE}+`)!.name);
        upgradeByA11yAction();
        expect(onUpgrade).toHaveBeenCalledWith(RARE);
        expect(onPick).not.toHaveBeenCalled();
    });

    it('the one-bead wheel sits at the centre under the stand-in figure and does not turn (A16, #8)', () => {
        renderElite();
        fireEvent.press(screen.getByTestId('combat-reward-upgrade-open'));
        expect(within(screen.getByTestId('card-upgrade-figure')).UNSAFE_getByProps({ source: UPGRADE_FIGURE })).toBeTruthy();
        // A solid ground: the fight's VITAE bar does not show through (T, PR #1579).
        expect(StyleSheet.flatten(screen.getByTestId('combat-rewards').props.style).backgroundColor).toBe(THEME_SPECS[DEFAULT_THEME_ID].spec.bg);
        // The elite reward prints no price: the card is the prize.
        expect(screen.queryByTestId('card-upgrade-price')).toBeNull();
        // No drag turns it, and no adjust action is offered to a screen reader.
        const pan = getByGestureTestId('card-upgrade-wheel-pan') as unknown as { config: { enabled?: boolean } };
        expect(pan.config.enabled).toBe(false);
        const actions = screen.getByTestId('card-upgrade-centre').props.accessibilityActions as { name: string }[];
        expect(actions.map((a) => a.name)).toEqual([UPGRADE_A11Y_ACTION]);
    });

    it('the upgrade sheet scrolls inside the overlay, so HOLD and BACK stay reachable on a short phone', () => {
        renderElite();
        fireEvent.press(screen.getByTestId('combat-reward-upgrade-open'));
        const scroll = screen.getByTestId('combat-reward-upgrade-scroll');
        expect(scroll.type).toBe('RCTScrollView');
        expect(StyleSheet.flatten(scroll.props.style).maxHeight).toBe('100%');
        expect(within(scroll).getByTestId('card-upgrade-hold')).toBeTruthy();
        expect(within(scroll).getByTestId('combat-reward-upgrade-back')).toBeTruthy();
    });

    it('BACK returns to the cards without committing', () => {
        const { onUpgrade } = renderElite();
        fireEvent.press(screen.getByTestId('combat-reward-upgrade-open'));
        fireEvent.press(screen.getByTestId('combat-reward-upgrade-back'));
        expect(screen.getByTestId(`combat-reward-${OFFER_IDS[0]}`)).toBeTruthy();
        expect(onUpgrade).not.toHaveBeenCalled();
    });

    it('on vellum the panel pads clear of the ornament and three offer tiles fit at 360', () => {
        renderOverlay();
        const panel = StyleSheet.flatten(screen.getByTestId('combat-rewards-panel').props.style) as { paddingHorizontal: number };
        expect(panel.paddingHorizontal).toBe(VELLUM_PANEL_PAD);
        const content = 360 - 2 * 2 - 2 * panel.paddingHorizontal;
        expect(3 * (VELLUM_OFFER_W + OFFER_TILE_CHROME)).toBeLessThanOrEqual(content);
    });

    it('on vellum the buttons are inked and the plate flexes', () => {
        renderOverlay();
        expect(screen.getByText('TAKE NOTHING')).toHaveStyle({ color: SPOILS_INK.body });
        expect(screen.getByText('TAKE CARD')).toHaveStyle({ color: SPOILS_INK.body });
        fireEvent.press(screen.getByTestId('combat-reward-grey-strike'));
        expect(screen.getByText('TAKE CARD')).toHaveStyle({ color: SPOILS_INK.accent });
        expect(StyleSheet.flatten(screen.getByTestId('combat-reward-confirm').props.style).flex).toBe(1);
    });
});

describe('CombatRewardsOverlay — how many of each lane the deck holds', () => {
    /** One card of each lane by its place in the registry; the last is upgraded. */
    const LANE_OFFERS = CARD_LANES.map((lane, i) => (i === CARD_LANES.length - 1 ? nextUpgradeId(lane.cardIds[1]!)! : lane.cardIds[1]!));
    const LONGEST = [...CARD_LANES].sort((a, b) => b.name.length - a.name.length)[0]!;
    const PHONE = { width: 360, height: 740, scale: 3, fontScale: 1 };
    // Read off the react-native module object at call time, so overriding the export sets the screen's width.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const RN = require('react-native') as Record<string, unknown>;
    const realUseWindowDimensions = RN.useWindowDimensions;
    beforeAll(() => {
        Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: () => PHONE });
    });
    afterAll(() => {
        Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: realUseWindowDimensions });
    });

    const draft = (ids: readonly string[], deck: readonly string[], ground = true) =>
        render(withAllProviders(<CombatRewardsOverlay ground={ground} offers={rewardCardVMs(ids)} deck={deck} onPick={() => undefined} />).tree);
    const styleOf = (node: { props: { style?: unknown } }) => StyleSheet.flatten(node.props.style as never) as Record<string, number>;

    it.each([[true], [false]])('the number beside each seal is that lane\'s cards in the deck, 0 and upgrades too (victory ground: %s)', (ground) => {
        draft(LANE_OFFERS, LANE_STEP_DECK, ground);
        CARD_LANES.forEach((lane, step) => {
            const tile = screen.getByTestId(`combat-reward-${LANE_OFFERS[step]}`);
            expect(within(tile).getByTestId(`lane-count-${lane.id}`)).toHaveTextContent(String(step));
            expect(tile.props.accessibilityLabel).toContain(` ${step} ${lane.name} in your deck. `);
            // The rarity word stays under the face.
            expect(within(tile).getByTestId(`combat-reward-rarity-${LANE_OFFERS[step]}`)).toBeTruthy();
        });
    });

    it('a card in no lane has no number and says none', () => {
        draft([BARNACLE_ID], LANE_STEP_DECK);
        expect(screen.queryByTestId(/^lane-(count|seal)-/)).toBeNull();
        expect(screen.getByTestId(`combat-reward-${BARNACLE_ID}`).props.accessibilityLabel).not.toContain('in your deck');
    });

    it('holding a seal says it in words, over the tiles beside it, until the finger lifts', () => {
        draft(LANE_OFFERS.slice(0, 3), LANE_STEP_DECK);
        const tile = () => screen.getByTestId(`combat-reward-${LANE_OFFERS[0]}`);
        const seal = screen.getByTestId(`lane-seal-press-${CARD_LANES[0]!.id}`);
        expect(styleOf(tile()).zIndex).toBe(0);
        fireEvent(seal, 'longPress');
        expect(screen.getByTestId('lane-seal-words')).toHaveTextContent(`0 ${CARD_LANES[0]!.name} in your deck`);
        expect(styleOf(tile()).zIndex).toBe(1);
        expect(styleOf(screen.getByTestId(`combat-reward-${LANE_OFFERS[1]}`)).zIndex).toBe(0);
        fireEvent(seal, 'pressOut');
        expect(screen.queryByTestId('lane-seal-words')).toBeNull();
        expect(styleOf(tile()).zIndex).toBe(0);
    });

    /** The tiles of a draft: how wide one is, and the gap between two. */
    const GROUND_ROW = { tile: 100 + OFFER_TILE_CHROME, gap: 8 };
    const VELLUM_ROW = { tile: VELLUM_OFFER_W + OFFER_TILE_CHROME, gap: 0 };
    const PLACES = [360, 390].flatMap((width) => [true, false].flatMap((ground) =>
        [1, 2, 3].flatMap((tiles) => Array.from({ length: tiles }, (_, index) => [width, ground, tiles, index] as const))));

    it.each(PLACES)('at %i wide, victory ground %s, %i cards: card %i\'s held words stay on the screen', (width, ground, tiles, index) => {
        PHONE.width = width;
        const ids = LONGEST.cardIds.slice(0, tiles);
        draft(ids, LANE_STEP_DECK, ground);
        const tile = screen.getByTestId(`combat-reward-${ids[index]}`);
        fireEvent(within(tile).getByTestId(`lane-seal-press-${LONGEST.id}`), 'longPress');
        const row = ground ? GROUND_ROW : VELLUM_ROW;
        const rowLeft = (width - tiles * row.tile - (tiles - 1) * row.gap) / 2;
        const words = styleOf(screen.getByTestId('lane-seal-words-box'));
        const tileRight = rowLeft + index * (row.tile + row.gap) + row.tile;
        const sealRight = tileRight - styleOf(tile).borderWidth! - styleOf(within(tile).getByTestId(`lane-seal-${LONGEST.id}`)).right!;
        const right = sealRight - words.right!;
        expect(right).toBeLessThanOrEqual(width);
        expect(right - words.width!).toBeGreaterThanOrEqual(0);
        // The words keep their hold on the seal: it stands under them.
        expect(right).toBeGreaterThanOrEqual(sealRight);
    });

    it.each([[true], [false]])('the number stands under the rarity word and above what follows the cards (victory ground: %s)', (ground) => {
        const [lane] = CARD_LANES;
        draft([LANE_OFFERS[0]!], LANE_STEP_DECK, ground);
        const tile = styleOf(screen.getByTestId(`combat-reward-${LANE_OFFERS[0]}`));
        const seal = styleOf(screen.getByTestId(`lane-seal-${lane!.id}`));
        const plate = styleOf(screen.getByTestId(`lane-count-${lane!.id}`));
        // The word's foot is the tile's padding above the frame.
        expect(seal.bottom! + plate.bottom! + plate.height!).toBeLessThanOrEqual(tile.padding!);
        const hang = -(seal.bottom! + plate.bottom!) - tile.borderWidth!;
        const room = ground
            ? (StyleSheet.flatten(screen.getByTestId('combat-rewards-scroll').props.contentContainerStyle) as { paddingBottom: number }).paddingBottom
            : styleOf(screen.getByTestId('combat-rewards-buttons')).marginTop!;
        expect(hang).toBeLessThanOrEqual(room);
    });
});
