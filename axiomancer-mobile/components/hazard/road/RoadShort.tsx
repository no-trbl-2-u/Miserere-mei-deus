/**
 * What a road was short of: a step, a lamp or both beside "6 short". The same
 * line stands over him where he stops and under the result panel's verdict.
 *
 * Inputs: `short`, one entry per goal missed; `size`, the lettering's height.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { HazardRoadShortVM } from '@/state/presenters/hazard-road.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';

import { RoadLampIcon, RoadStepIcon } from './RoadPieces';

export function RoadShort({ short, size }: { short: readonly HazardRoadShortVM[]; size: number }) {
    return (
        <View
            accessible
            accessibilityLabel={short.map((s) => s.spoken).join('. ')}
            style={[styles.row, { gap: size * 0.8 }]}
            testID="hazard-road-short"
        >
            {short.map((s) => (
                <View key={s.key} style={[styles.one, { gap: size * 0.2 }]}>
                    {s.pictures.map((p) => (p === 'step'
                        ? <RoadStepIcon key={p} size={size} />
                        : <RoadLampIcon key={p} size={size} />))}
                    <Text style={[styles.text, { fontSize: size, lineHeight: size * 1.3 }]} testID={`hazard-road-short-${s.key}`}>{s.label}</Text>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    one: { flexDirection: 'row', alignItems: 'center' },
    text: { fontFamily: TYPE_ROLES.count.fontFamily, color: HUE.white },
});
