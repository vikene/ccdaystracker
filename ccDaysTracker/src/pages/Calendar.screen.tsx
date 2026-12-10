import React, { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useQueryClient } from 'react-query';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
    Legend,
    MonthsGrid,
    SummaryCard,
    YearNavigator,
    minimumCalendarYear,
} from '@/components/calendar';
import { ScreenContainer } from '@/components/ui';
import { useCalendar } from '@/hooks/useCalendar';
import { useUserInfo } from '@/hooks/useUserInfo';
import { colors, spacing, typography } from '@/theme/tokens';
import type { RootStackParamList } from './Home.screen';

interface CalendarScreenProps {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
}

export function CalendarScreen({ navigation }: CalendarScreenProps): React.JSX.Element {
    const currentYear = new Date().getFullYear();
    const [year, setYear] = React.useState(currentYear);
    const [refreshing, setRefreshing] = useState(false);
    const queryClient = useQueryClient();

    const userInfoQuery = useUserInfo();
    const calendarQuery = useCalendar(year);
    const minYear = minimumCalendarYear(
        userInfoQuery.data?.PrGrantedOn,
        currentYear,
    );

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ['calendar', year] }),
            queryClient.invalidateQueries({ queryKey: ['userInfo'] }),
        ]);
        setRefreshing(false);
    }, [queryClient, year]);

    return (
        <ScreenContainer
            edges={['top', 'left', 'right']}
            contentContainerStyle={styles.content}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={colors.brand}
                    colors={[colors.brand]}
                />
            }>
            <Text style={styles.title}>Calendar</Text>

            <YearNavigator
                year={year}
                minYear={minYear}
                maxYear={currentYear + 1}
                onYearChange={setYear}
            />

            {calendarQuery.isError ? (
                <View style={styles.state}>
                    <Text style={styles.error}>Unable to load calendar data.</Text>
                </View>
            ) : null}

            {calendarQuery.data ? (
                <SummaryCard
                    inCanadaCount={calendarQuery.data.inCanadaCount}
                    totalRecordedDays={calendarQuery.data.totalRecordedDays}
                />
            ) : null}

            {!calendarQuery.isError ? (
                <MonthsGrid
                    calendar={calendarQuery.data}
                    isLoading={calendarQuery.isLoading}
                    onRecordArrival={() => navigation.navigate('RecordArrival')}
                />
            ) : null}

            <Legend />
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    content: {
        gap: spacing.xxl,
    },
    title: {
        fontSize: typography.sizes['3xl'],
        fontWeight: typography.weights.extrabold,
        color: colors.ink,
    },
    state: {
        minHeight: 132,
        alignItems: 'center',
        justifyContent: 'center',
    },
    error: {
        fontSize: typography.sizes.base,
        color: colors.brand,
    },
});

export default CalendarScreen;