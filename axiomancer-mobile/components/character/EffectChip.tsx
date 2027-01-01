/**
 * EffectChip: one affliction or blessing on the Character screen, as a small
 * chip with its icon, its name, the turns it has left and its stacks. A tap
 * reads it.
 */

import React from 'react';
import { Text, View } from 'react-native';

import { EffectGlyph } from '@/components/EffectGlyph';
import { ROWS } from '@/components/character/altarpiece';
import { TooltipTarget } from '@/components/tooltip/TooltipTarget';
import type { CharacterEffectRow } from '@/state/presenters/character.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

export function EffectChip({ effect }: { effect: CharacterEffectRow }) {
    const styles = useStyles();
    const AXM = usePalette();
    const edge = effect.tint === 'buff' ? AXM.sulfur : AXM.blood;
    // No timer (0 or less): the chip prints its stacks alone.
    const turns = effect.duration === null ? '∞ ' : effect.duration > 0 ? `${effect.duration}r ` : '';
    return (
        <TooltipTarget
            kind="effect"
            id={effect.effectId}
            accessibilityLabel={`Effect ${effect.name}`}
            accessibilityHint="tap to read description"
            testID={`self-effect-${effect.effectId || effect.name}`}
        >
            <View style={[styles.chip, { borderColor: edge, backgroundColor: effect.tint === 'buff' ? AXM.buff : AXM.debuff }]}>
                <EffectGlyph kind={effect.kind} size={16} color={edge} />
                <Text style={styles.name} numberOfLines={1}>{effect.name}</Text>
                <Text style={styles.meta} numberOfLines={1}>{turns}×{effect.intensity}</Text>
            </View>
        </TooltipTarget>
    );
}

const useStyles = makeStyles((AXM) => ({
    chip: {
        height: ROWS.chips,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderRadius: ROWS.chips / 2,
    },
    name: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 16, lineHeight: 22, color: AXM.parchment },
    meta: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, lineHeight: 18, color: AXM.bone },
}));
