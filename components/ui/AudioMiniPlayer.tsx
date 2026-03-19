import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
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
      style={{
        marginHorizontal: 16,
        marginBottom: 8,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: 'rgba(53, 53, 52, 0.6)',
        borderWidth: 1,
        borderColor: colors.borderSubtle,
      }}
    >
      <View style={{ paddingHorizontal: 14, paddingVertical: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Image
            source={{ uri: currentTrack.albumArtUrl }}
            style={{ width: 48, height: 48, borderRadius: 10 }}
            contentFit="cover"
          />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.textPrimary, fontSize: 14, fontFamily: 'PlusJakartaSans_700Bold' }} numberOfLines={1}>
              {truncate(currentTrack.title, 30)}
            </Text>
            <Text style={{
              color: colors.primary,
              fontSize: 10,
              fontFamily: 'Manrope_700Bold',
              textTransform: 'uppercase',
              letterSpacing: 1,
              marginTop: 2,
            }} numberOfLines={1}>
              {truncate(currentTrack.artist, 25)}
            </Text>
          </View>
          <Pressable
            onPress={isPlaying ? pause : resume}
            hitSlop={8}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255,255,255,0.1)',
            })}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={18}
              color={colors.textPrimary}
            />
          </Pressable>
        </View>
      </View>

      {/* Progress bar at bottom */}
      <View style={{ height: 2, backgroundColor: 'rgba(255,255,255,0.1)' }}>
        <Animated.View
          style={[
            { height: 2, backgroundColor: colors.primary, borderRadius: 1 },
            progressStyle,
          ]}
        />
      </View>
    </View>
  );
}
