import React, { memo } from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { CHAIN_COLORS, colors } from '@/constants/theme';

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
  const gradientColor = isOrigin
    ? CHAIN_COLORS.originGradientStart
    : CHAIN_COLORS.descendantGradientStart;
  const textColor = isOrigin ? colors.primary : '#10b981';

  return (
    <Animated.View
      entering={FadeIn.delay(index * 60).duration(400)}
      style={{ alignItems: 'center', paddingVertical: 2 }}
    >
      {/* Gradient connector line */}
      <View
        style={{
          width: 2,
          height: 28,
          borderRadius: 1,
          backgroundColor: gradientColor,
        }}
      />

      {/* Element label */}
      <View
        style={{
          paddingHorizontal: 12,
          paddingVertical: 4,
          borderRadius: 100,
          marginVertical: 2,
          backgroundColor: CHAIN_COLORS.ribbonLabelBg,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontFamily: 'Manrope_700Bold',
            textTransform: 'uppercase',
            letterSpacing: 1.5,
            color: textColor,
          }}
        >
          {element}
        </Text>
      </View>

      {/* Gradient connector line */}
      <View
        style={{
          width: 2,
          height: 28,
          borderRadius: 1,
          backgroundColor: gradientColor,
        }}
      />
    </Animated.View>
  );
});
