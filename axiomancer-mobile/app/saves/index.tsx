/**
 * The SAVE SLOTS screen — `/saves?mode=new|load` (three save slots).
 *
 * One screen, two modes:
 *   - `new`  — NEW GAME. An empty row BEGINs at once; an occupied row asks
 *              before it is OVERWRITTEN.
 *   - `load` — LOAD GAME. An occupied row offers JOURNEY ON…; empty rows
 *              have no verb.
 * In both modes any non-empty row (including a torn one) offers DELETE
 * SAVE behind a confirmation.
 *
 * The rows come from `selectSaveSlotRows` over the live slot summaries;
 * the verbs are the `useSaveSlots()` actions. After a BEGIN / RESUME the
 * screen replaces itself with the run's active tab (combat if a fight was
 * saved mid-encounter, the map otherwise). A new game's slot pick opens
 * `/character-select`, whose CONFIRM starts the run. A save made before
 * characters reads "Made before characters" and offers DELETE SAVE only.
 */

import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ConfirmSheet } from '@/components/menu/ConfirmSheet';
import { SaveSlotRow } from '@/components/menu/SaveSlotRow';
import { SlateHeader, SlateScreen } from '@/components/menu/SlateMenuParts';
import { ScreenBg } from '@/components/ScreenBg';
import { SectionLabel } from '@/components/SectionLabel';
import { TITLE_ROUTE, leaveScreen } from '@/lib/leave-screen';
import { useLocalSearchParams, useRouter } from '@/lib/platform/router';
import { useGameStore } from '@/state/GameStoreProvider';
import { useSaveSlots, useSaveSlotSummaries } from '@/state/SaveSlotsProvider';
import type { SaveSlotId } from '@/state/persistence/saveSlots';
import {
    SAVE_SLOTS_COPY,
    selectSaveSlotRows,
    type SaveSlotRowVM,
    type SaveSlotsMode,
} from '@/state/presenters/main-menu.engine';
import { entryRoute } from '@/state/run-end';
import { selectActiveTab } from '@/state/presenters/navigation.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useSlateOn } from '@/theme/slate';

/** A pending destructive choice awaiting the sheet's answer. */
type Pending = { kind: 'overwrite' | 'clear'; slot: SaveSlotId } | null;

function readMode(raw: unknown): SaveSlotsMode {
    return raw === 'load' ? 'load' : 'new';
}

export default function SaveSlotsScreen() {
    const AXM = usePalette();
    const styles = useStyles();
    const router = useRouter();
    const store = useGameStore();
    const params = useLocalSearchParams<{ mode?: string }>();
    const mode = readMode(params.mode);
    const summaries = useSaveSlotSummaries();
    const { loadGame, clearSlot } = useSaveSlots();
    const [pending, setPending] = useState<Pending>(null);

    const rows = selectSaveSlotRows(summaries, mode, Date.now());

    /**
     * Begin a new game in `slot`: always through the character select, which
     * starts the run on CONFIRM, so an abandoned select writes nothing to the slot.
     */
    const beginRun = useCallback((slot: SaveSlotId) => {
        router.push(`/character-select?slot=${slot}`);
    }, [router]);

    const onAction = useCallback((row: SaveSlotRowVM) => {
        if (row.action === 'start') {
            beginRun(row.id);
        } else if (row.action === 'overwrite') {
            setPending({ kind: 'overwrite', slot: row.id });
        } else if (row.action === 'load') {
            if (loadGame(row.id)) {
                router.replace(entryRoute(store.getState(), row.id, `/${selectActiveTab(store.getState())}`));
            }
        }
    }, [beginRun, loadGame, router, store]);

    const onClear = useCallback((row: SaveSlotRowVM) => {
        setPending({ kind: 'clear', slot: row.id });
    }, []);

    const onConfirm = useCallback(() => {
        if (pending === null) return;
        const { kind, slot } = pending;
        setPending(null);
        if (kind === 'overwrite') {
            beginRun(slot);
        } else {
            void clearSlot(slot);
        }
    }, [beginRun, clearSlot, pending]);

    const slate = useSlateOn();
    const Screen = slate ? SlateScreen : ScreenBg;
    const title = mode === 'new' ? SAVE_SLOTS_COPY.titleNew : SAVE_SLOTS_COPY.titleLoad;
    const subtitle = mode === 'new' ? SAVE_SLOTS_COPY.subtitleNew : SAVE_SLOTS_COPY.subtitleLoad;

    return (
        <Screen>
            {slate ? (
                <SlateHeader
                    eyebrow={SAVE_SLOTS_COPY.eyebrow}
                    title={title}
                    subtitle={subtitle}
                    closeLabel={SAVE_SLOTS_COPY.back}
                    onClose={() => leaveScreen(router, TITLE_ROUTE)}
                    closeTestID="saves-back"
                />
            ) : (
            <View style={styles.headerRow}>
                <View style={styles.headerText}>
                    <SectionLabel color={AXM.bone}>{SAVE_SLOTS_COPY.eyebrow}</SectionLabel>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.subtitle}>{subtitle}</Text>
                </View>
                <Pressable
                    style={styles.backBtn}
                    onPress={() => leaveScreen(router, TITLE_ROUTE)}
                    accessibilityRole="button"
                    accessibilityLabel={SAVE_SLOTS_COPY.back}
                    testID="saves-back"
                >
                    <Text style={styles.backLabel}>✕</Text>
                </Pressable>
            </View>
            )}

            <View style={styles.list} testID={`saves-${mode}`}>
                {rows.map((row) => (
                    <SaveSlotRow key={row.id} row={row} onAction={onAction} onClear={onClear} />
                ))}
            </View>

            <ConfirmSheet
                visible={pending !== null}
                title={pending?.kind === 'clear' ? SAVE_SLOTS_COPY.clearTitle : SAVE_SLOTS_COPY.overwriteTitle}
                body={pending?.kind === 'clear' ? SAVE_SLOTS_COPY.clearBody : SAVE_SLOTS_COPY.overwriteBody}
                confirmLabel={pending?.kind === 'clear' ? SAVE_SLOTS_COPY.clearConfirm : SAVE_SLOTS_COPY.overwriteConfirm}
                cancelLabel={SAVE_SLOTS_COPY.cancel}
                onConfirm={onConfirm}
                onCancel={() => setPending(null)}
                testID="saves-confirm"
            />
        </Screen>
    );
}

const useStyles = makeStyles((AXM) => ({
    headerRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingTop: 12,
        paddingBottom: 6,
    },
    headerText: { flex: 1 },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 27, color: AXM.sulfur, letterSpacing: TYPE_ROLES.title.letterSpacing, marginTop: 1 },
    subtitle: { fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 14, color: AXM.bone, marginTop: 2 },
    backBtn: {
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: AXM.ash,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AXM.panelBg,
    },
    backLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 19, color: AXM.bone },
    list: { paddingHorizontal: 12, paddingTop: 10, gap: 10 },
}));
