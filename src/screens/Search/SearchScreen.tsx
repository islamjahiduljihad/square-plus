import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  ArrowLeft,
  Search,
  X,
  LayoutGrid,
  List,
  History,
  Layers,
  Tv,
  Sparkles,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import ChannelCard from '../../components/channel/ChannelCard';
import { useThemeStore } from '../../store/useThemeStore';
import { usePlaylistStore } from '../../store/usePlaylistStore';
import { Channel } from '../../types';

export default function SearchScreen() {
  const navigation = useNavigation<any>();
  const { t, i18n } = useTranslation();
  const { isDarkMode }:any = useThemeStore();
  const { channels, categories, recentChannels, addToRecent } =
    usePlaylistStore();

  const [query, setQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const isBn = i18n.language === 'bn';

  // Count channels per category for Discovery Bento Grid
  const categoryStats = useMemo(() => {
    const counts: Record<string, number> = {};
    channels.forEach((ch: Channel) => {
      counts[ch.category] = (counts[ch.category] || 0) + 1;
    });
    return categories
      .filter(c => c !== 'All')
      .map(name => ({ name, count: counts[name] || 0 }));
  }, [channels, categories]);

  // Filtered Search Results
  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed && selectedCategory === 'All') return [];

    return channels.filter((c: Channel) => {
      const matchCat =
        selectedCategory === 'All' || c.category === selectedCategory;
      const matchText =
        !trimmed ||
        c.name.toLowerCase().includes(trimmed) ||
        c.category.toLowerCase().includes(trimmed);
      return matchCat && matchText;
    });
  }, [channels, query, selectedCategory]);

  const handlePlayChannel = (channel: Channel) => {
    addToRecent(channel);
    navigation.navigate('Player', { channel });
  };

  const showDiscoveryState = !query.trim() && selectedCategory === 'All';

  return (
    <SafeAreaView
      edges={['top']}
      className={`flex-1 ${isDarkMode ? 'bg-dark-bg' : 'bg-light-bg'}`}
    >
      {/* 1. Full-Width Top Search Header */}
      <View
        className={`w-full px-5 pt-3 pb-3.5 border-b ${
          isDarkMode
            ? 'bg-dark-surface border-dark-border'
            : 'bg-light-surface border-light-border'
        }`}
      >
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
            className={`w-12 h-12 rounded-2xl items-center justify-center border mr-2.5 ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            <ArrowLeft size={20} color={isDarkMode ? '#FFFFFF' : '#090D16'} />
          </TouchableOpacity>

          <View
            className={`flex-1 flex-row items-center px-4 h-12 rounded-2xl border mr-2.5 ${
              isDarkMode
                ? 'bg-dark-card border-brand-secondary/50'
                : 'bg-light-card border-brand-secondary'
            }`}
          >
            <Search size={18} color="#357ef0" />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder={t('common.search')}
              placeholderTextColor="#64748B"
              className={`flex-1 ml-2.5 text-sm font-semibold ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            />
            {query.length > 0 && (
              <TouchableOpacity
                onPress={() => setQuery('')}
                className="w-6 h-6 rounded-full bg-slate-500/20 items-center justify-center"
              >
                <X size={14} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            onPress={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
            activeOpacity={0.8}
            className={`w-12 h-12 rounded-2xl items-center justify-center border ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            {viewMode === 'list' ? (
              <LayoutGrid size={19} color="#357ef0" />
            ) : (
              <List size={19} color="#eb2a2d" />
            )}
          </TouchableOpacity>
        </View>

        {/* Horizontal Category Filter Pills */}
        {categories.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mt-3"
          >
            {categories.map(cat => {
              const active = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl mr-2 border ${
                    active
                      ? 'bg-brand-primary border-brand-primary'
                      : isDarkMode
                      ? 'bg-dark-card border-dark-border'
                      : 'bg-light-card border-light-border'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active
                        ? 'text-white'
                        : isDarkMode
                        ? 'text-slate-300'
                        : 'text-slate-700'
                    }`}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* 2. Discovery State (Recent Channels + Browse Category Bento) */}
      {showDiscoveryState ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
        >
          {/* Recent Watched Quick Chips */}
          {recentChannels.length > 0 && (
            <View className="mb-6">
              <View className="flex-row items-center mb-3">
                <History size={15} color="#eb2a2d" />
                <Text
                  className={`text-xs font-extrabold uppercase tracking-wider ml-1.5 ${
                    isDarkMode ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {isBn ? 'সম্প্রতি দেখা চ্যানেল' : 'Recently Watched'}
                </Text>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {recentChannels.slice(0, 8).map((ch: Channel) => (
                  <TouchableOpacity
                    key={`rec_search_${ch.id}`}
                    onPress={() => handlePlayChannel(ch)}
                    activeOpacity={0.8}
                    className={`flex-row items-center p-2.5 pr-4 mr-2.5 rounded-2xl border ${
                      isDarkMode
                        ? 'bg-dark-surface border-dark-border'
                        : 'bg-light-surface border-light-border'
                    }`}
                  >
                    <View
                      className={`w-10 h-10 rounded-xl items-center justify-center overflow-hidden ${
                        isDarkMode ? 'bg-dark-card' : 'bg-light-card'
                      }`}
                    >
                      {ch.logo ? (
                        <Image
                          source={{ uri: ch.logo }}
                          className="w-7 h-7"
                          resizeMode="contain"
                        />
                      ) : (
                        <Tv size={18} color="#357ef0" />
                      )}
                    </View>
                    <View className="ml-2.5">
                      <Text
                        numberOfLines={1}
                        className={`text-xs font-bold ${
                          isDarkMode ? 'text-white' : 'text-dark-bg'
                        }`}
                      >
                        {ch.name}
                      </Text>
                      <Text className="text-[10px] text-brand-secondary font-semibold">
                        {ch.category}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Category Explorer Grid */}
          <View className="flex-row items-center mb-3">
            <Layers size={15} color="#357ef0" />
            <Text
              className={`text-xs font-extrabold uppercase tracking-wider ml-1.5 ${
                isDarkMode ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {isBn ? 'ক্যাটাগরি অনুযায়ী খুঁজুন' : 'Explore by Category'}
            </Text>
          </View>

          {categoryStats.length === 0 ? (
            <View
              className={`p-8 rounded-3xl border items-center ${
                isDarkMode
                  ? 'bg-dark-surface border-dark-border'
                  : 'bg-light-surface border-light-border'
              }`}
            >
              <Sparkles size={28} color="#eb2a2d" />
              <Text
                className={`text-sm font-bold mt-2 ${
                  isDarkMode ? 'text-white' : 'text-dark-bg'
                }`}
              >
                {t('home.noPlaylistTitle')}
              </Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap justify-between">
              {categoryStats.map(group => (
                <TouchableOpacity
                  key={group.name}
                  onPress={() => setSelectedCategory(group.name)}
                  activeOpacity={0.8}
                  className={`w-[48.5%] p-4 mb-3 rounded-3xl border flex-row items-center justify-between ${
                    isDarkMode
                      ? 'bg-dark-surface border-dark-border'
                      : 'bg-light-surface border-light-border'
                  }`}
                >
                  <View className="flex-1 pr-2">
                    <Text
                      numberOfLines={1}
                      className={`text-sm font-extrabold ${
                        isDarkMode ? 'text-white' : 'text-dark-bg'
                      }`}
                    >
                      {group.name}
                    </Text>
                    <Text className="text-[11px] text-slate-400 mt-0.5">
                      {group.count} Channels
                    </Text>
                  </View>
                  <View className="px-2.5 py-1 rounded-pill bg-brand-secondary/15">
                    <Text className="text-xs font-extrabold text-brand-secondary">
                      {group.count}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      ) : (
        /* 3. Live Filtered Search Results */
        <View className="flex-1">
          <View className="flex-row items-center justify-between px-5 py-2.5">
            <Text className="text-xs font-bold text-slate-400">
              {isBn
                ? `${results.length} টি চ্যানেল পাওয়া গেছে`
                : `Found ${results.length} matching channels`}
            </Text>
            {(query.length > 0 || selectedCategory !== 'All') && (
              <TouchableOpacity
                onPress={() => {
                  setQuery('');
                  setSelectedCategory('All');
                }}
              >
                <Text className="text-xs font-bold text-brand-primary">
                  {isBn ? 'রিসেট ফিল্টার' : 'Reset Filter'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <FlatList
            key={viewMode}
            data={results}
            numColumns={viewMode === 'grid' ? 2 : 1}
            keyExtractor={(item: Channel) => `search_${item.id}`}
            contentContainerStyle={{
              paddingHorizontal: viewMode === 'grid' ? 14 : 20,
              paddingBottom: 24,
            }}
            renderItem={({ item }) => (
              <ChannelCard
                channel={item}
                variant={viewMode}
                onPress={handlePlayChannel}
              />
            )}
            ListEmptyComponent={
              <View className="items-center justify-center pt-16 px-8">
                <View className="w-16 h-16 rounded-3xl bg-brand-primary/15 items-center justify-center mb-3">
                  <Search size={28} color="#eb2a2d" />
                </View>
                <Text
                  className={`text-base font-extrabold ${
                    isDarkMode ? 'text-white' : 'text-dark-bg'
                  }`}
                >
                  {isBn ? 'কোনো চ্যানেল পাওয়া যায়নি' : 'No Channels Found'}
                </Text>
                <Text className="text-xs text-slate-400 text-center mt-1">
                  {isBn
                    ? 'অন্য কোনো নাম বা ক্যাটাগরি দিয়ে চেষ্টা করুন।'
                    : 'Try searching with a different keyword or group filter.'}
                </Text>
              </View>
            }
          />
        </View>
      )}
    </SafeAreaView>
  );
}
