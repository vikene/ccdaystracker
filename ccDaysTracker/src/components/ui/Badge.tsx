import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radii, spacing, tints, typography } from '@/theme/tokens';

/** Badge colour variants matching `.badge.pr/.tr/.open` from the mockup, plus `neutral`. */
export type BadgeVariant = 'pr' | 'tr' | 'open' | 'neutral';

export interface BadgeProps {
    /** Short label rendered inside the badge. */
    label: string;
    /** Colour variant: teal (`pr`), amber (`tr`), indigo (`open`), or muted gray (`neutral`). */
    variant: BadgeVariant;
    /** Extra style overrides merged after the base badge style. */
    style?: StyleProp<ViewStyle>;
}

const VARIANT_STYLES: Record<
    BadgeVariant,
    { backgroundColor: string; color: string }
> = {
    pr: { backgroundColor: tints.accent, color: colors.accent },
    tr: { backgroundColor: tints.warn, color: colors.warn },
    open: { backgroundColor: tints.indigo, color: colors.indigo },
    neutral: { backgroundColor: colors.surface2, color: colors.ink3 },
};

/**
 * Small rounded-`999` status badge. Mirrors the `.badge` primitive and its
 * `pr` / `tr` / `open` variants from the mockup.
 */
export function Badge({ label, variant, style }: BadgeProps): React.JSX.Element {
    const variantStyle = VARIANT_STYLES[variant];
    return (
        <View
            style={[
                styles.badge,
                { backgroundColor: variantStyle.backgroundColor },
                style,
            ]}>
            <Text style={[styles.label, { color: variantStyle.color }]}>
                {label}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        alignSelf: 'flex-start',
        borderRadius: radii.pill,
        paddingVertical: spacing.xs / 2,
        paddingHorizontal: spacing.sm,
    },
    label: {
        fontSize: typography.sizes.xs,
        fontWeight: typography.weights.bold,
        letterSpacing: 0.4,
    },
});

export default Badge;
