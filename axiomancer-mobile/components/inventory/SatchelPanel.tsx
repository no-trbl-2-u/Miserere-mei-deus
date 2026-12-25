/**
 * The satchel's panel: one open piece, in the grid's place under the window.
 *
 * Top to bottom: the five places of its set, its name and stats, what it does,
 * the worn piece it takes the place of and what that costs, then its button and
 * Discard. The words and the choice of relic come from `selectSatchelPanel`;
 * the change itself is shown by the window above. Presentation only.
 */

import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { BrassButton } from '@/components/experience/BrassButton';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import type { DockRowId } from '@/state/presenters/loadout';
import { DISCARD_LABEL, IN_PLACE_OF, PLACE_WORDS, takesOffA11y } from '@/state/presenters/satchel-panel.copy';
import type { DisplacedChoice, SatchelPanelViewModel, SetPlace } from '@/state/presenters/satchel-panel.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

const PLACE_ART = 40;
const CHOICE_ART = 36;
/** The smallest a button may be to the touch. */
const TOUCH = 44;

export interface SatchelPanelProps {
    vm: SatchelPanelViewModel;
    /** The button: wear, take off or drink, by `vm.action`. */
    onAction: () => void;
    onDiscard: () => void;
    /** The worn relic the player gives up. */
    onGiveUp: (row: DockRowId) => void;
    /** The screen reader's own way out (a two-finger scrub). */
    onClose: () => void;
}

function Place({ place }: { place: SetPlace }) {
    const styles = useStyles();
    const missing = place.state === 'missing';
    return (
        <View
            style={styles.place}
            accessible
            accessibilityLabel={missing ? `${place.sub}, not owned` : `${place.name}, ${PLACE_WORDS[place.state]}`}
            testID={`panel-place-${place.itemId}`}
        >
            {missing ? <View style={styles.ring} /> : (
                <View style={place.state === 'carried' && !place.open && styles.dim}>
                    <ItemGlyph category="equipment" sub={place.sub} itemId={place.itemId} size={PLACE_ART} />
                </View>
            )}
            <Text style={[styles.placeWord, place.open ? styles.gain : place.state === 'worn' && styles.bright]}>
                {PLACE_WORDS[place.state]}
            </Text>
        </View>
    );
}

function Choice({ choice, canChoose, onGiveUp }: {
    choice: DisplacedChoice; canChoose: boolean; onGiveUp: (row: DockRowId) => void;
}) {
    const styles = useStyles();
    const art = (
        <View style={!choice.picked && styles.dim}>
            <ItemGlyph category="equipment" sub={choice.sub} itemId={choice.itemId} size={CHOICE_ART} />
        </View>
    );
    const style = [styles.choice, choice.picked && styles.choicePicked];
    const testID = `panel-choice-${choice.row}`;
    if (!canChoose) {
        return <View style={style} accessible accessibilityLabel={choice.name} testID={testID}>{art}</View>;
    }
    return (
        <TouchableOpacity
            style={style}
            onPress={() => onGiveUp(choice.row)}
            accessibilityRole="button"
            accessibilityLabel={takesOffA11y(choice.name)}
            accessibilityState={{ selected: choice.picked }}
            testID={testID}
        >
            {art}
        </TouchableOpacity>
    );
}

