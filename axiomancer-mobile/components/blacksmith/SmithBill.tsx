/**
 * SmithBill: the foot of the smith's screen. Everything bought and not yet
 * paid for, one line each, with a cross that takes it back; under it the one
 * way out, a button that pays the bill and leaves in one tap.
 *
 * Inputs: `bill` (the presenter's lines, total and button words), `onUndo`
 * (a line's cross), `onSettle` (the button). Output: the bill and its button.
 * No state and no rule here: what a cross takes back is the engine's.
 *
 * With nothing bought there is no bill, only the button.
 */

import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { cardArtFor } from '@/assets/images/cards';
import { BrassPlate } from '@/components/blacksmith/BrassPlate';
import { SmithDie } from '@/components/blacksmith/SmithDie';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import { Image } from '@/lib/platform/image';
import type { BlacksmithBillLineVM, BlacksmithBillVM } from '@/state/presenters/blacksmith.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

/** The least a finger needs, in points: a line's height and its cross's width. */
const TOUCH = 44;

/** What the line is about, at its left end: the die, the card's painting or the iron. */
function LineMark({ line }: { line: BlacksmithBillLineVM }) {
    const styles = useStyles();
    if (line.color !== null) return <SmithDie color={line.color} size={17} testID={`blacksmith-bill-die-${line.color}`} />;
    if (line.cardId !== null) {
        return <Image accessible={false} source={cardArtFor(line.cardId)} style={styles.cardArt} contentFit="cover" transition={0} />;
    }
    return <ItemGlyph category="equipment" sub="Weapon" itemId={line.pieceId ?? undefined} size={24} />;
}

function BillLine({ line, onUndo }: { line: BlacksmithBillLineVM; onUndo: () => void }) {
    const styles = useStyles();
    const AXM = usePalette();
    return (
        <View style={styles.line} testID={`blacksmith-bill-line-${line.id}`}>
            <View style={styles.what} accessible accessibilityLabel={line.a11yLabel}>
                <View style={styles.mark}><LineMark line={line} /></View>
                <Text style={styles.text}>{line.text}</Text>
                <Text style={styles.cost} testID={`blacksmith-bill-cost-${line.id}`}>{line.cost}</Text>
                <AxmIcon name="action-coin" size={13} color={AXM.sulfur} />
            </View>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={line.undoA11y}
                onPress={onUndo}
                style={({ pressed }) => [styles.undo, pressed && styles.pressed]}
                testID={`blacksmith-undo-${line.id}`}
            >
                <View style={styles.cross}>
                    <Text style={styles.crossText}>✕</Text>
                </View>
            </Pressable>
        </View>
    );
}

export interface SmithBillProps {
    bill: BlacksmithBillVM;
    onUndo: (line: BlacksmithBillLineVM['id']) => void;
    onSettle: () => void;
}

export function SmithBill({ bill, onUndo, onSettle }: SmithBillProps) {
    const styles = useStyles();
    return (
        <View testID="blacksmith-foot">
            {bill.lines.length > 0 && (
                <View style={styles.bill} testID="blacksmith-bill">
                    {bill.lines.map((line) => (
                        <BillLine key={line.id} line={line} onUndo={() => onUndo(line.id)} />
                    ))}
                </View>
            )}
            <BrassPlate
                accessibilityLabel={bill.buttonA11y}
                label={bill.buttonLabel}
                onPress={onSettle}
                testID="blacksmith-settle"
            />
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    bill: {
        borderWidth: 1,
        borderColor: AXM.ash,
        borderRadius: 4,
        backgroundColor: AXM.panelBg,
        paddingLeft: 10,
        marginBottom: 8,
    },
    line: { flexDirection: 'row', alignItems: 'center', minHeight: TOUCH },
    what: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5 },
    mark: { width: 30, alignItems: 'flex-start', justifyContent: 'center' },
    cardArt: { width: 22, height: 30, borderRadius: 2, borderWidth: 1, borderColor: AXM.ash },
    text: {
        flex: 1,
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 14,
        lineHeight: 18,
        color: AXM.parchment,
    },
    cost: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 16, color: AXM.sulfur },
    undo: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
    pressed: { opacity: 0.6 },
    cross: {
        width: 26,
        height: 26,
        borderRadius: 13,
        borderWidth: 1,
        borderColor: AXM.ash,
        alignItems: 'center',
        justifyContent: 'center',
    },
    crossText: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, lineHeight: 16, color: AXM.blood },
}));
