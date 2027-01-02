/**
 * The menus' own slate parts, built from the kit: the screen shell, its header
 * panel with the close stone, a section head, the pop-up panel and one word of
 * a segmented choice.
 *
 * Each is drawn only while the slate switch is on; the menu components keep
 * their old render otherwise. All colour comes from the theme.
 */

import React from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SlateMarker, SlatePanel, SlatePiece, SlateText } from '@/components/slate';
import { OnSurface, useGround, useTheme } from '@/theme/slate';

/** A scrolling screen on the theme's ground; a short page still fills the window. */
export function SlateScreen({ children }: { children: React.ReactNode }) {
    const ground = useGround('other');
    return (
        <SafeAreaView style={[styles.fill, { backgroundColor: ground }]} edges={['top']} testID="slate-screen">
            <ScrollView style={styles.fill} contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
                {children}
                <View style={styles.bottomPad} />
            </ScrollView>
        </SafeAreaView>
    );
}

/** A screen's head: its stone, the words on it and, when `onClose` is given, the ✕ stone. */
export function SlateHeader({ eyebrow, title, subtitle, closeLabel, onClose, closeTestID }: {
    eyebrow: string;
    title: string;
    subtitle?: string;
    closeLabel?: string;
    onClose?: () => void;
    closeTestID?: string;
}) {
    return (
        <View style={styles.header} testID="slate-header">
            <SlatePiece piece="k1-panel" bleed={{ top: 16, left: 4, right: 4 }} />
            <OnSurface surface="stone">
                <View style={styles.headerWords}>
                    <SlateText role="eyebrow" tone="quiet" accessibilityRole="header" accessibilityLabel={`Section: ${eyebrow}`}>{eyebrow}</SlateText>
                    <SlateText role="title" size={27}>{title}</SlateText>
                    {subtitle ? <SlateText role="narration" size={15} tone="quiet">{subtitle}</SlateText> : null}
                </View>
                {onClose ? (
                    <SlateMarker
                        size={44}
                        icon={(ink) => <SlateText role="button" ink={ink}>✕</SlateText>}
                        onPress={onClose}
                        accessibilityLabel={closeLabel}
                        testID={closeTestID}
                    />
                ) : null}
            </OnSurface>
        </View>
    );
}

/** A section's head, straight on the ground. */
export function SlateSection({ label, style }: { label: string; style?: StyleProp<ViewStyle> }) {
    return (
        <View style={[styles.section, style]}>
            <SlateText role="sectionHead" accessibilityRole="header" accessibilityLabel={`Section: ${label}`}>{label}</SlateText>
        </View>
    );
}

/** The stone a pop-up's words sit on. */
export function SlatePopup({ children, style, testID }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; testID?: string }) {
    return <SlatePanel style={[styles.popup, style]} testID={testID}>{children}</SlatePanel>;
}

/**
 * One word of a segmented choice: a gold line under it when it is the one set.
 * Inputs: `label` (shown), `spoken` (read aloud), `selected`, `onPress`, `testID`.
 */
export function SlateChoice({ label, spoken, selected, onPress, testID }: {
    label: string;
    spoken: string;
    selected: boolean;
    onPress: () => void;
    testID: string;
}) {
    const { gold } = useTheme();
    return (
        <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected, checked: selected }}
            accessibilityLabel={spoken}
            onPress={onPress}
            style={({ pressed }) => [styles.choice, pressed && styles.held]}
            testID={testID}
        >
            <View style={[styles.underline, { borderBottomColor: selected ? gold.fill : 'transparent' }]} testID={selected ? `${testID}-gold` : undefined}>
                <SlateText role="button" size={17} tone={selected ? 'words' : 'quiet'}>{label}</SlateText>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    page: { flexGrow: 1 },
    bottomPad: { height: 20 },
    header: {
        position: 'relative', flexDirection: 'row', alignItems: 'flex-start', gap: 10,
        marginHorizontal: 8, marginTop: 4, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 22,
    },
    headerWords: { flex: 1 },
    section: { marginTop: 14, paddingHorizontal: 4 },
    popup: { gap: 10 },
    choice: { minWidth: 56, minHeight: 44, flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
    held: { opacity: 0.75 },
    underline: { borderBottomWidth: 3, paddingBottom: 1 },
});
