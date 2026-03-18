import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

interface Props {
  producers: string[];
}

export function ProducerCredits({ producers }: Props) {
  if (!producers.length) return null;

  const label = producers.length === 1
    ? producers[0]
    : producers.slice(0, -1).join(', ') + ' × ' + producers[producers.length - 1];

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: colors.surface,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.border,
        marginHorizontal: 20,
      }}
    >
      <Ionicons name="headset-outline" size={16} color={colors.textMuted} />
      <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
        <Text style={{ color: colors.textMuted }}>Produced by </Text>
        {label}
      </Text>
    </View>
  );
}
