import React, { memo } from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { CHAIN_COLORS } from '@/constants/theme';

interface SampleChainRibbonProps {
  element: string;
  direction: 'origin' | 'descendant';
  index: number;
}

export const SampleChainRibbon = memo(function SampleChainRibbon({
  element,
  direction,
  index,
}: SampleChainRibbonProps) {
  const isOrigin = direction === 'origin';
  const gradientStart = isOrigin
    ? CHAIN_COLORS.originGradientStart
    : CHAIN_COLORS.descendantGradientStart;

  return (
    <Animated.View
      entering={FadeIn.delay(index * 60).duration(400)}
      className="items-center py-1"
    >
      {/* Ribbon line */}
      <View
        className="w-[3px] h-8 rounded-full"
        style={{ backgroundColor: gradientStart }}
      />

      {/* Element label */}
      <View
        className="px-3 py-1 rounded-full mt-1 mb-1"
        style={{ backgroundColor: CHAIN_COLORS.ribbonLabelBg }}
      >
        <Text
          className="text-[10px] font-semibold uppercase tracking-wider"
          style={{ color: isOrigin ? '#f5a623' : '#10b981' }}
        >
          {element}
        </Text>
      </View>

      {/* Ribbon line */}
      <View
        className="w-[3px] h-8 rounded-full"
        style={{ backgroundColor: gradientStart }}
      />
    </Animated.View>
  );
});
