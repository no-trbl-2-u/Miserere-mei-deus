/**
 * The rest screen's fire: `campfire-05`, 24 frames of 320x320 at 80 ms,
 * looping. The frames are drawn on black, so they sit on the black rest
 * screen with no seam. Reduced motion (the OS switch or the SETTINGS choice)
 * holds frame 00 and runs no timer.
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CAMPFIRE_05_FRAME_MS, CAMPFIRE_05_FRAMES } from '@/assets/images/screens';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Image } from '@/lib/platform/image';
import { useGround, useSlateOn } from '@/theme/slate';

/** The fire's side on screen, in points (the frames are 320 square). */
export const CAMPFIRE_SIZE = 240;

export function CampfireFrames() {
    const reduced = useReducedMotion();
    const [frame, setFrame] = useState(0);
    // The frames are painted on black; screened over a slate ground the black
    // is the ground itself, and only the fire shows.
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

    const picture = (
        <Image
            accessible={false}
            importantForAccessibility="no"
            source={CAMPFIRE_05_FRAMES[frame]}
            style={{ width: CAMPFIRE_SIZE, height: CAMPFIRE_SIZE }}
            contentFit="contain"
            testID={`rest-campfire-frame-${frame}`}
        />
    );
    return (
        <View
            accessible={false}
            style={{ width: CAMPFIRE_SIZE, height: CAMPFIRE_SIZE }}
            testID="rest-campfire"
        >
            {slate ? (
                <>
                    {/* A blend only reaches its own siblings, so the ground lies here, under it. */}
                    <View style={[StyleSheet.absoluteFill, { backgroundColor: ground }]} testID="rest-campfire-ground" />
                    <View style={styles.lift} testID="rest-campfire-lift">{picture}</View>
                </>
            ) : picture}
        </View>
    );
}

const styles = StyleSheet.create({
    lift: { mixBlendMode: 'screen' },
});
