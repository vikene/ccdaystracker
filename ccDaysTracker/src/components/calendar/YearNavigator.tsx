import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export interface YearNavigatorProps {
    year: number;
    minYear: number;
    maxYear: number;
    onYearChange: (year: number) => void;
}

/** Returns the earlier of the PR year and five years ago. */
export function minimumCalendarYear(
    prGrantedOn: string | null | undefined,
    currentYear: number,
): number {
    const fiveYearsAgo = currentYear - 5;
    const match = prGrantedOn?.match(/^(\d{4})-\d{2}-\d{2}$/);
    if (!match) {
        return fiveYearsAgo;
    }
    return Math.min(Number(match[1]), fiveYearsAgo);
}

export function YearNavigator({
    year,
    minYear,
    maxYear,
    onYearChange,
}: YearNavigatorProps): React.JSX.Element {
    const previousDisabled = year <= minYear;
    const nextDisabled = year >= maxYear;

    return (
        <View style={styles.container}>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Show ${year - 1}`}
                disabled={previousDisabled}
                onPress={() => onYearChange(year - 1)}
                style={[styles.pill, previousDisabled && styles.disabled]}>
                <Ionicons name="chevron-back" size={16} color={colors.ink2} />
                <Text style={styles.label}>{year - 1}</Text>
            </Pressable>

            <View style={[styles.pill, styles.activePill]}>
                <Text style={[styles.label, styles.activeLabel]}>{year}</Text>
            </View>

            <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Show ${year + 1}`}
                disabled={nextDisabled}
                onPress={() => onYearChange(year + 1)}
                style={[styles.pill, nextDisabled && styles.disabled]}>
                <Text style={styles.label}>{year + 1}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.ink2} />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    pill: {
        minWidth: 0,
        height: 40,
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xs,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: colors.surface,
    },
    activePill: {
        borderColor: colors.brand,
        backgroundColor: colors.brand,
    },
    disabled: {
        opacity: 0.4,
    },
    label: {
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.bold,
        color: colors.ink2,
    },
    activeLabel: {
        color: colors.surface,
    },
});

export default YearNavigator;