import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, {
    Defs,
    LinearGradient,
    RadialGradient,
    Rect,
    Stop,
} from 'react-native-svg';
import { format, parse } from 'date-fns';
import { colors, radii, shadows, spacing, typography } from '@/theme/tokens';

export interface PaceCardProps {
    /** Average days in Canada per calendar month over the last 12 months. */
    avgDaysPerMonth?: number;
    /** Projected eligibility date; null if already eligible, undefined if unavailable. */
    projectedEligibleDate?: string | null;
    /** Earliest eligible date assuming continuous presence in Canada from today. */
    ifYouStayPutDate?: string | null;
    /** Override for testing already-eligible state regardless of projectedEligibleDate. */
    isEligible?: boolean;
    /** Extra style overrides merged after the base container style. */
    style?: StyleProp<ViewStyle>;
}

/**
 * Format an ISO date string (YYYY-MM-DD or full ISO) to "MMM d, yyyy" (e.g. "Mar 1, 2027").
 */
export const formatPaceDate = (dateStr?: string | null): string => {
    if (!dateStr) {
        return '';
    }
    try {
        const parsed = parse(dateStr, 'yyyy-MM-dd', new Date());
        if (isNaN(parsed.getTime())) {
            const fallback = new Date(dateStr);
            if (!isNaN(fallback.getTime())) {
                return format(fallback, 'MMM d, yyyy');
            }
            return dateStr;
        }
        return format(parsed, 'MMM d, yyyy');
    } catch {
        return dateStr;
    }
};

/**
 * Dark hero pace prediction card: indigo gradient background (#1e1b4b → #4338ca),
 * white typography, 22px border radius, soft radial highlight at bottom-right,
 * and two sub-tiles for monthly average days and the "stay put" forecast.
 *
 * Switches to "You're eligible today" with a success accent if the user has reached eligibility.
 */
export function PaceCard({
    avgDaysPerMonth,
    projectedEligibleDate,
    ifYouStayPutDate,
    isEligible: forceEligible,
    style,
}: PaceCardProps): React.JSX.Element {
    const isEligible = forceEligible ?? projectedEligibleDate === null;
    const formattedStayPut = formatPaceDate(ifYouStayPutDate);
    const avgDaysDisplay =
        avgDaysPerMonth !== undefined ? `${avgDaysPerMonth} days` : '-- days';

    return (
        <View style={[styles.card, style]}>
            <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
                <Defs>
                    <LinearGradient id="paceBg" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0%" stopColor={colors.paceStart} />
                        <Stop offset="100%" stopColor={colors.paceEnd} />
                    </LinearGradient>
                    <RadialGradient
                        id="paceGlow"
                        cx="50%"
                        cy="50%"
                        r="50%"
                        gradientUnits="objectBoundingBox">
                        <Stop offset="0%" stopColor="#ffffff" stopOpacity={0.12} />
                        <Stop offset="60%" stopColor="#ffffff" stopOpacity={0} />
                    </RadialGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#paceBg)" />
                <Rect
                    x="100%"
                    y="100%"
                    width={160}
                    height={160}
                    translateX={-110}
                    translateY={-120}
                    fill="url(#paceGlow)"
                />
            </Svg>

            <Text style={styles.label}>At your current pace</Text>

            {isEligible ? (
                <View style={styles.eligibleRow}>
                    <View style={styles.successBadge}>
                        <Text style={styles.successCheck}>✓</Text>
                    </View>
                    <Text style={styles.eligibleText}>You're eligible today</Text>
                </View>
            ) : projectedEligibleDate ? (
                <Text style={styles.mainLine}>
                    Eligible <Text style={styles.byText}>by</Text>{' '}
                    {formatPaceDate(projectedEligibleDate)}
                </Text>
            ) : (
                <Text style={styles.mainLine}>Forecast unavailable</Text>
            )}

            <View style={styles.subTilesRow}>
                <View style={styles.subTile}>
                    <Text style={styles.subTileKey}>Avg / month</Text>
                    <Text style={styles.subTileValue}>{avgDaysDisplay}</Text>
                </View>
                <View style={styles.subTile}>
                    <Text style={styles.subTileKey}>If you stay put</Text>
                    <Text style={styles.subTileValue}>
                        {formattedStayPut || (isEligible ? 'Eligible' : '--')}
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: radii.pace,
        padding: spacing.xxl,
        position: 'relative',
        overflow: 'hidden',
        ...shadows.shadow2,
    },
    label: {
        fontSize: typography.sizes.xs,
        color: '#ffffff',
        opacity: 0.75,
        textTransform: 'uppercase',
        letterSpacing: 0.88,
        fontWeight: typography.weights.bold,
    },
    mainLine: {
        fontSize: typography.sizes['4xl'],
        fontWeight: typography.weights.extrabold,
        color: '#ffffff',
        marginTop: 4,
    },
    byText: {
        fontSize: typography.sizes.sm,
        opacity: 0.8,
        fontWeight: typography.weights.medium,
    },
    eligibleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 6,
    },
    successBadge: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: colors.success,
        alignItems: 'center',
        justifyContent: 'center',
    },
    successCheck: {
        color: '#ffffff',
        fontSize: 13,
        fontWeight: typography.weights.extrabold,
    },
    eligibleText: {
        fontSize: typography.sizes['4xl'],
        fontWeight: typography.weights.extrabold,
        color: '#ffffff',
    },
    subTilesRow: {
        flexDirection: 'row',
        gap: 14,
        marginTop: 14,
    },
    subTile: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: radii.md,
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    subTileKey: {
        fontSize: 10,
        color: '#ffffff',
        opacity: 0.7,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        fontWeight: typography.weights.bold,
    },
    subTileValue: {
        fontSize: typography.sizes.xl,
        fontWeight: typography.weights.extrabold,
        color: '#ffffff',
        marginTop: 2,
    },
});

export default PaceCard;
