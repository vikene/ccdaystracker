import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, {
    Defs,
    LinearGradient,
    RadialGradient,
    Rect,
    Stop,
} from 'react-native-svg';
import { colors, radii, typography } from '@/theme/tokens';
import { ProgressRing } from './ProgressRing';
import { EligibleDateBadge } from './EligibleDateBadge';

export interface HeroProgressCardProps {
    /** Total credited days shown in the ring centre. */
    totalCredited: number;
    /** Required days target. */
    required: number;
    /** Days remaining shown in the side column. */
    daysRemaining: number;
    /** Progress percentage (0–100) shown in the side column. */
    progressPct: number;
    /** Animate the ring fill from zero on mount / refresh. Defaults to `true`. */
    animated?: boolean;
    /** ISO date string of earliest eligible date, or null if already eligible. */
    earliestEligibleDate?: string | null;
    /** Optional content rendered below the ring row (e.g. eligible date badge). */
    children?: React.ReactNode;
    /** Extra style overrides merged after the base card style. */
    style?: StyleProp<ViewStyle>;
}

const formatNumber = (value: number): string =>
    value.toLocaleString('en-US', { maximumFractionDigits: 1 });

/**
 * Hero progress card: wraps a `ProgressRing` and a side column (days
 * remaining + progress %) over a soft gradient surface with a red glow blob
 * in the top-right corner. Mirrors the `.hero` primitive from the redesign
 * mockup.
 */
export function HeroProgressCard({
    totalCredited,
    required,
    daysRemaining,
    progressPct,
    animated = true,
    earliestEligibleDate,
    children,
    style,
}: HeroProgressCardProps): React.JSX.Element {
    return (
        <View style={[styles.card, style]}>
            <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
                <Defs>
                    <LinearGradient id="heroBg" x1="0" y1="0" x2="0.5" y2="1">
                        <Stop offset="0%" stopColor="#ffffff" />
                        <Stop offset="100%" stopColor="#fafbff" />
                    </LinearGradient>
                    <RadialGradient
                        id="heroGlow"
                        cx="50%"
                        cy="50%"
                        r="50%"
                        gradientUnits="objectBoundingBox">
                        <Stop offset="0%" stopColor="#d8232a" stopOpacity={0.08} />
                        <Stop offset="60%" stopColor="#d8232a" stopOpacity={0} />
                    </RadialGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#heroBg)" />
                <Rect
                    x="100%"
                    y={-50}
                    width={180}
                    height={180}
                    translateX={-130}
                    fill="url(#heroGlow)"
                />
            </Svg>
            <View style={styles.ringRow}>
                <ProgressRing
                    value={totalCredited}
                    total={required}
                    animated={animated}
                />
                <View style={styles.side}>
                    <Text style={styles.label}>Days remaining</Text>
                    <Text style={styles.value}>
                        {formatNumber(daysRemaining)} <Text style={styles.unit}>days</Text>
                    </Text>
                    <Text style={styles.label}>Progress</Text>
                    <Text style={styles.value}>
                        {Math.round(progressPct)}% <Text style={styles.unit}>complete</Text>
                    </Text>
                </View>
            </View>
            {earliestEligibleDate !== undefined && (
                <EligibleDateBadge eligibleDate={earliestEligibleDate} />
            )}
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: radii.pill,
        paddingTop: 22,
        paddingHorizontal: 20,
        paddingBottom: 18,
        overflow: 'hidden',
    },
    ringRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 18,
    },
    side: {
        flex: 1,
        paddingLeft: 10,
    },
    label: {
        fontSize: typography.sizes.lg,
        fontWeight: typography.weights.bold,
        letterSpacing: 0.88,
        textTransform: 'uppercase',
        color: colors.ink3,
    },
    value: {
        fontSize: 20,
        fontWeight: typography.weights.bold,
        color: colors.ink,
        marginTop: 4,
        marginBottom: 12,
    },
    unit: {
        fontSize: typography.sizes.sm,
        fontWeight: typography.weights.medium,
        color: colors.ink2,
    },
});

export default HeroProgressCard;
