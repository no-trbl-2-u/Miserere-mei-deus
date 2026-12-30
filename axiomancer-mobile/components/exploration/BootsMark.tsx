import React from 'react';
import { View } from 'react-native';
import type { BootsId } from '@mechanics';
import { BootsPicture } from '@/components/exploration/BootsPicture';
import { usePalette } from '@/theme/runtime';

/** The mark's diameter, in the map's own px (it scales with its node). */
export const BOOTS_MARK_SIZE = 30;

/**
 * A pair of boots on the map: its picture on a small disc at the node's
 * foot. `worn` rings it in sulfur beside the figure; a pair standing on a node
 * is ringed in bone.
 */
export function BootsMark({ boots, worn, testID }: { boots: BootsId; worn: boolean; testID: string }) {
    const AXM = usePalette();
    return (
        <View
            testID={testID}
            pointerEvents="none"
            style={{
                position: 'absolute',
                // Opposite corners: the node underfoot can carry both.
                ...(worn ? { right: -4 } : { left: -4 }),
                bottom: -4,
                width: BOOTS_MARK_SIZE,
                height: BOOTS_MARK_SIZE,
                borderRadius: BOOTS_MARK_SIZE / 2,
                borderWidth: 1.5,
                borderColor: worn ? AXM.sulfur : AXM.bone,
                backgroundColor: AXM.deepBg,
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1,
            }}
        >
            <BootsPicture boots={boots} size={24} testID={`${testID}-${boots}`} />
        </View>
    );
}
