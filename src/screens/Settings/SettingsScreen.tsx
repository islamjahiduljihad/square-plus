import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import {
  Moon,
  Sun,
  Globe,
  CheckCircle2,
  Tv,
  Zap,
  Scaling,
  Maximize2,
  RefreshCw,
  Trash2,
  HeartOff,
  Code2,
  ExternalLink,
  Flame,
  ShieldCheck,
} from 'lucide-react-native';

import AppHeader from '../../components/common/AppHeader';
import { useThemeStore } from '../../store/useThemeStore';
import { usePlaylistStore } from '../../store/usePlaylistStore';
import {
  usePlayerStore,
  LagFreePreset,
  ResizeModeType,
} from '../../store/usePlayerStore';
import { availableLanguages } from '../../i18n/locales';

const DEVELOPER_WEBSITE = 'https://turex.studio';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { isDarkMode, toggleTheme } = useThemeStore();
  const {
    playlists,
    activePlaylistId,
    recentChannels,
    favorites,
    isSyncing,
    syncPlaylist,
    clearRecentHistory,
  } = usePlaylistStore();

  const {
    lagPreset,
    defaultResizeMode,
    autoFullscreen,
    autoSyncOnStart,
    setLagPreset,
    setDefaultResizeMode,
    toggleAutoFullscreen,
    toggleAutoSyncOnStart,
    loadPlayerSettings,
  } = usePlayerStore();

  useEffect(() => {
    loadPlayerSettings();
  }, [loadPlayerSettings]);

  const currentLang = i18n.language || 'en';
  const isBn = currentLang === 'bn';
  const activePlaylist = playlists.find(p => p.id === activePlaylistId);

  const handleSyncActiveNow = async () => {
    if (!activePlaylist) {
      Alert.alert(
        isBn ? 'প্লেলিস্ট নেই' : 'No Playlist',
        isBn
          ? 'প্রথমে একটি প্লেলিস্ট যোগ করুন।'
          : 'Please add a playlist first.',
      );
      return;
    }
    const res = await syncPlaylist(activePlaylist.id, false);
    if (res.success) {
      Alert.alert(
        isBn ? 'সিঙ্ক সম্পন্ন ✅' : 'Sync Complete ✅',
        `${activePlaylist.name} (${res.count} channels)`,
      );
    } else {
      Alert.alert('Notice', res.error || 'Sync failed.');
    }
  };

  const handleClearFavorites = () => {
    if (favorites.length === 0) return;
    Alert.alert(
      isBn ? 'সব ফেভারিট মুছে ফেলবেন?' : 'Clear All Favorites?',
      isBn
        ? `আপনার সেভ করা ${favorites.length} টি ফেভারিট চ্যানেল রিমুভ হয়ে যাবে।`
        : `This will remove all ${favorites.length} saved channels from Favorites.`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('@square_plus_favorites');
            usePlaylistStore.setState({ favorites: [] });
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      className={`flex-1 ${isDarkMode ? 'bg-dark-bg' : 'bg-light-bg'}`}
    >
      <AppHeader title={t('nav.settings')} showAdd={false} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20, paddingBottom: 36 }}
      >
        {/* 1. APPEARANCE SECTION */}
        <Text className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 px-1">
          {t('settings.appearance')}
        </Text>
        <View
          className={`flex-row items-center justify-between p-4 rounded-3xl border mb-6 ${
            isDarkMode
              ? 'bg-dark-surface border-dark-border'
              : 'bg-light-surface border-light-border'
          }`}
        >
          <View className="flex-row items-center flex-1 pr-3">
            <View className="w-11 h-11 rounded-2xl bg-brand-primary/15 items-center justify-center">
              {isDarkMode ? (
                <Moon size={20} color="#eb2a2d" />
              ) : (
                <Sun size={20} color="#F59E0B" />
              )}
            </View>
            <View className="ml-3.5 flex-1">
              <Text
                className={`text-sm font-extrabold ${
                  isDarkMode ? 'text-white' : 'text-dark-bg'
                }`}
              >
                {t('settings.darkMode')}
              </Text>
              <Text className="text-xs text-slate-400 mt-0.5">
                {isBn
                  ? 'সিগনেচার #090D16 ডার্ক অথবা লাইট থিম'
                  : 'Switch between #090D16 Dark & Light theme'}
              </Text>
            </View>
          </View>

          <Switch
            value={isDarkMode}
            onValueChange={toggleTheme}
            trackColor={{ false: '#CBD5E1', true: '#eb2a2d' }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* 2. PLAYER & STREAM BUFFER ENGINE (100% REAL) */}
        <Text className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 px-1">
          {t('settings.playerSettings')}
        </Text>
        <View
          className={`p-4 rounded-3xl border mb-6 ${
            isDarkMode
              ? 'bg-dark-surface border-dark-border'
              : 'bg-light-surface border-light-border'
          }`}
        >
          {/* A. Anti-Lag Buffer Mode Selector */}
          <View className="flex-row items-center mb-3">
            <View className="w-9 h-9 rounded-xl bg-brand-secondary/15 items-center justify-center">
              <Zap size={18} color="#357ef0" />
            </View>
            <View className="ml-3 flex-1">
              <Text
                className={`text-sm font-extrabold ${
                  isDarkMode ? 'text-white' : 'text-dark-bg'
                }`}
              >
                {t('drawer.bufferMode')}
              </Text>
              <Text className="text-[11px] text-slate-400">
                {isBn
                  ? 'নেট স্লো হলে বাফার বাড়িয়ে ল্যাগ-ফ্রি টিভি দেখুন'
                  : 'Pre-buffer live stream to prevent freezing'}
              </Text>
            </View>
          </View>

          <View className="flex-row justify-between mb-4">
            {(
              [
                {
                  key: 'live',
                  badge: '0s Live',
                  sub: t('drawer.modeFast'),
                  icon: Flame,
                },
                {
                  key: 'smooth5s',
                  badge: '-5s Smooth',
                  sub: t('drawer.modeBalanced'),
                  icon: Zap,
                },
                {
                  key: 'lagfree10s',
                  badge: '-10s Zero-Lag',
                  sub: t('drawer.modeStable'),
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
                      ? 'bg-dark-card border-dark-border'
                      : 'bg-light-card border-light-border'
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
                    className={`text-[10px] font-semibold mt-0.5 ${
                      active ? 'text-white/80' : 'text-slate-400'
                    }`}
                  >
                    {mode.sub}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* B. Default Video Aspect Ratio */}
          <View className="pt-3.5 border-t border-slate-500/15 mb-4">
            <View className="flex-row items-center mb-2.5">
              <View className="w-9 h-9 rounded-xl bg-brand-primary/15 items-center justify-center">
                <Scaling size={18} color="#eb2a2d" />
              </View>
              <View className="ml-3 flex-1">
                <Text
                  className={`text-sm font-extrabold ${
                    isDarkMode ? 'text-white' : 'text-dark-bg'
                  }`}
                >
                  {isBn ? 'ডিফল্ট ভিডিও সাইজ' : 'Default Video Fit'}
                </Text>
                <Text className="text-[11px] text-slate-400">
                  {isBn
                    ? 'প্লেয়ার ওপেন করলে ভিডিও স্ক্রিনে কীভাবে ফিট হবে'
                    : 'Choose default aspect ratio when opening streams'}
                </Text>
              </View>
            </View>

            <View className="flex-row justify-between">
              {(['contain', 'cover', 'stretch'] as ResizeModeType[]).map(
                ratio => {
                  const active = defaultResizeMode === ratio;
                  return (
                    <TouchableOpacity
                      key={ratio}
                      onPress={() => setDefaultResizeMode(ratio)}
                      className={`flex-1 py-2 mx-1 rounded-xl items-center border ${
                        active
                          ? 'bg-brand-primary border-brand-primary'
                          : isDarkMode
                          ? 'bg-dark-card border-dark-border'
                          : 'bg-light-card border-light-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-extrabold uppercase ${
                          active
                            ? 'text-white'
                            : isDarkMode
                            ? 'text-slate-300'
                            : 'text-slate-700'
                        }`}
                      >
                        {ratio}
                      </Text>
                    </TouchableOpacity>
                  );
                },
              )}
            </View>
          </View>

          {/* C. Auto Landscape Fullscreen on Channel Play */}
          <View className="flex-row items-center justify-between pt-3.5 border-t border-slate-500/15">
            <View className="flex-row items-center flex-1 pr-3">
              <View className="w-9 h-9 rounded-xl bg-emerald-500/15 items-center justify-center">
                <Maximize2 size={17} color="#10B981" />
              </View>
              <View className="ml-3 flex-1">
                <Text
                  className={`text-sm font-extrabold ${
                    isDarkMode ? 'text-white' : 'text-dark-bg'
                  }`}
                >
                  {isBn ? 'অটো ফুলস্ক্রিন ল্যান্ডস্কেপ' : 'Auto Landscape Mode'}
                </Text>
                <Text className="text-[11px] text-slate-400">
                  {isBn
                    ? 'চ্যানেল প্লে করলেই সরাসরি ফুলস্ক্রিনে রোটেট হবে'
                    : 'Rotate to landscape automatically when playing TV'}
                </Text>
              </View>
            </View>

            <Switch
              value={autoFullscreen}
              onValueChange={toggleAutoFullscreen}
              trackColor={{ false: '#CBD5E1', true: '#10B981' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* 3. PLAYLIST SYNC & STORAGE MANAGEMENT (100% REAL) */}
        <Text className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2.5 px-1">
          {isBn ? 'প্লেলিস্ট সিঙ্ক ও ডাটা' : 'Playlist Sync & Storage'}
        </Text>
        <View
          className={`p-4 rounded-3xl border mb-6 ${
            isDarkMode
              ? 'bg-dark-surface border-dark-border'
              : 'bg-light-surface border-light-border'
          }`}
        >
          {/* Auto-Sync on Startup Toggle */}
          <View className="flex-row items-center justify-between pb-3.5 border-b border-slate-500/15">
            <View className="flex-row items-center flex-1 pr-3">
              <View className="w-9 h-9 rounded-xl bg-brand-secondary/15 items-center justify-center">
                <RefreshCw size={17} color="#357ef0" />
              </View>
              <View className="ml-3 flex-1">
                <Text
                  className={`text-sm font-extrabold ${
                    isDarkMode ? 'text-white' : 'text-dark-bg'
                  }`}
                >
                  {isBn ? 'অটো-সিঙ্ক প্লেলিস্ট' : 'Auto-Sync on App Launch'}
                </Text>
                <Text className="text-[11px] text-slate-400">
                  {isBn
                    ? 'অ্যাপ ওপেন করলেই সার্ভার থেকে নতুন চ্যানেল আপডেট হবে'
                    : 'Fetch latest M3U channels from server on startup'}
                </Text>
              </View>
            </View>

            <Switch
              value={autoSyncOnStart}
              onValueChange={toggleAutoSyncOnStart}
              trackColor={{ false: '#CBD5E1', true: '#357ef0' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Manual Sync Active Playlist Button */}
          <TouchableOpacity
            onPress={handleSyncActiveNow}
            disabled={isSyncing}
            className="flex-row items-center justify-between py-3.5 border-b border-slate-500/15"
          >
            <View className="flex-row items-center flex-1">
              <View className="w-9 h-9 rounded-xl bg-brand-primary/15 items-center justify-center">
                {isSyncing ? (
                  <ActivityIndicator size="small" color="#eb2a2d" />
                ) : (
                  <RefreshCw size={17} color="#eb2a2d" />
                )}
              </View>
              <View className="ml-3">
                <Text
                  className={`text-sm font-extrabold ${
                    isDarkMode ? 'text-white' : 'text-dark-bg'
                  }`}
                >
                  {isBn
                    ? 'এখনই প্লেলিস্ট সিঙ্ক করুন'
                    : 'Sync Active Playlist Now'}
                </Text>
                <Text className="text-[11px] text-slate-400">
                  {activePlaylist
                    ? `${activePlaylist.name} (${activePlaylist.totalCount} CH)`
                    : isBn
                    ? 'কোনো সক্রিয় প্লেলিস্ট নেই'
                    : 'No active playlist'}
                </Text>
              </View>
            </View>
            <Text className="text-xs font-extrabold text-brand-primary">
              {isBn ? 'সিঙ্ক' : 'SYNC'}
            </Text>
          </TouchableOpacity>

          {/* Clear Watch History */}
          <TouchableOpacity
            onPress={async () => {
              await clearRecentHistory();
              Alert.alert('✅', t('drawer.historyCleared'));
            }}
            className="flex-row items-center justify-between py-3.5 border-b border-slate-500/15"
          >
            <View className="flex-row items-center flex-1">
              <View className="w-9 h-9 rounded-xl bg-amber-500/15 items-center justify-center">
                <Trash2 size={17} color="#F59E0B" />
              </View>
              <View className="ml-3">
                <Text
                  className={`text-sm font-extrabold ${
                    isDarkMode ? 'text-white' : 'text-dark-bg'
                  }`}
                >
                  {t('drawer.clearHistory')}
                </Text>
                <Text className="text-[11px] text-slate-400">
                  {t('drawer.clearHistorySub', {
                    count: recentChannels.length,
                  })}
                </Text>
              </View>
            </View>
            <Text className="text-xs font-extrabold text-amber-500">
              {recentChannels.length}
            </Text>
          </TouchableOpacity>

          {/* Clear Favorites */}
          <TouchableOpacity
            onPress={handleClearFavorites}
            className="flex-row items-center justify-between pt-3.5"
          >
            <View className="flex-row items-center flex-1">
              <View className="w-9 h-9 rounded-xl bg-red-500/15 items-center justify-center">
                <HeartOff size={17} color="#EF4444" />
              </View>
              <View className="ml-3">
                <Text
                  className={`text-sm font-extrabold ${
                    isDarkMode ? 'text-white' : 'text-dark-bg'
                  }`}
                >
                  {isBn
                    ? 'সব ফেভারিট চ্যানেল মুছুন'
                    : 'Reset Favorite Channels'}
                </Text>
                <Text className="text-[11px] text-slate-400">
                  {isBn
                    ? `${favorites.length} টি চ্যানেল ফেভারিটে সেভ আছে`
                    : `${favorites.length} channels saved in favorites`}
                </Text>
              </View>
            </View>
            <Text className="text-xs font-extrabold text-red-500">
              {favorites.length}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 4. DYNAMIC MULTI-LANGUAGE SELECTOR */}
        <View className="flex-row items-center mb-2.5 px-1">
          <Globe size={14} color="#357ef0" />
          <Text className="text-xs font-extrabold uppercase tracking-wider text-slate-400 ml-1.5">
            {t('settings.selectLanguage')}
          </Text>
        </View>

        <View
          className={`p-3 rounded-3xl border mb-6 ${
            isDarkMode
              ? 'bg-dark-surface border-dark-border'
              : 'bg-light-surface border-light-border'
          }`}
        >
          {Object.entries(availableLanguages).map(
            ([code, lang]: [string, any]) => {
              const isSelected = currentLang === code;
              return (
                <TouchableOpacity
                  key={code}
                  onPress={() => i18n.changeLanguage(code)}
                  activeOpacity={0.8}
                  className={`flex-row items-center justify-between p-3.5 mb-2 rounded-2xl border ${
                    isSelected
                      ? 'bg-brand-secondary/15 border-brand-secondary'
                      : isDarkMode
                      ? 'bg-dark-card border-dark-border'
                      : 'bg-light-card border-light-border'
                  }`}
                >
                  <View className="flex-row items-center">
                    <Text className="text-2xl mr-3">{lang.flag}</Text>
                    <View>
                      <Text
                        className={`text-sm font-extrabold ${
                          isDarkMode ? 'text-white' : 'text-dark-bg'
                        }`}
                      >
                        {lang.nativeName}
                      </Text>
                      <Text className="text-xs text-slate-400">
                        {lang.name}
                      </Text>
                    </View>
                  </View>

                  {isSelected && <CheckCircle2 size={20} color="#357ef0" />}
                </TouchableOpacity>
              );
            },
          )}
        </View>

        {/* 5. ABOUT & DEVELOPER BRAND CARD */}
        <View
          className={`p-5 rounded-3xl border ${
            isDarkMode
              ? 'bg-dark-surface border-dark-border'
              : 'bg-light-surface border-light-border'
          }`}
        >
          <View className="flex-row items-center justify-between pb-4 border-b border-slate-500/15">
            <View className="flex-row items-center">
              <View className="w-12 h-12 rounded-2xl bg-brand-primary items-center justify-center">
                <Tv size={24} color="#FFFFFF" />
              </View>
              <View className="ml-3.5">
                <Text
                  className={`text-base font-extrabold ${
                    isDarkMode ? 'text-white' : 'text-dark-bg'
                  }`}
                >
                  {t('common.appNameFirst')}{' '}
                  <Text className="text-brand-primary">
                    {t('common.appNameSecond')}
                  </Text>{' '}
                  v1.0.0
                </Text>
                <Text className="text-xs text-slate-400 mt-0.5">
                  {t('common.tagline')}
                </Text>
              </View>
            </View>
          </View>

          <View className="flex-row items-center justify-between pt-4">
            <View className="flex-row items-center">
              <View className="w-9 h-9 rounded-xl bg-brand-secondary/15 items-center justify-center">
                <Code2 size={18} color="#357ef0" />
              </View>
              <View className="ml-3">
                <Text className="text-[10px] font-bold uppercase text-brand-secondary">
                  {t('drawer.developerRole')}
                </Text>
                <Text
                  className={`text-xs font-extrabold ${
                    isDarkMode ? 'text-white' : 'text-dark-bg'
                  }`}
                >
                  {t('drawer.developerName')}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => Linking.openURL(DEVELOPER_WEBSITE)}
              activeOpacity={0.8}
              className="w-9 h-9 rounded-xl bg-brand-primary items-center justify-center"
            >
              <ExternalLink size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
