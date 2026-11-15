import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Menu, Search, Plus, Radio, RefreshCw } from 'lucide-react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../../store/useThemeStore';
import { usePlaylistStore } from '../../store/usePlaylistStore';
import { Playlist } from '../../types';

interface AppHeaderProps {
  title?: string;
  showSearch?: boolean;
  showAdd?: boolean;
  showSync?: boolean;
}

export default function AppHeader({
  title,
  showSearch = true,
  showAdd = true,
  showSync = true,
}: AppHeaderProps) {
  const navigation = useNavigation<any>();
  const { isDarkMode }:any = useThemeStore();
  const { t } = useTranslation();
  const { playlists, activePlaylistId, channels, isSyncing, syncPlaylist } =
    usePlaylistStore();

  const activePlaylist: Playlist | undefined = playlists.find(
    (p: Playlist) => p.id === activePlaylistId,
  );

  const handleManualSync = async () => {
    if (!activePlaylist) {
      navigation.navigate('AddPlaylist');
      return;
    }
    const res = await syncPlaylist(activePlaylist.id, false);
    if (res.success) {
      const diffText =
        res.diff && res.diff > 0
          ? ` (+${res.diff} new channels added!)`
          : ' (All stream links are up to date)';
      Alert.alert(
        'Playlist Synced ✅',
        `${activePlaylist.name} updated with ${res.count} live channels${diffText}.`,
      );
    } else {
      Alert.alert('Sync Notice', res.error || 'Could not sync playlist.');
    }
  };

  return (
    <View
      className={`w-full flex-row items-center justify-between px-5 py-3.5 border-b ${
        isDarkMode
          ? 'bg-dark border-dark-border'
          : 'bg-light border-light-border'
      }`}
    >
      {/* Left: Drawer Trigger + Brand Identity & Live Channel Status */}
      <View className="flex-row items-center flex-1 pr-3">
        <TouchableOpacity
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          activeOpacity={0.75}
          className={`w-11 h-11 rounded-2xl items-center justify-center border ${
            isDarkMode
              ? 'bg-dark-card border-dark-border'
              : 'bg-light-card border-light-border'
          }`}
        >
          <Menu size={20} color={isDarkMode ? '#F8FAFC' : '#090D16'} />
        </TouchableOpacity>

        <View className="ml-3.5 flex-1">
          <View className="flex-row items-center">
            <View className="w-6 h-6 rounded-lg bg-brand-primary items-center justify-center mr-1.5">
              <Radio size={13} color="#FFFFFF" />
            </View>
            <Text
              numberOfLines={1}
              className={`text-lg font-extrabold tracking-tight ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {!title ? (
                <>
                  {t('common.appNameFirst')}{' '}
                  <Text className="text-brand-primary">
                    {t('common.appNameSecond')}
                  </Text>
                </>
              ) : (
                title
              )}
            </Text>
          </View>

          {/* Active Playlist Live Indicator */}
          <View className="flex-row items-center mt-0.5">
            <View
              className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                channels.length > 0 ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <Text
              numberOfLines={1}
              className="text-[11px] font-semibold text-slate-400"
            >
              {activePlaylist
                ? `${activePlaylist.name} • ${channels.length} CH`
                : t('drawer.noActiveStream')}
            </Text>
          </View>
        </View>
      </View>

      {/* Right: Unified Action Dock (Sync, Search, Add) */}
      <View
        className={`flex-row items-center p-1 rounded-2xl border ${
          isDarkMode
            ? 'bg-dark-card border-dark-border'
            : 'bg-light-card border-light-border'
        }`}
      >
        {showSync && activePlaylist?.type === 'url' && (
          <TouchableOpacity
            onPress={handleManualSync}
            disabled={isSyncing}
            activeOpacity={0.75}
            className="w-9 h-9 rounded-xl items-center justify-center mr-1"
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color="#357ef0" />
            ) : (
              <RefreshCw size={17} color="#357ef0" />
            )}
          </TouchableOpacity>
        )}

        {showSearch && (
          <TouchableOpacity
            onPress={() => navigation.navigate('Search')}
            activeOpacity={0.75}
            className="w-9 h-9 rounded-xl items-center justify-center mr-1"
          >
            <Search size={17} color={isDarkMode ? '#94A3B8' : '#475569'} />
          </TouchableOpacity>
        )}

        {showAdd && (
          <TouchableOpacity
            onPress={() => navigation.navigate('AddPlaylist')}
            activeOpacity={0.85}
            className="w-9 h-9 rounded-xl bg-brand-primary items-center justify-center"
          >
            <Plus size={18} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
