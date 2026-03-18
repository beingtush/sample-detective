import React from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { ChainNode, ChainRibbon } from '@/hooks/useSampleChain';
import { SampleChainNode } from './SampleChainNode';
import { SampleChainRibbon } from './SampleChainRibbon';
import { FullChainButton } from './FullChainButton';
import { SampleListSkeleton } from '@/components/ui/LoadingSkeleton';

interface SampleChainProps {
  nodes: ChainNode[];
  ribbons: ChainRibbon[];
  isLoadingL1: boolean;
  isLoadingL2: boolean;
  error: string | null;
  totalConnections: number;
  onSongPress: (songId: string) => void;
  onViewFullChain: () => void;
  onRetry: () => void;
}

export function SampleChain({
  nodes,
  ribbons,
  isLoadingL1,
  isLoadingL2,
  error,
  totalConnections,
  onSongPress,
  onViewFullChain,
  onRetry,
}: SampleChainProps) {
  if (isLoadingL1) {
    return (
      <View className="px-4 py-6">
        <SampleListSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View className="items-center py-8 px-4">
        <Ionicons name="alert-circle-outline" size={40} color="#ef4444" />
        <Text className="text-textSecondary text-center mt-3 mb-4">{error}</Text>
        <Pressable onPress={onRetry} className="px-6 py-2 rounded-full bg-accent">
          <Text className="text-white font-semibold">Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (nodes.length <= 1) {
    return (
      <Animated.View entering={FadeIn} className="items-center py-8 px-4">
        <Ionicons name="musical-notes-outline" size={40} color="#606060" />
        <Text className="text-textSecondary text-center mt-3">
          No sample connections found for this track.
        </Text>
      </Animated.View>
    );
  }

  // Build ribbon lookup: key = `${fromId}-${toId}`
  const ribbonMap = new Map<string, ChainRibbon>();
  for (const r of ribbons) {
    ribbonMap.set(`${r.fromId}-${r.toId}`, r);
  }

  // Section labels
  const hasOrigins = nodes.some((n) => n.type === 'origin');
  const hasDescendants = nodes.some((n) => n.type === 'descendant');

  return (
    <View className="py-4">
      {/* Section: Origins */}
      {hasOrigins && (
        <Animated.View entering={FadeIn}>
          <View className="flex-row items-center px-4 mb-3">
            <View className="w-2 h-2 rounded-full bg-[#f5a623] mr-2" />
            <Text className="text-[#f5a623] text-xs font-semibold uppercase tracking-wider">
              Sampled From
            </Text>
          </View>
        </Animated.View>
      )}

      {nodes.map((node, index) => {
        const prevNode = index > 0 ? nodes[index - 1] : null;
        const showRibbon =
          node.connection &&
          prevNode &&
          node.parentId &&
          (prevNode.id === node.parentId || prevNode.parentId === node.parentId);

        // Section divider before focused song
        const showFocusedLabel = node.type === 'focused';

        // Section divider before descendants
        const showDescendantLabel =
          node.type === 'descendant' && prevNode?.type !== 'descendant';

        return (
          <React.Fragment key={`${node.id}-${index}`}>
            {showRibbon && node.connection && (
              <SampleChainRibbon
                element={node.connection.element}
                direction={node.type === 'origin' ? 'origin' : 'descendant'}
                index={index}
              />
            )}

            {showDescendantLabel && (
              <View className="flex-row items-center px-4 mt-6 mb-3">
                <View className="w-2 h-2 rounded-full bg-[#10b981] mr-2" />
                <Text className="text-[#10b981] text-xs font-semibold uppercase tracking-wider">
                  Sampled By
                </Text>
              </View>
            )}

            <SampleChainNode node={node} onPress={onSongPress} index={index} />
          </React.Fragment>
        );
      })}

      {/* Level 2 loading indicator */}
      {isLoadingL2 && (
        <View className="flex-row items-center justify-center py-4">
          <ActivityIndicator size="small" color="#8b5cf6" />
          <Text className="text-textMuted text-xs ml-2">Loading deeper connections...</Text>
        </View>
      )}

      {/* View Full Chain button */}
      {totalConnections > 0 && (
        <FullChainButton
          onPress={onViewFullChain}
          totalConnections={totalConnections}
        />
      )}
    </View>
  );
}
