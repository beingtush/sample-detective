import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors } from '@/constants/theme';
import { truncate } from '@/utils/formatters';
import type { Song } from '@/types';

interface Props {
  song: Song;
  onPress: () => void;
  index?: number;
  showYear?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const SongCard = memo(function SongCard({ song, onPress, index = 0, showYear = true }: Props) {
  return (
    <AnimatedPressable
      onPress={onPress}
      entering={FadeInDown.delay(index * 40).duration(300).springify()}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        gap: 12,
        backgroundColor: pressed ? colors.surfaceHigh : colors.surface,
        borderRadius: 16,
        marginHorizontal: 4,
        marginBottom: 4,
      })}
    >
      <Image
        source={{ uri: song.albumArtUrl }}
        style={{ width: 56, height: 56, borderRadius: 10 }}
        contentFit="cover"
        transition={200}
        placeholder={require('@/assets/images/album-placeholder.png')}
      />
      <View style={{ flex: 1 }}>
        <Text
          style={{ color: colors.textPrimary, fontSize: 15, fontFamily: 'PlusJakartaSans_600SemiBold' }}
          numberOfLines={1}
        >
          {truncate(song.title, 40)}
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2, fontFamily: 'Manrope_400Regular' }} numberOfLines={1}>
          {truncate(song.artist, 35)}
          {showYear && song.year ? ` · ${song.year}` : ''}
        </Text>
        {song.genre ? (
          <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 2, fontFamily: 'Manrope_400Regular' }} numberOfLines={1}>
            {song.genre}
          </Text>
        ) : null}
      </View>
      {song.previewUrl === null && (
        <View
          style={{
            backgroundColor: colors.surfaceHighest,
            borderRadius: 6,
            paddingHorizontal: 6,
            paddingVertical: 2,
          }}
        >
          <Text style={{ color: colors.textMuted, fontSize: 10, fontFamily: 'Manrope_500Medium' }}>No preview</Text>
        </View>
      )}
    </AnimatedPressable>
  );
});
