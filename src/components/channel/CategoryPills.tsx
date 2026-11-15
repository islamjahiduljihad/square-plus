import React from 'react';
import { ScrollView, TouchableOpacity, Text, View } from 'react-native';
import { useThemeStore } from '../../store/useThemeStore';

interface CategoryPillsProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export default function CategoryPills({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryPillsProps) {
  const { isDarkMode } = useThemeStore();

  return (
    <View className="py-3">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20 }}
      >
        {categories.map(cat => {
          const isSelected = selectedCategory === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => onSelectCategory(cat)}
              activeOpacity={0.8}
              className={`px-4 py-2.5 rounded-2xl mr-2.5 border ${
                isSelected
                  ? 'bg-brand-primary border-brand-primary'
                  : isDarkMode
                  ? 'bg-dark-surface border-dark-border'
                  : 'bg-light-surface border-light-border'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  isSelected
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
    </View>
  );
}
