/**
 * The ONE keyword ledger every card detail floats above its card.
 *
 * Combat, the rewards preview, the deck screen and the hazard deck all show a
 * card at detail size; each used to carry its own keyword rows. This is the
 * shared component: hairline-separated rows on the dimmed backdrop, OUTSIDE
 * the card's panel or frame and ahead of it in render order, so a player reads
 * what a keyword means before the card that uses it. The list is capped and
 * scrolls with its bar showing, so a many-keyword card never pushes the card or
 * its buttons off a small phone. A screen whose card can scroll under the list
 * passes the larger `ledgerMaxHeight`, which fits nearly every card whole.
 *
 * Inputs: `keywords` - name, definition and an optional `minor` flag (a rider
 * that is minor right now); `typeTagFor(index)` - the right-aligned type tag
 * for a row (default `KEYWORD`); `maxHeight` - the cap in points; `testID`.
 * Outputs: the ledger, or nothing for an empty list. Renders only; it derives
 * no card text.
 */

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export interface CardKeywordLedgerEntry {
    name: string;
    def: string;
    /** A rider that does little right now; the row dims and says so. */
    minor?: boolean;
}

export interface CardKeywordLedgerProps {
    keywords: readonly CardKeywordLedgerEntry[];
    /** Type tag for the row at `index`; defaults to `KEYWORD` for every row. */
    typeTagFor?: (index: number) => string;
    /** The list's height cap in points; defaults to {@link LEDGER_MAX_HEIGHT}. */
    maxHeight?: number;
    testID?: string;
}

/** Tag colours by tag word. An unknown tag falls back to the bone ink. */
export const KEYWORD_TAG_COLORS: Record<string, string> = {
    DOT: HUE.damageRed,
    CONTROL: HUE.tickPurple,
    GUARD: HUE.guardSteel,
    MERCY: HUE.boonGreen,
    EFFECT: HUE.stoneGrey,
    DICE: HUE.markGold,
};

export const DEFAULT_KEYWORD_TAG = 'KEYWORD';

/** Height cap in points: about two rows, then the ledger scrolls. */
export const LEDGER_MAX_HEIGHT = 112;
/** The share of the window's height the list may take where the card scrolls under it. */
const LEDGER_WINDOW_SHARE = 0.26;

/** The cap for a window of this height, never under {@link LEDGER_MAX_HEIGHT}. */
export function ledgerMaxHeight(windowHeight: number): number {
    return Math.max(LEDGER_MAX_HEIGHT, Math.round(windowHeight * LEDGER_WINDOW_SHARE));
}

export function CardKeywordLedger({ keywords, typeTagFor, maxHeight = LEDGER_MAX_HEIGHT, testID }: CardKeywordLedgerProps) {
    const styles = useStyles();
    if (keywords.length === 0) return null;
    return (
        <View style={styles.ledger} testID={testID ?? 'card-keyword-ledger'}>
            <ScrollView nestedScrollEnabled style={{ maxHeight }} persistentScrollbar testID="card-keyword-scroll">
                {keywords.map((k, i) => {
                    const tag = typeTagFor ? typeTagFor(i) : DEFAULT_KEYWORD_TAG;
                    return (
                        <View key={k.name} style={[styles.row, i > 0 ? styles.rowSep : null]} testID="card-keyword-row">
                            <View style={styles.head}>
                                <Text style={[styles.name, k.minor ? styles.nameMinor : null]}>{k.name}</Text>
                                <Text style={[styles.tag, KEYWORD_TAG_COLORS[tag] ? { color: KEYWORD_TAG_COLORS[tag] } : null]} testID="card-keyword-tag">{tag}</Text>
                            </View>
                            <Text style={styles.def}>{k.def}{k.minor ? ' (minor right now)' : ''}</Text>
                        </View>
                    );
                })}
            </ScrollView>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    ledger: {
        alignSelf: 'stretch',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.12)',
        borderRadius: 6,
        backgroundColor: 'rgba(0,0,0,0.65)',
        overflow: 'hidden',
    },
    row: { alignSelf: 'stretch', paddingHorizontal: 10, paddingVertical: 6 },
    rowSep: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.14)' },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2, gap: 8 },
    name: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 15, letterSpacing: TYPE_ROLES.smallTitle.letterSpacing, color: AXM.sulfur, flexShrink: 1 },
    nameMinor: { color: AXM.ash },
    tag: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, flexShrink: 0, color: AXM.bone },
    def: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.parchment, lineHeight: 18 },
}));
