import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Tv, ListVideo, Heart, Settings } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../store/useThemeStore';

import HomeScreen from '../screens/Home/HomeScreen';
import LiveTVScreen from '../screens/LiveTV/LiveTVScreen';
import PlaylistsScreen from '../screens/Playlists/PlaylistsScreen';
import FavoritesScreen from '../screens/Favorites/FavoritesScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';

const Tab = createBottomTabNavigator();

const CustomTabBar = ({ state, descriptors, navigation }) => {
  const { isDarkMode } = useThemeStore();
  const { t } = useTranslation();

  const icons = {
    Home: Home,
    LiveTV: Tv,
    Playlists: ListVideo,
    Favorites: Heart,
    Settings: Settings,
  };

  const labels = {
    Home: t('nav.home'),
    LiveTV: t('nav.liveTv'),
    Playlists: t('nav.playlists'),
    Favorites: t('nav.favorites'),
    Settings: t('nav.settings'),
  };

  return (
    <View
      className={`flex-row items-center justify-around mx-4 mb-4 px-3 py-3 rounded-3xl border ${
        isDarkMode
          ? 'bg-dark-surface/95 border-dark-border'
          : 'bg-light-surface/95 border-light-border'
      }`}
      style={{
        elevation: 15,
        shadowColor: '#090D16',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
      }}
    >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const IconComponent = icons[route.name] || Home;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            activeOpacity={0.8}
            className={`flex-row items-center px-3.5 py-2.5 rounded-2xl ${
              isFocused ? 'bg-brand-primary' : 'bg-transparent'
            }`}
          >
            <IconComponent
              size={20}
              color={isFocused ? '#FFFFFF' : isDarkMode ? '#94A3B8' : '#475569'}
              strokeWidth={isFocused ? 2.5 : 2}
            />
            {isFocused && (
              <Text className="text-white font-semibold text-xs ml-2">
                {labels[route.name]}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default function BottomTabNavigator() {
  const { isDarkMode } = useThemeStore();

  return (
    <View className={`flex-1 ${isDarkMode ? 'bg-dark-bg' : 'bg-light-bg'}`}>
      <Tab.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="LiveTV" component={LiveTVScreen} />
        <Tab.Screen name="Playlists" component={PlaylistsScreen} />
        <Tab.Screen name="Favorites" component={FavoritesScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
      </Tab.Navigator>
    </View>
  );
}
