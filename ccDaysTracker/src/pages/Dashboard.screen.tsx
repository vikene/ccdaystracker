import React from 'react';
import {
    Alert,
    RefreshControl,
    ScrollView,
    StyleSheet,
    View,
} from 'react-native';
import { useQueryClient } from 'react-query';
import { Dialog } from '@rneui/base';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { useEligibleDays } from '@/hooks/useEligibleDays';
import {
    BreakdownStatCards,
    GlobalFab,
    GreetingHeader,
    HeroProgressCard,
    RecentTripsList,
    StatusPills,
} from '@/components/dashboard';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
    navigation: any;
    setHasTokenExpired: any;
    showGlobalFab?: boolean;
};
const DashboardScreen = ({
    navigation,
    setHasTokenExpired,
    showGlobalFab = false,
}: Props) => {
    const [refreshing, setRefreshing] = React.useState(false);
    const queryClient = useQueryClient();
    const eligibleDaysQuery = useEligibleDays();

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        eligibleDaysQuery.refetch()
            .then(() => {
                setRefreshing(false);
            });
        queryClient.invalidateQueries({
            queryKey: ['entityList']
        });
    }, [eligibleDaysQuery, queryClient]);
    if (eligibleDaysQuery.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        );
    }
    if (eligibleDaysQuery.isError) {
        try {
            let message = JSON.parse(JSON.stringify(eligibleDaysQuery.error));
            let messageBody = message.response.body;
            if (messageBody.appStatusCode === ERROR_CODES.UnauthorizedException) {
                setHasTokenExpired();
            }
            if (messageBody.appStatusCode === ERROR_CODES.TokenExpiredException) {
                setHasTokenExpired();
            }
            if (messageBody.appStatusCode === ERROR_CODES.JsonWebTokenException
                || messageBody.appStatusCode === ERROR_CODES.NotBeforeException) {
                setHasTokenExpired();
            }
        }
        catch {
            Alert.alert('Error, unable to reach server. Try again later.');
        }
    }
    if (eligibleDaysQuery.isSuccess) {
        let data = JSON.parse(JSON.stringify(eligibleDaysQuery.data));
        return (
            <View style={styles.container}>
                <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
                    <ScrollView
                        contentInsetAdjustmentBehavior="never"
                        contentContainerStyle={{ flexGrow: 1 }}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                            />
                        }
                    >
                        <GreetingHeader style={{ marginHorizontal: 16, marginTop: 8 }} />
                        <HeroProgressCard
                            style={{ margin: 16 }}
                            totalCredited={data.TotalCredited}
                            required={data.Required}
                            daysRemaining={data.DaysRemaining}
                            progressPct={data.ProgressPct}
                            earliestEligibleDate={data.EarliestEligibleDate}
                        />
                        <View style={{ marginHorizontal: 16, alignItems: 'center' }}>
                            <StatusPills
                                inCanadaDays={data.InCanadaDaysCurrentWindow}
                                currentlyOutsideSince={data.CurrentlyOutsideSince}
                            />
                        </View>
                        <View style={{ marginHorizontal: 16 }}>
                            <BreakdownStatCards
                                prDays={data.PrDays}
                                required={data.Required}
                                prePrDaysCredited={data.PrePrDaysCredited ?? 0}
                            />
                        </View>
                        <View style={{ marginHorizontal: 16 }}>
                            <RecentTripsList
                                navigation={navigation}
                                setHasTokenExpired={setHasTokenExpired}
                                limit={4}
                                onPressSeeAll={() => navigation.navigate('AllTrips')}
                            />
                        </View>
                    </ScrollView>
                    {showGlobalFab ? <GlobalFab navigation={navigation} /> : null}
                </SafeAreaView>
            </View>
        );
    }

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

export default DashboardScreen;