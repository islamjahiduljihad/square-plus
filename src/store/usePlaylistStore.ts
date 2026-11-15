import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseM3U } from '../services/m3uParser';
import { Channel, Playlist } from '../types';

const PLAYLISTS_KEY = '@square_plus_playlists';
const ACTIVE_ID_KEY = '@square_plus_active_playlist';
const FAVORITES_KEY = '@square_plus_favorites';
const RECENT_KEY = '@square_plus_recent';

interface PlaylistStoreState {
  playlists: Playlist[];
  activePlaylistId: string | null;
  channels: Channel[];
  categories: string[];
  favorites: Channel[];
  recentChannels: Channel[];
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  initPlaylists: () => Promise<void>;
  addPlaylistFromContent: (params: {
    name: string;
    sourceUrl: string;
    m3uContent: string;
    type?: 'url' | 'file' | 'xtream';
  }) => Promise<{ success: boolean; count?: number; error?: string }>;
  syncPlaylist: (
    id?: string,
    silent?: boolean,
  ) => Promise<{
    success: boolean;
    count?: number;
    diff?: number;
    error?: string;
  }>;
  setActivePlaylist: (id: string) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  toggleFavorite: (channel: Channel) => Promise<void>;
  addToRecent: (channel: Channel) => Promise<void>;
  clearRecentHistory: () => Promise<void>;
}

export const usePlaylistStore = create<PlaylistStoreState>((set, get) => ({
  playlists: [],
  activePlaylistId: null,
  channels: [],
  categories: ['All'],
  favorites: [],
  recentChannels: [],
  isLoading: false,
  isSyncing: false,
  error: null,

  initPlaylists: async () => {
    set({ isLoading: true });
    try {
      const [savedPlaylists, savedActiveId, savedFavs, savedRecent] =
        await Promise.all([
          AsyncStorage.getItem(PLAYLISTS_KEY),
          AsyncStorage.getItem(ACTIVE_ID_KEY),
          AsyncStorage.getItem(FAVORITES_KEY),
          AsyncStorage.getItem(RECENT_KEY),
        ]);

      const parsedPlaylists: Playlist[] = savedPlaylists
        ? JSON.parse(savedPlaylists)
        : [];
      const favs: Channel[] = savedFavs ? JSON.parse(savedFavs) : [];
      const recent: Channel[] = savedRecent ? JSON.parse(savedRecent) : [];

      const activeId = savedActiveId || (parsedPlaylists[0]?.id ?? null);
      const activePlaylist =
        parsedPlaylists.find(p => p.id === activeId) || parsedPlaylists[0];

      set({
        playlists: parsedPlaylists,
        activePlaylistId: activePlaylist ? activePlaylist.id : null,
        channels: activePlaylist ? activePlaylist.channels : [],
        categories: activePlaylist ? activePlaylist.categories : ['All'],
        favorites: favs,
        recentChannels: recent,
        isLoading: false,
      });

      // Auto-sync active URL playlist silently in background on app launch
      if (activePlaylist && activePlaylist.type === 'url') {
        get().syncPlaylist(activePlaylist.id, true);
      }
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  addPlaylistFromContent: async ({
    name,
    sourceUrl,
    m3uContent,
    type = 'url',
  }) => {
    set({ isLoading: true, error: null });
    try {
      const { channels, categories, totalCount } = parseM3U(m3uContent);
      const newPlaylist: Playlist = {
        id: `pl_${Date.now()}`,
        name: name || `Playlist ${get().playlists.length + 1}`,
        sourceUrl: sourceUrl || 'Local File',
        type,
        channels,
        categories,
        totalCount,
        updatedAt: new Date().toISOString(),
      };

      const updatedPlaylists = [...get().playlists, newPlaylist];
      await AsyncStorage.setItem(
        PLAYLISTS_KEY,
        JSON.stringify(updatedPlaylists),
      );
      await AsyncStorage.setItem(ACTIVE_ID_KEY, newPlaylist.id);

      set({
        playlists: updatedPlaylists,
        activePlaylistId: newPlaylist.id,
        channels: newPlaylist.channels,
        categories: newPlaylist.categories,
        isLoading: false,
      });
      return { success: true, count: totalCount };
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      return { success: false, error: err.message };
    }
  },

  // Real Remote M3U Sync Engine
  syncPlaylist: async (targetId?: string, silent = false) => {
    const idToSync = targetId || get().activePlaylistId;
    const target = get().playlists.find(p => p.id === idToSync);

    if (!target) {
      return { success: false, error: 'No active playlist found to sync.' };
    }

    if (target.type !== 'url' || !target.sourceUrl.startsWith('http')) {
      return {
        success: false,
        error: 'Local files cannot be synced remotely. Please re-import file.',
      };
    }

    set({ isSyncing: true, error: null });
    try {
      const response = await fetch(target.sourceUrl, {
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const freshM3U = await response.text();
      const { channels, categories, totalCount } = parseM3U(freshM3U);
      const diff = totalCount - target.totalCount;

      const updatedPlaylist: Playlist = {
        ...target,
        channels,
        categories,
        totalCount,
        updatedAt: new Date().toISOString(),
      };

      const updatedPlaylists = get().playlists.map(p =>
        p.id === target.id ? updatedPlaylist : p,
      );

      await AsyncStorage.setItem(
        PLAYLISTS_KEY,
        JSON.stringify(updatedPlaylists),
      );

      const isCurrentlyActive = get().activePlaylistId === target.id;
      set({
        playlists: updatedPlaylists,
        channels: isCurrentlyActive ? channels : get().channels,
        categories: isCurrentlyActive ? categories : get().categories,
        isSyncing: false,
      });

      return { success: true, count: totalCount, diff };
    } catch (err: any) {
      set({ isSyncing: false, error: silent ? null : err.message });
      return { success: false, error: err.message };
    }
  },

  setActivePlaylist: async (id: string) => {
    const target = get().playlists.find(p => p.id === id);
    if (!target) return;
    await AsyncStorage.setItem(ACTIVE_ID_KEY, id);
    set({
      activePlaylistId: id,
      channels: target.channels,
      categories: target.categories,
    });
  },

  deletePlaylist: async (id: string) => {
    const filtered = get().playlists.filter(p => p.id !== id);
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(filtered));
    const nextActive = filtered[0] || null;
    if (nextActive) {
      await AsyncStorage.setItem(ACTIVE_ID_KEY, nextActive.id);
    } else {
      await AsyncStorage.removeItem(ACTIVE_ID_KEY);
    }
    set({
      playlists: filtered,
      activePlaylistId: nextActive ? nextActive.id : null,
      channels: nextActive ? nextActive.channels : [],
      categories: nextActive ? nextActive.categories : ['All'],
    });
  },

  toggleFavorite: async (channel: Channel) => {
    const exists = get().favorites.some(c => c.url === channel.url);
    const updated = exists
      ? get().favorites.filter(c => c.url !== channel.url)
      : [channel, ...get().favorites];

    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    set({ favorites: updated });
  },

  addToRecent: async (channel: Channel) => {
    const filtered = get().recentChannels.filter(c => c.url !== channel.url);
    const updated = [channel, ...filtered].slice(0, 15);
    await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    set({ recentChannels: updated });
  },

  clearRecentHistory: async () => {
    await AsyncStorage.removeItem(RECENT_KEY);
    set({ recentChannels: [] });
  },
}));
