import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import { Card } from '@/components/ui/Card';

export interface RollingWindowConfig {
    windowStartYear: number;
    midYear: number;
    todayYear: number;
    windowStartPct: number;
    todayPct: number;
    midYearPct: number;
}

/**
 * Calculates window years and horizontal percentages across the timeline.
 * Clamps window to the active 5-year span ending today and positions the
 * today marker exactly at the right edge of the window box.
 */
export function calculateRollingWindow(
    prGrantedOn?: string | null,
    today: Date = new Date(),
): RollingWindowConfig {
    const todayYear = today.getFullYear();
    const windowStartYear = todayYear - 5;
    const windowStartPct = 18;
    const todayPct = 80;

    let midYear: number;
    const prMatch = prGrantedOn?.match(/^(\d{4})-\d{2}-\d{2}$/);
    const prYear = prMatch ? parseInt(prMatch[1], 10) : null;

    if (prYear && prYear > windowStartYear && prYear < todayYear) {
        midYear = prYear;
    } else {
        midYear = windowStartYear + Math.round((todayYear - windowStartYear) / 2);
    }

    const yearFraction =
        (midYear - windowStartYear) / (todayYear - windowStartYear);
    const midYearPct = Math.round(
        windowStartPct + yearFraction * (todayPct - windowStartPct),
    );

    return {
        windowStartYear,
        midYear,
        todayYear,
        windowStartPct,
        todayPct,
        midYearPct,
    };
}

export interface RollingWindowVizProps {
    /** ISO date (YYYY-MM-DD) user was granted PR, or null/undefined if pre-PR. */
    prGrantedOn?: string | null;
    /** Current date override, primarily for testing. Defaults to new Date(). */
    todayDate?: Date;
    /** Extra style overrides merged after the base card style. */
    style?: StyleProp<ViewStyle>;
}

/**
 * 5-year rolling window timeline visualization:
 * - 100% width, 56px tall timeline canvas
 * - Static background timeline track
 * - Brand-red window box covering the active 5-year span
 * - Indigo today marker positioned exactly at the right edge of the window
 * - Year labels along the bottom (window start, mid year / PR grant year, today)
 * - Explanatory caption text below
 *
 * Mirrors `.insight-card` with `.window-viz` from the redesign mockup.
 */
export function RollingWindowViz({
    prGrantedOn,
    todayDate,
    style,
}: RollingWindowVizProps): React.JSX.Element {
    const {
        windowStartYear,
        midYear,
        windowStartPct,
        todayPct,
        midYearPct,
    } = calculateRollingWindow(prGrantedOn, todayDate);

    const windowWidthPct = todayPct - windowStartPct;

    return (
        <Card style={[styles.card, style]}>
            <View style={styles.head}>
                <Text style={styles.title}>5-year rolling window</Text>
                <Text style={styles.meta}>today</Text>
            </View>

            <View style={styles.viz}>
                <View style={styles.timeline} />

                <View
                    style={[
                        styles.window,
                        {
                            left: `${windowStartPct}%`,
                            width: `${windowWidthPct}%`,
                        },
                    ]}
                />

                <View style={[styles.marker, { left: `${todayPct}%` }]}>
                    <View style={styles.markerDot} />
                </View>

                <Text style={[styles.yrLabel, { left: `${windowStartPct}%` }]}>
                    {windowStartYear}
                </Text>

                <Text style={[styles.yrLabel, { left: `${midYearPct}%` }]}>
                    {midYear}
                </Text>

                <Text style={[styles.yrLabel, { left: `${todayPct}%` }]}>
                    Today
                </Text>
            </View>

            <Text style={styles.caption}>
                Only days inside the red window count. Older days drop off the back as time moves forward.
            </Text>
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: radii.xxxl,
        padding: spacing.xl,
    },
    head: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    title: {
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.bold,
        color: colors.ink,
    },
    meta: {
        fontSize: typography.sizes.xs,
        fontWeight: typography.weights.semibold,
        color: colors.ink3,
    },
    viz: {
        height: 56,
        position: 'relative',
        marginTop: 4,
        marginBottom: 4,
    },
    timeline: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 26,
        height: 6,
        backgroundColor: colors.track,
        borderRadius: 999,
    },
    window: {
        position: 'absolute',
        top: 22,
        height: 14,
        backgroundColor: 'rgba(216, 35, 42, 0.15)',
        borderWidth: 1.5,
        borderColor: colors.brand,
        borderRadius: 999,
    },
    marker: {
        position: 'absolute',
        top: 8,
        width: 2,
        height: 40,
        backgroundColor: colors.indigo,
        transform: [{ translateX: -1 }],
    },
    markerDot: {
        position: 'absolute',
        top: -4,
        left: -4,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.indigo,
        borderWidth: 2,
        borderColor: '#ffffff',
    },
    yrLabel: {
        position: 'absolute',
        bottom: 0,
        fontSize: 10,
        fontWeight: typography.weights.bold,
        color: colors.ink3,
        transform: [{ translateX: -12 }],
    },
    caption: {
        fontSize: typography.sizes.xs,
        color: colors.ink2,
        marginTop: 8,
        lineHeight: 16,
    },
});

export default RollingWindowViz;
