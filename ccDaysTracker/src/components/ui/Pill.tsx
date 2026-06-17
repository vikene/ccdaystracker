import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import {
    colors,
    radii,
    shadows,
    spacing,
    typography,
} from '@/theme/tokens';

/** Coloured dot semantics for the optional left-side indicator. */
export type PillVariant = 'success' | 'warn' | 'neutral';

export interface PillProps {
    /** Text rendered inside the chip. */
    label: string;
    /** Optional left-side coloured dot. Omit for no dot. */
    variant?: PillVariant;
    /** Extra style overrides merged after the base chip style. */
    style?: StyleProp<ViewStyle>;
}

const DOT_COLORS: Record<PillVariant, string> = {
    success: colors.success,
    warn: colors.warn,
    neutral: colors.ink3,
};

/**
 * Rounded `999`-style chip with an optional left-side coloured dot.
 * Mirrors the `.status-pill` + `.dot` primitives from the mockup.
 */
export function Pill({ label, variant, style }: PillProps): React.JSX.Element {
    return (
        <View style={[styles.pill, style]}>
            {variant ? (
                <View
                    style={[styles.dot, { backgroundColor: DOT_COLORS[variant] }]}
                />
            ) : null}
            <Text style={styles.label}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: spacing.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: radii.pill,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        ...shadows.shadow1,
    },
    dot: {
        width: spacing.sm,
        height: spacing.sm,
        borderRadius: spacing.xs,
    },
    label: {
        fontSize: typography.sizes.xl,
        fontWeight: typography.weights.semibold,
        color: colors.ink2,
    },
});

export default Pill;
