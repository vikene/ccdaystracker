import { Dialog } from '@rneui/themed';
import React from 'react';
import {
    Alert,
    Text,
    View
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DashboardScreen from './Dashboard.screen';
import SettingsScreen from './Settings.screen';
import { buildTabScreenOptions, NAV_ICON_SIZE } from './tabBarOptions';
import { useQuery, useQueryClient } from 'react-query';
import agent from '../../agent';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { useStorage, removeStorageItem } from '../Storage/mmkvStorageUtil';

/** Root stack routes hosted by `App.tsx`. */
export type RootStackParamList = {
    Home: undefined;
    Login: undefined;
    Register: undefined;
    RecordArrival: undefined;
    RecordDeparture: undefined;
    EditEntity: undefined;
    ViewEntry: undefined;
    AllTrips: undefined;
};

const Tab = createBottomTabNavigator();

const CalendarScreen = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Calendar</Text>
    </View>
);

const InsightsScreen = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text>Insights</Text>
    </View>
);

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};
const HomeScreen = ({ navigation }: Props) => {
    const queryClient = useQueryClient();
    const insets = useSafeAreaInsets();
    const [authToken, setAuthToken] = useStorage('authenticationToken', '');
    if (authToken !== '') {
        agent.setToken(authToken);
    }
    const { isLoading, isError, error, isSuccess } = useQuery('authenticationState', () => {
        return agent.Authentication.current();
    });

    const setHasTokenExpired = () => {
        console.log("Token has expired!");
        agent.removeToken();
        removeStorageItem('authenticationToken');
        navigation.navigate("Login");
    }


    if (isLoading) return (
        <Dialog isVisible={true}>
            <Dialog.Loading />
        </Dialog>
    );
    if (isError) {
        console.log(error);
        const err = error as any;
        const response = err?.response;
        const messageBody = response?.body;

        if (!response) {
            // No response at all means a genuine network/connection failure.
            console.log('Authentication request failed without a response:', err?.message ?? err);
            Alert.alert('Error, unable to reach server. Will retry in 5 seconds.');
            setTimeout(() => {
                queryClient.invalidateQueries({
                    queryKey: ['authenticationState']
                });
            }, 5000);
        } else {
            const status = err?.status ?? response?.status;
            if (status === 401) {
                Alert.alert("Error, unauthorized!!");
            }
            if (messageBody?.appStatusCode === ERROR_CODES.UnauthorizedException) {
                setHasTokenExpired();
            }
            if (messageBody?.appStatusCode === ERROR_CODES.TokenExpiredException) {
                Alert.alert("Error, token expired. Please log in again.");
                setHasTokenExpired();
            }
            if (messageBody?.appStatusCode === ERROR_CODES.JsonWebTokenException
                || messageBody?.appStatusCode === ERROR_CODES.NotBeforeException) {
                Alert.alert("Error, token invalid. Please log in again.");
                setHasTokenExpired();
            }
        }
    }
    if (isSuccess) {
        return (
            <View style={{ flex: 1 }}>
                <Tab.Navigator
                    screenOptions={buildTabScreenOptions(insets.bottom)}
                >
                    <Tab.Screen
                        name="HomeTab"
                        options={{
                            tabBarLabel: 'Home',
                            tabBarIcon: ({ color }: { color: string }) => (
                                <Ionicons name="home-outline" color={color} size={NAV_ICON_SIZE} />
                            ),
                        }}
                    >
                        {() => (
                            <DashboardScreen
                                navigation={navigation}
                                setHasTokenExpired={setHasTokenExpired}
                            />
                        )}
                    </Tab.Screen>
                    <Tab.Screen
                        name="CalendarTab"
                        component={CalendarScreen}
                        options={{
                            tabBarLabel: 'Calendar',
                            tabBarIcon: ({ color }: { color: string }) => (
                                <Ionicons name="calendar-outline" color={color} size={NAV_ICON_SIZE} />
                            ),
                        }}
                    />
                    <Tab.Screen
                        name="InsightsTab"
                        component={InsightsScreen}
                        options={{
                            tabBarLabel: 'Insights',
                            tabBarIcon: ({ color }: { color: string }) => (
                                <Ionicons name="trending-up-outline" color={color} size={NAV_ICON_SIZE} />
                            ),
                        }}
                    />
                    <Tab.Screen
                        name="ProfileTab"
                        options={{
                            tabBarLabel: 'Profile',
                            tabBarIcon: ({ color }: { color: string }) => (
                                <Ionicons name="person-outline" color={color} size={NAV_ICON_SIZE} />
                            ),
                        }}
                    >
                        {() => (
                            <SettingsScreen
                                navigation={navigation}
                                setHasTokenExpired={setHasTokenExpired}
                            />
                        )}
                    </Tab.Screen>
                </Tab.Navigator>
            </View>
        );
    }
}

export default HomeScreen;
