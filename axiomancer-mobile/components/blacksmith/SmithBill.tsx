/**
 * The smith's bill. Everything bought and not yet paid for, with a cross on
 * each line that takes back the last thing done on it, and under it the one
 * way out: a button that pays the bill and leaves in one tap.
 *
 * `SmithFoot` is the foot of the screen: the bill folded to one row (a small
 * die for each die worked with its count and its cross, the card, the iron,
 * and the sum), then the button. A tap on the sum opens the bill.
 * `SmithBillLines` is the bill opened, one line for each; the screen lays it
 * over the bench, just above the row, so opening it moves nothing.
 *
 * Inputs: `bill` (the presenter's lines, total and words), `open` and
 * `onToggle`, `onUndo` (a cross), `onSettle` (the button). No state and no
 * rule here: what a cross takes back is the engine's.
 */

import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { cardArtFor } from '@/assets/images/cards';
import { BrassPlate } from '@/components/blacksmith/BrassPlate';
import { SmithDie } from '@/components/blacksmith/SmithDie';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import { useSlateInk } from '@/components/people/SlateScene';
import { SlatePanel } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import type { BlacksmithBillLineVM, BlacksmithBillVM } from '@/state/presenters/blacksmith.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useGround } from '@/theme/slate';

/** The least a finger needs, in points: a line's height and its cross's width. */
const TOUCH = 44;

/** What the line is about, at its left end: the die, the card's painting or the iron. */
function LineMark({ line, where }: { line: BlacksmithBillLineVM; where: 'line' | 'row' }) {
    const styles = useStyles();
    const ink = useSlateInk();
    if (line.color !== null) return <SmithDie color={line.color} size={17} testID={`blacksmith-bill-${where}-die-${line.color}`} />;
    if (line.cardId !== null) {
        return <Image accessible={false} source={cardArtFor(line.cardId)} style={[styles.cardArt, ink && styles.clearEdge]} contentFit="cover" transition={0} />;
    }
    return <ItemGlyph category="equipment" sub="Weapon" itemId={line.pieceId ?? undefined} size={24} ink={ink?.stone.words.color} />;
}

function Cross({ small = false }: { small?: boolean }) {
    const styles = useStyles();
    const slate = useSlateInk() !== null;
    const ground = useGround('people');
    // On stone the red cross stands on the dark ground, where it can be seen.
    return (
        <View style={[styles.cross, small && styles.crossSmall, slate && [styles.clearEdge, { backgroundColor: ground }]]}>
            <Text style={[styles.crossText, small && styles.crossTextSmall]}>✕</Text>
        </View>
    );
}

function BillLine({ line, onUndo }: { line: BlacksmithBillLineVM; onUndo: () => void }) {
    const styles = useStyles();
    const AXM = usePalette();
    const ink = useSlateInk();
    return (
        <View style={styles.line} testID={`blacksmith-bill-line-${line.id}`}>
            <View style={styles.what} accessible accessibilityLabel={line.a11yLabel}>
                <View style={styles.mark}><LineMark line={line} where="line" /></View>
                <Text style={[styles.text, ink?.stone.words]}>{line.text}</Text>
                <Text style={[styles.cost, ink?.stone.words]} testID={`blacksmith-bill-cost-${line.id}`}>{line.cost}</Text>
                <AxmIcon name="action-coin" size={13} color={ink?.stone.words.color ?? AXM.sulfur} />
            </View>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={line.undoA11y}
                onPress={onUndo}
                style={({ pressed }) => [styles.undo, pressed && styles.pressed]}
                testID={`blacksmith-undo-${line.id}`}
            >
                <Cross />
            </Pressable>
        </View>
    );
}

