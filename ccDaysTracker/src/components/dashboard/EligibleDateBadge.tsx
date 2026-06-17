import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { format, parse } from 'date-fns';
import { colors, radii, typography } from '@/theme/tokens';

export interface EligibleDateBadgeProps {
    /** ISO date string (YYYY-MM-DD) or null if already eligible. */
    eligibleDate?: string | null;
}

/**
 * Format an ISO date string (YYYY-MM-DD) to "MMM d, yyyy" (e.g. "Mar 1, 2027").
 */
export const formatEligibleDate = (dateStr: string): string => {
    try {
        const parsed = parse(dateStr, 'yyyy-MM-dd', new Date());
        return format(parsed, 'MMM d, yyyy');
    } catch {
        return dateStr; // Fallback if parsing fails
    }
};

/**
 * Eligible date badge: shows either a future date (with maple-leaf emoji) or
 * "Eligible today" in success colour. Rendered inside the hero progress card.
 *
 * States:
 * 1. `eligibleDate` is a date string → "🍁 Earliest eligible date | formatted date" (brandInk)
 * 2. `eligibleDate` is null/undefined → "🍁 Eligible today" (success colour)
 */
export function EligibleDateBadge({
    eligibleDate,
}: EligibleDateBadgeProps): React.JSX.Element {
    const isEligibleToday = !eligibleDate;

    return (
        <View
            style={[
                styles.badge,
                isEligibleToday && styles.badgeEligibleToday,
            ]}>
            <Text
                style={[
                    styles.label,
                    isEligibleToday && styles.labelEligibleToday,
                ]}>
                🍁{' '}
                {isEligibleToday
                    ? 'Eligible today'
                    : 'Earliest eligible date'}
            </Text>
            {!isEligibleToday && (
                <Text style={styles.date}>
                    {formatEligibleDate(eligibleDate)}
                </Text>
            )}
            {isEligibleToday && (
                <Text style={[styles.date, styles.dateEligibleToday]}>
                    ✓
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 16,
        paddingHorizontal: 14,
        paddingVertical: 12,
        backgroundColor: colors.brandSoft,
        borderRadius: radii.pill,
    },
    badgeEligibleToday: {
        backgroundColor: colors.brandSoft,
    },
    label: {
        fontSize: typography.sizes.base,
        fontWeight: '600',
        color: colors.brandInk,
        flex: 1,
    },
    labelEligibleToday: {
        color: colors.success,
        fontWeight: '600',
    },
    date: {
        fontSize: typography.sizes.base,
        fontWeight: '800',
        color: colors.brandInk,
    },
    dateEligibleToday: {
        color: colors.success,
        fontWeight: '800',
    },
});
