import React, { memo } from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { ChainNode } from '@/hooks/useSampleChain';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { CHAIN_COLORS } from '@/constants/theme';

interface SampleChainNodeProps {
  node: ChainNode;
  onPress: (songId: string) => void;
  index: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const SampleChainNode = memo(function SampleChainNode({
  node,
  onPress,
  index,
}: SampleChainNodeProps) {
  const { song, type, level, isLeaf } = node;
  const { play, currentTrack, isPlaying } = useAudioPlayer();
  const isCurrentTrack = currentTrack?.id === song.id;
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isFocused = type === 'focused';
  const isOrigin = type === 'origin';
  const borderColor = isFocused
    ? CHAIN_COLORS.focusedBorder
    : isOrigin
      ? 'rgba(245, 166, 35, 0.3)'
      : 'rgba(16, 185, 129, 0.3)';
  const accentColor = isFocused ? '#8b5cf6' : isOrigin ? '#f5a623' : '#10b981';

  const handlePressIn = () => { scale.value = withSpring(0.97); };
  const handlePressOut = () => { scale.value = withSpring(1); };
  const handlePress = () => onPress(song.id);
  const handlePlay = () => {
    if (song.previewUrl) {
      play(song);
    }
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(350).springify()}>
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          animatedStyle,
          {
            backgroundColor: isFocused ? 'rgba(139, 92, 246, 0.08)' : 'rgba(255, 255, 255, 0.04)',
            borderWidth: isFocused ? 1.5 : 1,
            borderColor,
            borderRadius: 16,
            marginHorizontal: level === 2 ? 32 : 16,
            paddingVertical: isFocused ? 20 : 12,
            paddingHorizontal: isFocused ? 16 : 12,
          },
        ]}
      >
        <View className="flex-row items-center">
          {/* Album art */}
          <View
            className={`rounded-xl overflow-hidden ${isFocused ? 'w-14 h-14' : 'w-12 h-12'}`}
            style={{ borderWidth: 1, borderColor: `${accentColor}33` }}
          >
            <Image
              source={{ uri: song.albumArtUrl || undefined }}
              className="w-full h-full"
              contentFit="cover"
              placeholder={require('@/assets/images/album-placeholder.png')}
            />
          </View>

          {/* Song info */}
          <View className="flex-1 ml-3">
            <Text
              className={`text-white font-semibold ${isFocused ? 'text-base' : 'text-sm'}`}
              numberOfLines={1}
            >
              {song.title}
            </Text>
            <Text className="text-textSecondary text-xs mt-0.5" numberOfLines={1}>
              {song.artist} · {song.year}
            </Text>
            {isFocused && (
              <View className="flex-row mt-1">
                <Text
                  className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
                >
                  FOCUSED
                </Text>
              </View>
            )}
            {isLeaf && (
              <Text className="text-textMuted text-[10px] mt-1">
                Tap to explore →
              </Text>
            )}
          </View>

          {/* Play button */}
          <Pressable
            onPress={handlePlay}
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{
              backgroundColor: `${accentColor}15`,
              borderWidth: 1,
              borderColor: `${accentColor}40`,
            }}
          >
            <Ionicons
              name={isCurrentTrack && isPlaying ? 'pause' : 'play'}
              size={16}
              color={accentColor}
              style={!isCurrentTrack || !isPlaying ? { marginLeft: 2 } : undefined}
            />
          </Pressable>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
});
