import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/Onboarding/SplashScreen';
import DrawerNavigator from './DrawerNavigator';
import PlayerScreen from '../screens/Player/PlayerScreen';
import AddPlaylistScreen from '../screens/Playlists/AddPlaylistScreen';
import SearchScreen from '../screens/Search/SearchScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'fade_from_bottom',
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Main" component={DrawerNavigator} />
      <Stack.Screen
        name="Player"
        component={PlayerScreen}
        options={{ animation: 'slide_from_bottom', orientation: 'all' }}
      />
      <Stack.Screen
        name="AddPlaylist"
        component={AddPlaylistScreen}
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="Search" component={SearchScreen} />
    </Stack.Navigator>
  );
}
