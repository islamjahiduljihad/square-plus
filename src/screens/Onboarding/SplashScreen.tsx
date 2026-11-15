/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  Easing,
  StatusBar,
  Dimensions,
} from 'react-native';
import { Radio, Tv, Sparkles, ShieldCheck, Zap } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../../store/useThemeStore';

const { width } = Dimensions.get('window');

export default function SplashScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { isDarkMode }: any = useThemeStore();

  // Animation Values
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.5)).current;
  const textTranslateY = useRef(new Animated.Value(24)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Logo Spring Entrance
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // 2. Continuous Radar Pulse Ring
    Animated.loop(
      Animated.parallel([
        Animated.timing(pulseScale, {
          toValue: 1.55,
          duration: 1600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseOpacity, {
          toValue: 0,
          duration: 1600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // 3. Title & Badges Slide Up
    Animated.sequence([
      Animated.delay(220),
      Animated.parallel([
        Animated.timing(textTranslateY, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // 4. Smooth Progress Bar Fill
    Animated.timing(progressWidth, {
      toValue: 1,
      duration: 2100,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start();

    // 5. Navigate to Main Screen
    const timer = setTimeout(() => {
      navigation.replace('Main');
    }, 2350);

    return () => clearTimeout(timer);
  }, [
    logoOpacity,
    logoScale,
    navigation,
    progressWidth,
    pulseOpacity,
    pulseScale,
    textOpacity,
    textTranslateY,
  ]);

  const barWidth = progressWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      className={`flex-1 items-center justify-between py-12 px-6 ${
        isDarkMode ? 'bg-dark-bg' : 'bg-light-bg'
      }`}
    >
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={isDarkMode ? '#090D16' : '#F4F7FB'}
      />

      {/* Ambient Top Decorative Pill */}
      <Animated.View
        style={{ opacity: textOpacity }}
        className={`flex-row items-center px-4 py-1.5 rounded-pill border mt-4 ${
          isDarkMode
            ? 'bg-dark-surface border-dark-border'
            : 'bg-light-surface border-light-border'
        }`}
      >
        <Sparkles size={13} color="#eb2a2d" />
        <Text
          className={`text-[11px] font-bold uppercase tracking-widest ml-1.5 ${
            isDarkMode ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          Next-Gen IPTV Engine
        </Text>
      </Animated.View>

      {/* Center Hero Logo & Animated Typography */}
      <View className="items-center justify-center">
        <View className="items-center justify-center mb-8">
          {/* Outer Expanding Radar Ring */}
          <Animated.View
            style={{
              transform: [{ scale: pulseScale }],
              opacity: pulseOpacity,
            }}
            className="absolute w-32 h-32 rounded-4xl bg-brand-primary/35"
          />

          {/* Secondary Soft Glow Halo */}
          <View
            className="absolute w-36 h-36 rounded-4xl bg-brand-secondary/10"
            style={{ transform: [{ rotate: '12deg' }] }}
          />

          {/* Main Super-Rounded Brand Squircle */}
          <Animated.View
            style={{
              transform: [{ scale: logoScale }],
              opacity: logoOpacity,
              elevation: 24,
              shadowColor: '#eb2a2d',
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.45,
              shadowRadius: 24,
            }}
            className="w-28 h-28 rounded-4xl bg-brand-primary items-center justify-center border-2 border-white/20"
          >
            <Radio size={52} color="#FFFFFF" strokeWidth={2.2} />
            <View className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-brand-secondary items-center justify-center border-2 border-dark-bg">
              <Tv size={18} color="#FFFFFF" />
            </View>
          </Animated.View>
        </View>

        {/* Animated Brand Title & Feature Pills */}
        <Animated.View
          style={{
            opacity: textOpacity,
            transform: [{ translateY: textTranslateY }],
          }}
          className="items-center"
        >
          <Text
            className={`text-4xl font-extrabold tracking-tight ${
              isDarkMode ? 'text-white' : 'text-dark-bg'
            }`}
          >
            {t('common.appNameFirst')}{' '}
            <Text className="text-brand-primary">
              {t('common.appNameSecond')}
            </Text>
          </Text>

          <Text className="text-xs font-semibold text-slate-400 mt-1.5 tracking-wide">
            {t('common.tagline')}
          </Text>

          {/* Feature Highlight Mini Pills */}
          <View className="flex-row items-center mt-5">
            <View
              className={`flex-row items-center px-3 py-1.5 rounded-xl border mr-2 ${
                isDarkMode
                  ? 'bg-dark-card border-dark-border'
                  : 'bg-light-card border-light-border'
              }`}
            >
              <Zap size={12} color="#357ef0" />
              <Text
                className={`text-[10px] font-bold ml-1 ${
                  isDarkMode ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                Zero-Lag Buffer
              </Text>
            </View>

            <View
              className={`flex-row items-center px-3 py-1.5 rounded-xl border ${
                isDarkMode
                  ? 'bg-dark-card border-dark-border'
                  : 'bg-light-card border-light-border'
              }`}
            >
              <ShieldCheck size={12} color="#10B981" />
              <Text
                className={`text-[10px] font-bold ml-1 ${
                  isDarkMode ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                Auto M3U Sync
              </Text>
            </View>
          </View>
        </Animated.View>
      </View>

      {/* Bottom Loading Bar & Developer Signature */}
      <View className="w-full items-center">
        <View
          style={{ width: width * 0.58 }}
          className={`h-1.5 rounded-full overflow-hidden mb-3 ${
            isDarkMode ? 'bg-dark-card' : 'bg-light-card'
          }`}
        >
          <Animated.View
            style={{ width: barWidth }}
            className="h-full rounded-full bg-brand-primary"
          />
        </View>

        <Text className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
          Crafted by Jahidul Islam Jihad
        </Text>
      </View>
    </View>
  );
}
