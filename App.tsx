import 'react-native-gesture-handler';
import "./global.css"
import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import './src/i18n'; // Initialize i18n
import AppNavigator from './src/navigation/AppNavigator';
import { useThemeStore } from './src/store/useThemeStore';
import { usePlaylistStore } from './src/store/usePlaylistStore';

export default function App() {
  const { isDarkMode, loadTheme } = useThemeStore();
  const { initPlaylists } = usePlaylistStore();

  useEffect(() => {
    loadTheme();
    initPlaylists();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={isDarkMode ? '#090D16' : '#F8FAFC'}
      />
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
