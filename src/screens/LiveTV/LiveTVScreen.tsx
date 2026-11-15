import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Search, LayoutGrid, List, Tv, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import AppHeader from '../../components/common/AppHeader';
import CategoryPills from '../../components/channel/CategoryPills';
import ChannelCard from '../../components/channel/ChannelCard';
import { useThemeStore } from '../../store/useThemeStore';
import { usePlaylistStore } from '../../store/usePlaylistStore';
import { Channel, RootStackParamList } from '../../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function LiveTVScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { t } = useTranslation();
  const { isDarkMode } = useThemeStore();
  const { channels, categories, addToRecent } = usePlaylistStore();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredChannels = useMemo(() => {
    return channels.filter((ch: Channel) => {
      const matchesCategory =
        selectedCategory === 'All' || ch.category === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        ch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ch.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [channels, selectedCategory, searchQuery]);

  const handlePlay = (channel: Channel) => {
    addToRecent(channel);
    navigation.navigate('Player', { channel });
  };

  return (
    <SafeAreaView
      edges={['top']}
      className={`flex-1 ${isDarkMode ? 'bg-dark-bg' : 'bg-light-bg'}`}
    >
      <AppHeader title={t('nav.liveTv')} showSearch={false} />

      {/* Search & Layout Toggle Bar */}
      <View className="flex-row items-center px-5 pt-3.5 pb-1">
        <View
          className={`flex-1 flex-row items-center px-4 h-12 rounded-2xl border mr-2.5 ${
            isDarkMode
              ? 'bg-dark-surface border-dark-border'
              : 'bg-light-surface border-light-border'
          }`}
        >
          <Search size={18} color="#64748B" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('common.search')}
            placeholderTextColor="#64748B"
            className={`flex-1 ml-2.5 text-sm font-medium ${
              isDarkMode ? 'text-white' : 'text-dark-bg'
            }`}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={17} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          activeOpacity={0.8}
          className={`w-12 h-12 rounded-2xl items-center justify-center border ${
            isDarkMode
              ? 'bg-dark-surface border-dark-border'
              : 'bg-light-surface border-light-border'
          }`}
        >
          {viewMode === 'grid' ? (
            <List size={20} color="#eb2a2d" />
          ) : (
            <LayoutGrid size={20} color="#357ef0" />
          )}
        </TouchableOpacity>
      </View>

      {/* Category Filter Pills */}
      <CategoryPills
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Channels List / Grid */}
      {filteredChannels.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="w-16 h-16 rounded-3xl bg-brand-primary/15 items-center justify-center mb-3">
            <Tv size={30} color="#eb2a2d" />
          </View>
          <Text
            className={`text-base font-bold ${
              isDarkMode ? 'text-white' : 'text-dark-bg'
            }`}
          >
            No matching channels
          </Text>
          <Text className="text-xs text-slate-400 text-center mt-1">
            Try changing your category filter or importing a new playlist.
          </Text>
        </View>
      ) : (
        <FlatList
          key={viewMode}
          data={filteredChannels}
          numColumns={viewMode === 'grid' ? 2 : 1}
          keyExtractor={item => item.id}
          contentContainerStyle={{
            paddingHorizontal: viewMode === 'grid' ? 14 : 20,
            paddingBottom: 24,
          }}
          initialNumToRender={16}
          maxToRenderPerBatch={16}
          windowSize={7}
          renderItem={({ item }) => (
            <ChannelCard
              channel={item}
              variant={viewMode}
              onPress={handlePlay}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}
