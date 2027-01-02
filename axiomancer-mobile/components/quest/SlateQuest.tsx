/**
 * The quest screen in slate, as the theme picture arranges it: the giver large
 * and cut out on a tall tilted stone, breaking over its edge; the name on a
 * wide tilted slab that covers the giver's feet and runs past both screen
 * edges; and below what they say, one stone with the step's name, its ask and
 * its pay.
 */

import React, { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { giverCutout } from '@/assets/images/givers';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import { SlatePanel, SlatePiece, SlateText } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import type { QuestGiverVM, QuestPayVM, QuestStepVM } from '@/state/presenters/quest.engine';
import { QUEST_PAID_MARK, questShillingsLine, questXpLine } from '@/state/presenters/quest.copy';
import { OnSurface, useInks } from '@/theme/slate';

/** The tall stone's lean, and the name slab's. */
const STAGE_TILT = '-1.5deg';
const SLAB_TILT = '-2.5deg';
/** How far the giver's head stands above the stone's top edge, in points. */
export const HEAD_ROOM = 22;
/** The least the giver's stage may be, in points; it takes what the screen has spare. */
export const STAGE_MIN_HEIGHT = 230;
/** How far the slab rides up over the giver's feet, in points. */
export const SLAB_OVERLAP = 30;

/** The giver standing: its stone behind, the cut figure bottom-aligned in front. */
export function SlateGiverStage({ giver, turnedAway }: { giver: QuestGiverVM; turnedAway: boolean }) {
    const figure = giverCutout(giver.portrait);
    const [box, setBox] = useState({ width: 0, height: 0 });
    const onLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
        setBox(was => (was.width === layout.width && was.height === layout.height ? was : { width: layout.width, height: layout.height }));
    };
    return (
        <View style={styles.stage} onLayout={onLayout} testID={turnedAway ? 'quest-giver-turned-away' : 'quest-giver'}>
            <View style={styles.stone} testID="quest-giver-stone">
                <SlatePiece piece="k1-panel" />
            </View>
            <View style={styles.figureBox} pointerEvents="none">
                <Image
                    source={figure}
                    style={[StyleSheet.absoluteFill, turnedAway && styles.away]}
                    contentFit="contain"
                    contentPosition="bottom"
                    transition={0}
                    accessible
                    accessibilityLabel={giver.name}
                    testID="quest-giver-portrait"
                />
            </View>
        </View>
    );
}

/** The giver's name on its slab. */
export function SlateNameSlab({ name }: { name: string }) {
    return (
        <View style={styles.slab} testID="quest-nameplate">
            <SlatePiece piece="k1-panel" />
            <OnSurface surface="stone">
                <SlateText role="title" size={34} accessibilityRole="header" testID="quest-giver-name">{name}</SlateText>
            </OnSurface>
        </View>
    );
}

export interface SlateQuestPanelProps {
    step: QuestStepVM;
    pay: QuestPayVM | null;
    underway: boolean;
    lit: boolean;
    paid: boolean;
    testID: string;
}

/** The step on one stone: its name and ask on the left, its pay on the right. */
export function SlateQuestPanel({ step, pay, underway, lit, paid, testID }: SlateQuestPanelProps) {
    return (
        <SlatePanel style={styles.panel} testID={testID}>
            <PanelBody step={step} pay={pay} underway={underway} lit={lit} paid={paid} testID={testID} />
        </SlatePanel>
    );
}

// A component of its own, so its inks are the stone's.
function PanelBody({ step, pay, underway, lit, paid, testID }: SlateQuestPanelProps) {
    const ink = useInks();
    return (
        <>
            <View style={styles.words}>
                <View style={styles.nameRow}>
                    <SlateText role="sectionHead" style={styles.name} testID="quest-card-name">{step.name}</SlateText>
                    {underway && (
                        <View style={[styles.mark, { backgroundColor: ink.words }]} accessible accessibilityLabel="Under way" testID="quest-card-underway" />
                    )}
                </View>
                {step.objectives.map(o => (
                    <View key={o.id} style={styles.objective} testID={`${testID}-objective-${o.id}`}>
                        <SlateText role="rules" style={styles.ask}>{o.description}</SlateText>
                        {o.progress !== '' ? (
                            <SlateText role="count" tone={o.done ? 'words' : 'quiet'}>{o.progress}</SlateText>
                        ) : lit && o.done ? (
                            <SlateText role="rules" accessibilityLabel="Done" testID={`${testID}-tick-${o.id}`}>{'✓'}</SlateText>
                        ) : null}
                    </View>
                ))}
            </View>
            {pay && (
                <View style={styles.pay} testID="quest-card-pay">
                    {lit && <View style={[styles.payRule, { backgroundColor: ink.words }]} testID="quest-card-pay-lit" />}
                    {pay.items.map(item => (
                        <View key={item.id} style={styles.item} testID={`quest-card-pay-item-${item.id}`}>
                            <View>
                                <ItemGlyph category={item.category === 'quest-item' ? 'quest' : item.category} sub={item.sub} itemId={item.id} size={44} />
                            </View>
                            <SlateText role="chip" style={styles.centre}>{item.name}</SlateText>
                        </View>
                    ))}
                    {pay.experience > 0 && <SlateText role="mapName" style={styles.centre}>{questXpLine(pay.experience)}</SlateText>}
                    {pay.currency > 0 && <SlateText role="mapName" style={styles.centre}>{questShillingsLine(pay.currency)}</SlateText>}
                    {paid && <SlateText role="eyebrow" style={styles.centre} testID="quest-card-paid">{QUEST_PAID_MARK}</SlateText>}
                </View>
            )}
        </>
    );
}

const styles = StyleSheet.create({
    stage: { flexGrow: 1, minHeight: STAGE_MIN_HEIGHT },
    stone: { position: 'absolute', left: 12, right: 12, top: HEAD_ROOM, bottom: 0, transform: [{ rotate: STAGE_TILT }] },
    // The figure's box runs past the stone on every side it can.
    figureBox: { position: 'absolute', left: 0, right: 0, top: 0, bottom: SLAB_OVERLAP / 2 },
    away: { opacity: 0.35 },
    // Wider than the screen, so both ends hang off it; drawn after the stage, over the feet.
    slab: {
        marginTop: -SLAB_OVERLAP, marginHorizontal: -26, paddingLeft: 48, paddingRight: 40, paddingTop: 14, paddingBottom: 20,
        transform: [{ rotate: SLAB_TILT }], zIndex: 1,
    },
    panel: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 22 },
    words: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center' },
    name: { flexShrink: 1 },
    mark: { width: 9, height: 9, borderRadius: 5, marginLeft: 8 },
    objective: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, marginTop: 4 },
    ask: { flex: 1 },
    pay: { width: 92, alignItems: 'center', gap: 6, paddingTop: 2 },
    payRule: { alignSelf: 'stretch', height: 2 },
    item: { alignItems: 'center', gap: 2 },
    centre: { textAlign: 'center' },
});
