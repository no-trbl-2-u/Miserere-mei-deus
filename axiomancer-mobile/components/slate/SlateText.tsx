/**
 * Words in the slate look: a type role, and an ink that fits what they stand on.
 *
 * Inputs: `role` (a `TYPE_ROLES` job), `tone` (which ink; titles, section heads
 * and foe names take the title ink unless told), `size` (points, where the role's
 * own does not fit), and any `Text` prop. `style` is for layout: the ink and the
 * face come from the theme and the role.
 */

import React from 'react';
import { Text, type TextProps } from 'react-native';

import { TYPE_ROLES, type TypeRoleId } from '@/theme/axm';
import { useTextScale } from '@/theme/runtime';
import { useInks } from '@/theme/slate';

const TITLES: readonly TypeRoleId[] = ['title', 'sectionHead', 'foeName'];

export function SlateText({ role = 'rules', tone, size, ink, style, ...rest }: Omit<TextProps, 'role'> & {
    role?: TypeRoleId;
    tone?: 'title' | 'words' | 'quiet';
    size?: number;
    /** A colour the theme gives for this spot alone, such as the ink on gold. */
    ink?: string;
}) {
    const inks = useInks();
    const scale = useTextScale();
    const type = TYPE_ROLES[role];
    const points = (size ?? type.fontSize) * scale;
    return (
        <Text
            {...rest}
            style={[
                {
                    fontFamily: type.fontFamily,
                    fontSize: points,
                    lineHeight: Math.ceil((points * type.lineHeight) / type.fontSize),
                    letterSpacing: type.letterSpacing,
                    color: ink ?? inks[tone ?? (TITLES.includes(role) ? 'title' : 'words')],
                },
                style,
            ]}
        />
    );
}
