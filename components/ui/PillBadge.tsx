import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '@/constants/theme';

interface Props {
  label: string;
  color?: string;
  textColor?: string;
  size?: 'sm' | 'md';
}

export function PillBadge({ label, color, textColor, size = 'md' }: Props) {
  const borderCol = color ?? colors.surfaceElevated;
  const fg = textColor ?? colors.textSecondary;
  const paddingH = size === 'sm' ? 8 : 12;
  const paddingV = size === 'sm' ? 3 : 5;
  const fontSize = size === 'sm' ? 11 : 12;

  return (
    <View
      style={{
        backgroundColor: borderCol + '18',
        borderRadius: 100,
        paddingHorizontal: paddingH,
        paddingVertical: paddingV,
        borderWidth: 1,
        borderColor: borderCol + '35',
      }}
    >
      <Text style={{ color: fg, fontSize, fontFamily: 'Manrope_600SemiBold', letterSpacing: 0.3 }}>
        {label}
      </Text>
    </View>
  );
}
