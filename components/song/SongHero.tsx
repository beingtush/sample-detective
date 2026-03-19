import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadows } from '@/constants/theme';
import { PillBadge } from '@/components/ui/PillBadge';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { formatBpm } from '@/utils/formatters';
import type { Song } from '@/types';

interface Props {
  song: Song;
  isInCrate?: boolean;
  onToggleCrate?: () => void;
}

export function SongHero({ song, isInCrate = false, onToggleCrate }: Props) {
  const { currentTrack, isPlaying, toggle } = useAudioPlayer();
  const isThisPlaying = currentTrack?.id === song.id && isPlaying;
  const insets = useSafeAreaInsets();

  return (
    <Animated.View entering={FadeIn.duration(400)} style={{ alignItems: 'center', paddingTop: insets.top + 50, paddingHorizontal: 20 }}>
      {/* Hero gradient background */}
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 350,
        backgroundColor: 'rgba(245,166,35,0.08)',
      }} />

      {/* Album Art */}
      <Animated.View entering={ZoomIn.duration(500).springify()}>
        <Image
          source={{ uri: song.albumArtUrl }}
          style={[
            { width: 220, height: 220, borderRadius: 16 },
            shadows.lg,
          ]}
          contentFit="cover"
          transition={300}
        />
      </Animated.View>

      {/* Title + Artist */}
      <View style={{ alignItems: 'center', gap: 6, marginTop: 20 }}>
        <Text
          style={{ color: colors.textPrimary, fontSize: 22, fontFamily: 'PlusJakartaSans_700Bold', textAlign: 'center' }}
          numberOfLines={2}
        >
          {song.title}
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 16, fontFamily: 'Manrope_400Regular' }} numberOfLines={1}>
          {song.artist}
          {song.year ? ` · ${song.year}` : ''}
        </Text>
        {song.album ? (
          <Text style={{
            color: colors.primary,
            fontSize: 11,
            fontFamily: 'Manrope_700Bold',
            textTransform: 'uppercase',
            letterSpacing: 1.5,
          }} numberOfLines={1}>
            {song.album}
          </Text>
        ) : null}
      </View>

      {/* Pill badges */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 16 }}>
        {song.bpm ? (
          <PillBadge label={formatBpm(song.bpm)} color={colors.primary} textColor={colors.primaryLight} />
        ) : null}
        {song.key ? (
          <PillBadge label={song.key} color={colors.accentLight} textColor={colors.accentLight} />
        ) : null}
        {song.genre ? (
          <PillBadge label={song.genre} color={colors.textSecondary} textColor={colors.textSecondary} />
        ) : null}
        {song.year ? (
          <PillBadge label={String(song.year)} color={colors.textSecondary} textColor={colors.textSecondary} />
        ) : null}
      </ScrollView>

      {/* Actions row */}
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 20, width: '100%' }}>
        {/* Play Preview — full width amber gradient pill */}
        {song.previewUrl ? (
          <Pressable
            onPress={() => toggle(song)}
            style={({ pressed }) => ({
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              backgroundColor: colors.primary,
              borderRadius: 100,
              paddingVertical: 14,
              opacity: pressed ? 0.85 : 1,
              ...shadows.glow,
            })}
          >
            <Ionicons name={isThisPlaying ? 'pause' : 'play'} size={18} color={colors.backgroundDeep} />
            <Text style={{ color: colors.backgroundDeep, fontSize: 15, fontFamily: 'Manrope_700Bold' }}>
              {isThisPlaying ? 'Pause Preview' : 'Play Preview'}
            </Text>
          </Pressable>
        ) : (
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              backgroundColor: colors.surfaceHigh,
              borderRadius: 100,
              paddingVertical: 14,
            }}
          >
            <Ionicons name="musical-note-outline" size={18} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, fontSize: 15, fontFamily: 'Manrope_500Medium' }}>No preview available</Text>
          </View>
        )}

        {/* Crate toggle — round outline */}
        {onToggleCrate ? (
          <Pressable
            onPress={onToggleCrate}
            style={({ pressed }) => ({
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isInCrate ? colors.primary + '20' : 'transparent',
              borderRadius: 100,
              width: 48,
              height: 48,
              borderWidth: 1.5,
              borderColor: isInCrate ? colors.primary : colors.border,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Ionicons
              name={isInCrate ? 'archive' : 'archive-outline'}
              size={20}
              color={isInCrate ? colors.primary : colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}
