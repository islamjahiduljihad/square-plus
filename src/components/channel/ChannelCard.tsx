import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { Heart, Play, Tv } from 'lucide-react-native';
import { Channel } from '../../types';
import { useThemeStore } from '../../store/useThemeStore';
import { usePlaylistStore } from '../../store/usePlaylistStore';

interface ChannelCardProps {
  channel: Channel;
  onPress: (channel: Channel) => void;
  variant?: 'grid' | 'list';
}

export default function ChannelCard({
  channel,
  onPress,
  variant = 'grid',
}: ChannelCardProps) {
  const { isDarkMode } = useThemeStore();
  const { favorites, toggleFavorite } = usePlaylistStore();

  const isFav = favorites.some((c: Channel) => c.url === channel.url);

  if (variant === 'list') {
    return (
      <TouchableOpacity
        onPress={() => onPress(channel)}
        activeOpacity={0.8}
        className={`flex-row items-center justify-between p-3.5 mb-3 rounded-3xl border ${
          isDarkMode
            ? 'bg-dark-surface border-dark-border'
            : 'bg-light-surface border-light-border'
        }`}
      >
        <View className="flex-row items-center flex-1 pr-3">
          <View
            className={`w-14 h-14 rounded-2xl items-center justify-center overflow-hidden border ${
              isDarkMode
                ? 'bg-dark-card border-dark-border'
                : 'bg-light-card border-light-border'
            }`}
          >
            {channel.logo ? (
              <Image
                source={{ uri: channel.logo }}
                className="w-11 h-11"
                resizeMode="contain"
              />
            ) : (
              <Tv size={24} color="#357ef0" />
            )}
          </View>

          <View className="ml-3.5 flex-1">
            <View className="flex-row items-center">
              <View className="w-2 h-2 rounded-full bg-brand-primary mr-1.5" />
              <Text className="text-[10px] font-bold uppercase tracking-wider text-brand-secondary">
                {channel.category}
              </Text>
            </View>
            <Text
              numberOfLines={1}
              className={`text-base font-bold mt-0.5 ${
                isDarkMode ? 'text-white' : 'text-dark-bg'
              }`}
            >
              {channel.name}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => toggleFavorite(channel)}
            className="p-2.5 mr-1"
          >
            <Heart
              size={20}
              color={isFav ? '#eb2a2d' : '#64748B'}
              fill={isFav ? '#eb2a2d' : 'transparent'}
            />
          </TouchableOpacity>
          <View className="w-10 h-10 rounded-2xl bg-brand-primary/15 items-center justify-center">
            <Play size={18} color="#eb2a2d" fill="#eb2a2d" />
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  // Default Grid Card
  return (
    <TouchableOpacity
      onPress={() => onPress(channel)}
      activeOpacity={0.85}
      className={`flex-1 m-1.5 p-3.5 rounded-3xl border ${
        isDarkMode
          ? 'bg-dark-surface border-dark-border'
          : 'bg-light-surface border-light-border'
      }`}
    >
      <View className="flex-row items-center justify-between mb-2.5">
        <View className="flex-row items-center bg-brand-primary/15 px-2 py-0.5 rounded-full">
          <View className="w-1.5 h-1.5 rounded-full bg-brand-primary mr-1" />
          <Text className="text-[10px] font-bold text-brand-primary">LIVE</Text>
        </View>

        <TouchableOpacity onPress={() => toggleFavorite(channel)}>
          <Heart
            size={17}
            color={isFav ? '#eb2a2d' : '#64748B'}
            fill={isFav ? '#eb2a2d' : 'transparent'}
          />
        </TouchableOpacity>
      </View>

      <View
        className={`w-full h-24 rounded-2xl items-center justify-center mb-3 overflow-hidden ${
          isDarkMode ? 'bg-dark-card' : 'bg-light-card'
        }`}
      >
        {channel.logo ? (
          <Image
            source={{ uri: channel.logo }}
            className="w-16 h-16"
            resizeMode="contain"
          />
        ) : (
          <Tv size={32} color="#357ef0" />
        )}
      </View>

      <Text
        numberOfLines={1}
        className={`font-bold text-sm ${
          isDarkMode ? 'text-white' : 'text-dark-bg'
        }`}
      >
        {channel.name}
      </Text>
      <Text numberOfLines={1} className="text-xs text-slate-400 mt-0.5">
        {channel.category}
      </Text>
    </TouchableOpacity>
  );
}
