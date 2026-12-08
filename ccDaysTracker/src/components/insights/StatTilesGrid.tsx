import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors } from '@/theme/tokens';
import type { InsightsStatsDto } from '@/DTOs/incoming/insightsStats.dto';
import { StatTile } from './StatTile';

export interface StatTilesGridProps {
    /** Stats data payload or null/undefined if loading/failed. */
    stats?: InsightsStatsDto | null;
    /** Extra style overrides merged after the base container style. */
    style?: StyleProp<ViewStyle>;
}

/**
 * 2x2 grid rendering the four primary travel and presence stats:
 * 1. Longest streak in Canada (brand red, flame icon)
 * 2. Total trips abroad (indigo, paper plane icon)
 * 3. Average trip length (teal, clock icon)
 * 4. Longest single trip (amber, calendar icon)
 *
 * Mirrors `.stat-tiles` from the redesign mockup.
 */
export function StatTilesGrid({
    stats,
    style,
}: StatTilesGridProps): React.JSX.Element {
    return (
        <View style={[styles.container, style]}>
            <View style={styles.row}>
                <StatTile
                    label="Longest streak in Canada"
                    value={stats?.longestStreakDays}
                    unit="d"
                    tint="brand"
                    icon={
                        <Ionicons
                            name="flame-outline"
                            size={16}
                            color={colors.brand}
                        />
                    }
                    style={styles.tile}
                />
                <StatTile
                    label="Total trips abroad"
                    value={stats?.totalTrips}
                    tint="indigo"
                    icon={
                        <Ionicons
                            name="paper-plane-outline"
                            size={16}
                            color={colors.indigo}
                        />
                    }
                    style={styles.tile}
                />
            </View>
            <View style={styles.row}>
                <StatTile
                    label="Average trip length"
                    value={stats?.avgTripDays}
                    unit="d"
                    tint="accent"
                    icon={
                        <Ionicons
                            name="time-outline"
                            size={16}
                            color={colors.accent}
                        />
                    }
                    style={styles.tile}
                />
                <StatTile
                    label="Longest single trip"
                    value={stats?.longestTripDays}
                    unit="d"
                    tint="warn"
                    icon={
                        <Ionicons
                            name="calendar-outline"
                            size={16}
                            color={colors.warn}
                        />
                    }
                    style={styles.tile}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 10,
    },
    row: {
        flexDirection: 'row',
        gap: 10,
    },
    tile: {
        flex: 1,
    },
});

export default StatTilesGrid;
