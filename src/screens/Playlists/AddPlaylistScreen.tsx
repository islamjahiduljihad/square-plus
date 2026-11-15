import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  pick,
  types,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import { ArrowLeft, Link2, FolderOpen, Sparkles } from 'lucide-react-native';

import { useThemeStore } from '../../store/useThemeStore';
import { usePlaylistStore } from '../../store/usePlaylistStore';

export default function AddPlaylistScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { isDarkMode } = useThemeStore();
  const { addPlaylistFromContent, isLoading } = usePlaylistStore();

  const [name, setName] = useState('');
  const [url, setUrl] = useState('');

  // Import via M3U URL
  const handleImportUrl = async () => {
    if (!url.trim()) {
      Alert.alert('Missing URL', 'Please enter a valid M3U or M3U8 URL.');
      return;
    }

    try {
      const response = await fetch(url.trim());
      const m3uContent = await response.text();
      const result = await addPlaylistFromContent({
        name: name.trim() || 'Remote IPTV',
        sourceUrl: url.trim(),
        m3uContent,
        type: 'url',
      });

      if (result.success) {
        Alert.alert(
          'Success 🎉',
          `Loaded ${result.count} live channels successfully!`,
          [{ text: 'Start Watching', onPress: () => navigation.goBack() }],
        );
      } else {
        Alert.alert('Parse Error', result.error || 'Invalid M3U playlist.');
      }
    } catch (error: any) {
      Alert.alert('Network Error', 'Failed to fetch M3U playlist from URL.');
    }
  };

  // Pick Local .m3u / .m3u8 File (Updated for @react-native-documents/picker)
  const handlePickFile = async () => {
    try {
      const [res] = await pick({
        type: [types.allFiles],
      });

      if (!res || !res.uri) return;

      const fileContent = await RNFS.readFile(res.uri, 'utf8');
      const fileName = res.name
        ? res.name.replace(/\.[^/.]+$/, '')
        : 'Local Playlist';

      const result = await addPlaylistFromContent({
        name: name.trim() || fileName,
        sourceUrl: res.name || 'Local File',
        m3uContent: fileContent,
        type: 'file',
      });

      if (result.success) {
        Alert.alert(
          'Success 🎉',
          `Imported ${result.count} channels from local file!`,
          [{ text: 'Start Watching', onPress: () => navigation.goBack() }],
        );
      } else {
        Alert.alert(
          'Invalid File',
          'Selected file is not a valid M3U playlist.',
        );
      }
    } catch (err: any) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        // User cancelled the picker
        return;
      }
      Alert.alert('File Error', err.message || 'Could not read local file.');
    }
  };

  // Sample Public IPTV Test Playlist
  const handleLoadSample = () => {
    setName('IPTV-Org Global Stream');
    setUrl('https://iptv-org.github.io/iptv/index.m3u');
  };

  return (
    <SafeAreaView
      className={`flex-1 ${isDarkMode ? 'bg-dark-bg' : 'bg-light-bg'}`}
    >
      {/* Top Bar */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-dark-border/40">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className={`w-11 h-11 rounded-2xl items-center justify-center border ${
            isDarkMode
              ? 'bg-dark-surface border-dark-border'
              : 'bg-light-surface border-light-border'
          }`}
        >
          <ArrowLeft size={20} color={isDarkMode ? '#FFFFFF' : '#090D16'} />
        </TouchableOpacity>
        <Text
          className={`text-lg font-bold ${
            isDarkMode ? 'text-white' : 'text-dark-bg'
          }`}
        >
          {t('playlist.addTitle')}
        </Text>
        <View className="w-11" />
      </View>

      <ScrollView className="flex-1 px-5 pt-6">
        {/* Playlist Name Input */}
        <Text
          className={`text-xs font-bold uppercase tracking-wider mb-2 ${
            isDarkMode ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          {t('playlist.playlistName')}
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Sports & Movies HD"
          placeholderTextColor="#64748B"
          className={`px-4 py-4 rounded-2xl border text-base mb-5 ${
            isDarkMode
              ? 'bg-dark-surface border-dark-border text-white'
              : 'bg-light-surface border-light-border text-dark-bg'
          }`}
        />

        {/* M3U URL Input */}
        <View className="flex-row items-center justify-between mb-2">
          <Text
            className={`text-xs font-bold uppercase tracking-wider ${
              isDarkMode ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            {t('playlist.playlistUrl')}
          </Text>
          <TouchableOpacity
            onPress={handleLoadSample}
            className="flex-row items-center"
          >
            <Sparkles size={13} color="#357ef0" />
            <Text className="text-xs font-bold text-brand-secondary ml-1">
              Fill Sample URL
            </Text>
          </TouchableOpacity>
        </View>

        <TextInput
          value={url}
          onChangeText={setUrl}
          placeholder="https://example.com/playlist.m3u8"
          placeholderTextColor="#64748B"
          autoCapitalize="none"
          keyboardType="url"
          className={`px-4 py-4 rounded-2xl border text-base mb-6 ${
            isDarkMode
              ? 'bg-dark-surface border-dark-border text-white'
              : 'bg-light-surface border-light-border text-dark-bg'
          }`}
        />

        {/* Import URL Button */}
        <TouchableOpacity
          onPress={handleImportUrl}
          disabled={isLoading}
          activeOpacity={0.85}
          className="flex-row items-center justify-center bg-brand-primary py-4 rounded-3xl mb-4"
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Link2 size={20} color="#FFFFFF" />
              <Text className="text-white font-bold text-base ml-2.5">
                {t('playlist.importUrl')}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View className="flex-row items-center my-5">
          <View className="flex-1 h-[1px] bg-slate-700/40" />
          <Text className="mx-4 text-xs font-bold text-slate-400">OR</Text>
          <View className="flex-1 h-[1px] bg-slate-700/40" />
        </View>

        {/* Pick Local File Button */}
        <TouchableOpacity
          onPress={handlePickFile}
          disabled={isLoading}
          activeOpacity={0.85}
          className={`flex-row items-center justify-center py-4 rounded-3xl border ${
            isDarkMode
              ? 'bg-dark-surface border-brand-secondary/50'
              : 'bg-light-surface border-brand-secondary'
          }`}
        >
          <FolderOpen size={20} color="#357ef0" />
          <Text className="text-brand-secondary font-bold text-base ml-2.5">
            {t('playlist.pickFile')}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
