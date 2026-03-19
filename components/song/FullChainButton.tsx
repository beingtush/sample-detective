import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { colors } from '@/constants/theme';

interface FullChainButtonProps {
  onPress: () => void;
  totalConnections: number;
}

export function FullChainButton({ onPress, totalConnections }: FullChainButtonProps) {
  return (
    <Animated.View entering={FadeIn.delay(300).duration(400)} style={{ marginHorizontal: 16, marginTop: 16, marginBottom: 8 }}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 12,
          borderRadius: 16,
          backgroundColor: 'rgba(139, 92, 246, 0.08)',
          borderWidth: 1,
          borderColor: 'rgba(139, 92, 246, 0.2)',
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Ionicons name="expand-outline" size={18} color={colors.accentLight} />
        <Text style={{ color: colors.accentLight, fontFamily: 'Manrope_600SemiBold', marginLeft: 8, fontSize: 14 }}>
          View Full Chain ({totalConnections} connections)
        </Text>
      </Pressable>
    </Animated.View>
  );
}
