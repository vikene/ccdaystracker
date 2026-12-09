import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/tokens';

const ITEMS = [
    { label: 'In Canada', color: colors.indigo },
    { label: 'Travel day', color: colors.heatmapTravel },
    { label: 'Outside', color: colors.heatmapOut },
] as const;

export function Legend(): React.JSX.Element {
    return (
        <View style={styles.container}>
            {ITEMS.map(item => (
                <View key={item.label} style={styles.item}>
                    <View style={[styles.swatch, { backgroundColor: item.color }]} />
                    <Text style={styles.label}>{item.label}</Text>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: spacing.xl,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    swatch: {
        width: 12,
        height: 12,
        borderRadius: radii.sm,
        borderWidth: 1,
        borderColor: colors.line,
    },
    label: {
        fontSize: typography.sizes.sm,
        fontWeight: typography.weights.medium,
        color: colors.ink2,
    },
});

export default Legend;