import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '@/components/ui';
import { Skeleton } from '@/components/ui/Skeleton';
import {
    InsightsHeader,
    PaceCard,
    RollingWindowViz,
    StatTilesGrid,
    YearlyBarsChart,
} from '@/components/insights';
import { useInsightsPace } from '@/hooks/useInsightsPace';
import { useInsightsStats } from '@/hooks/useInsightsStats';
import { useInsightsYearly } from '@/hooks/useInsightsYearly';
import { useUserInfo } from '@/hooks/useUserInfo';
import { colors, radii, typography } from '@/theme/tokens';

export function InsightsScreen(): React.JSX.Element {
    const paceQuery = useInsightsPace();
    const yearlyQuery = useInsightsYearly();
    const statsQuery = useInsightsStats();
    const userInfoQuery = useUserInfo();

    return (
        <ScreenContainer edges={['top', 'left', 'right']} contentContainerStyle={styles.content}>
            <InsightsHeader />

            {paceQuery.isLoading ? (
                <Skeleton testID="insights-pace-loading" height={180} borderRadius={radii.pace} />
            ) : paceQuery.isError ? (
                <View style={styles.stateContainer}>
                    <Text style={styles.errorText}>
                        Unable to load pace forecast.
                    </Text>
                </View>
            ) : paceQuery.isSuccess ? (
                <PaceCard
                    avgDaysPerMonth={paceQuery.data.avgDaysPerMonth}
                    projectedEligibleDate={paceQuery.data.projectedEligibleDate}
                    ifYouStayPutDate={paceQuery.data.ifYouStayPutDate}
                />
            ) : null}

            {yearlyQuery.isLoading ? (
                <Skeleton testID="insights-yearly-loading" height={230} borderRadius={radii.xxxl} />
            ) : yearlyQuery.isError ? (
                <View style={styles.stateContainer}>
                    <Text style={styles.errorText}>
                        Unable to load yearly presence data.
                    </Text>
                </View>
            ) : yearlyQuery.isSuccess ? (
                <YearlyBarsChart data={yearlyQuery.data} />
            ) : null}

            <RollingWindowViz prGrantedOn={userInfoQuery.data?.PrGrantedOn} />

            {statsQuery.isLoading ? (
                <Skeleton testID="insights-stats-loading" height={180} borderRadius={radii.xl} />
            ) : statsQuery.isError ? (
                <View style={styles.stateContainer}>
                    <Text style={styles.errorText}>
                        Unable to load travel statistics.
                    </Text>
                </View>
            ) : statsQuery.isSuccess ? (
                <StatTilesGrid stats={statsQuery.data} />
            ) : null}
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    content: {
        gap: 16,
    },
    stateContainer: {
        minHeight: 120,
        alignItems: 'center',
        justifyContent: 'center',
    },
    errorText: {
        fontSize: typography.sizes.base,
        color: colors.brand,
    },
});

export default InsightsScreen;
