import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Tv } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

export default function SplashScreen() {
  const navigation = useNavigation<any>();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Main');
    }, 1800);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View className="flex-1 bg-dark-bg items-center justify-center px-6">
      <View className="w-24 h-24 rounded-4xl bg-brand-primary items-center justify-center mb-6 shadow-lg">
        <Tv size={48} color="#FFFFFF" />
      </View>

      <Text className="text-3xl font-bold text-white tracking-tight">
        Square <Text className="text-brand-primary">Plus</Text>
      </Text>
      <Text className="text-sm text-brand-secondary font-medium mt-1.5">
        Next-Gen IPTV Streamer & Manager
      </Text>

      <View className="mt-12">
        <ActivityIndicator size="large" color="#eb2a2d" />
      </View>
    </View>
  );
}
