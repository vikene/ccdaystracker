import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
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
import { colors, typography } from './src/theme/tokens';

const Stack = createNativeStackNavigator();

function App(): React.JSX.Element {
  const queryClient = new QueryClient();

  const stackHeaderStyle: NativeStackNavigationOptions = {
    headerShown: true,
    headerStyle: {
      backgroundColor: colors.bg,
    },
    headerTintColor: colors.ink,
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal',
    headerTitleStyle: {
      color: colors.ink,
      fontSize: typography.sizes['3xl'],
      fontWeight: typography.weights.bold,
    },
  };

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <AppThemeProvider>
          <NavigationContainer>
            <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
              <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Canadian Citizenship Days Tracker' }} />
              <Stack.Screen
                name="RecordArrival"
                component={RecordArrivalScreen}
                options={{
                  ...stackHeaderStyle,
                  title: 'Add Arrival Record',
                }}
              />
              <Stack.Screen
                name="RecordDeparture"
                component={RecordDepartureScreen}
                options={{
                  ...stackHeaderStyle,
                  title: 'Add Departure Record',
                }}
              />
              <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Register' }} />
              <Stack.Screen
                name="EditEntity"
                component={EditEntityScreen}
                options={{
                  ...stackHeaderStyle,
                  title: 'Edit Entity',
                }}
              />
              <Stack.Screen
                name="ViewEntry"
                component={ViewEntryScreen}
                options={{
                  ...stackHeaderStyle,
                  title: 'View Entry',
                }}
              />
              <Stack.Screen
                name="AllTrips"
                component={AllTripsScreen}
                options={{
                  ...stackHeaderStyle,
                  title: 'Recent trips',
                }}
              />
              <Stack.Screen
                name="EditProfile"
                component={EditProfileScreen}
                options={{
                  ...stackHeaderStyle,
                  title: 'Edit Profile',
                }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </AppThemeProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

export default App;
