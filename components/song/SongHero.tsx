import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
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

  return (
    <Animated.View entering={FadeIn.duration(400)} style={{ alignItems: 'center', paddingTop: 20, paddingHorizontal: 20, gap: 16 }}>
      {/* Album Art */}
      <Animated.View entering={ZoomIn.duration(500).springify()}>
        <Image
          source={{ uri: song.albumArtUrl }}
          style={{ width: 220, height: 220, borderRadius: 12 }}
          contentFit="cover"
          transition={300}
        />
      </Animated.View>

      {/* Title + Artist */}
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Text
          style={{ color: colors.textPrimary, fontSize: 22, fontWeight: '700', textAlign: 'center' }}
          numberOfLines={2}
        >
          {song.title}
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 16 }} numberOfLines={1}>
          {song.artist}
        </Text>
        {song.album ? (
          <Text style={{ color: colors.textMuted, fontSize: 13 }} numberOfLines={1}>
            {song.album} · {song.year || ''}
          </Text>
        ) : null}
      </View>

      {/* Pill badges */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 0 }}>
        {song.bpm ? (
          <PillBadge label={formatBpm(song.bpm)} color={colors.primary} textColor={colors.primary} />
        ) : null}
        {song.key ? (
          <PillBadge label={song.key} color={colors.accent} textColor={colors.accent} />
        ) : null}
        {song.genre ? (
          <PillBadge label={song.genre} color={colors.textSecondary} textColor={colors.textSecondary} />
        ) : null}
        {song.year ? (
          <PillBadge label={String(song.year)} color={colors.textMuted} textColor={colors.textMuted} />
        ) : null}
      </ScrollView>

      {/* Actions row */}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {/* Play Preview */}
        {song.previewUrl ? (
          <Pressable
            onPress={() => toggle(song)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: colors.primary,
              borderRadius: 100,
              paddingHorizontal: 20,
              paddingVertical: 10,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Ionicons name={isThisPlaying ? 'pause' : 'play'} size={16} color={colors.background} />
            <Text style={{ color: colors.background, fontSize: 14, fontWeight: '700' }}>
              {isThisPlaying ? 'Pause' : 'Preview'}
            </Text>
          </Pressable>
        ) : (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: colors.surfaceElevated,
              borderRadius: 100,
              paddingHorizontal: 20,
              paddingVertical: 10,
            }}
          >
            <Ionicons name="musical-note-outline" size={16} color={colors.textMuted} />
            <Text style={{ color: colors.textMuted, fontSize: 14 }}>No preview</Text>
          </View>
        )}

        {/* Crate toggle */}
        {onToggleCrate ? (
          <Pressable
            onPress={onToggleCrate}
            style={({ pressed }) => ({
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isInCrate ? colors.primary + '20' : colors.surfaceElevated,
              borderRadius: 100,
              width: 44,
              height: 44,
              borderWidth: 1,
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
