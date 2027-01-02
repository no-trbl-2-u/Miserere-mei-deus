import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from '@/lib/platform/router';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useGameState } from '@/state/GameStoreProvider';
import { selectQuestTrackerVM } from '@/state/presenters/quest-tracker.engine';
import { trackerMoreLine } from '@/state/presenters/quest.copy';
import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { lookOf } from '@/components/experience/looks';
import { ErrandEye, EYE_RISE } from '@/components/exploration/ErrandEye';
import { EyeAura } from '@/components/exploration/EyeAura';
import { VELLUM_INK, INK_SOFT, VELLUM_OXBLOOD, overlay } from '@/components/exploration/wildsInk';
import { SlateTrackerCard } from '@/components/exploration/SlateMapParts';
import { useSlateOn } from '@/theme/slate';

/**
 * The exploration screen's quest tracker (phase MQ1c): each active quest's
 * name and its next unmet objective (two lines) with its count, three rows then `+n more`.
 * Tapping it opens the memoir's quest list. Draws nothing for an empty log.
 * Reads the log through `selectQuestTrackerVM`; decides no rule.
 *
 * It sits at the FOOT of the exploration screen (T, 2026-11-02), in the slot
 * the map's flavour line used to hold, so `fallback` is what that slot shows
 * for a pilgrim with no active quest.
 *
 * `eye` puts the errand's eye on the card's top right corner; the screen passes
 * it while the first errand has a place on this map, and owns what it lights.
 */
export function QuestTracker({ fallback = null, eye = null }: { fallback?: React.ReactNode; eye?: TrackerEye | null } = {}) {
    const quests = useGameState((s) => s.quests);
    const vm = React.useMemo(() => selectQuestTrackerVM({ quests }), [quests]);
    if (vm.rows.length === 0) return <>{fallback}</>;
    return <QuestTrackerBody vm={vm} eye={eye} />;
}

/** The eye as the tracker draws it: whether its lamps burn, its aura, and its touch. */
export interface TrackerEye {
    lit: boolean;
    /** The player has waited: the eye wears its aura. */
    glowing: boolean;
    /** Reduced motion: the aura is a steady ring. */
    still: boolean;
    onPress: () => void;
}

function QuestTrackerBody({ vm, eye }: { vm: ReturnType<typeof selectQuestTrackerVM>; eye: TrackerEye | null }) {
    const base = useStyles();
    const inked = useVellumStyles();
    // W-04: vellum and ink. `normal` keeps today's tracker.
    const vellum = lookOf('W-04') === 'vellum';
    const styles = vellum ? overlay(base, inked) : base;
    const router = useRouter();
    const slate = useSlateOn();
    const card = slate ? (
        <SlateTrackerCard vm={vm} onPress={() => router.push('/(tabs)/memoir')} underEye={eye !== null} />
    ) : (
        <Pressable
            onPress={() => router.push('/(tabs)/memoir')}
            accessibilityRole="button"
            accessibilityLabel="Open the quest list"
            testID="quest-tracker"
            style={styles.box}
        >
            {vellum && <KitBackdrop piece="quest-row-vellum" />}
            {vm.rows.map((row, i) => (
                <View key={row.id} style={[styles.row, eye !== null && i === 0 && styles.rowUnderEye]} testID={`quest-tracker-row-${row.id}`}>
                    <View style={styles.text}>
                        <Text style={[styles.name, eye !== null && i === 0 && styles.nameBesideEye]} numberOfLines={1}>{row.name}</Text>
                        <Text style={styles.objective} numberOfLines={2} testID="quest-tracker-objective">{row.objective}</Text>
                    </View>
                    {row.progress.length > 0 && <Text style={styles.progress} testID="quest-tracker-count">{row.progress}</Text>}
                </View>
            ))}
            {vm.more > 0 && <Text style={styles.more} testID="quest-tracker-more">{trackerMoreLine(vm.more)}</Text>}
        </Pressable>
    );
    if (eye === null) return card;
    // The eye stands over the card's edge inside this holder, not outside it: a
    // touch outside a parent's bounds is lost on Android. The holder lets the
    // map take every touch beside the eye.
    return (
        <View style={styles.withEye} pointerEvents="box-none">
            {card}
            <View style={styles.eye}>
                {eye.glowing && <EyeAura still={eye.still} />}
                <ErrandEye lit={eye.lit} onPress={eye.onPress} />
            </View>
        </View>
    );
}

/**
 * The vellum look over today's styles. The padding keeps the writing inside
 * the piece's ruled frame, clear of its corner flourishes. Ink and oxblood
 * only (wildsInk.ts): no gold or amber on the parchment.
 */
const useVellumStyles = makeStyles(() => ({
    box: {
        marginHorizontal: 8,
        marginBottom: 8,
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderWidth: 0,
        backgroundColor: 'transparent',
    },
    name: { color: VELLUM_INK },
    objective: { color: INK_SOFT },
    progress: { color: VELLUM_OXBLOOD },
    more: { color: INK_SOFT },
}));

const useStyles = makeStyles((AXM) => ({
    box: {
        marginHorizontal: 10,
        marginBottom: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: AXM.ash,
        backgroundColor: AXM.panelBg,
    },
    withEye: { paddingTop: EYE_RISE },
    eye: { position: 'absolute', top: 0, right: 28 },
    // The first row sits under the eye: its name stops short of it, and its
    // count drops to the errand's last line.
    rowUnderEye: { alignItems: 'flex-end' },
    nameBesideEye: { paddingRight: 40 },
    row: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginTop: 3 },
    text: { flex: 1 },
    name: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 16, color: AXM.parchment },
    objective: { fontFamily: TYPE_ROLES.entry.fontFamily, fontSize: 13, color: AXM.bone },
    progress: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.parchment },
    more: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.bone, marginTop: 3 },
}));
