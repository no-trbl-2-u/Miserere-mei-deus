/**
 * Self's own slate parts: the page it stands on and the VITAE line, which takes
 * the height the altarpiece counts for its row.
 */

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ROWS } from '@/components/character/altarpiece';
import { SlateBar, SlateText } from '@/components/slate';
import { useGround } from '@/theme/slate';

/** The scrolling page on the theme's ground, telling how far it is scrolled. */
export function SlateSelfPage({ onScrollY, children }: { onScrollY: (y: number) => void; children: React.ReactNode }) {
    const ground = useGround('other');
    return (
        <SafeAreaView style={[styles.fill, { backgroundColor: ground }]} edges={['top']} testID="self-slate-page">
            <ScrollView
                style={styles.fill}
                showsVerticalScrollIndicator={false}
                onScroll={(e) => onScrollY(e.nativeEvent.contentOffset.y)}
                scrollEventThrottle={16}
            >
                {children}
                <View style={styles.bottomPad} />
            </ScrollView>
        </SafeAreaView>
    );
}

export function SlateVitae({ value, max, width, label }: { value: number; max: number; width: number; label: string }) {
    return (
        <View style={[styles.vitae, { width }]} accessible accessibilityLabel={label} testID="self-vitae">
            <View style={styles.vitaeHeader} testID="self-pool-header-vitae">
                <SlateText role="narration" size={16} tone="quiet" style={styles.gloss} numberOfLines={1}>
                    <SlateText role="eyebrow">VITAE</SlateText>  flesh holds
                </SlateText>
                <SlateText role="count" numberOfLines={1}>
                    {value}<SlateText role="count" tone="quiet"> / {max}</SlateText>
                </SlateText>
            </View>
            <SlateBar kind="player" value={value} max={max} height={14} style={styles.bar} accessibilityLabel={`VITAE ${value} of ${max}`} testID="self-vitae-bar" />
        </View>
    );
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    bottomPad: { height: 20 },
    vitae: { marginTop: ROWS.gap - 4, minHeight: ROWS.vitae },
    vitaeHeader: { minHeight: 22, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    gloss: { flexShrink: 1 },
    bar: { marginTop: 2 },
});
