import { Button } from '@rneui/themed';
import { getDay, getDaysInMonth } from 'date-fns';
import React from 'react';
import {
    LayoutChangeEvent,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import type { CalendarDto } from '@/DTOs/incoming/calendar.dto';
import { Card } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import { MonthHeatmap } from './MonthHeatmap';

export interface MonthsGridProps {
    calendar?: CalendarDto;
    isLoading?: boolean;
    onRecordArrival: () => void;
}

const MONTH_NAMES = [
    'JANUARY',
    'FEBRUARY',
    'MARCH',
    'APRIL',
    'MAY',
    'JUNE',
    'JULY',
    'AUGUST',
    'SEPTEMBER',
    'OCTOBER',
    'NOVEMBER',
    'DECEMBER',
] as const;

export function MonthsGrid({
    calendar,
    isLoading = false,
    onRecordArrival,
}: MonthsGridProps): React.JSX.Element | null {
    const [gridWidth, setGridWidth] = React.useState(0);
    const cardWidth = Math.max(0, Math.floor((gridWidth - spacing.lg) / 2));
    const cardStyle = gridWidth > 0
        ? { width: cardWidth }
        : styles.unmeasuredCard;

    const handleLayout = (event: LayoutChangeEvent) => {
        setGridWidth(event.nativeEvent.layout.width);
    };

    if (isLoading) {
        return (
            <View testID="months-grid" style={styles.grid} onLayout={handleLayout}>
                {MONTH_NAMES.map(monthName => (
                    <Card
                        key={monthName}
                        testID="month-skeleton"
                        style={[styles.card, cardStyle]}>
                        <View style={styles.skeletonLabel} />
                        <View style={styles.skeletonHeatmap} />
                    </Card>
                ))}
            </View>
        );
    }

    if (!calendar) {
        return null;
    }

    if (calendar.days.every(status => status === 'out')) {
        return (
            <Card testID="months-empty-state" style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>
                    No trips logged for {calendar.year} yet
                </Text>
                <Button
                    title="Record arrival"
                    accessibilityLabel="Record arrival"
                    onPress={onRecordArrival}
                    buttonStyle={styles.button}
                    titleStyle={styles.buttonTitle}
                />
            </Card>
        );
    }

    let dayOffset = 0;

    return (
        <View testID="months-grid" style={styles.grid} onLayout={handleLayout}>
            {MONTH_NAMES.map((monthName, monthIndex) => {
                const monthDate = new Date(calendar.year, monthIndex, 1);
                const dayCount = getDaysInMonth(monthDate);
                const days = calendar.days.slice(dayOffset, dayOffset + dayCount);
                dayOffset += dayCount;

                return (
                    <Card
                        key={monthName}
                        testID="month-card"
                        style={[styles.card, cardStyle]}>
                        <MonthHeatmap
                            monthName={monthName}
                            days={days}
                            startWeekday={getDay(monthDate) as 0 | 1 | 2 | 3 | 4 | 5 | 6}
                        />
                    </Card>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    grid: {
        width: '100%',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.lg,
    },
    card: {
        padding: spacing.md,
    },
    unmeasuredCard: {
        width: '48%',
    },
    skeletonLabel: {
        width: '48%',
        height: typography.sizes.base,
        marginBottom: spacing.sm,
        borderRadius: radii.heatmap,
        backgroundColor: colors.line,
    },
    skeletonHeatmap: {
        width: '100%',
        aspectRatio: 7 / 5,
        borderRadius: radii.sm,
        backgroundColor: colors.surface2,
    },
    emptyCard: {
        alignItems: 'center',
        gap: spacing.xl,
    },
    emptyTitle: {
        fontSize: typography.sizes.lg,
        fontWeight: typography.weights.bold,
        color: colors.ink,
        textAlign: 'center',
    },
    button: {
        minHeight: 44,
        borderRadius: radii.md,
        paddingHorizontal: spacing.xl,
        backgroundColor: colors.brand,
    },
    buttonTitle: {
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.bold,
    },
});

export default MonthsGrid;