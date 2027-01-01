import React from 'react';
import type { BootsId } from '@mechanics';
import { BOOTS_PICTURE_FILES } from '@/assets/images/boots';
import { ActionIcon } from '@/components/ActionIcon';
import { Image } from '@/lib/platform/image';
import { usePalette } from '@/theme/runtime';

interface BootsPictureProps {
    boots: BootsId;
    size: number;
    testID?: string;
}

/**
 * A pair of boots, painted; the penitent's own draw the winged foot. Hidden
 * from the reader, since every place that draws it names the pair in words.
 */
export function BootsPicture({ boots, size, testID }: BootsPictureProps) {
    const AXM = usePalette();
    if (boots === 'own') return <ActionIcon kind="flee" size={Math.round(size * 0.65)} color={AXM.parchment} />;
    return (
        <Image
            source={BOOTS_PICTURE_FILES[boots]}
            style={{ width: size, height: size }}
            contentFit="contain"
            transition={0}
            accessible={false}
            testID={testID}
        />
    );
}
