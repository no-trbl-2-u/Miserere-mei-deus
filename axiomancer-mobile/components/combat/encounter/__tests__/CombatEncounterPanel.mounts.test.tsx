/**
 * CombatEncounterPanel — what it hands to the screens inside it: the draft's
 * lane line and the deck from the store to the victory screen's card offer, and the
 * definitions over an opened card. Real fights, through the board's own
 * handlers.
 */
// guard-test: pins mounts that already hold (the lane line reaching the victory screen, the opened card's definitions), which review rows asked for; the lane line's cases were shown to fail by removing the mount they pin.

import React from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { CARD_LANES, cardLibrary, type EnemyDifficulty } from '@mechanics';

import { ledgerMaxHeight } from '@/components/card/CardKeywordLedger';
import type { CombatBoardProps } from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { fightRecorder } from '@/lib/fightRecorder';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { LANE_STEP_DECK, laneStep } from '@/test-utils/laneDeck';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

beforeEach(() => {
    jest.useFakeTimers();
    devSettingsStore.set({ forceMercyCheck: false, playLogging: false });
});

afterEach(() => {
    devSettingsStore.set({ playLogging: true });
    void fightRecorder.end('retreat');
    jest.useRealTimers();
});

function board(): CombatBoardProps {
    return screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;
}

/** Mount and enter a fight on `cardId` five times over, against a boss with `health` VITAE. */
function enter(cardId: string, health?: number) {
    const cards = Array<string>(5).fill(cardId);
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: cards, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
    });
    const foe = health === undefined ? enemy : { ...enemy, health, difficulty: 'boss' as EnemyDifficulty };
    const { tree } = withAllProviders(
        <CombatEncounterPanel
            enemy={foe} bootstrapPlayer={store.getState().player} deck={cards} seed={7}
            persistOutcome onExit={() => undefined}
        />,
        { store },
    );
    render(tree);
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    act(() => { jest.advanceTimersByTime(5000); });
    return store;
}

describe('the panel passes on', () => {
    it("the stored draft's lane line to the victory screen", () => {
        const store = enter('grey-strike', 1);
        const card = board().vm.hand[0];
        act(() => { board().onStage(card.uid); });
        act(() => { board().onApply(card.uid, null, false); });
        act(() => { jest.advanceTimersByTime(2000); });
        act(() => {
            store.setState({
                combatReward: { ...store.getState().combatReward, offers: ['grey-strike'], claimed: false, laneLine: 'A lane line.' },
            });
        });
        expect(screen.getByTestId('combat-reward-lane-line')).toHaveTextContent('A lane line.');

        // The number beside an offer's seal is the store's own deck: the cards known and the cards won.
        const offered = CARD_LANES.slice(-3).map((lane) => lane.cardIds[1]!);
        act(() => {
            store.setState({
                player: { ...store.getState().player, knownCards: LANE_STEP_DECK.slice(0, 4), combatRewardCards: LANE_STEP_DECK.slice(4) },
                combatReward: { ...store.getState().combatReward, offers: offered },
            } as never);
        });
        for (const cardId of offered) {
            const lane = CARD_LANES[laneStep(cardId)]!;
            expect(screen.getByTestId(`lane-count-${lane.id}`)).toHaveTextContent(String(laneStep(cardId)));
        }
    });

    it('an opened marked card with no line that explains its mark, and its definitions under the window\'s cap', () => {
        enter(cardLibrary.find((c) => c.name === 'Salve')!.id);
        act(() => { board().onInspect(board().vm.hand[0]); });
        const detail = within(screen.getByTestId('combat-card-detail'));
        expect(detail.queryByText(/SPLIT TILE|HEXAGON/)).toBeNull();
        const cap = ledgerMaxHeight(Dimensions.get('window').height);
        expect(StyleSheet.flatten(detail.getByTestId('card-keyword-scroll').props.style).maxHeight).toBe(cap);
    });
});
