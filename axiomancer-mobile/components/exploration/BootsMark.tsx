import React from 'react';
import { View } from 'react-native';
import type { BootsId } from '@mechanics';
import { BootsPicture } from '@/components/exploration/BootsPicture';
import { usePalette } from '@/theme/runtime';
import { useInks, useSlateOn, useTheme } from '@/theme/slate';

/** The mark's diameter, in the map's own px (it scales with its node). */
export const BOOTS_MARK_SIZE = 30;

/** How far the mark hangs past the corner of the big portrait node. */
const PORTRAIT_OVERHANG = 4;
/** On a small node it hangs further out, so it clears the kind icon inside. */
const NODE_OVERHANG = 15;

/**
 * A pair of boots on the map: its picture on a small disc at the node's
 * foot. `worn` rings it in sulfur beside the figure; a pair standing on a node
 * is ringed in bone.
 */
export function BootsMark({ boots, worn, here, testID }: { boots: BootsId; worn: boolean; here: boolean; testID: string }) {
    const AXM = usePalette();
    const slate = useSlateOn();
    const { stone } = useTheme();
    const ground = useInks('ground');
    const out = -(here ? PORTRAIT_OVERHANG : NODE_OVERHANG);
    return (
        <View
            testID={testID}
            pointerEvents="none"
            style={{
                position: 'absolute',
                // Opposite corners: the node underfoot can carry both.
                ...(worn ? { right: out } : { left: out }),
                bottom: out,
                width: BOOTS_MARK_SIZE,
                height: BOOTS_MARK_SIZE,
                borderRadius: BOOTS_MARK_SIZE / 2,
                borderWidth: 1.5,
                borderColor: slate ? (worn ? ground.words : stone.edge) : worn ? AXM.sulfur : AXM.bone,
                backgroundColor: slate ? stone.bevel : AXM.deepBg,
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1,
            }}
        >
            <BootsPicture boots={boots} size={24} testID={`${testID}-${boots}`} />
        </View>
    );
}
