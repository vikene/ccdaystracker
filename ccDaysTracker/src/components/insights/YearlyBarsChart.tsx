import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import { Card } from '@/components/ui/Card';
import type { InsightsYearlyDto } from '@/DTOs/incoming/insightsYearly.dto';

export interface YearlyBarsChartProps {
    /** Array of yearly breakdown items, typically last 5 years. */
    data?: InsightsYearlyDto[] | null;
    /** Extra style overrides merged after the base card style. */
    style?: StyleProp<ViewStyle>;
}

const MAX_BAR_HEIGHT = 130;
const MIN_BAR_HEIGHT = 8;
const BAR_CORNER_RADIUS = 4;

interface BarColumnCalculations {
    totalDays: number;
    stackHeight: number;
    prHeight: number;
    prePrHeight: number;
}

export function calculateBarColumn(
    prDays: number = 0,
    prePrDays: number = 0,
    maxDays: number = 0,
): BarColumnCalculations {
    const totalDays = prDays + prePrDays;
    if (totalDays === 0) {
        return {
            totalDays: 0,
            stackHeight: 2,
            prHeight: 0,
            prePrHeight: 0,
        };
    }

    const stackHeight =
        maxDays > 0
            ? Math.max(MIN_BAR_HEIGHT, Math.round((totalDays / maxDays) * MAX_BAR_HEIGHT))
            : MIN_BAR_HEIGHT;

    if (prDays > 0 && prePrDays > 0) {
        const prHeight = Math.max(
            4,
            Math.min(stackHeight - 4, Math.round((prDays / totalDays) * stackHeight)),
        );
        const prePrHeight = stackHeight - prHeight;
        return { totalDays, stackHeight, prHeight, prePrHeight };
    }

    if (prDays > 0) {
        return { totalDays, stackHeight, prHeight: stackHeight, prePrHeight: 0 };
    }

    return { totalDays, stackHeight, prHeight: 0, prePrHeight: stackHeight };
}

/**
 * Stacked PR / Pre-PR bar chart card for the last 5 years:
 * - One column per year with teal (PR) and amber (Pre-PR) segments
 * - Value label above each non-zero bar
 * - Empty years render as a flat 2px baseline without a value label
 * - Responsive layout across 250–330px width
 * - Swatch legend below the chart
 *
 * Mirrors `.insight-card` with `.bars` from the redesign mockup.
 */
export function YearlyBarsChart({
    data = [],
    style,
}: YearlyBarsChartProps): React.JSX.Element {
    const items = data || [];
    const maxDays = Math.max(
        ...items.map(d => (d.prDays || 0) + (d.prePrDays || 0)),
        0,
    );

    return (
        <Card style={[styles.card, style]}>
            <View style={styles.head}>
                <Text style={styles.title}>Days in Canada by year</Text>
                <Text style={styles.meta}>last 5 yrs</Text>
            </View>

            <View style={styles.barsContainer}>
                {items.map(item => {
                    const {
                        totalDays,
                        stackHeight,
                        prHeight,
                        prePrHeight,
                    } = calculateBarColumn(item.prDays, item.prePrDays, maxDays);

                    return (
                        <View key={item.year} style={styles.col}>
                            {totalDays > 0 ? (
                                <Text style={styles.num} numberOfLines={1}>
                                    {totalDays}
                                </Text>
                            ) : null}

                            <View style={[styles.barStackWrap, { height: stackHeight }]}>
                                {totalDays === 0 ? (
                                    <View style={styles.emptyBaseline} />
                                ) : (
                                    <Svg width="100%" height={stackHeight}>
                                        {/* Pre-PR segment (top) */}
                                        {prePrHeight > 0 && (
                                            <Rect
                                                x="0"
                                                y="0"
                                                width="100%"
                                                height={prePrHeight}
                                                fill={colors.chartPrePr}
                                                rx={BAR_CORNER_RADIUS}
                                                ry={BAR_CORNER_RADIUS}
                                            />
                                        )}
                                        {/* PR segment (bottom) */}
                                        {prHeight > 0 && (
                                            <Rect
                                                x="0"
                                                y={prePrHeight}
                                                width="100%"
                                                height={prHeight}
                                                fill={colors.chartPr}
                                                rx={BAR_CORNER_RADIUS}
                                                ry={BAR_CORNER_RADIUS}
                                            />
                                        )}
                                    </Svg>
                                )}
                            </View>

                            <Text style={styles.yearLabel}>{item.year}</Text>
                        </View>
                    );
                })}
            </View>

            <View style={styles.legend}>
                <View style={styles.legendItem}>
                    <View
                        style={[
                            styles.legendSwatch,
                            { backgroundColor: colors.chartPr },
                        ]}
                    />
                    <Text style={styles.legendText}>PR days</Text>
                </View>
                <View style={styles.legendItem}>
                    <View
                        style={[
                            styles.legendSwatch,
                            { backgroundColor: colors.chartPrePr },
                        ]}
                    />
                    <Text style={styles.legendText}>Pre-PR days</Text>
                </View>
            </View>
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
    barsContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 10,
        height: 160,
        paddingTop: 18,
        paddingHorizontal: 4,
    },
    col: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end',
        height: '100%',
        gap: 6,
    },
    num: {
        fontSize: typography.sizes.xs,
        fontWeight: typography.weights.bold,
        color: colors.ink2,
        textAlign: 'center',
    },
    barStackWrap: {
        width: '100%',
        maxWidth: 36,
        borderRadius: radii.sm,
        overflow: 'hidden',
    },
    emptyBaseline: {
        width: '100%',
        height: 2,
        backgroundColor: colors.track,
        borderRadius: 1,
    },
    yearLabel: {
        fontSize: 10,
        fontWeight: typography.weights.bold,
        color: colors.ink3,
    },
    legend: {
        flexDirection: 'row',
        gap: 14,
        justifyContent: 'center',
        marginTop: 12,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    legendSwatch: {
        width: 10,
        height: 10,
        borderRadius: 3,
    },
    legendText: {
        fontSize: typography.sizes.xs,
        color: colors.ink2,
        fontWeight: typography.weights.semibold,
    },
});

export default YearlyBarsChart;
