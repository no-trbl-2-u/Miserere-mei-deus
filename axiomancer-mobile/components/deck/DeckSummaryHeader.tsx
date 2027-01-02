/**
 * The head of the DECK tab: the screen's name, one line of counts, a thin bar
 * of the colour mix; and the heading of each card-type section, which names the
 * two columns of its rows.
 */

import React from 'react';
import { Text, View } from 'react-native';

import { StanceCube } from '@/components/combat/encounter/CombatBoard';
import { DECK_ROW, SLATE_ROWS } from '@/components/deck/deck-columns';
import { SlateHead } from '@/components/deck/SlateHead';
import { useSlateInk } from '@/components/people/SlateScene';
import { STANCE_COLORS } from '@/state/presenters/combat-encounter.engine';
import { NO_DIE_HEAD, WITH_DIE_HEAD, type DeckViewModel } from '@/state/presenters/deck.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

function cardCount(n: number): string {
    return `${n} ${n === 1 ? 'card' : 'cards'}`;
}

export function DeckSummaryHeader({ vm }: { vm: DeckViewModel }) {
    const styles = useStyles();
    const ink = useSlateInk()?.stone;
    const Root = ink ? SlateHead : View;
    const rare = vm.rareCards > 0 ? ` · ${vm.rareCards} rare` : '';
    return (
        <Root style={ink ? undefined : styles.root} testID="deck-summary">
            <Text style={[styles.title, ink?.title]} accessibilityRole="header">The Deck</Text>
            <Text style={[styles.counts, ink?.quiet]}>{`${cardCount(vm.totalCards)} · ${vm.distinctCards} different${rare}`}</Text>
            <View
                style={styles.mix}
                testID="deck-colour-mix"
                accessible
                accessibilityRole="image"
                accessibilityLabel={`Colour mix: ${vm.stanceTally.map((s) => `${s.label.toLowerCase()} ${s.count}`).join(', ')}`}
            >
                {vm.stanceTally.map((s) => (
                    <View key={s.stance} style={{ flex: s.count, backgroundColor: s.color }} />
                ))}
            </View>
        </Root>
    );
}

/** A card-type heading: its name, the two column heads over their columns, its copy count. */
export function DeckGroupHeading({ title, count }: { title: string; count: number }) {
    const styles = useStyles();
    const ink = useSlateInk()?.ground;
    return (
        <View style={[styles.group, ink && styles.slateGroup]} accessibilityRole="header" accessible accessibilityLabel={`${title}, ${cardCount(count)}`}>
            <Text style={[styles.groupText, styles.groupTitle, ink?.title]}>{title}</Text>
            <View style={styles.noDie} testID="deck-head-no-die">
                <Text style={[styles.groupText, styles.noDieText, ink?.quiet]}>{NO_DIE_HEAD}</Text>
            </View>
            <View style={styles.die}>
                <StanceCube color={STANCE_COLORS.any} size={DECK_ROW.die} />
            </View>
            <View style={styles.withDie}>
                <Text style={[styles.groupText, styles.withDieText, ink?.words]}>{WITH_DIE_HEAD}</Text>
                <Text style={[styles.groupCount, ink?.quiet]}>{count}</Text>
            </View>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6 },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 28, lineHeight: 34, color: AXM.parchment },
    counts: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.bone, marginTop: 4 },
    mix: { flexDirection: 'row', height: 3, gap: 2, marginTop: 10 },
    group: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: DECK_ROW.side,
        paddingTop: 14,
        paddingBottom: 6,
    },
    // In step with the rows inside their stone.
    slateGroup: { marginHorizontal: SLATE_ROWS.margin, paddingHorizontal: DECK_ROW.side + SLATE_ROWS.inset },
    groupText: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 16, color: AXM.bone },
    groupTitle: { width: DECK_ROW.thumb + DECK_ROW.gap },
    noDie: { flex: 1 },
    // Set in from its column's edge, so it does not read on from the group's name.
    // On the words, not the column: a padded column is wider than the rows' below.
    noDieText: { marginLeft: 30 },
    die: { marginLeft: DECK_ROW.between, marginRight: DECK_ROW.dieGap },
    withDie: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
    withDieText: { color: AXM.parchment },
    groupCount: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 14, color: AXM.bone },
}));
