import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadows } from '@/constants/theme';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { truncate } from '@/utils/formatters';

export function AudioMiniPlayer() {
  const { currentTrack, isPlaying, progress, pause, resume } = useAudioPlayer();

  const progressStyle = useAnimatedStyle(() => ({
    width: withTiming(`${progress * 100}%` as unknown as number, { duration: 200 }),
  }));

  if (!currentTrack) return null;

  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingHorizontal: 16,
          paddingVertical: 10,
        },
        shadows.sm,
      ]}
    >
      {/* Progress bar */}
      <View style={{ height: 2, backgroundColor: colors.border, marginBottom: 10, borderRadius: 1 }}>
        <Animated.View
          style={[
            { height: 2, backgroundColor: colors.primary, borderRadius: 1 },
            progressStyle,
          ]}
        />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Image
          source={{ uri: currentTrack.albumArtUrl }}
          style={{ width: 40, height: 40, borderRadius: 6 }}
          contentFit="cover"
        />
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.textPrimary, fontSize: 13, fontWeight: '600' }} numberOfLines={1}>
            {truncate(currentTrack.title, 35)}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }} numberOfLines={1}>
            {truncate(currentTrack.artist, 30)}
          </Text>
        </View>
        <Pressable
          onPress={isPlaying ? pause : resume}
          hitSlop={8}
          style={({ pressed }) => ({
            opacity: pressed ? 0.7 : 1,
            backgroundColor: colors.primary,
            borderRadius: 100,
            width: 36,
            height: 36,
            alignItems: 'center',
            justifyContent: 'center',
          })}
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={18}
            color={colors.background}
          />
        </Pressable>
      </View>
    </View>
  );
}
