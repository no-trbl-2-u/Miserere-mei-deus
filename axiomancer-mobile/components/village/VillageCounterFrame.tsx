/**
 * VillageCounterFrame — the keeper screen every village counter opens onto
 * (the paid rest, the Shop): the counter's name and the purse
 * across the top, the counter's own wares in one scroller, the keeper standing
 * at the foot with their line, and the way back to the hub pinned below.
 *
 * The house shape (`/village`, `/rest`, `/blacksmith`): ONE scroller sized to
 * the space the pinned exit leaves it, the exit outside it, the scroller's top
 * and the exit's bottom clear of the backdrop's vignette frame.
 *
 * Inputs: `title` (the counter's name), `purse` (the purse line), `role` (the
 * keeper), `keeperEyebrow` and `keeperLine` (who speaks, and what), `backLabel`,
 * `onBack`, `testIDPrefix` (every testID here starts with it), `keeperExtra` (an
 * optional control beside the keeper), `foot` (a plate that takes the way back's
 * place at the foot), `page` (which page of the counter is up: a new one opens
 * at its top), `children` (the counter's wares). Output: the screen's element tree.
 */

import React, { useContext } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { keeperPortrait, type KeeperRole } from '@/assets/images/keepers';
import { pinnedFootBottom } from '@/components/combat/encounter/pinned-continue';
import { BrassButton } from '@/components/experience/BrassButton';
import { SCREEN_FRAME_INSET, ScreenBg } from '@/components/ScreenBg';
import { Image } from '@/lib/platform/image';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

/** The counter column's widest extent, in points (the hub's and the main menu's width). */
export const COUNTER_COLUMN_MAX_WIDTH = 520;

/** The keeper's box at the foot of a counter screen, in points. */
export const COUNTER_KEEPER_W = 120;
export const COUNTER_KEEPER_H = 150;

export interface VillageCounterFrameProps {
    title: string;
    purse: string;
    role: KeeperRole;
    keeperEyebrow: string;
    keeperLine: string;
    backLabel: string;
    onBack: () => void;
    testIDPrefix: string;
    /** The way back's testID, written out at the caller so the playtest guides can find it. */
    testIDBack: string;
    /** Beside the keeper, under their line (the Shop's REMOVE A CARD). */
    keeperExtra?: React.ReactNode;
    /** Stands at the foot in place of the way back, while a list waits for its answer (the Shop's card removal). */
    foot?: React.ReactNode;
    /** Names the page the wares show. A change of it starts the scroller at the top. */
    page?: string;
    children: React.ReactNode;
}

export function VillageCounterFrame({
    title, purse, role, keeperEyebrow, keeperLine, backLabel, onBack, testIDPrefix, testIDBack, keeperExtra, foot, page, children,
}: VillageCounterFrameProps) {
    const styles = useStyles();
    // Null with no SafeAreaProvider (tests).
    const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
    return (
        <ScreenBg scrollable={false} art="village">
            <ScrollView
                key={page}
                style={styles.scrollOuter}
                contentContainerStyle={styles.scroll}
                testID={`${testIDPrefix}-scroll`}
            >
                <View style={styles.column} testID={`${testIDPrefix}-column`}>
                    <View style={styles.headRow}>
                        <Text style={styles.title} testID={`${testIDPrefix}-title`}>{title}</Text>
                        <Text style={styles.purse} testID="village-purse">{purse}</Text>
                    </View>
                    <View style={styles.wares}>{children}</View>
                    <View style={styles.keeperRow} testID={`${testIDPrefix}-keeper`}>
                        <View style={styles.keeperBox} pointerEvents="none">
                            <Image
                                source={keeperPortrait(role)}
                                style={styles.keeperImage}
                                contentFit="contain"
                                contentPosition="bottom"
                                transition={0}
                                accessible={false}
                            />
                        </View>
                        <View style={styles.keeperWords}>
                            <Text style={styles.keeperEyebrow}>{keeperEyebrow}</Text>
                            <Text style={styles.keeperLine} testID={`${testIDPrefix}-keeper-line`}>{keeperLine}</Text>
                            {keeperExtra ? <View style={styles.keeperExtra}>{keeperExtra}</View> : null}
                        </View>
                    </View>
                </View>
            </ScrollView>
            <View style={[styles.exitBar, { paddingBottom: pinnedFootBottom(bottomInset, SCREEN_FRAME_INSET) }]} testID={`${testIDPrefix}-exit-bar`}>
                <View style={styles.column}>
                    {foot ?? (
                        <BrassButton
                            label={backLabel}
                            onPress={onBack}
                            align="center"
                            testID={testIDBack}
                        />
                    )}
                </View>
            </View>
        </ScreenBg>
    );
}

const useStyles = makeStyles((AXM) => ({
    scrollOuter: { flex: 1 },
    scroll: { padding: 14, paddingTop: SCREEN_FRAME_INSET, paddingBottom: 16, flexGrow: 1 },
    // The column fills the scroller's height, so the keeper stands at the foot
    // when the wares are short (the paid rest) and below them when long (the Shop).
    column: { width: '100%', maxWidth: COUNTER_COLUMN_MAX_WIDTH, alignSelf: 'center', flexGrow: 1 },
    headRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: 10,
        marginBottom: 8,
    },
    title: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 15,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.parchment,
        flexShrink: 1,
    },
    purse: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.sulfur },
    wares: { flexGrow: 1 },
    keeperRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 16 },
    keeperBox: { width: COUNTER_KEEPER_W, height: COUNTER_KEEPER_H },
    keeperImage: { width: '100%', height: '100%' },
    keeperWords: { flex: 1, paddingBottom: 8 },
    keeperEyebrow: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 11,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.sulfur,
        marginBottom: 2,
    },
    keeperExtra: { marginTop: 10, alignSelf: 'stretch' },
    keeperLine: { fontFamily: TYPE_ROLES.spoken.fontFamily, fontSize: 14, lineHeight: 20, color: AXM.parchment },
    // The pinned exit keeps the page's 14pt gutter; its bottom padding clears the vignette and the phone's bar.
    exitBar: { paddingHorizontal: 14, paddingTop: 8 },
}));
