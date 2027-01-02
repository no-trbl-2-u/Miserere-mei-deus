/**
 * The words of the DISCARD choice, over the lifted hand: what to do and the way
 * out. The cards are the board's own hand; this draws none. The hardware back
 * button takes the play back.
 */

import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, BackHandler, Pressable, Text, View } from 'react-native';

import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { DISCARD_PICK_COPY } from '@/state/presenters/combat-encounter.engine';
import { BARE, useFightSlate } from './SlateFightParts';

/** The prompt's height: the title line over the button. */
export const DISCARD_PROMPT_H = 74;
const BACK_H = 44;
/** The button's inset when it stands beside the card. */
export const SIDE_EDGE = 6;

/**
 * Where the button stands beside the card being paid for: the wider of the two gaps, the left one on a tie.
 * `card` and `box` share one origin; `left` is from the box's own edge.
 */
export function besideCard(card: { x: number; width: number }, box: { x: number; width: number }): { left: number; width: number } {
    const before = card.x - box.x;
    const after = box.width - before - card.width;
    return before >= after
        ? { left: SIDE_EDGE, width: before - SIDE_EDGE * 2 }
        : { left: box.width - after + SIDE_EDGE, width: after - SIDE_EDGE * 2 };
}

export function DiscardPrompt({ title, playedName, top, side, onBack }: {
    title: string;
    playedName: string;
    /** From the top of the box it sits in. */
    top: number;
    /** A short screen has no room for the button over the card being paid for:
     *  it goes beside that card, at this place in the same box. Never wider
     *  than that place, so a narrow one wraps its words and leaves the card clear. */
    side: { top: number; left: number; width: number } | null;
    onBack: () => void;
}) {
    const styles = useStyles();
    const slate = useFightSlate();
    useEffect(() => { AccessibilityInfo.announceForAccessibility(`${playedName}. ${title}`); }, [playedName, title]);
    const back = useRef(onBack);
    back.current = onBack;
    useEffect(() => {
        const sub = BackHandler.addEventListener('hardwareBackPress', () => { back.current(); return true; });
        return () => sub.remove();
    }, []);
    return (
        // One view with no box of its own, so the words and the button can stand apart.
        <View style={styles.prompt} pointerEvents="box-none" testID="combat-discard-pick">
            <Text style={[styles.title, { top }, slate && { color: slate.inks.ground.title }]} accessibilityRole="header" testID="combat-discard-title" numberOfLines={1}>{title}</Text>
            <Pressable
                onPress={onBack}
                // On stone the way out is underlined words, in the same place and size.
                style={[styles.back, side ? { left: side.left, width: side.width, minWidth: 0, top: side.top } : { alignSelf: 'center', top: top + DISCARD_PROMPT_H - BACK_H }, slate && BARE]}
                testID="combat-discard-back" accessibilityRole="button" accessibilityLabel={DISCARD_PICK_COPY.back}
            >
                <Text style={[styles.backText, slate && [styles.underline, { color: slate.inks.ground.words }]]}>{DISCARD_PICK_COPY.back}</Text>
            </Pressable>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    prompt: { position: 'absolute', left: 0, right: 0, top: 0 },
    title: { position: 'absolute', left: 0, right: 0, fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 22, lineHeight: 29, color: AXM.parchment, textAlign: 'center' },
    underline: { textDecorationLine: 'underline' },
    back: { position: 'absolute', minHeight: BACK_H, minWidth: 116, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: AXM.bone },
    backText: { textAlign: 'center', fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 19, color: AXM.parchment, letterSpacing: TYPE_ROLES.button.letterSpacing },
}));
