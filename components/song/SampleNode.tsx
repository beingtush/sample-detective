import React, { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeInRight, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, getElementColor } from '@/constants/theme';
import { truncate } from '@/utils/formatters';
import type { SampleConnection } from '@/types';

interface Props {
  connection: SampleConnection;
  onPress: () => void;
  index?: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const SampleNode = memo(function SampleNode({ connection, onPress, index = 0 }: Props) {
  const { song, element, confidence, timestamp, direction } = connection;
  const elementColor = getElementColor(element);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInRight.delay(index * 50).duration(300)}
      style={animatedStyle}
    >
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.97); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          padding: 12,
          gap: 12,
          backgroundColor: colors.surface,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          marginHorizontal: 20,
          marginBottom: 8,
        }}
      >
        {/* Album art */}
        <Image
          source={{ uri: song.albumArtUrl }}
          style={{ width: 52, height: 52, borderRadius: 8 }}
          contentFit="cover"
          transition={200}
        />

        {/* Info */}
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '600' }} numberOfLines={1}>
            {truncate(song.title, 35)}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }} numberOfLines={1}>
            {truncate(song.artist, 30)} · {song.year || '—'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
            {/* Element badge */}
            <View
              style={{
                backgroundColor: elementColor + '20',
                borderRadius: 100,
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderWidth: 1,
                borderColor: elementColor + '50',
              }}
            >
              <Text style={{ color: elementColor, fontSize: 10, fontWeight: '700' }}>{element}</Text>
            </View>
            {timestamp ? (
              <Text style={{ color: colors.textMuted, fontSize: 11 }}>@ {timestamp}</Text>
            ) : null}
          </View>
        </View>

        {/* Direction arrow + confidence */}
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Ionicons
            name={direction === 'sampled_from' ? 'arrow-back-circle-outline' : 'arrow-forward-circle-outline'}
            size={20}
            color={direction === 'sampled_from' ? colors.accent : colors.primary}
          />
          <Text style={{ color: colors.textMuted, fontSize: 10 }}>{confidence}%</Text>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
});
