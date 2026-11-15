import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = '@square_plus_theme';

export const useThemeStore = create(set => ({
  isDarkMode: true, // Default Signature Dark Mode (#090D16)
  toggleTheme: async () => {
    set(state => {
      const nextTheme = !state.isDarkMode;
      AsyncStorage.setItem(THEME_KEY, JSON.stringify(nextTheme));
      return { isDarkMode: nextTheme };
    });
  },
  loadTheme: async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved !== null) {
        set({ isDarkMode: JSON.parse(saved) });
      }
    } catch (e) {
      console.error('Failed to load theme:', e);
    }
  },
}));
