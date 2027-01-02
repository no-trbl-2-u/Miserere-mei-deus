/**
 * The aftermath line: the one narrative line a fight's end screen shows, fading
 * in once the screen has landed.
 *
 * `useAftermathReveal` owns the fade and its skip. A tap or click anywhere on
 * the screen, or on the line, jumps it to fully shown at once; the touch is
 * only watched, never taken, so a button under the finger still gets its
 * press. Reduced motion draws the line fully shown with no fade.
 *
 * The screen spreads `reveal.tapProps` on its root and hands `reveal.opacity`
 * to `<AftermathLine>`; the words and the fade's timing come from
 * `aftermath-line.engine.ts`.
 */

import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, type StyleProp, type TextStyle } from 'react-native';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { AFTERMATH_FADE } from '@/state/presenters/aftermath-line.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useInks, useSlateOn } from '@/theme/slate';

export interface AftermathReveal {
    /** The line's opacity, 0 to 1. */
    readonly opacity: Animated.Value;
    /** Jump the fade to its end. */
    readonly skip: () => void;
    /** Spread on the screen's root: a touch anywhere skips the fade and still reaches what it landed on. */
    readonly tapProps: { readonly onStartShouldSetResponderCapture: () => boolean };
}

/** `still` draws the line fully shown with no fade, as reduced motion does (the dev previews' shots). */
export function useAftermathReveal(still = false): AftermathReveal {
    const reducedMotion = useReducedMotion();
    const reduced = reducedMotion || still;
    const opacity = useRef(new Animated.Value(reduced ? 1 : 0)).current;

    useEffect(() => {
        if (reduced) {
            opacity.setValue(1);
            return undefined;
        }
        const fade = Animated.timing(opacity, {
            toValue: 1,
            delay: AFTERMATH_FADE.delayMs,
            duration: AFTERMATH_FADE.durationMs,
            useNativeDriver: false,
        });
        fade.start();
        return () => fade.stop();
    }, [opacity, reduced]);

    const skip = useCallback(() => {
        opacity.stopAnimation();
        opacity.setValue(1);
    }, [opacity]);

    const tapProps = useMemo(() => ({
        // Watch the touch, never claim it: false leaves the press to whatever was touched.
        onStartShouldSetResponderCapture: () => {
            skip();
            return false;
        },
    }), [skip]);

    return { opacity, skip, tapProps };
}

export interface AftermathLineProps {
    text: string;
    reveal: AftermathReveal;
    testID: string;
    /** `win` is the parchment line of a foe that fell or was spared; `loss` the bone, italic cause of a defeat. */
    tone?: 'win' | 'loss';
    style?: StyleProp<TextStyle>;
}

export function AftermathLine({ text, reveal, testID, tone = 'win', style }: AftermathLineProps) {
    const styles = useStyles();
    const slate = useSlateOn();
    // The inks of whatever it stands on: the screen's ground, or a stone panel.
    const inks = useInks();
    return (
        <Animated.Text
            style={[styles.line, tone === 'loss' && styles.loss, { opacity: reveal.opacity }, style, slate && { color: tone === 'loss' ? inks.quiet : inks.words }]}
            testID={testID}
            onPress={reveal.skip}
        >
            {text}
        </Animated.Text>
    );
}

const useStyles = makeStyles((AXM) => ({
    line: {
        alignSelf: 'stretch',
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 17,
        lineHeight: 24,
        color: AXM.parchment,
        textAlign: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    loss: { fontStyle: 'italic', fontSize: 16, lineHeight: 22, color: AXM.bone },
}));
