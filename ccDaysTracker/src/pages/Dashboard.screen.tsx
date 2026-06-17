import { Button, Divider, Image, Input, SpeedDial, Tab, TabView } from '@rneui/themed';
import React from 'react';
import {
    Alert,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from 'react-native';
import EntityList from './EntityList.component';
import { useQueryClient } from 'react-query';
import { Dialog } from '@rneui/base';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEligibleDays } from '@/hooks/useEligibleDays';
import { GreetingHeader, HeroProgressCard, StatusPills } from '@/components/dashboard';

type Props = {
    navigation: any;
    setHasTokenExpired: any;
};
const DashboardScreen = ({ navigation, setHasTokenExpired }: Props) => {
    const [refreshing, setRefreshing] = React.useState(false);
    const queryClient = useQueryClient();
    const [speedDialOpen, setSpeedDialOpen] = React.useState(false);
    const insets = useSafeAreaInsets();

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        eligibleDaysQuery.refetch()
            .then(() => {
                setRefreshing(false);
            });
        queryClient.invalidateQueries({
            queryKey: ['entityList']
        });
    }, []);
    const eligibleDaysQuery = useEligibleDays();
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
        catch (e) {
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
                    <View style={{
                        flexDirection: 'row',
                    }}>
                        <View
                            style={{
                                backgroundColor: "#F49191",
                                flex: 1,
                                paddingVertical: 16,
                                gap: 12,
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 20,
                                    fontWeight: '600',
                                    textAlign: 'center',
                                    color: 'white',
                                }}
                            >
                                Non-PR days
                            </Text>
                            <Text
                                style={{
                                    fontSize: 20,
                                    fontWeight: '600',
                                    textAlign: 'center',
                                    color: 'white',
                                }}
                            >
                                {data.NonPrDays}
                            </Text>
                        </View>
                        <View
                            style={{
                                backgroundColor: "#63D177",
                                flex: 1,
                                paddingVertical: 16,
                                gap: 12,
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 20,
                                    fontWeight: '600',
                                    textAlign: 'center',
                                    color: 'white',
                                }}
                            >
                                PR days
                            </Text>
                            <Text
                                style={{
                                    fontSize: 20,
                                    fontWeight: '600',
                                    textAlign: 'center',
                                    color: 'white',
                                }}
                            >
                                {data.PrDays}
                            </Text>
                        </View>
                    </View>
                    <View>
                        <Text style={{
                            fontSize: 20,
                            fontWeight: '600',
                            marginTop: 20,
                            marginLeft: 10,
                        }}
                        >
                            Travel logs
                        </Text>
                        <EntityList navigation={navigation} setHasTokenExpired={setHasTokenExpired} />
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