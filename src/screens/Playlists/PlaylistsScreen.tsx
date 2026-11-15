import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  ListVideo,
  Plus,
  Trash2,
  CheckCircle2,
  Globe,
  FileText,
  RefreshCw,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import AppHeader from '../../components/common/AppHeader';
import { useThemeStore } from '../../store/useThemeStore';
import { usePlaylistStore } from '../../store/usePlaylistStore';
import { Playlist } from '../../types';

export default function PlaylistsScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { isDarkMode } = useThemeStore();
  const {
    playlists,
    activePlaylistId,
    setActivePlaylist,
    deletePlaylist,
    syncPlaylist,
  } = usePlaylistStore();

  const [syncingId, setSyncingId] = useState<string | null>(null);

  const handleSyncItem = async (item: Playlist) => {
    setSyncingId(item.id);
    const res = await syncPlaylist(item.id, false);
    setSyncingId(null);

    if (res.success) {
      Alert.alert(
        'Synced ✅',
        `"${item.name}" is now up to date with ${res.count} channels.`,
      );
    } else {
      Alert.alert('Sync Failed', res.error || 'Could not sync from server.');
    }
  };

  const confirmDelete = (item: Playlist) => {
    Alert.alert(
      'Delete Playlist',
      `Are you sure you want to remove "${item.name}"?`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => deletePlaylist(item.id),
        },
      ],
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      className={`flex-1 ${isDarkMode ? 'bg-dark-bg' : 'bg-light-bg'}`}
    >
      <AppHeader title={t('nav.playlists')} />

      {playlists.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="w-20 h-20 rounded-3xl bg-brand-secondary/15 items-center justify-center mb-4">
            <ListVideo size={36} color="#357ef0" />
          </View>
          <Text
            className={`text-lg font-extrabold ${
              isDarkMode ? 'text-white' : 'text-dark-bg'
            }`}
          >
            No IPTV Playlists Saved
          </Text>
          <Text className="text-xs text-slate-400 text-center mt-1.5 mb-6">
            Add multiple M3U links or local playlist files and switch between
            them anytime.
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('AddPlaylist')}
            className="flex-row items-center bg-brand-primary px-6 py-3.5 rounded-3xl"
          >
            <Plus size={18} color="#FFFFFF" />
            <Text className="text-white font-bold text-sm ml-2">
              {t('playlist.addTitle')}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={playlists}
          keyExtractor={(item: Playlist) => item.id}
          contentContainerStyle={{ padding: 20 }}
          renderItem={({ item }: { item: Playlist }) => {
            const isActive = item.id === activePlaylistId;
            const isItemSyncing = syncingId === item.id;

            return (
              <TouchableOpacity
                onPress={() => setActivePlaylist(item.id)}
                activeOpacity={0.85}
                className={`p-4 mb-3.5 rounded-3xl border ${
                  isActive
                    ? 'bg-brand-primary/10 border-brand-primary'
                    : isDarkMode
                    ? 'bg-dark-surface border-dark-border'
                    : 'bg-light-surface border-light-border'
                }`}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1 pr-3">
                    <View
                      className={`w-12 h-12 rounded-2xl items-center justify-center ${
                        isActive ? 'bg-brand-primary' : 'bg-brand-secondary/15'
                      }`}
                    >
                      {item.type === 'url' ? (
                        <Globe
                          size={22}
                          color={isActive ? '#FFFFFF' : '#357ef0'}
                        />
                      ) : (
                        <FileText
                          size={22}
                          color={isActive ? '#FFFFFF' : '#357ef0'}
                        />
                      )}
                    </View>

                    <View className="ml-3.5 flex-1">
                      <View className="flex-row items-center">
                        <Text
                          numberOfLines={1}
                          className={`text-base font-extrabold ${
                            isDarkMode ? 'text-white' : 'text-dark-bg'
                          }`}
                        >
                          {item.name}
                        </Text>
                        {isActive && (
                          <View className="ml-2 px-2 py-0.5 rounded-pill bg-brand-primary">
                            <Text className="text-[9px] font-bold text-white uppercase">
                              Active
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text
                        numberOfLines={1}
                        className="text-xs text-slate-400 mt-0.5"
                      >
                        {item.totalCount} Channels •{' '}
                        {Math.max(0, item.categories.length - 1)} Groups
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center">
                    {isActive && (
                      <CheckCircle2
                        size={19}
                        color="#eb2a2d"
                        style={{ marginRight: 8 }}
                      />
                    )}

                    {/* Individual Sync Button for URL Playlists */}
                    {item.type === 'url' && (
                      <TouchableOpacity
                        onPress={() => handleSyncItem(item)}
                        disabled={isItemSyncing}
                        className="p-2.5 rounded-xl bg-brand-secondary/15 mr-2"
                      >
                        {isItemSyncing ? (
                          <ActivityIndicator size="small" color="#357ef0" />
                        ) : (
                          <RefreshCw size={17} color="#357ef0" />
                        )}
                      </TouchableOpacity>
                    )}

                    <TouchableOpacity
                      onPress={() => confirmDelete(item)}
                      className="p-2.5 rounded-xl bg-red-500/10"
                    >
                      <Trash2 size={17} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
