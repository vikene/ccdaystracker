import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radii, shadows, spacing, typography } from '@/theme/tokens';
import { IconTile, IconTileTint } from '@/components/ui/IconTile';

export interface StatTileProps {
    /** Uppercase label shown at the bottom. */
    label: string;
    /** Numeric count or days, or null/undefined if unavailable. */
    value?: number | null;
    /** Optional unit suffix appended to numeric values (e.g. 'd'). */
    unit?: string;
    /** Icon rendered inside the coloured IconTile. */
    icon: React.ReactNode;
    /** Coloured tint for the IconTile. */
    tint: IconTileTint;
    /** Extra style overrides merged after the base tile style. */
    style?: StyleProp<ViewStyle>;
    /** Optional testID for testing. */
    testID?: string;
}

/**
 * Formats numeric counts with the optional unit (e.g. '214d', '0').
 * Missing values render as an em-dash ('—').
 */
export const formatStatTileValue = (
    value?: number | null,
    unit?: string,
): string => {
    if (value === null || value === undefined) {
        return '—';
    }
    return `${value}${unit ?? ''}`;
};

/**
 * Light stat tile: an icon tile on top, large primary value in the middle,
 * and uppercase label on the bottom. Mirrors `.stat-tile` from the redesign mockup.
 */
export function StatTile({
    label,
    value,
    unit,
    icon,
    tint,
    style,
    testID,
}: StatTileProps): React.JSX.Element {
    return (
        <View style={[styles.tile, style]} testID={testID}>
            <IconTile tint={tint} size={28}>
                {icon}
            </IconTile>
            <Text style={styles.value} numberOfLines={1}>
                {formatStatTileValue(value, unit)}
            </Text>
            <Text style={styles.label} numberOfLines={2}>
                {label}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    tile: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: radii.xl,
        paddingVertical: 12,
        paddingHorizontal: 14,
        ...shadows.shadow1,
    },
    value: {
        fontSize: typography.sizes['2xl'],
        fontWeight: typography.weights.extrabold,
        letterSpacing: -0.2,
        color: colors.ink,
        marginTop: spacing.sm,
    },
    label: {
        fontSize: typography.sizes.xs,
        color: colors.ink3,
        marginTop: 2,
        fontWeight: typography.weights.semibold,
        textTransform: 'uppercase',
        letterSpacing: 0.44,
    },
});

export default StatTile;
