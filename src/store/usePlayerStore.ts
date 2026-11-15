import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type LagFreePreset = 'live' | 'smooth5s' | 'lagfree10s';
export type ResizeModeType = 'contain' | 'cover' | 'stretch';

interface PlayerStoreState {
  lagPreset: LagFreePreset;
  defaultResizeMode: ResizeModeType;
  autoFullscreen: boolean;
  autoSyncOnStart: boolean;
  setLagPreset: (preset: LagFreePreset) => Promise<void>;
  setDefaultResizeMode: (mode: ResizeModeType) => Promise<void>;
  toggleAutoFullscreen: () => Promise<void>;
  toggleAutoSyncOnStart: () => Promise<void>;
  loadPlayerSettings: () => Promise<void>;
}

const PLAYER_SETTINGS_KEY = '@square_plus_player_settings_v2';

export const usePlayerStore = create<PlayerStoreState>((set, get) => ({
  lagPreset: 'smooth5s',
  defaultResizeMode: 'contain',
  autoFullscreen: false,
  autoSyncOnStart: true,

  setLagPreset: async (preset: LagFreePreset) => {
    set({ lagPreset: preset });
    const current = get();
    await AsyncStorage.setItem(
      PLAYER_SETTINGS_KEY,
      JSON.stringify({
        lagPreset: preset,
        defaultResizeMode: current.defaultResizeMode,
        autoFullscreen: current.autoFullscreen,
        autoSyncOnStart: current.autoSyncOnStart,
      }),
    );
  },

  setDefaultResizeMode: async (mode: ResizeModeType) => {
    set({ defaultResizeMode: mode });
    const current = get();
    await AsyncStorage.setItem(
      PLAYER_SETTINGS_KEY,
      JSON.stringify({
        lagPreset: current.lagPreset,
        defaultResizeMode: mode,
        autoFullscreen: current.autoFullscreen,
        autoSyncOnStart: current.autoSyncOnStart,
      }),
    );
  },

  toggleAutoFullscreen: async () => {
    const nextVal = !get().autoFullscreen;
    set({ autoFullscreen: nextVal });
    const current = get();
    await AsyncStorage.setItem(
      PLAYER_SETTINGS_KEY,
      JSON.stringify({
        lagPreset: current.lagPreset,
        defaultResizeMode: current.defaultResizeMode,
        autoFullscreen: nextVal,
        autoSyncOnStart: current.autoSyncOnStart,
      }),
    );
  },

  toggleAutoSyncOnStart: async () => {
    const nextVal = !get().autoSyncOnStart;
    set({ autoSyncOnStart: nextVal });
    const current = get();
    await AsyncStorage.setItem(
      PLAYER_SETTINGS_KEY,
      JSON.stringify({
        lagPreset: current.lagPreset,
        defaultResizeMode: current.defaultResizeMode,
        autoFullscreen: current.autoFullscreen,
        autoSyncOnStart: nextVal,
      }),
    );
  },

  loadPlayerSettings: async () => {
    try {
      const saved = await AsyncStorage.getItem(PLAYER_SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        set({
          lagPreset: parsed.lagPreset || 'smooth5s',
          defaultResizeMode: parsed.defaultResizeMode || 'contain',
          autoFullscreen: Boolean(parsed.autoFullscreen),
          autoSyncOnStart:
            parsed.autoSyncOnStart !== undefined
              ? parsed.autoSyncOnStart
              : true,
        });
      }
    } catch (e) {
      console.error('Failed to load player settings:', e);
    }
  },
}));
