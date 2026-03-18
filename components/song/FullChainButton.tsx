import React from 'react';
import { Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';

interface FullChainButtonProps {
  onPress: () => void;
  totalConnections: number;
}

export function FullChainButton({ onPress, totalConnections }: FullChainButtonProps) {
  return (
    <Animated.View entering={FadeIn.delay(300).duration(400)} className="mx-4 mt-4 mb-2">
      <Pressable
        onPress={onPress}
        className="flex-row items-center justify-center py-3 rounded-2xl"
        style={{
          backgroundColor: 'rgba(139, 92, 246, 0.08)',
          borderWidth: 1,
          borderColor: 'rgba(139, 92, 246, 0.2)',
        }}
      >
        <Ionicons name="expand-outline" size={18} color="#8b5cf6" />
        <Text className="text-[#8b5cf6] font-semibold ml-2">
          View Full Chain ({totalConnections} connections)
        </Text>
      </Pressable>
    </Animated.View>
  );
}
