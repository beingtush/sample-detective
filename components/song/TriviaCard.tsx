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
        marginHorizontal: 20,
        marginTop: 8,
        backgroundColor: colors.surfaceElevated,
        borderRadius: 12,
        padding: 16,
        borderLeftWidth: 3,
        borderLeftColor: colors.primary,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name="bulb-outline" size={16} color={colors.primary} />
        <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>
          DID YOU KNOW
        </Text>
      </View>
      <Text style={{ color: colors.textSecondary, fontSize: 14, lineHeight: 20 }}>
        {displayText}
      </Text>
      {isLong && (
        <Pressable onPress={() => setExpanded((e) => !e)}>
          <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '600' }}>
            {expanded ? 'Show less' : 'Read more'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
