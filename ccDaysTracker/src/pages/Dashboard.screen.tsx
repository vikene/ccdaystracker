import { SpeedDial } from '@rneui/themed';
import React from 'react';
import {
    Alert,
    RefreshControl,
    ScrollView,
    View,
} from 'react-native';
import { useQueryClient } from 'react-query';
import { Dialog } from '@rneui/base';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { useEligibleDays } from '@/hooks/useEligibleDays';
import {
    BreakdownStatCards,
    GreetingHeader,
    HeroProgressCard,
    RecentTripsList,
    StatusPills,
} from '@/components/dashboard';

type Props = {
    navigation: any;
    setHasTokenExpired: any;
};
const DashboardScreen = ({ navigation, setHasTokenExpired }: Props) => {
    const [refreshing, setRefreshing] = React.useState(false);
    const queryClient = useQueryClient();
    const [speedDialOpen, setSpeedDialOpen] = React.useState(false);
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
            <View style={{ flex: 1 }}>
                <ScrollView
                    contentInsetAdjustmentBehavior="automatic"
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
                <SpeedDial
                    isOpen={speedDialOpen}
                    onOpen={() => setSpeedDialOpen(!speedDialOpen)}
                    onClose={() => setSpeedDialOpen(!speedDialOpen)}
                    openIcon={{ name: 'close', color: '#fff' }}
                    icon={{ name: 'add', color: 'white' }}
                    placement="right"
                    style={{
                        marginBottom: 0,
                    }}
                >
                    <SpeedDial.Action
                        icon={{ name: 'flight', color: 'white' }}
                        title="Record Arrival"
                        onPress={() => {
                            setSpeedDialOpen(!speedDialOpen);
                            navigation.navigate('RecordArrival');
                        }}
                    />
                    <SpeedDial.Action
                        title="Record Departure"
                        icon={{ name: 'rotate-right', color: 'white' }}
                        onPress={() => {
                            setSpeedDialOpen(!speedDialOpen);
                            navigation.navigate('RecordDeparture')
                        }} />
                </SpeedDial>
            </View>
        );
    }

}

export default DashboardScreen;