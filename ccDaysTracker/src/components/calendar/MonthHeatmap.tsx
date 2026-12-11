import React from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export type MonthDayStatus = 'in' | 'travel' | 'out';

export interface MonthHeatmapProps {
    monthName: string;
    days: MonthDayStatus[];
    startWeekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

const STATUS_COLORS: Record<MonthDayStatus, string> = {
    in: colors.indigo,
    travel: colors.heatmapTravel,
    out: colors.heatmapOut,
};

export function MonthHeatmap({
    monthName,
    days,
    startWeekday,
}: MonthHeatmapProps): React.JSX.Element {
    const [gridWidth, setGridWidth] = React.useState(0);
    const cellSize = Math.max(
        0,
        Math.floor((gridWidth - spacing.heatmapGap * 6) / 7),
    );
    const cellStyle = { width: cellSize, height: cellSize };

    const handleLayout = (event: LayoutChangeEvent) => {
        setGridWidth(event.nativeEvent.layout.width);
    };

    return (
        <View>
            <Text style={styles.monthName}>{monthName}</Text>
            <View
                testID="month-heatmap-grid"
                style={styles.grid}
                onLayout={handleLayout}>
                {Array.from({ length: startWeekday }, (_, index) => (
                    <View
                        key={`pad-${index}`}
                        testID="month-heatmap-pad"
                        style={[styles.cell, styles.pad, cellStyle]}
                    />
                ))}
                {days.map((status, index) => (
                    <View
                        key={`day-${index + 1}`}
                        testID="month-heatmap-day"
                        accessibilityLabel={`${monthName} ${index + 1}: ${status}`}
                        style={[
                            styles.cell,
                            cellStyle,
                            { backgroundColor: STATUS_COLORS[status] },
                        ]}
                    />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    monthName: {
        marginBottom: spacing.sm,
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.bold,
        color: colors.ink,
    },
    grid: {
        width: '100%',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.heatmapGap,
    },
    cell: {
        borderRadius: radii.heatmap,
    },
    pad: {
        backgroundColor: 'transparent',
    },
});

export default MonthHeatmap;