export function SatchelPanel({ vm, onAction, onDiscard, onGiveUp, onClose }: SatchelPanelProps) {
    const styles = useStyles();
    const { signature, inPlaceOf } = vm;
    const losses = vm.losses.length === 0 ? null : (
        <View style={styles.losses} testID="panel-losses">
            {vm.losses.map((line) => <Text key={line} style={styles.loss}>{line}</Text>)}
        </View>
    );
    return (
        <View style={styles.panel} onAccessibilityEscape={onClose} testID="satchel-panel">
            <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
                {vm.set !== null && (
                    <View testID="panel-set">
                        <Text style={styles.heading}>{vm.set.heading}</Text>
                        <View style={styles.places}>
                            {vm.set.places.map((place) => <Place key={place.itemId} place={place} />)}
                        </View>
                    </View>
                )}

                <View style={styles.nameRow}>
                    <Text style={styles.name} accessibilityRole="header" testID="panel-name">{vm.name}</Text>
                    <View>
                        {vm.statLines.map((line) => <Text key={line} style={styles.stat}>{line}</Text>)}
                    </View>
                </View>

                {signature !== null && (
                    <Text style={styles.body} testID="panel-signature">
                        <Text style={styles.signature}>{`${signature.name}, ${signature.cost}◆. `}</Text>
                        {signature.description}
                    </Text>
                )}
                {vm.lines.map((line) => <Text key={line} style={styles.body}>{line}</Text>)}

                {inPlaceOf !== null ? (
                    <View style={styles.swap} testID="panel-in-place-of">
                        <Text style={styles.swapWord}>{IN_PLACE_OF}</Text>
                        {inPlaceOf.map((choice) => (
                            <Choice key={choice.row} choice={choice} canChoose={vm.canChoose} onGiveUp={onGiveUp} />
                        ))}
                        {losses}
                    </View>
                ) : losses}

                {vm.noKeyLines.map((line) => (
                    <Text key={line} style={styles.body} testID="panel-no-key">{line}</Text>
                ))}
            </ScrollView>

            {(vm.action !== null || vm.canDiscard) && (
                <View style={styles.buttons}>
                    {vm.action !== null && (
                        <BrassButton
                            label={vm.action.label}
                            accessibilityLabel={`${vm.action.label} ${vm.name}`}
                            onPress={onAction}
                            align="center"
                            style={styles.action}
                            testID="panel-action"
                        />
                    )}
                    {vm.canDiscard && (
                        <TouchableOpacity
                            style={styles.discard}
                            onPress={onDiscard}
                            accessibilityRole="button"
                            accessibilityLabel={`${DISCARD_LABEL} ${vm.name}`}
                            testID="panel-discard"
                        >
                            <Text style={styles.discardText}>{DISCARD_LABEL}</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    panel: { flex: 1, paddingHorizontal: 16 },
    scroll: { flex: 1 },
    content: { paddingTop: 6, paddingBottom: 8, gap: 6 },
    heading: { ...TYPE_ROLES.eyebrow, color: AXM.bone },
    places: { flexDirection: 'row', marginTop: 4 },
    place: { flex: 1, alignItems: 'center', gap: 2 },
    placeWord: { ...TYPE_ROLES.count, color: AXM.bone },
    ring: {
        width: PLACE_ART,
        height: PLACE_ART,
        borderRadius: PLACE_ART / 2,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: AXM.bone,
    },
    bright: { color: AXM.parchment },
    dim: { opacity: 0.45 },
    nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', columnGap: 10 },
    name: { ...TYPE_ROLES.title, flexShrink: 1, fontSize: 20, lineHeight: 26, color: AXM.parchment },
    stat: { ...TYPE_ROLES.rules, fontSize: 14, lineHeight: 18, textAlign: 'right', color: AXM.heal },
    gain: { color: AXM.heal },
    body: { ...TYPE_ROLES.rules, fontSize: 14, lineHeight: 19, color: AXM.bone },
    signature: { color: AXM.parchment },
    swap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 4 },
    swapWord: { ...TYPE_ROLES.eyebrow, width: 52, color: AXM.bone },
    choice: {
        width: TOUCH,
        height: TOUCH,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    choicePicked: { borderColor: AXM.blood },
    losses: { flexGrow: 1, flexShrink: 1, flexBasis: 110 },
    loss: { ...TYPE_ROLES.rules, fontSize: 13, lineHeight: 18, color: AXM.blood },
    buttons: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
    action: { flex: 3 },
    discard: { flex: 1, minWidth: 88, minHeight: TOUCH, alignItems: 'center', justifyContent: 'center' },
    discardText: { ...TYPE_ROLES.button, color: AXM.blood },
}));
