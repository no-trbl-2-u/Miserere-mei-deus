/**
 * The stone a list screen's head stands on: the satchel, the ledger, the deck
 * and the foes. It runs past the screen's edges as the menus' header does;
 * what is written on it is the caller's.
 */

import React from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { SlatePanel } from '@/components/slate';

export function SlateHead({ children, style, testID }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; testID?: string }) {
    return (
        <SlatePanel bleed={{ top: 16, left: 4, right: 4 }} style={[styles.head, style]} testID={testID}>
            {children}
        </SlatePanel>
    );
}

const styles = StyleSheet.create({
    head: { marginHorizontal: 8, marginTop: 4, paddingHorizontal: 26, paddingTop: 12, paddingBottom: 20 },
});
