import React from 'react';
import {
  useColorScheme,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import LoginScreen from './src/pages/Login.screen';
import RegisterScreen from './src/pages/Register.screen';
import HomeScreen from './src/pages/Home.screen';
import EditEntityScreen from './src/pages/EditEntity.screen';
import ViewEntryScreen from './src/pages/ViewEntry.screen';
import AllTripsScreen from './src/pages/AllTrips.screen';
import { QueryClient, QueryClientProvider } from 'react-query';
import RecordArrivalScreen from './src/pages/RecordArrival.screen';
import RecordDepartureScreen from './src/pages/RecordDeparture.screen';
import EditProfileScreen from './src/pages/EditProfile.screen';
import { AppThemeProvider } from './src/theme';

const Stack = createNativeStackNavigator();

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const queryClient = new QueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <AppThemeProvider>
          <NavigationContainer>
            <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
              <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Canadian Citizenship Days Tracker' }} />
              <Stack.Screen name="RecordArrival" component={RecordArrivalScreen} options={{ title: 'Add Arrival Record', headerShown: true }} />
              <Stack.Screen name="RecordDeparture" component={RecordDepartureScreen} options={{ title: 'Add Departure Record', headerShown: true }} />
              <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Register' }} />
              <Stack.Screen name="EditEntity" component={EditEntityScreen} options={{ title: 'Edit Entity', headerShown: true }} />
              <Stack.Screen name="ViewEntry" component={ViewEntryScreen} options={{ title: 'View Entry', headerShown: true }} />
              <Stack.Screen name="AllTrips" component={AllTripsScreen} options={{ title: 'Recent trips', headerShown: true }} />
              <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit Profile', headerShown: true }} />
            </Stack.Navigator>
          </NavigationContainer>
        </AppThemeProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

export default App;
