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
import { colors, CHAIN_COLORS, getElementColor } from '@/constants/theme';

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
  const { song, type, level, isLeaf, connection } = node;
  const { play, currentTrack, isPlaying } = useAudioPlayer();
  const isCurrentTrack = currentTrack?.id === song.id;
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => { scale.value = withSpring(0.97); };
  const handlePressOut = () => { scale.value = withSpring(1); };
  const handlePress = () => onPress(song.id);
  const handlePlay = () => {
    if (song.previewUrl) {
      play(song);
    }
  };

  const isFocused = type === 'focused';
  const isOrigin = type === 'origin';
  const accentColor = isFocused ? '#8b5cf6' : isOrigin ? '#f5a623' : '#10b981';

  // Get ribbon color from element type
  const ribbonColor = connection ? getElementColor(connection.element) : accentColor;

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(350).springify()}>
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          animatedStyle,
          {
            backgroundColor: isFocused ? 'rgba(139, 92, 246, 0.08)' : colors.surface,
            borderRadius: 16,
            marginHorizontal: level === 2 ? 32 : 16,
            paddingVertical: isFocused ? 16 : 12,
            paddingHorizontal: 12,
            flexDirection: 'row',
            alignItems: 'center',
            overflow: 'hidden',
          },
        ]}
      >
        {/* Colored right-edge ribbon */}
        {!isFocused && (
          <View style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: 4,
            backgroundColor: ribbonColor,
            borderTopRightRadius: 16,
            borderBottomRightRadius: 16,
          }} />
        )}

        {/* Album art */}
        <View style={{
          width: isFocused ? 56 : 48,
          height: isFocused ? 56 : 48,
          borderRadius: 12,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: `${accentColor}33`,
        }}>
          <Image
            source={{ uri: song.albumArtUrl || undefined }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            placeholder={require('@/assets/images/album-placeholder.png')}
          />
        </View>

        {/* Song info */}
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text
            style={{
              color: colors.textPrimary,
              fontSize: isFocused ? 16 : 14,
              fontFamily: 'PlusJakartaSans_600SemiBold',
            }}
            numberOfLines={1}
          >
            {song.title}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2, fontFamily: 'Manrope_400Regular' }} numberOfLines={1}>
            {song.artist} · {song.year}
          </Text>
          {isFocused && (
            <View style={{ flexDirection: 'row', marginTop: 4 }}>
              <Text
                style={{
                  fontSize: 10,
                  fontFamily: 'Manrope_700Bold',
                  textTransform: 'uppercase',
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 100,
                  backgroundColor: `${accentColor}22`,
                  color: accentColor,
                  letterSpacing: 0.5,
                }}
              >
                FOCUSED
              </Text>
            </View>
          )}
          {isLeaf && (
            <Text style={{ color: colors.textMuted, fontSize: 10, marginTop: 4, fontFamily: 'Manrope_400Regular' }}>
              Tap to explore →
            </Text>
          )}
        </View>

        {/* Play button */}
        <Pressable
          onPress={handlePlay}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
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
      </AnimatedPressable>
    </Animated.View>
  );
});
