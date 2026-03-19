import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { formatShortDate, truncate } from '@/utils/formatters';
import type { CrateItem as CrateItemType } from '@/types';

interface Props {
  item: CrateItemType;
  onPress: () => void;
  onRemove: () => void;
}

export const CrateItem = memo(function CrateItem({ item, onPress, onRemove }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        gap: 12,
        backgroundColor: pressed ? colors.surfaceHigh : colors.surface,
        borderRadius: 16,
        marginHorizontal: 16,
      })}
    >
      <Image
        source={{ uri: item.song.albumArtUrl }}
        style={{ width: 64, height: 64, borderRadius: 12 }}
        contentFit="cover"
        transition={200}
      />
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.textPrimary, fontSize: 15, fontFamily: 'PlusJakartaSans_700Bold' }} numberOfLines={1}>
          {truncate(item.song.title, 35)}
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2, fontFamily: 'Manrope_400Regular' }} numberOfLines={1}>
          {truncate(item.song.artist, 30)}
        </Text>
        <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 4, fontFamily: 'Manrope_400Regular' }}>
          Added {formatShortDate(item.addedAt)}
        </Text>
      </View>
      <Pressable
        onPress={onRemove}
        hitSlop={8}
        style={({ pressed }) => ({
          opacity: pressed ? 0.5 : 1,
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: 'rgba(255,255,255,0.06)',
          alignItems: 'center',
          justifyContent: 'center',
        })}
      >
        <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
      </Pressable>
    </Pressable>
  );
});
