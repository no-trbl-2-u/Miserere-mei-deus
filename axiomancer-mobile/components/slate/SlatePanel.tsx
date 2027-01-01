/**
 * The stone a screen's words sit on.
 *
 * `SlatePanel` is every panel, header, sheet and pop-up (and, with `piece`, the
 * bottom bar or a card's frame). `SlateTag` is a chip: a count, an intent, a
 * small mark and its word. Both set the stone's inks for what is inside.
 */

import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { PaintedPiece } from '@/assets/images/slate';
import { OnSurface } from '@/theme/slate';
import { SlatePiece } from './SlatePiece';
import { SlateText } from './SlateText';
import type { Insets } from './pieces';

/**
 * Inputs: `piece` (default the wide panel), `scale` and `bleed` as `SlatePiece`
 * takes them, `style` for the box (its padding replaces the default, which keeps
 * words off the bevel), `testID`, `accessibilityLabel`.
 */
export function SlatePanel({ piece = 'k1-panel', scale, bleed, style, children, testID, accessibilityLabel }: {
    piece?: PaintedPiece;
    scale?: number;
    bleed?: Partial<Insets>;
    style?: StyleProp<ViewStyle>;
    children?: React.ReactNode;
    testID?: string;
    accessibilityLabel?: string;
}) {
    return (
        <View style={[styles.panel, style]} testID={testID} accessibilityLabel={accessibilityLabel}>
            <SlatePiece piece={piece} scale={scale} bleed={bleed} />
            <OnSurface surface="stone">{children}</OnSurface>
        </View>
    );
}

/** Inputs: `label`, `icon` (a glyph already drawn in the ink `useInks('stone').words`), `style`, `testID`, `accessibilityLabel`. */
export function SlateTag({ label, icon, style, testID, accessibilityLabel }: {
    label?: string;
    icon?: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    testID?: string;
    accessibilityLabel?: string;
}) {
    return (
        <SlatePanel piece="k2-tag" style={[styles.tag, style]} testID={testID} accessibilityLabel={accessibilityLabel}>
            {icon ? <View>{icon}</View> : null}
            {label ? <SlateText role="chip" numberOfLines={1}>{label}</SlateText> : null}
        </SlatePanel>
    );
}

const styles = StyleSheet.create({
    panel: { position: 'relative', paddingHorizontal: 22, paddingTop: 18, paddingBottom: 24 },
    tag: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, alignSelf: 'flex-start',
        minHeight: 34, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 8,
    },
});
