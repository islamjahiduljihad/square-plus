import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import {
  createDrawerNavigator,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import {
  Plus,
  Sun,
  Moon,
  Radio,
  Play,
  Zap,
  Trash2,
  ExternalLink,
  Code2,
  Tv,
  RefreshCw,
  Shuffle,
  Flame,
  ShieldCheck,
  Check,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import BottomTabNavigator from './BottomTabNavigator';
import { useThemeStore } from '../store/useThemeStore';
import { usePlaylistStore } from '../store/usePlaylistStore';
import { usePlayerStore, LagFreePreset } from '../store/usePlayerStore';
import { availableLanguages } from '../i18n/locales';
import { Playlist, Channel } from '../types';

const Drawer = createDrawerNavigator();

const DEVELOPER_WEBSITE = 'https://turex.studio';

const CustomDrawerContent: React.FC<DrawerContentComponentProps> = ({
  navigation,
}) => {
  const { t, i18n } = useTranslation();
  const { isDarkMode, toggleTheme } = useThemeStore();
  const {
    playlists,
    activePlaylistId,
    setActivePlaylist,
    channels,
    recentChannels,
    isSyncing,
    syncPlaylist,
    addToRecent,
    clearRecentHistory,
  } = usePlaylistStore();

  const { lagPreset, setLagPreset, loadPlayerSettings } = usePlayerStore();

  useEffect(() => {
    loadPlayerSettings();
  }, [loadPlayerSettings]);

  const currentLang = i18n.language || 'en';
  const activePlaylist: Playlist | undefined = playlists.find(
    (p: Playlist) => p.id === activePlaylistId,
  );
  const lastChannel: Channel | undefined = recentChannels[0];

  // 1. Real Action: Cloud Sync Active M3U
  const handleSyncNow = async () => {
    if (!activePlaylist) {
      navigation.closeDrawer();
      navigation.navigate('AddPlaylist' as never);
      return;
    }
    const res = await syncPlaylist(activePlaylist.id, false);
    if (res.success) {
      Alert.alert(
        'Synced Successfully ✅',
        `Updated "${activePlaylist.name}" with ${res.count} live channels.`,
      );
    } else {
      Alert.alert('Sync Notice', res.error || 'Unable to sync playlist.');
    }
  };

  // 2. Real Action: Play Random Live Channel ("Surprise Me")
  const handlePlayRandomChannel = () => {
    if (channels.length === 0) {
      navigation.closeDrawer();
      navigation.navigate('AddPlaylist' as never);
      return;
    }
    const randomIndex = Math.floor(Math.random() * channels.length);
    const randomChannel = channels[randomIndex];
    addToRecent(randomChannel);
    navigation.closeDrawer();
    (navigation as any).navigate('Player', { channel: randomChannel });
  };

  // 3. Real Action: Clear Watch History
  const handleClearHistory = async () => {
    if (recentChannels.length === 0) return;
    await clearRecentHistory();
    Alert.alert('✅', t('drawer.historyCleared'));
  };

  // 4. Real Action: Open Developer Website
  const handleOpenWebsite = async () => {
    try {
      await Linking.openURL(DEVELOPER_WEBSITE);
    } catch {
      Alert.alert('Error', 'Could not open website link.');
    }
  };

  return (
    <View
      className={`flex-1 rounded-r-4xl border-r border-t border-b overflow-hidden pt-11 pb-4 px-4 ${
        isDarkMode
          ? 'bg-dark-surface border-dark-border'
          : 'bg-light-surface border-light-border'
      }`}
    >
      {/* 1. Compact Visual Brand Header */}
      <View className="flex-row items-center justify-between pb-3.5 border-b border-slate-500/15">
        <View className="flex-row items-center">
          <View className="w-11 h-11 rounded-2xl bg-brand-primary items-center justify-center">
            <Radio size={22} color="#FFFFFF" />
          </View>
          <View className="ml-3">
            <Text
              className={`text-lg font-extrabold tracking-tight ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {t('common.appNameFirst')}{' '}
              <Text className="text-brand-primary">
                {t('common.appNameSecond')}
              </Text>
            </Text>
            <Text className="text-[10px] font-bold uppercase tracking-wider text-brand-secondary">
              {activePlaylist ? activePlaylist.name : 'IPTV Hub'}
            </Text>
          </View>
        </View>

        {/* Visual Live Channel Counter Pill */}
        <View className="flex-row items-center px-3 py-1.5 rounded-2xl bg-brand-primary/15 border border-brand-primary/30">
          <Tv size={13} color="#eb2a2d" />
          <Text className="text-xs font-extrabold text-brand-primary ml-1.5">
            {channels.length}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1 mt-3.5"
        contentContainerStyle={{ paddingBottom: 10 }}
      >
        {/* 2. Instant Visual Resume Card (Only shows when user has watched a channel) */}
        {lastChannel && (
          <TouchableOpacity
            onPress={() => {
              navigation.closeDrawer();
              (navigation as any).navigate('Player', { channel: lastChannel });
            }}
            activeOpacity={0.85}
            className="flex-row items-center justify-between p-3 rounded-3xl bg-brand-primary mb-3.5"
          >
            <View className="flex-row items-center flex-1 pr-2">
              <View className="w-11 h-11 rounded-2xl bg-white items-center justify-center overflow-hidden">
                {lastChannel.logo ? (
                  <Image
                    source={{ uri: lastChannel.logo }}
                    className="w-8 h-8"
                    resizeMode="contain"
                  />
                ) : (
                  <Tv size={20} color="#eb2a2d" />
                )}
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-[9px] font-extrabold uppercase tracking-wider text-white/80">
                  {t('drawer.resumeWatching')}
                </Text>
                <Text
                  numberOfLines={1}
                  className="text-sm font-extrabold text-white mt-0.5"
                >
                  {lastChannel.name}
                </Text>
              </View>
            </View>
            <View className="w-10 h-10 rounded-2xl bg-white/20 items-center justify-center">
              <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
            </View>
          </TouchableOpacity>
        )}

        {/* 3. Icon-Driven 2x2 Visual Action Bento Grid (100% Functional) */}
        <View className="flex-row flex-wrap justify-between mb-3">
          {/* Tile 1: Sync Server M3U */}
          <TouchableOpacity
            onPress={handleSyncNow}
            disabled={isSyncing}
            activeOpacity={0.8}
            className={`w-[48.5%] p-3.5 mb-2.5 rounded-3xl border items-center justify-center ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            <View className="w-12 h-12 rounded-2xl bg-brand-secondary/15 items-center justify-center mb-2">
              {isSyncing ? (
                <ActivityIndicator size="small" color="#357ef0" />
              ) : (
                <RefreshCw size={22} color="#357ef0" />
              )}
            </View>
            <Text
              numberOfLines={1}
              className={`text-xs font-extrabold ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {currentLang === 'bn' ? 'সিঙ্ক প্লেলিস্ট' : 'Sync M3U'}
            </Text>
          </TouchableOpacity>

          {/* Tile 2: Surprise / Shuffle Channel Play */}
          <TouchableOpacity
            onPress={handlePlayRandomChannel}
            activeOpacity={0.8}
            className={`w-[48.5%] p-3.5 mb-2.5 rounded-3xl border items-center justify-center ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            <View className="w-12 h-12 rounded-2xl bg-brand-primary/15 items-center justify-center mb-2">
              <Shuffle size={22} color="#eb2a2d" />
            </View>
            <Text
              numberOfLines={1}
              className={`text-xs font-extrabold ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {currentLang === 'bn' ? 'র‍্যান্ডম টিভি' : 'Surprise TV'}
            </Text>
          </TouchableOpacity>

          {/* Tile 3: Add New Playlist */}
          <TouchableOpacity
            onPress={() => {
              navigation.closeDrawer();
              navigation.navigate('AddPlaylist' as never);
            }}
            activeOpacity={0.8}
            className={`w-[48.5%] p-3.5 rounded-3xl border items-center justify-center ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            <View className="w-12 h-12 rounded-2xl bg-emerald-500/15 items-center justify-center mb-2">
              <Plus size={24} color="#10B981" />
            </View>
            <Text
              numberOfLines={1}
              className={`text-xs font-extrabold ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {t('drawer.newM3u')}
            </Text>
          </TouchableOpacity>

          {/* Tile 4: Clear Watch History */}
          <TouchableOpacity
            onPress={handleClearHistory}
            activeOpacity={0.8}
            className={`w-[48.5%] p-3.5 rounded-3xl border items-center justify-center ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            <View className="w-12 h-12 rounded-2xl bg-amber-500/15 items-center justify-center mb-2">
              <Trash2 size={21} color="#F59E0B" />
            </View>
            <Text
              numberOfLines={1}
              className={`text-xs font-extrabold ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {currentLang === 'bn'
                ? `ক্লিয়ার (${recentChannels.length})`
                : `Clear (${recentChannels.length})`}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 4. Visual Icon Buffer Engine Selector (Directly Synced with PlayerScreen) */}
        <View
          className={`p-3 rounded-3xl border mb-3.5 ${
            isDarkMode
              ? 'bg-dark-card border-dark-border'
              : 'bg-light-card border-light-border'
          }`}
        >
          <View className="flex-row justify-between">
            {(
              [
                {
                  key: 'live',
                  badge: '0s',
                  label: t('drawer.modeFast'),
                  icon: Flame,
                },
                {
                  key: 'smooth5s',
                  badge: '-5s',
                  label: t('drawer.modeBalanced'),
                  icon: Zap,
                },
                {
                  key: 'lagfree10s',
                  badge: '-10s',
                  label: t('drawer.modeStable'),
                  icon: ShieldCheck,
                },
              ] as const
            ).map(mode => {
              const active = lagPreset === mode.key;
              const Icon = mode.icon;
              return (
                <TouchableOpacity
                  key={mode.key}
                  onPress={() => setLagPreset(mode.key as LagFreePreset)}
                  activeOpacity={0.8}
                  className={`flex-1 py-2.5 mx-1 rounded-2xl items-center border ${
                    active
                      ? 'bg-brand-secondary border-brand-secondary'
                      : isDarkMode
                      ? 'bg-dark-elevated border-transparent'
                      : 'bg-white border-light-border'
                  }`}
                >
                  <View className="flex-row items-center">
                    <Icon size={13} color={active ? '#FFFFFF' : '#357ef0'} />
                    <Text
                      className={`text-xs font-extrabold ml-1 ${
                        active
                          ? 'text-white'
                          : isDarkMode
                          ? 'text-white'
                          : 'text-dark-bg'
                      }`}
                    >
                      {mode.badge}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    className={`text-[10px] font-semibold mt-0.5 ${
                      active ? 'text-white/85' : 'text-slate-400'
                    }`}
                  >
                    {mode.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 5. Visual Playlist Switcher Chips */}
        {playlists.length > 0 && (
          <View
            className={`p-3 rounded-3xl border ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {playlists.map((pl: Playlist) => {
                const isSelected = pl.id === activePlaylistId;
                return (
                  <TouchableOpacity
                    key={pl.id}
                    onPress={() => {
                      setActivePlaylist(pl.id);
                      navigation.closeDrawer();
                    }}
                    activeOpacity={0.8}
                    className={`flex-row items-center px-3.5 py-2.5 rounded-2xl mr-2 border ${
                      isSelected
                        ? 'bg-brand-primary border-brand-primary'
                        : isDarkMode
                        ? 'bg-dark-elevated border-dark-border'
                        : 'bg-white border-light-border'
                    }`}
                  >
                    <View
                      className={`w-6 h-6 rounded-lg items-center justify-center mr-2 ${
                        isSelected ? 'bg-white/20' : 'bg-brand-secondary/15'
                      }`}
                    >
                      {isSelected ? (
                        <Check size={13} color="#FFFFFF" />
                      ) : (
                        <Tv size={13} color="#357ef0" />
                      )}
                    </View>
                    <View>
                      <Text
                        numberOfLines={1}
                        className={`text-xs font-extrabold ${
                          isSelected
                            ? 'text-white'
                            : isDarkMode
                            ? 'text-white'
                            : 'text-dark-bg'
                        }`}
                      >
                        {pl.name}
                      </Text>
                      <Text
                        className={`text-[9px] font-bold ${
                          isSelected ? 'text-white/80' : 'text-slate-400'
                        }`}
                      >
                        {pl.totalCount} CH
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      {/* 6. Visual Language Flag Pills + Theme Icon Button */}
      <View className="flex-row items-center justify-between mb-3">
        <View
          className={`flex-row items-center p-1 rounded-2xl border flex-1 mr-2 ${
            isDarkMode
              ? 'bg-dark-card border-dark-border'
              : 'bg-light-card border-light-border'
          }`}
        >
          {Object.entries(availableLanguages).map(
            ([code, lang]: [string, any]) => {
              const active = currentLang === code;
              return (
                <TouchableOpacity
                  key={code}
                  onPress={() => i18n.changeLanguage(code)}
                  className={`flex-1 flex-row items-center justify-center py-2 rounded-xl ${
                    active ? 'bg-brand-secondary' : 'bg-transparent'
                  }`}
                >
                  <Text className="text-sm mr-1.5">{lang.flag}</Text>
                  <Text
                    className={`text-xs font-extrabold ${
                      active
                        ? 'text-white'
                        : isDarkMode
                        ? 'text-slate-300'
                        : 'text-slate-700'
                    }`}
                  >
                    {lang.nativeName}
                  </Text>
                </TouchableOpacity>
              );
            },
          )}
        </View>

        <TouchableOpacity
          onPress={toggleTheme}
          activeOpacity={0.8}
          className={`w-11 h-11 rounded-2xl items-center justify-center border ${
            isDarkMode
              ? 'bg-dark-card border-dark-border'
              : 'bg-light-card border-light-border'
          }`}
        >
          {isDarkMode ? (
            <Sun size={19} color="#F59E0B" />
          ) : (
            <Moon size={19} color="#357ef0" />
          )}
        </TouchableOpacity>
      </View>

      {/* 7. Compact Full-Width Developer Card with Website Icon Redirect */}
      <View
        className={`w-full flex-row items-center justify-between px-3.5 py-2.5 rounded-2xl border ${
          isDarkMode
            ? 'bg-dark-bg border-dark-border'
            : 'bg-light-card border-light-border'
        }`}
      >
        <View className="flex-row items-center flex-1 pr-2">
          <View className="w-9 h-9 rounded-xl bg-brand-primary/15 items-center justify-center">
            <Code2 size={18} color="#eb2a2d" />
          </View>
          <View className="ml-2.5 flex-1">
            <Text className="text-[9px] font-bold uppercase tracking-wider text-brand-secondary">
              {t('drawer.developerRole')}
            </Text>
            <Text
              numberOfLines={1}
              className={`text-xs font-extrabold ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {t('drawer.developerName')}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleOpenWebsite}
          activeOpacity={0.8}
          className="w-9 h-9 rounded-xl bg-brand-primary items-center justify-center"
        >
          <ExternalLink size={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={props => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        overlayColor: 'rgba(9, 13, 22, 0.72)',
        drawerStyle: {
          width: 310,
          backgroundColor: 'transparent',
        },
      }}
    >
      <Drawer.Screen name="MainTabs" component={BottomTabNavigator} />
    </Drawer.Navigator>
  );
}