/** One line folded: its mark and its count, with the cross on its corner. The whole of it is the cross's touch. */
function FoldedLine({ line, onUndo }: { line: BlacksmithBillLineVM; onUndo: () => void }) {
    const styles = useStyles();
    const ink = useSlateInk();
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${line.a11yLabel}. ${line.undoA11y}`}
            onPress={onUndo}
            style={({ pressed }) => [styles.folded, pressed && styles.pressed]}
            testID={`blacksmith-undo-${line.id}`}
        >
            <LineMark line={line} where="row" />
            {line.count !== '' && <Text style={[styles.count, ink?.stone.words]} testID={`blacksmith-bill-count-${line.id}`}>{line.count}</Text>}
            <View style={styles.badge}><Cross small /></View>
        </Pressable>
    );
}

type OnUndo = (line: BlacksmithBillLineVM['id']) => void;

/** The bill opened: one line for each thing, whole. */
export function SmithBillLines({ bill, onUndo }: { bill: BlacksmithBillVM; onUndo: OnUndo }) {
    const styles = useStyles();
    const slate = useSlateInk() !== null;
    const lines = bill.lines.map((line) => (
        <BillLine key={line.id} line={line} onUndo={() => onUndo(line.id)} />
    ));
    return slate
        ? <SlatePanel style={styles.billStone} testID="blacksmith-bill">{lines}</SlatePanel>
        : <View style={styles.bill} testID="blacksmith-bill">{lines}</View>;
}

export interface SmithFootProps {
    bill: BlacksmithBillVM;
    open: boolean;
    onToggle: () => void;
    onUndo: OnUndo;
    onSettle: () => void;
}

export function SmithFoot({ bill, open, onToggle, onUndo, onSettle }: SmithFootProps) {
    const styles = useStyles();
    const AXM = usePalette();
    const empty = bill.lines.length === 0;
    const ink = useSlateInk();
    const slate = ink !== null;
    const row = (
        <>
                {!open && bill.lines.map((line) => (
                    <FoldedLine key={line.id} line={line} onUndo={() => onUndo(line.id)} />
                ))}
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={open ? bill.foldA11y : bill.openA11y}
                    accessibilityState={{ expanded: open, disabled: empty }}
                    disabled={empty}
                    onPress={onToggle}
                    style={styles.sum}
                    testID="blacksmith-bill-toggle"
                >
                    {!empty && (
                        <>
                            <Text style={[styles.cost, ink?.stone.words]} testID="blacksmith-bill-total">{bill.total}</Text>
                            <AxmIcon name="action-coin" size={14} color={ink?.stone.words.color ?? AXM.sulfur} />
                        </>
                    )}
                    <Text style={[styles.chevron, ink?.stone.words]}>{open ? '⌄' : '⌃'}</Text>
                </Pressable>
        </>
    );
    return (
        <View testID="blacksmith-foot">
            {slate
                ? <SlatePanel style={styles.rowStone} testID="blacksmith-bill-row">{row}</SlatePanel>
                : <View style={styles.row} testID="blacksmith-bill-row">{row}</View>}
            <BrassPlate
                accessibilityLabel={bill.buttonA11y}
                label={bill.buttonLabel}
                onPress={onSettle}
                testID="blacksmith-settle"
                // With nothing bought the one button only walks away.
                slate={empty ? 'no' : 'yes'}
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
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        height: TOUCH + 6,
        borderWidth: 1,
        borderColor: AXM.ash,
        borderRadius: 4,
        backgroundColor: AXM.panelBg,
        marginBottom: 8,
    },
    billStone: { paddingLeft: 14, paddingRight: 4, paddingTop: 10, paddingBottom: 14 },
    rowStone: { flexDirection: 'row', alignItems: 'center', height: TOUCH + 6, paddingHorizontal: 8, paddingTop: 0, paddingBottom: 0, marginBottom: 8 },
    clearEdge: { borderColor: 'transparent' },
    folded: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
    badge: { position: 'absolute', right: 1, top: 0 },
    count: {
        position: 'absolute',
        right: 2,
        bottom: 1,
        fontFamily: TYPE_ROLES.count.fontFamily,
        fontSize: 13,
        lineHeight: 15,
        color: AXM.parchment,
    },
    // What the crosses leave of the row: a tap there opens the bill.
    sum: {
        flex: 1,
        minWidth: TOUCH,
        height: TOUCH,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 4,
        paddingRight: 8,
    },
    chevron: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 16, lineHeight: 20, color: AXM.bone },
    line: { flexDirection: 'row', alignItems: 'center', minHeight: TOUCH },
    what: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5 },
    mark: { width: 30, alignItems: 'flex-start', justifyContent: 'center' },
    cardArt: { width: 22, height: 30, borderRadius: 2, borderWidth: 1, borderColor: AXM.ash },
    text: {
        flex: 1,
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 16,
        lineHeight: 21,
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
    crossSmall: { width: 18, height: 18, borderRadius: 9, backgroundColor: AXM.bg },
    crossTextSmall: { fontSize: 13, lineHeight: 15 },
    crossText: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, lineHeight: 16, color: AXM.blood },
}));
