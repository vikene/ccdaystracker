import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import { Card } from './Card';
import { IconTile, IconTileTint } from './IconTile';

/** Accent variant driving the icon tile tint and progress-bar colour. */
export type StatCardVariant = 'pr' | 'tr';

export interface StatCardProps {
    /** Uppercase label shown top-left. */
    label: string;
    /** Large primary value. */
    value: string | number;
    /** Optional secondary line beneath the value. */
    sublabel?: string;
    /** Optional icon node rendered inside the top-right `IconTile`. */
    icon?: React.ReactNode;
    /** Accent variant: teal (`pr`) or amber (`tr`). Defaults to `pr`. */
    variant?: StatCardVariant;
    /** Optional progress percentage (0–100). Omit to hide the bar. */
    progress?: number;
    /** Extra style overrides merged after the base card style. */
    style?: StyleProp<ViewStyle>;
}

const VARIANT_TINT: Record<StatCardVariant, IconTileTint> = {
    pr: 'accent',
    tr: 'warn',
};

const VARIANT_BAR: Record<StatCardVariant, string> = {
    pr: colors.accent,
    tr: colors.warn,
};

const clampPercent = (value: number): number =>
    Math.max(0, Math.min(100, value));

/**
 * Stat tile: a `Card` with a label + `IconTile` top row, a large value, an
 * optional sublabel and an optional progress bar. Mirrors the `.stat-card`
 * primitive (and its `pr` / `tr` variants) from the mockup.
 */
export function StatCard({
    label,
    value,
    sublabel,
    icon,
    variant = 'pr',
    progress,
    style,
}: StatCardProps): React.JSX.Element {
    return (
        <Card style={[styles.card, style]}>
            <View style={styles.top}>
                <Text style={styles.label}>{label}</Text>
                {icon ? (
                    <IconTile tint={VARIANT_TINT[variant]}>{icon}</IconTile>
                ) : null}
            </View>
            <Text style={styles.value}>{value}</Text>
            {sublabel ? <Text style={styles.sublabel}>{sublabel}</Text> : null}
            {progress !== undefined ? (
                <View style={styles.barbg}>
                    <View
                        style={[
                            styles.bar,
                            {
                                width: `${clampPercent(progress)}%`,
                                backgroundColor: VARIANT_BAR[variant],
                            },
                        ]}
                    />
                </View>
            ) : null}
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: radii.xxl,
    },
    top: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    label: {
        fontSize: typography.sizes.xs,
        fontWeight: typography.weights.bold,
        letterSpacing: 0.8,
        textTransform: 'uppercase',
        color: colors.ink3,
    },
    value: {
        fontSize: typography.sizes['4xl'],
        fontWeight: typography.weights.extrabold,
        color: colors.ink,
        marginTop: spacing.sm,
    },
    sublabel: {
        fontSize: typography.sizes.xs,
        fontWeight: typography.weights.medium,
        color: colors.ink3,
        marginTop: spacing.xs / 2,
    },
    barbg: {
        backgroundColor: colors.track,
        borderRadius: radii.pill,
        height: 5,
        marginTop: spacing.md,
        overflow: 'hidden',
    },
    bar: {
        height: '100%',
        borderRadius: radii.pill,
    },
});

export default StatCard;
