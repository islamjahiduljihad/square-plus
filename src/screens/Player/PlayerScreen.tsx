/* eslint-disable react-native/no-inline-styles */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { usePlayerStore, LagFreePreset } from '../../store/usePlayerStore';
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
  FlatList,
  Image,
  StatusBar,
  StyleSheet,
  Platform,
} from 'react-native';
import Video, {
  VideoRef,
  OnProgressData,
  OnLoadData,
} from 'react-native-video';
import Orientation from 'react-native-orientation-locker';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import {
  ArrowLeft,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  Lock,
  Unlock,
  Heart,
  ListVideo,
  Tv,
  AlertCircle,
  RotateCcw,
  Rewind,
  FastForward,
  PictureInPicture2,
  Volume2,
  VolumeX,
  Gauge,
  Scaling,
  Radio,
  X,
} from 'lucide-react-native';

import { RootStackParamList, Channel } from '../../types';
import { usePlaylistStore } from '../../store/usePlaylistStore';

type PlayerRouteProp = RouteProp<RootStackParamList, 'Player'>;
type ResizeModeType = 'contain' | 'cover' | 'stretch';
type LagFreePreset = 'live' | 'smooth5s' | 'lagfree10s';

export default function PlayerScreen() {
  const { lagPreset, setLagPreset, defaultResizeMode, autoFullscreen } =
    usePlayerStore();
  const navigation = useNavigation<any>();
  const route = useRoute<PlayerRouteProp>();
  const videoRef = useRef<VideoRef>(null);
  const hideTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { channels, favorites, toggleFavorite, addToRecent } =
    usePlaylistStore();

  // Core Player States
  const [currentChannel, setCurrentChannel] = useState<Channel>(
    route.params.channel,
  );
  const [paused, setPaused] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(true);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isInPiP, setIsInPiP] = useState<boolean>(false);
  const [resizeMode, setResizeMode] =
    useState<ResizeModeType>(defaultResizeMode);
  const [showChannelDrawer, setShowChannelDrawer] = useState<boolean>(false);

  // Live Time-Shift & Anti-Lag Buffer States
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [seekableDuration, setSeekableDuration] = useState<number>(0);
  const [behindLiveSeconds, setBehindLiveSeconds] = useState<number>(0);

  const isFav = favorites.some((c: Channel) => c.url === currentChannel.url);

  // Dynamic Buffer Config based on selected Anti-Lag Mode
  const getBufferConfig = () => {
    switch (lagPreset) {
      case 'live':
        return {
          minBufferMs: 2500,
          maxBufferMs: 15000,
          bufferForPlaybackMs: 1000,
          bufferForPlaybackAfterRebufferMs: 2000,
        };
      case 'smooth5s':
        return {
          minBufferMs: 8000,
          maxBufferMs: 35000,
          bufferForPlaybackMs: 4500, // Pre-buffers ~5s for smooth playback
          bufferForPlaybackAfterRebufferMs: 5000,
        };
      case 'lagfree10s':
        return {
          minBufferMs: 15000,
          maxBufferMs: 60000,
          bufferForPlaybackMs: 9500, // Pre-buffers ~10s for zero lag
          bufferForPlaybackAfterRebufferMs: 10000,
        };
    }
  };

  // Auto-hide controls after 4 seconds of inactivity
  const resetHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
    }
    if (!showChannelDrawer && !paused) {
      hideTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 4200);
    }
  }, [showChannelDrawer, paused]);

  useEffect(() => {
    if (showControls) {
      resetHideTimer();
    }
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [showControls, resetHideTimer]);

  useEffect(() => {
    if (autoFullscreen) {
      Orientation.lockToLandscape();
      setIsFullscreen(true);
    }
    return () => {
      Orientation.lockToPortrait();
    };
  }, [autoFullscreen]);

  // Toggle Overlay Controls reliably on screen tap
  const handleScreenTap = () => {
    if (showChannelDrawer) {
      setShowChannelDrawer(false);
      return;
    }
    setShowControls(prev => !prev);
  };

  // Fullscreen Orientation Toggle
  const toggleFullscreen = () => {
    resetHideTimer();
    if (isFullscreen) {
      Orientation.lockToPortrait();
      setIsFullscreen(false);
    } else {
      Orientation.lockToLandscape();
      setIsFullscreen(true);
    }
  };

  // Cycle Aspect Ratio (Contain -> Cover -> Stretch)
  const cycleResizeMode = () => {
    resetHideTimer();
    const modes: ResizeModeType[] = ['contain', 'cover', 'stretch'];
    const nextIndex = (modes.indexOf(resizeMode) + 1) % modes.length;
    setResizeMode(modes[nextIndex]);
  };

  // Enter Picture-in-Picture (Display Over Other Apps)
  const handleEnterPiP = () => {
    setShowControls(false);
    setIsInPiP(true);
    if (videoRef.current && Platform.OS === 'android') {
      // react-native-video v6 native PiP method
      (videoRef.current as any)?.enterPictureInPicture?.();
    }
  };

  // Rewind / Fast-Forward in Live Stream Buffer (-10s / +10s)
  const handleSeekRelative = (offsetSeconds: number) => {
    resetHideTimer();
    if (!videoRef.current) return;

    const targetTime = Math.max(0, currentTime + offsetSeconds);
    if (seekableDuration > 0 && targetTime <= seekableDuration) {
      videoRef.current.seek(targetTime);
      setCurrentTime(targetTime);
      const diff = Math.max(0, Math.round(seekableDuration - targetTime));
      setBehindLiveSeconds(diff);
    } else {
      videoRef.current.seek(targetTime);
    }
  };

  // Apply Anti-Lag Preset (0s Live / -5s Smooth / -10s Lag-Free)
  const handleSelectLagPreset = (preset: LagFreePreset) => {
    resetHideTimer();
    setLagPreset(preset);

    if (!videoRef.current || seekableDuration <= 0) return;

    if (preset === 'live') {
      videoRef.current.seek(Math.max(0, seekableDuration - 1));
      setBehindLiveSeconds(0);
    } else if (preset === 'smooth5s') {
      const target = Math.max(0, seekableDuration - 5);
      videoRef.current.seek(target);
      setBehindLiveSeconds(5);
    } else if (preset === 'lagfree10s') {
      const target = Math.max(0, seekableDuration - 10);
      videoRef.current.seek(target);
      setBehindLiveSeconds(10);
    }
  };

  // Jump Back to Live Edge
  const handleGoLive = () => {
    resetHideTimer();
    if (videoRef.current && seekableDuration > 0) {
      videoRef.current.seek(Math.max(0, seekableDuration - 1));
      setBehindLiveSeconds(0);
      setLagPreset('live');
    }
  };

  // Switch Channel from Quick Zapping Drawer
  const handleSwitchChannel = (ch: Channel) => {
    setHasError(false);
    setIsBuffering(true);
    setCurrentTime(0);
    setSeekableDuration(0);
    setBehindLiveSeconds(0);
    setCurrentChannel(ch);
    addToRecent(ch);
    setShowChannelDrawer(false);
  };

  const handleProgress = (data: OnProgressData) => {
    setCurrentTime(data.currentTime);
    const maxSeek = Math.max(
      data.seekableDuration || 0,
      data.playableDuration || 0,
    );
    setSeekableDuration(maxSeek);

    if (maxSeek > data.currentTime) {
      setBehindLiveSeconds(Math.round(maxSeek - data.currentTime));
    } else {
      setBehindLiveSeconds(0);
    }
  };

  const handleLoad = (data: OnLoadData) => {
    setIsBuffering(false);
    setHasError(false);

    // If user selected -5s or -10s lag-free mode, offset slightly behind live edge once buffer builds
    if (data.duration > 12 && lagPreset !== 'live') {
      const offset = lagPreset === 'smooth5s' ? 5 : 10;
      videoRef.current?.seek(Math.max(0, data.duration - offset));
    }
  };

  return (
    <View className="flex-1 bg-black">
      <StatusBar hidden={isFullscreen || isInPiP} backgroundColor="#000000" />

      {/* 1. Native Video Layer (pointerEvents="none" prevents surface from eating touches!) */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Video
          ref={videoRef}
          source={{
            uri: currentChannel.url,
            headers: currentChannel.userAgent
              ? { 'User-Agent': currentChannel.userAgent }
              : undefined,
            bufferConfig: getBufferConfig(),
          }}
          style={{ width: '100%', height: '100%' }}
          resizeMode={resizeMode}
          paused={paused}
          muted={muted}
          playInBackground={true}
          playWhenInactive={true}
          pictureInPicture={true}
          onPictureInPictureStatusChanged={data => {
            setIsInPiP(data.isActive);
          }}
          onLoadStart={() => {
            setIsBuffering(true);
            setHasError(false);
          }}
          onLoad={handleLoad}
          onProgress={handleProgress}
          onBuffer={({ isBuffering: buffering }) => setIsBuffering(buffering)}
          onError={() => {
            setIsBuffering(false);
            setHasError(true);
          }}
          maxBitRate={0} // Auto adaptive bitrate
          automaticallyWaitsToMinimizeStalling={true}
          repeat
        />
      </View>

      {/* 2. Always-Responsive Touch Catcher Layer */}
      <Pressable
        onPress={handleScreenTap}
        style={StyleSheet.absoluteFill}
        className="justify-center items-center"
      >
        {/* Buffering Indicator */}
        {isBuffering && !hasError && !isInPiP && (
          <View
            pointerEvents="none"
            className="items-center justify-center bg-dark-bg/85 px-6 py-5 rounded-3xl border border-dark-border"
          >
            <ActivityIndicator size="large" color="#eb2a2d" />
            <Text className="text-white text-xs font-bold mt-2.5">
              {lagPreset === 'lagfree10s'
                ? 'Building 10s Lag-Free Buffer...'
                : lagPreset === 'smooth5s'
                ? 'Syncing 5s Smooth Stream...'
                : 'Connecting Live Stream...'}
            </Text>
          </View>
        )}

        {/* Stream Error State */}
        {hasError && !isInPiP && (
          <View className="items-center justify-center bg-dark-surface/95 p-6 rounded-3xl border border-dark-border mx-8">
            <AlertCircle size={38} color="#eb2a2d" />
            <Text className="text-white font-bold text-base mt-3">
              Stream Unavailable
            </Text>
            <Text className="text-slate-400 text-xs text-center mt-1 mb-4">
              This channel stream may be offline, busy, or geo-restricted.
            </Text>
            <View className="flex-row items-center">
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                className="bg-dark-card border border-dark-border px-4 py-2.5 rounded-2xl mr-2.5"
              >
                <Text className="text-white font-bold text-xs">Go Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setHasError(false);
                  setIsBuffering(true);
                }}
                className="flex-row items-center bg-brand-primary px-5 py-2.5 rounded-2xl"
              >
                <RotateCcw size={15} color="#FFFFFF" />
                <Text className="text-white font-bold text-xs ml-2">
                  Retry Stream
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* 3. Interactive Overlay Controls */}
        {showControls && !isInPiP && (
          <View
            pointerEvents="box-none"
            style={StyleSheet.absoluteFill}
            className="bg-black/55 justify-between p-5"
          >
            {/* TOP BAR */}
            {!isLocked ? (
              <View className="flex-row items-center justify-between pt-3">
                {/* Back & Channel Title */}
                <View className="flex-row items-center flex-1 pr-3">
                  <TouchableOpacity
                    onPress={() => {
                      Orientation.lockToPortrait();
                      navigation.goBack();
                    }}
                    className="w-11 h-11 rounded-2xl bg-dark-bg/80 border border-white/15 items-center justify-center"
                  >
                    <ArrowLeft size={20} color="#FFFFFF" />
                  </TouchableOpacity>

                  <View className="ml-3 flex-1">
                    <View className="flex-row items-center">
                      <View
                        className={`w-2 h-2 rounded-full mr-1.5 ${
                          behindLiveSeconds > 3
                            ? 'bg-amber-400'
                            : 'bg-brand-primary'
                        }`}
                      />
                      <Text className="text-[10px] font-extrabold uppercase text-brand-primary tracking-wider">
                        {behindLiveSeconds > 3
                          ? `DELAYED -${behindLiveSeconds}s`
                          : 'LIVE'}{' '}
                        • {currentChannel.category}
                      </Text>
                    </View>
                    <Text
                      numberOfLines={1}
                      className="text-white font-extrabold text-base mt-0.5"
                    >
                      {currentChannel.name}
                    </Text>
                  </View>
                </View>

                {/* Top Right Action Buttons: PiP, Favorite, Channel List */}
                <View className="flex-row items-center">
                  {/* Display Over Other Apps (PiP) */}
                  <TouchableOpacity
                    onPress={handleEnterPiP}
                    className="w-10 h-10 rounded-2xl bg-dark-bg/80 border border-white/15 items-center justify-center mr-2"
                  >
                    <PictureInPicture2 size={18} color="#357ef0" />
                  </TouchableOpacity>

                  {/* Favorite Toggle */}
                  <TouchableOpacity
                    onPress={() => {
                      resetHideTimer();
                      toggleFavorite(currentChannel);
                    }}
                    className="w-10 h-10 rounded-2xl bg-dark-bg/80 border border-white/15 items-center justify-center mr-2"
                  >
                    <Heart
                      size={18}
                      color={isFav ? '#eb2a2d' : '#FFFFFF'}
                      fill={isFav ? '#eb2a2d' : 'transparent'}
                    />
                  </TouchableOpacity>

                  {/* Channel Zapping Drawer Button */}
                  <TouchableOpacity
                    onPress={() => {
                      resetHideTimer();
                      setShowChannelDrawer(true);
                    }}
                    className="flex-row items-center bg-brand-secondary px-3.5 h-10 rounded-2xl"
                  >
                    <ListVideo size={17} color="#FFFFFF" />
                    <Text className="text-white font-bold text-xs ml-1.5">
                      Channels
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View className="pt-3 items-start">
                <View className="bg-brand-primary/90 px-3 py-1 rounded-pill">
                  <Text className="text-white text-[10px] font-bold">
                    🔒 Touch Controls Locked
                  </Text>
                </View>
              </View>
            )}

            {/* CENTER PLAY / PAUSE & LIVE REWIND (-10s / +10s) */}
            {!isLocked && !hasError && (
              <View className="flex-row items-center justify-center space-x-8">
                {/* Rewind 10s */}
                <TouchableOpacity
                  onPress={() => handleSeekRelative(-10)}
                  activeOpacity={0.75}
                  className="w-14 h-14 rounded-full bg-dark-bg/80 border border-white/20 items-center justify-center mr-8"
                >
                  <Rewind size={22} color="#FFFFFF" />
                  <Text className="text-[9px] font-extrabold text-white mt-0.5">
                    -10s
                  </Text>
                </TouchableOpacity>

                {/* Play / Pause */}
                <TouchableOpacity
                  onPress={() => {
                    resetHideTimer();
                    setPaused(!paused);
                  }}
                  activeOpacity={0.85}
                  className="w-18 h-18 p-5 rounded-full bg-brand-primary items-center justify-center shadow-lg"
                >
                  {paused ? (
                    <Play size={30} color="#FFFFFF" fill="#FFFFFF" />
                  ) : (
                    <Pause size={30} color="#FFFFFF" fill="#FFFFFF" />
                  )}
                </TouchableOpacity>

                {/* Fast Forward 10s */}
                <TouchableOpacity
                  onPress={() => handleSeekRelative(10)}
                  activeOpacity={0.75}
                  className="w-14 h-14 rounded-full bg-dark-bg/80 border border-white/20 items-center justify-center ml-8"
                >
                  <FastForward size={22} color="#FFFFFF" />
                  <Text className="text-[9px] font-extrabold text-white mt-0.5">
                    +10s
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* BOTTOM CONTROLS & ANTI-LAG BUFFER BAR */}
            <View>
              {/* Anti-Lag Buffer Engine Selector Row */}
              {!isLocked && (
                <View className="flex-row items-center justify-between bg-dark-bg/85 border border-white/10 px-3.5 py-2 rounded-2xl mb-3">
                  <View className="flex-row items-center">
                    <Gauge size={14} color="#357ef0" />
                    <Text className="text-[11px] font-bold text-slate-300 ml-1.5">
                      Anti-Lag Buffer:
                    </Text>
                  </View>

                  <View className="flex-row items-center">
                    {[
                      { id: 'live', label: 'Live (0s)' },
                      { id: 'smooth5s', label: 'Smooth (-5s)' },
                      { id: 'lagfree10s', label: 'Lag-Free (-10s)' },
                    ].map(item => {
                      const active = lagPreset === item.id;
                      return (
                        <TouchableOpacity
                          key={item.id}
                          onPress={() =>
                            handleSelectLagPreset(item.id as LagFreePreset)
                          }
                          className={`px-2.5 py-1 rounded-xl ml-1.5 ${
                            active ? 'bg-brand-secondary' : 'bg-white/10'
                          }`}
                        >
                          <Text
                            className={`text-[10px] font-bold ${
                              active ? 'text-white' : 'text-slate-300'
                            }`}
                          >
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Bottom Utility Buttons */}
              <View className="flex-row items-center justify-between pb-1">
                {/* Screen Lock Toggle */}
                <TouchableOpacity
                  onPress={() => {
                    resetHideTimer();
                    setIsLocked(!isLocked);
                  }}
                  className={`flex-row items-center px-4 py-2.5 rounded-2xl border ${
                    isLocked
                      ? 'bg-brand-primary border-brand-primary'
                      : 'bg-dark-bg/80 border-white/15'
                  }`}
                >
                  {isLocked ? (
                    <Lock size={17} color="#FFFFFF" />
                  ) : (
                    <Unlock size={17} color="#FFFFFF" />
                  )}
                  <Text className="text-white text-xs font-bold ml-2">
                    {isLocked ? 'Unlock' : 'Lock'}
                  </Text>
                </TouchableOpacity>

                {!isLocked && (
                  <View className="flex-row items-center">
                    {/* Sync to Live Edge Button */}
                    {behindLiveSeconds > 3 && (
                      <TouchableOpacity
                        onPress={handleGoLive}
                        className="flex-row items-center bg-brand-primary px-3 py-2.5 rounded-2xl mr-2"
                      >
                        <Radio size={14} color="#FFFFFF" />
                        <Text className="text-white text-xs font-bold ml-1.5">
                          GO LIVE
                        </Text>
                      </TouchableOpacity>
                    )}

                    {/* Mute / Unmute */}
                    <TouchableOpacity
                      onPress={() => {
                        resetHideTimer();
                        setMuted(!muted);
                      }}
                      className="w-10 h-10 rounded-2xl bg-dark-bg/80 border border-white/15 items-center justify-center mr-2"
                    >
                      {muted ? (
                        <VolumeX size={18} color="#eb2a2d" />
                      ) : (
                        <Volume2 size={18} color="#FFFFFF" />
                      )}
                    </TouchableOpacity>

                    {/* Aspect Ratio Switcher */}
                    <TouchableOpacity
                      onPress={cycleResizeMode}
                      className="flex-row items-center bg-dark-bg/80 border border-white/15 px-3 py-2.5 rounded-2xl mr-2"
                    >
                      <Scaling size={15} color="#357ef0" />
                      <Text className="text-white text-[11px] font-bold uppercase ml-1.5">
                        {resizeMode}
                      </Text>
                    </TouchableOpacity>

                    {/* Landscape / Portrait Fullscreen Toggle */}
                    <TouchableOpacity
                      onPress={toggleFullscreen}
                      className="flex-row items-center bg-dark-bg/80 border border-white/15 px-3.5 py-2.5 rounded-2xl"
                    >
                      {isFullscreen ? (
                        <Minimize2 size={17} color="#FFFFFF" />
                      ) : (
                        <Maximize2 size={17} color="#FFFFFF" />
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}
      </Pressable>

      {/* 4. Quick Channel Zapping Sidebar inside Player */}
      {showChannelDrawer && !isLocked && (
        <View className="absolute right-0 top-0 bottom-0 w-72 bg-dark-bg/95 border-l border-dark-border p-4 z-50">
          <View className="flex-row items-center justify-between pb-3 mb-2 border-b border-dark-border">
            <Text className="text-white font-extrabold text-sm">
              Quick Switch ({channels.length})
            </Text>
            <TouchableOpacity
              onPress={() => setShowChannelDrawer(false)}
              className="w-8 h-8 rounded-xl bg-dark-card items-center justify-center"
            >
              <X size={16} color="#eb2a2d" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={channels}
            keyExtractor={item => `zap_${item.id}`}
            initialNumToRender={12}
            renderItem={({ item }) => {
              const isPlaying = item.url === currentChannel.url;
              return (
                <TouchableOpacity
                  onPress={() => handleSwitchChannel(item)}
                  className={`flex-row items-center p-2.5 mb-2 rounded-2xl border ${
                    isPlaying
                      ? 'bg-brand-primary/20 border-brand-primary'
                      : 'bg-dark-surface border-dark-border'
                  }`}
                >
                  <View className="w-10 h-10 rounded-xl bg-dark-card items-center justify-center overflow-hidden">
                    {item.logo ? (
                      <Image
                        source={{ uri: item.logo }}
                        className="w-8 h-8"
                        resizeMode="contain"
                      />
                    ) : (
                      <Tv size={18} color="#357ef0" />
                    )}
                  </View>
                  <View className="ml-2.5 flex-1">
                    <Text
                      numberOfLines={1}
                      className={`text-xs font-bold ${
                        isPlaying ? 'text-brand-primary' : 'text-white'
                      }`}
                    >
                      {item.name}
                    </Text>
                    <Text className="text-[10px] text-slate-400">
                      {item.category}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      )}
    </View>
  );
}
