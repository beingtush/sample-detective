import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { SampleNode } from './SampleNode';
import { SampleListSkeleton } from '@/components/ui/LoadingSkeleton';
import type { SampleConnection } from '@/types';

interface Props {
  sampledFrom: SampleConnection[];
  sampledBy: SampleConnection[];
  isLoading?: boolean;
}

type Tab = 'from' | 'by';

export function SampleList({ sampledFrom, sampledBy, isLoading = false }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('from');
  const router = useRouter();

  const connections = activeTab === 'from' ? sampledFrom : sampledBy;

  function TabButton({ tab, label, count }: { tab: Tab; label: string; count: number }) {
    const active = activeTab === tab;
    return (
      <Pressable
        onPress={() => setActiveTab(tab)}
        style={{
          flex: 1,
          alignItems: 'center',
          paddingVertical: 10,
          borderBottomWidth: 2,
          borderBottomColor: active ? colors.primary : 'transparent',
        }}
      >
        <Text style={{ color: active ? colors.primary : colors.textSecondary, fontSize: 14, fontWeight: active ? '700' : '400' }}>
          {label}
          {count > 0 ? ` (${count})` : ''}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={{ marginTop: 24 }}>
      {/* Section header */}
      <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="git-branch-outline" size={18} color={colors.primary} />
          <Text style={{ color: colors.textPrimary, fontSize: 18, fontWeight: '700' }}>Sample DNA</Text>
        </View>
      </View>

      {/* Tab bar */}
      <View
        style={{
          flexDirection: 'row',
          marginHorizontal: 20,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          marginBottom: 16,
        }}
      >
        <TabButton tab="from" label="Sampled From" count={sampledFrom.length} />
        <TabButton tab="by" label="Sampled By" count={sampledBy.length} />
      </View>

      {/* Content */}
      {isLoading ? (
        <SampleListSkeleton />
      ) : connections.length === 0 ? (
        <View style={{ alignItems: 'center', paddingVertical: 40, gap: 12 }}>
          <Ionicons name="search-outline" size={40} color={colors.textMuted} />
          <Text style={{ color: colors.textMuted, fontSize: 14 }}>
            {activeTab === 'from' ? 'No samples found in our dataset.' : 'No songs have sampled this yet.'}
          </Text>
        </View>
      ) : (
        <ScrollView scrollEnabled={false}>
          {connections.map((c, i) => (
            <SampleNode
              key={c.id}
              connection={c}
              index={i}
              onPress={() => router.push(`/song/${c.song.id}`)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
