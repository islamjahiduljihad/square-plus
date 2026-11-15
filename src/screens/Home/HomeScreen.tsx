import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  Tv,
  PlusCircle,
  Play,
  Sparkles,
  ChevronRight,
  Radio,
  Heart,
  ListVideo,
  Search,
  Layers,
} from 'lucide-react-native';

import AppHeader from '../../components/common/AppHeader';
import ChannelCard from '../../components/channel/ChannelCard';
import { useThemeStore } from '../../store/useThemeStore';
import { usePlaylistStore } from '../../store/usePlaylistStore';
import { Channel } from '../../types';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { isDarkMode } = useThemeStore();
  const {
    playlists,
    activePlaylistId,
    channels,
    recentChannels,
    favorites,
    categories,
    addToRecent,
  } = usePlaylistStore();

  const activePlaylist = playlists.find((p: any) => p.id === activePlaylistId);

  const handlePlayChannel = (channel: Channel) => {
    addToRecent(channel);
    navigation.navigate('Player', { channel });
  };

  return (
    <SafeAreaView
      edges={['top']}
      className={`flex-1 ${isDarkMode ? 'bg-dark-bg' : 'bg-light-bg'}`}
    >
      <AppHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
      >
        {/* 1. OrbiScreen Style Hero Card */}
        <View className="mx-5 mt-4 p-5 rounded-4xl bg-brand-primary">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <View className="flex-row items-center bg-white/20 self-start px-3 py-1 rounded-pill mb-3">
                <Sparkles size={12} color="#FFFFFF" />
                <Text className="text-white text-[11px] font-bold ml-1.5 uppercase tracking-wider">
                  {activePlaylist
                    ? t('home.activePlaylist')
                    : 'Ready to Stream'}
                </Text>
              </View>

              <Text
                numberOfLines={1}
                className="text-white text-2xl font-extrabold tracking-tight"
              >
                {activePlaylist ? activePlaylist.name : 'Connect IPTV Playlist'}
              </Text>

              <Text className="text-white/85 text-xs mt-1 font-medium">
                {activePlaylist
                  ? `${channels.length} Live Channels • ${Math.max(
                      0,
                      categories.length - 1,
                    )} Categories`
                  : 'Import M3U link or local file in seconds'}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate(
                  channels.length > 0 ? 'LiveTV' : 'AddPlaylist',
                )
              }
              activeOpacity={0.85}
              className="w-14 h-14 rounded-3xl bg-white items-center justify-center"
            >
              {channels.length > 0 ? (
                <Play size={24} color="#eb2a2d" fill="#eb2a2d" />
              ) : (
                <PlusCircle size={26} color="#eb2a2d" />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* 2. Dialora / Seal Style Bento Dashboard Grid */}
        <View className="flex-row mx-5 mt-3.5 justify-between">
          <TouchableOpacity
            onPress={() => navigation.navigate('LiveTV')}
            activeOpacity={0.8}
            className={`flex-1 mr-1.5 p-4 rounded-3xl border ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            <View className="w-10 h-10 rounded-2xl bg-brand-primary/15 items-center justify-center mb-2.5">
              <Tv size={20} color="#eb2a2d" />
            </View>
            <Text
              className={`text-lg font-extrabold ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {channels.length}
            </Text>
            <Text className="text-xs text-slate-400 font-medium">
              Live Channels
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('Playlists')}
            activeOpacity={0.8}
            className={`flex-1 mx-1.5 p-4 rounded-3xl border ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            <View className="w-10 h-10 rounded-2xl bg-brand-secondary/15 items-center justify-center mb-2.5">
              <ListVideo size={20} color="#357ef0" />
            </View>
            <Text
              className={`text-lg font-extrabold ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {playlists.length}
            </Text>
            <Text className="text-xs text-slate-400 font-medium">
              Playlists
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('Favorites')}
            activeOpacity={0.8}
            className={`flex-1 ml-1.5 p-4 rounded-3xl border ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            <View className="w-10 h-10 rounded-2xl bg-amber-500/15 items-center justify-center mb-2.5">
              <Heart size={20} color="#F59E0B" />
            </View>
            <Text
              className={`text-lg font-extrabold ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {favorites.length}
            </Text>
            <Text className="text-xs text-slate-400 font-medium">
              Favorites
            </Text>
          </TouchableOpacity>
        </View>

        {/* 3. Empty State OR Channel Sections */}
        {channels.length === 0 ? (
          <View
            className={`mx-5 mt-5 p-7 rounded-4xl border items-center ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            <View className="w-20 h-20 rounded-3xl bg-brand-primary/15 items-center justify-center mb-4">
              <Radio size={36} color="#eb2a2d" />
            </View>
            <Text
              className={`text-xl font-extrabold text-center ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {t('home.noPlaylistTitle')}
            </Text>
            <Text className="text-xs text-slate-400 text-center mt-2 leading-5 px-2">
              {t('home.noPlaylistSub')}
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate('AddPlaylist')}
              activeOpacity={0.85}
              className="flex-row items-center bg-brand-primary px-6 py-3.5 rounded-3xl mt-6"
            >
              <PlusCircle size={18} color="#FFFFFF" />
              <Text className="text-white font-bold text-sm ml-2">
                {t('home.addFirstPlaylist')}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Continue Watching Horizontal Carousel */}
            {recentChannels.length > 0 && (
              <View className="mt-7">
                <View className="flex-row items-center justify-between px-5 mb-3">
                  <Text
                    className={`text-base font-extrabold ${
                      isDarkMode ? 'text-white' : 'text-dark-bg'
                    }`}
                  >
                    {t('home.continueWatching')}
                  </Text>
                </View>

                <FlatList
                  data={recentChannels}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={item => `recent_${item.id}`}
                  contentContainerStyle={{ paddingHorizontal: 20 }}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      onPress={() => handlePlayChannel(item)}
                      activeOpacity={0.8}
                      className={`w-36 p-3.5 mr-3 rounded-3xl border ${
                        isDarkMode
                          ? 'bg-dark-card border-dark-border'
                          : 'bg-light-card border-light-border'
                      }`}
                    >
                      <View
                        className={`w-full h-20 rounded-2xl items-center justify-center mb-2.5 ${
                          isDarkMode ? 'bg-dark-elevated' : 'bg-white'
                        }`}
                      >
                        {item.logo ? (
                          <Image
                            source={{ uri: item.logo }}
                            className="w-12 h-12"
                            resizeMode="contain"
                          />
                        ) : (
                          <Tv size={26} color="#357ef0" />
                        )}
                      </View>
                      <Text
                        numberOfLines={1}
                        className={`font-bold text-xs ${
                          isDarkMode ? 'text-white' : 'text-dark-bg'
                        }`}
                      >
                        {item.name}
                      </Text>
                      <Text
                        numberOfLines={1}
                        className="text-[10px] font-semibold text-brand-secondary mt-0.5"
                      >
                        {item.category}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            )}

            {/* Featured Live Channels List */}
            <View className="mt-7 px-5">
              <View className="flex-row items-center justify-between mb-3">
                <Text
                  className={`text-base font-extrabold ${
                    isDarkMode ? 'text-white' : 'text-dark-bg'
                  }`}
                >
                  {t('home.featuredChannels')}
                </Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('LiveTV')}
                  className="flex-row items-center bg-brand-primary/15 px-3 py-1 rounded-pill"
                >
                  <Text className="text-xs font-bold text-brand-primary mr-1">
                    Explore All
                  </Text>
                  <ChevronRight size={14} color="#eb2a2d" />
                </TouchableOpacity>
              </View>

              {channels.slice(0, 10).map((ch: Channel) => (
                <ChannelCard
                  key={ch.id}
                  channel={ch}
                  variant="list"
                  onPress={handlePlayChannel}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
