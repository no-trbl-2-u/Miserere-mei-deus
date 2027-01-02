/**
 * The rest screen's fire: `campfire-05`, 24 frames of 320x320 at 80 ms,
 * looping. The frames are drawn on black, so they sit on the black rest
 * screen with no seam. Reduced motion (the OS switch or the SETTINGS choice)
 * holds frame 00 and runs no timer.
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { CAMPFIRE_05_FRAME_MS, CAMPFIRE_05_FRAMES } from '@/assets/images/screens';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Image } from '@/lib/platform/image';
import { useGround, useSlateOn } from '@/theme/slate';

/** The fire's side on screen, in points (the frames are 320 square). */
export const CAMPFIRE_SIZE = 240;

export function CampfireFrames() {
    const reduced = useReducedMotion();
    const [frame, setFrame] = useState(0);
    // The frames are painted on black; on a slate ground their edges fade into it.
    const slate = useSlateOn();
    const ground = useGround('people');

    useEffect(() => {
        if (reduced) {
            setFrame(0);
            return undefined;
        }
        const id = setInterval(() => {
            setFrame((f) => (f + 1) % CAMPFIRE_05_FRAMES.length);
        }, CAMPFIRE_05_FRAME_MS);
        return () => clearInterval(id);
    }, [reduced]);

    return (
        <View
            accessible={false}
            style={{ width: CAMPFIRE_SIZE, height: CAMPFIRE_SIZE }}
            testID="rest-campfire"
        >
            <Image
                accessible={false}
                importantForAccessibility="no"
                source={CAMPFIRE_05_FRAMES[frame]}
                style={{ width: CAMPFIRE_SIZE, height: CAMPFIRE_SIZE }}
                contentFit="contain"
                testID={`rest-campfire-frame-${frame}`}
            />
            {slate && (
                // In a View of its own: a bare Svg paints under an absolute sibling on web.
                <View style={StyleSheet.absoluteFill} pointerEvents="none" testID="rest-campfire-edge">
                    <Svg width="100%" height="100%">
                        <Defs>
                            <RadialGradient id="campfireEdge" cx="50%" cy="50%" r="50%">
                                <Stop offset="0.6" stopColor={ground} stopOpacity={0} />
                                <Stop offset="1" stopColor={ground} stopOpacity={1} />
                            </RadialGradient>
                        </Defs>
                        <Rect x="0" y="0" width="100%" height="100%" fill="url(#campfireEdge)" />
                    </Svg>
                </View>
            )}
        </View>
    );
}
