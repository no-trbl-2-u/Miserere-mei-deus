/**
 * DECK — the fifth bottom tab.
 *
 * The player-facing view of the COMBAT deck, the one they build all run, as a
 * LEDGER (`DeckLedger`): a count line and colour bar, then one row per
 * distinct card grouped by type; a tap opens a row in place on the combat card
 * face.
 *
 * Composition is engine truth (`buildCombatDeck`), the presenter maps it
 * (`selectDeckViewModel`), this screen renders the view-model. It reads no
 * rules and writes nothing: the deck is changed by playing the game, never
 * from here. Deck EDITING (thin / swap) is out of scope — see the hazard deck
 * screen's own blocked remove-grid for the precedent on not shipping a
 * mutation the engine has not opened.
 */

import React, { useMemo } from 'react';
import { Text, View } from 'react-native';

import { DeckLedger } from '@/components/deck/DeckLedger';
import { ScreenBg } from '@/components/ScreenBg';
import { useGameState } from '@/state/GameStoreProvider';
import { selectDeckViewModel } from '@/state/presenters/deck.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export default function DeckScreen() {
    const styles = useStyles();

    // Slim slices + memo, the house pattern (see MemoirScreen):
    // `useGameState(selectDeckViewModel)` would churn `useSyncExternalStore`
    // because the VM is a freshly frozen object on every call.
    //
    // The memo is keyed on the whole `player`, not just the two card arrays
    // the deck is built from, so it recomputes on any character change while
    // this tab is mounted. Measured at 1.7ms for a 45-card / 22-distinct deck
    // (dev, deep-freeze included) — well inside a frame, and narrowing the key
    // would cost an exhaustive-deps suppression. If a profiler ever disagrees,
    // that is the knob, and this is the number it has to beat.
    const player = useGameState((s) => s.player);
    const flags = useGameState((s) => s.flags);
    const vm = useMemo(
        () => selectDeckViewModel({ player, flags } as never),
        [player, flags],
    );

    return (
        <View style={styles.fill}>
            <ScreenBg>
                {vm.empty ? (
                    <View style={styles.emptyPanel} testID="deck-empty">
                        <Text style={styles.emptyText}>{vm.emptyReason}</Text>
                    </View>
                ) : (
                    <DeckLedger vm={vm} />
                )}
            </ScreenBg>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    fill: { flex: 1 },
    emptyPanel: { padding: 18 },
    emptyText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 14, lineHeight: 20, color: AXM.bone },
}));
