import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

interface Props {
  trivia: string;
}

export function TriviaCard({ trivia }: Props) {
  const [expanded, setExpanded] = useState(false);
  const isLong = trivia.length > 120;
  const displayText = isLong && !expanded ? trivia.slice(0, 120) + '…' : trivia;

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginTop: 8,
        backgroundColor: colors.surfaceHigh,
        borderRadius: 20,
        padding: 16,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name="bulb-outline" size={18} color={colors.primary} />
        <Text style={{ color: colors.onSurfaceVariant, fontSize: 11, fontFamily: 'Manrope_700Bold', letterSpacing: 1, textTransform: 'uppercase' }}>
          Did you know?
        </Text>
      </View>
      <Text style={{ color: colors.textSecondary, fontSize: 14, lineHeight: 20, fontFamily: 'Manrope_400Regular' }}>
        {displayText}
      </Text>
      {isLong && (
        <Pressable onPress={() => setExpanded((e) => !e)}>
          <Text style={{ color: colors.primary, fontSize: 13, fontFamily: 'Manrope_600SemiBold' }}>
            {expanded ? 'Show less' : 'Read more'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
