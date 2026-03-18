import React from 'react';
import { View, ScrollView, Text, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSampleChain } from '@/hooks/useSampleChain';
import { SampleChain } from '@/components/song/SampleChain';

export default function FullChainScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    nodes,
    ribbons,
    detail,
    isLoadingL1,
    isLoadingL2,
    error,
    retry,
  } = useSampleChain(id);

  const handleSongPress = (songId: string) => {
    router.push(`/song/${songId}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-border">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="close" size={24} color="#ffffff" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-white font-semibold text-base" numberOfLines={1}>
            {detail?.song.title ?? 'Sample Chain'}
          </Text>
          <Text className="text-textSecondary text-xs">
            Full sample chain
          </Text>
        </View>
      </View>

      {/* Chain scroll view */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <SampleChain
          nodes={nodes}
          ribbons={ribbons}
          isLoadingL1={isLoadingL1}
          isLoadingL2={isLoadingL2}
          error={error}
          totalConnections={detail?.totalConnections ?? 0}
          onSongPress={handleSongPress}
          onViewFullChain={() => {}} // Already in full chain view
          onRetry={retry}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
