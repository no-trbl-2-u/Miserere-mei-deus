/**
 * What the list under the set row holds: Gear, Phials and Sealed as plain
 * words with their counts, and Stuff while any is held. The picked word is
 * ivory with a rule under it.
 */

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SlateText } from '@/components/slate';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useSlateOn, useTheme } from '@/theme/slate';
import type { InventoryTab, InventoryTabRow } from '@/state/presenters/inventory.engine';

interface InventoryTabsProps {
    tabs: readonly InventoryTabRow[];
    activeTab: InventoryTab;
    onTabPress: (tab: InventoryTab) => void;
}

export function InventoryTabs({ tabs, activeTab, onTabPress }: InventoryTabsProps) {
    const styles = useStyles();
    const slate = useSlateOn();
    const { gold } = useTheme();
    return (
        <View style={styles.tabRow}>
            {tabs.map((t) => {
                const active = activeTab === t.key;
                return (
                    <TouchableOpacity
                        key={t.key}
                        accessibilityRole="button"
                        accessibilityLabel={`${t.label}, ${t.count === 0 ? 'empty' : `${t.count} ${t.count === 1 ? 'item' : 'items'}`}`}
                        accessibilityState={{ selected: active }}
                        onPress={() => onTabPress(t.key)}
                        style={styles.tab}
                        testID={`tab-${t.key}`}
                    >
                        {slate ? (
                            <View style={[styles.words, active && { borderBottomColor: gold.fill }]} testID={active ? `tab-${t.key}-gold` : undefined}>
                                <SlateText role="button" size={18} tone={active ? 'words' : 'quiet'} numberOfLines={1}>{t.label}</SlateText>
                                <SlateText role="count" size={18} tone={active ? 'words' : 'quiet'} numberOfLines={1}>{t.count}</SlateText>
                            </View>
                        ) : (
                            <View style={[styles.words, active && styles.wordsActive]}>
                                <Text numberOfLines={1} style={[styles.text, active && styles.textActive]}>{t.label}</Text>
                                <Text numberOfLines={1} style={[styles.text, styles.count, active && styles.textActive]}>{t.count}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    tabRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, columnGap: 20 },
    tab: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
    words: {
        flexDirection: 'row',
        alignSelf: 'flex-start',
        gap: 4,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    wordsActive: { borderBottomColor: AXM.parchment },
    text: { ...TYPE_ROLES.eyebrow, fontSize: 17, lineHeight: 22, color: AXM.bone },
    // The count face: the small capitals draw a zero as a letter O.
    count: { fontFamily: TYPE_ROLES.count.fontFamily },
    textActive: { color: AXM.parchment },
}));
