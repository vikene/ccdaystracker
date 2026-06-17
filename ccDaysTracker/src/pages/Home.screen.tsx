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
import DashboardScreen from './Dashboard.screen';
import SettingsScreen from './Settings.screen';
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
        if (error instanceof Error) {
            try {
                let message = JSON.parse(JSON.stringify(error));
                let messageBody = message.response.body;
                if (message.status == 401) {
                    Alert.alert("Error, unauthorized!!");
                }
                if (messageBody.appStatusCode === ERROR_CODES.UnauthorizedException) {
                    setHasTokenExpired();
                }
                if (messageBody.appStatusCode === ERROR_CODES.TokenExpiredException) {
                    Alert.alert("Error, token expired. Please log in again.");
                    setHasTokenExpired();
                }
                if (messageBody.appStatusCode === ERROR_CODES.JsonWebTokenException
                    || messageBody.appStatusCode === ERROR_CODES.NotBeforeException) {
                    Alert.alert("Error, token invalid. Please log in again.");
                    setHasTokenExpired();
                }
            }
            catch (e) {
                Alert.alert('Error, unable to reach server. Will retry in 5 seconds.');
                setTimeout(() => {
                    queryClient.invalidateQueries({
                        queryKey: ['authenticationState']
                    });
                }, 5000);
            }
        }
    }
    if (isSuccess) {
        return (
            <View style={{ flex: 1 }}>
                <Tab.Navigator
                    safeAreaInsets={{ bottom: 0 }}
                    screenOptions={{
                        headerShown: false,
                        tabBarActiveTintColor: 'white',
                        tabBarInactiveTintColor: 'rgba(255,255,255,0.7)',
                        tabBarStyle: { backgroundColor: '#2089dc' },
                        tabBarLabelStyle: { fontSize: 12 },
                    }}
                >
                    <Tab.Screen
                        name="HomeTab"
                        options={{
                            tabBarLabel: 'Home',
                            tabBarIcon: ({ color, size }: { color: string; size: number }) => (
                                <Ionicons name="home-outline" color={color} size={size} />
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
                            tabBarIcon: ({ color, size }: { color: string; size: number }) => (
                                <Ionicons name="calendar-outline" color={color} size={size} />
                            ),
                        }}
                    />
                    <Tab.Screen
                        name="InsightsTab"
                        component={InsightsScreen}
                        options={{
                            tabBarLabel: 'Insights',
                            tabBarIcon: ({ color, size }: { color: string; size: number }) => (
                                <Ionicons name="trending-up-outline" color={color} size={size} />
                            ),
                        }}
                    />
                    <Tab.Screen
                        name="ProfileTab"
                        options={{
                            tabBarLabel: 'Profile',
                            tabBarIcon: ({ color, size }: { color: string; size: number }) => (
                                <Ionicons name="person-outline" color={color} size={size} />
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
