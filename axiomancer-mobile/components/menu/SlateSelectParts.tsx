/**
 * The character select in the slate look: the same rows as the screen's own
 * render, top to bottom (portrait and relic, name, stats, playstyle, CONFIRM,
 * the roster squares), each on a slate part. The picked square stands on the
 * gold marker.
 *
 * Inputs: the screen's view-model, whether CONFIRM may be pressed, and its
 * handlers. Output: the whole screen; no state of its own.
 */

import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { getPlayerPortrait } from '@/assets/images/portraits';
import { FitText } from '@/components/FitText';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import { SlateHeader, SlateScreen } from '@/components/menu/SlateMenuParts';
import { SlateMarker, SlatePanel, SlateText, SlateYes } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import { longestWord } from '@/lib/text-fit';
import { CHARACTER_SELECT_COPY as COPY, type buildCharacterSelectVM, type CharacterSquareVM } from '@/state/presenters/character-select.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { useInks } from '@/theme/slate';

const PAD = 12;
const GAP = 8;
const RELIC_MARK_SIZE = 44;
const RELIC_NAME_SIZE = 19;
const RELIC_NAME_FLOOR = 13;

export function SlateSelect({ vm, canConfirm, onPick, onConfirm, onBack }: {
    vm: ReturnType<typeof buildCharacterSelectVM>;
    canConfirm: boolean;
    onPick: (id: string | null) => void;
    onConfirm: () => void;
    onBack: () => void;
}) {
    const inks = useInks('stone');
    const { width } = useWindowDimensions();
    const columns = Math.max(1, ...vm.rows.map((row) => row.length));
    const side = Math.floor((width - PAD * 2 - GAP * (columns - 1)) / columns);
    const selected = vm.selected;

    const square = (sq: CharacterSquareVM) => {
        const locked = sq.kind === 'locked';
        return (
            <SlateMarker
                key={sq.key}
                size={side}
                gold={sq.selected}
                onPress={() => onPick(locked ? sq.key : sq.characterId ?? null)}
                accessibilityLabel={sq.label}
                selected={sq.selected}
                testID={locked ? `character-select-${sq.key}` : `character-select-square-${sq.characterId}`}
                icon={locked ? (ink) => <SlateText role="title" size={33} ink={ink} testID={`character-select-${sq.key}-icon`}>?</SlateText> : undefined}
            >
                {locked ? null : (
                    <Image
                        accessible={false}
                        importantForAccessibility="no"
                        accessibilityElementsHidden
                        source={getPlayerPortrait(sq.portraitKey).source}
                        style={{ width: side - 16, height: side - 16 }}
                        contentFit="cover"
                        contentPosition="top center"
                        transition={0}
                    />
                )}
            </SlateMarker>
        );
    };

    return (
        <SlateScreen>
            <SlateHeader eyebrow={COPY.eyebrow} title={COPY.title} closeLabel={COPY.back} onClose={onBack} closeTestID="character-select-back" />
            <View style={styles.root}>
                <View style={styles.focal}>
                    <SlatePanel style={styles.portrait} testID="character-select-portrait">
                        {selected !== null ? (
                            <Image
                                source={getPlayerPortrait(selected.portraitKey).source}
                                style={styles.fill}
                                contentFit="contain"
                                contentPosition="top center"
                                transition={0}
                                accessibilityLabel={selected.name}
                            />
                        ) : (
                            <SlateText role="title" size={85}>?</SlateText>
                        )}
                    </SlatePanel>
                    <SlatePanel style={styles.relic} testID="character-select-relic">
                        <SlateText role="eyebrow" tone="quiet">{COPY.relicLabel}</SlateText>
                        {selected !== null ? (
                            <>
                                <ItemGlyph category="equipment" sub="Relic" itemId={selected.relicId} size={RELIC_MARK_SIZE} />
                                <FitText
                                    text={selected.relicName}
                                    fitText={longestWord(selected.relicName)}
                                    style={[styles.relicName, { color: inks.words }]}
                                    nominal={RELIC_NAME_SIZE}
                                    floor={RELIC_NAME_FLOOR}
                                    numberOfLines={3}
                                    testID="character-select-relic-name"
                                />
                            </>
                        ) : (
                            <SlateText role="title" size={52}>?</SlateText>
                        )}
                    </SlatePanel>
                </View>

                {selected !== null ? (
                    <>
                        <SlateText role="title" size={24} style={styles.name} testID="character-select-name">{selected.name}</SlateText>
                        <View style={styles.stats} testID="character-select-stats">
                            {selected.stats.map((stat) => (
                                <SlatePanel key={stat.key} piece="k2-tag" style={styles.stat} testID={`character-select-stat-${stat.key}`}>
                                    <SlateText role="eyebrow">{stat.label}</SlateText>
                                    <SlateText role="count" size={22}>{stat.value}</SlateText>
                                </SlatePanel>
                            ))}
                        </View>
                        <SlateText role="narration" size={15} style={styles.playstyle} testID="character-select-playstyle">{selected.playstyle}</SlateText>
                    </>
                ) : (
                    <View testID="character-select-empty">
                        <SlateText role="title" size={24} style={styles.name}>{COPY.lockedHeadline}</SlateText>
                        {vm.lockedLine !== null && <SlateText role="narration" size={15} style={styles.playstyle}>{vm.lockedLine}</SlateText>}
                    </View>
                )}

                <SlateYes label={COPY.confirm} onPress={onConfirm} disabled={!canConfirm} style={styles.confirm} testID="character-select-confirm" />

                <View style={styles.spacer} />

                <View style={styles.carousel} testID="character-select-carousel">
                    {vm.rows.map((row, r) => (
                        <View key={r} style={styles.carouselRow} testID={`character-select-row-${r}`}>
                            {row.map(square)}
                        </View>
                    ))}
                </View>
            </View>
        </SlateScreen>
    );
}

const styles = StyleSheet.create({
    root: { flexGrow: 1, paddingHorizontal: PAD },
    focal: { flexDirection: 'row', gap: 10, height: 220, marginTop: 6 },
    portrait: { flex: 3, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingTop: 16, paddingBottom: 22 },
    fill: { width: '100%', height: '100%' },
    relic: { flex: 2, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 14, paddingTop: 16, paddingBottom: 22 },
    relicName: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: RELIC_NAME_SIZE, textAlign: 'center' },
    name: { marginTop: 10 },
    stats: { flexDirection: 'row', gap: GAP, marginTop: 8 },
    stat: { flex: 1, alignItems: 'center', paddingHorizontal: 10, paddingTop: 7, paddingBottom: 10 },
    playstyle: { marginTop: 8 },
    confirm: { marginTop: 12 },
    spacer: { flex: 1, minHeight: 8 },
    carousel: { gap: GAP },
    carouselRow: { flexDirection: 'row', gap: GAP },
});
