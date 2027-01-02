/**
 * One play line of an opened deck card, on the dark ground: its shorthand
 * label, then the printed text. Lines arrive as `DeckLineVM`s (ordered runs);
 * this component assembles no card text. Keyword runs are pressable spans: tap
 * for the gloss, hold to pin it. A keyword that is minor right now is dimmed.
 */

import React, { useRef } from 'react';
import { Text, View } from 'react-native';

import { useSlateInk } from '@/components/people/SlateScene';
import { useTooltip } from '@/hooks/useTooltip';
import type { DeckLineVM, DeckRunVM } from '@/state/presenters/deck.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export function DeckPlayLine({ line, index }: { line: DeckLineVM; index: number }) {
    const styles = useStyles();
    // A nested Text cannot be measured reliably on native, so the gloss is
    // anchored to the line's own block.
    const anchorRef = useRef<View | null>(null);
    const ink = useSlateInk()?.stone;
    return (
        <View ref={anchorRef} testID={`deck-line-${index}`}>
            <Text style={[styles.lineText, ink?.words]}>
                {line.runs.map((run, i) => (
                    <RunText key={i} run={run} anchorRef={anchorRef} />
                ))}
            </Text>
        </View>
    );
}

/**
 * One run, in order. A keyword run is a nested Text: a tap shows its gloss over
 * the line, a hold pins it.
 */
function RunText({ run, anchorRef }: { run: DeckRunVM; anchorRef: React.RefObject<View | null> }) {
    const styles = useStyles();
    const tooltip = useTooltip();
    const ink = useSlateInk()?.stone;
    if (run.kind === 'text') return <Text>{run.text}</Text>;
    if (run.kind === 'label') return <Text style={[styles.lineLabel, ink?.quiet]}>{run.text}</Text>;
    const show = (pinned: boolean) =>
        tooltip.show({ kind: 'card-keyword', id: run.keyword, anchorRef, pinned });
    return (
        <Text
            style={[styles.keyword, run.minor ? styles.keywordMinor : null, ink && (run.minor ? ink.quiet : ink.words)]}
            onPress={() => show(false)}
            onLongPress={() => show(true)}
            accessibilityRole="link"
            accessibilityLabel={run.word}
            accessibilityHint={run.minor ? `${run.gloss} (minor right now)` : run.gloss}
            testID={`deck-keyword-${run.keyword}`}
        >
            {run.word}
        </Text>
    );
}

const useStyles = makeStyles((AXM) => ({
    lineLabel: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 16, color: AXM.bone },
    lineText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 17, lineHeight: 22, color: AXM.parchment },
    keyword: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 17,
        lineHeight: 22,
        color: AXM.parchment,
        textDecorationLine: 'underline',
    },
    keywordMinor: { color: AXM.bone },
}));
