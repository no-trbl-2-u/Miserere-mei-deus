/**
 * The Hazard board's mana dice tray (ready/hex counts and the draggable dice)
 * and the SCRAP bin the hand cards are dropped on. Extracted from
 * `HazardBoard` with no change.
 */

import React from 'react';
import { Text, View } from 'react-native';

import type { HazardViewModel } from '@/state/presenters/hazard.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

import { SlateMarker } from '@/components/slate';

import { TrayDie } from './HazardControls';
import { useHazardSlate } from './slate';
import { TrashGlyph } from './glyphs';
import { HZ } from './palette';
import type { DragController } from './hazardDrop';

export function HazardTray({ vm, drag }: { vm: HazardViewModel; drag: DragController }) {
    const AXM = usePalette();
    const styles = useStyles();
    const sl = useHazardSlate();
    const words = sl.on ? { color: sl.ground.words } : null;
    return (
        <View style={[styles.tray, sl.on && styles.bare]}>
            <View style={styles.trayHead}>
                <Text style={[styles.trayLabel, words]}>⬡ MANA DICE — DRAG ONTO A MATCHING CARD</Text>
                <Text style={styles.trayCount}>
                    <Text style={{ color: vm.diceReady > 0 ? (sl.on ? sl.read(HZ.acid, 'ground') : HZ.acid) : sl.on ? sl.ground.quiet : AXM.bone }}>{vm.diceReady} READY</Text>
                    {vm.hexCount > 0 && <Text style={{ color: sl.on ? sl.read(HZ.purple, 'ground') : HZ.purple }}> · {vm.hexCount} ✕</Text>}
                </Text>
            </View>
            <View style={styles.trayDice} testID="hazard-dice-tray">
                {vm.dice.map((die) => (
                    <TrayDie
                        key={die.id}
                        die={die}
                        drag={drag}
                        ghosted={drag.active?.type === 'die' && drag.active.dieId === die.id}
                    />
                ))}
            </View>
        </View>
    );
}

/** The trash bin: drag a hand card here to scrap it for its SALVAGE. The
 *  parent owns the measured ref. */
export function HazardTrashBin({
    binRef,
    dragging,
}: {
    binRef: React.Ref<View>;
    /** True while a card (not a die) is mid-drag. */
    dragging: boolean;
}) {
    const AXM = usePalette();
    const styles = useStyles();
    const sl = useHazardSlate();
    if (sl.on) {
        const marker = sl.theme.markers.plain;
        const ink = dragging ? sl.read(AXM.blood, 'stone', 3) : marker.ink;
        return (
            <View
                ref={binRef}
                style={[styles.trashBin, styles.bare]}
                testID="hazard-trash"
                accessible
                accessibilityLabel="Trash bin. Drag a card here to discard it for its salvage benefit."
            >
                <SlateMarker size={66} testID="hazard-trash-stone">
                    <View style={{ alignItems: 'center' }}>
                        <TrashGlyph size={22} color={ink} />
                        <Text style={[styles.trashLabel, { color: ink }]}>SCRAP</Text>
                    </View>
                </SlateMarker>
            </View>
        );
    }
    return (
        <View
            ref={binRef}
            style={[
                styles.trashBin,
                dragging ? { borderColor: AXM.blood, backgroundColor: AXM.bloodSubtle, borderStyle: 'solid' } : null,
            ]}
            testID="hazard-trash"
            accessible
            accessibilityLabel="Trash bin. Drag a card here to discard it for its salvage benefit."
        >
            <TrashGlyph size={22} color={dragging ? AXM.blood : AXM.bone} />
            <Text style={[styles.trashLabel, dragging ? { color: AXM.blood } : null]}>SCRAP</Text>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    bare: { backgroundColor: 'transparent', borderColor: 'transparent' },
    tray: { paddingHorizontal: 12, paddingTop: 5, paddingBottom: 4, backgroundColor: 'rgba(0,0,0,0.35)' },
    trayHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 },
    trayLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone, lineHeight: 16 },
    trayCount: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, lineHeight: 16 },
    trayDice: { flexDirection: 'row', gap: 14, justifyContent: 'center', alignItems: 'flex-end', minHeight: 64 },
    trashBin: {
        position: 'absolute',
        left: 8,
        bottom: 10,
        zIndex: 40,
        width: 66,
        height: 66,
        borderRadius: 33,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: AXM.ash,
        backgroundColor: 'rgba(0,0,0,0.4)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    trashLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone, marginTop: 1 },
}));
