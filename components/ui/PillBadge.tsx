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
  const bg = color ?? colors.surfaceElevated;
  const fg = textColor ?? colors.textSecondary;
  const paddingH = size === 'sm' ? 6 : 10;
  const paddingV = size === 'sm' ? 2 : 4;
  const fontSize = size === 'sm' ? 11 : 12;

  return (
    <View
      style={{
        backgroundColor: bg + '30',
        borderRadius: 100,
        paddingHorizontal: paddingH,
        paddingVertical: paddingV,
        borderWidth: 1,
        borderColor: bg + '60',
      }}
    >
      <Text style={{ color: fg, fontSize, fontWeight: '600', letterSpacing: 0.3 }}>
        {label}
      </Text>
    </View>
  );
}
