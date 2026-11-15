import React from 'react';
import { View, Text, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Heart } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import AppHeader from '../../components/common/AppHeader';
import ChannelCard from '../../components/channel/ChannelCard';
import { useThemeStore } from '../../store/useThemeStore';
import { usePlaylistStore } from '../../store/usePlaylistStore';
import { Channel } from '../../types';

export default function FavoritesScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { isDarkMode } = useThemeStore();
  const { favorites, addToRecent } = usePlaylistStore();

  const handlePlay = (channel: Channel) => {
    addToRecent(channel);
    navigation.navigate('Player', { channel });
  };

  return (
    <SafeAreaView
      edges={['top']}
      className={`flex-1 ${isDarkMode ? 'bg-dark-bg' : 'bg-light-bg'}`}
    >
      <AppHeader title={t('nav.favorites')} />

      {favorites.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="w-20 h-20 rounded-3xl bg-brand-primary/15 items-center justify-center mb-4">
            <Heart size={36} color="#eb2a2d" />
          </View>
          <Text
            className={`text-lg font-extrabold ${
              isDarkMode ? 'text-white' : 'text-dark-bg'
            }`}
          >
            No Favorite Channels Yet
          </Text>
          <Text className="text-xs text-slate-400 text-center mt-1.5">
            Tap the heart icon on any live TV channel to pin it here for quick
            access.
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item: Channel) => `fav_${item.id}`}
          contentContainerStyle={{ padding: 20 }}
          renderItem={({ item }) => (
            <ChannelCard channel={item} variant="list" onPress={handlePlay} />
          )}
        />
      )}
    </SafeAreaView>
  );
}
