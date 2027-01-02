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
import { SlateScene } from '@/components/people/SlateScene';
import { SlatePanel, SlateText } from '@/components/slate';
import { useGameState } from '@/state/GameStoreProvider';
import { selectDeckViewModel } from '@/state/presenters/deck.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useSlateOn } from '@/theme/slate';

export default function DeckScreen() {
    const styles = useStyles();
    const slate = useSlateOn();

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

    const empty = slate ? (
        <SlatePanel style={styles.slateEmpty} testID="deck-empty">
            <SlateText role="rules">{vm.emptyReason}</SlateText>
        </SlatePanel>
    ) : (
        <View style={styles.emptyPanel} testID="deck-empty">
            <Text style={styles.emptyText}>{vm.emptyReason}</Text>
        </View>
    );
    const page = vm.empty ? empty : <DeckLedger vm={vm} />;

    return (
        <View style={styles.fill}>
            {slate ? <SlateScene screen="other" scrollable>{page}</SlateScene> : <ScreenBg>{page}</ScreenBg>}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    fill: { flex: 1 },
    emptyPanel: { padding: 18 },
    slateEmpty: { margin: 8 },
    emptyText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, lineHeight: 23, color: AXM.bone },
}));
