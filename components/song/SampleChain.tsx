import React from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { ChainNode, ChainRibbon } from '@/hooks/useSampleChain';
import { SampleChainNode } from './SampleChainNode';
import { SampleChainRibbon } from './SampleChainRibbon';
import { FullChainButton } from './FullChainButton';
import { SampleListSkeleton } from '@/components/ui/LoadingSkeleton';
import { colors } from '@/constants/theme';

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
      <View style={{ paddingHorizontal: 16, paddingVertical: 24 }}>
        <SampleListSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ alignItems: 'center', paddingVertical: 32, paddingHorizontal: 16 }}>
        <Ionicons name="alert-circle-outline" size={40} color={colors.error} />
        <Text style={{ color: colors.textSecondary, textAlign: 'center', marginTop: 12, marginBottom: 16, fontFamily: 'Manrope_400Regular' }}>{error}</Text>
        <Pressable onPress={onRetry} style={{ paddingHorizontal: 24, paddingVertical: 8, borderRadius: 100, backgroundColor: colors.accentLight }}>
          <Text style={{ color: '#fff', fontFamily: 'Manrope_600SemiBold' }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (nodes.length <= 1) {
    return (
      <Animated.View entering={FadeIn} style={{ alignItems: 'center', paddingVertical: 32, paddingHorizontal: 16 }}>
        <Ionicons name="musical-notes-outline" size={40} color={colors.textMuted} />
        <Text style={{ color: colors.textSecondary, textAlign: 'center', marginTop: 12, fontFamily: 'Manrope_400Regular' }}>
          No sample connections found for this track.
        </Text>
      </Animated.View>
    );
  }

  const hasOrigins = nodes.some((n) => n.type === 'origin');

  return (
    <View style={{ paddingVertical: 16 }}>
      {/* Section: Origins */}
      {hasOrigins && (
        <Animated.View entering={FadeIn}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 }}>
            {/* Glowing dot */}
            <View style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: colors.primary,
              marginRight: 10,
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.8,
              shadowRadius: 6,
              elevation: 4,
            }} />
            <Text style={{
              color: colors.primary,
              fontSize: 12,
              fontFamily: 'Manrope_700Bold',
              textTransform: 'uppercase',
              letterSpacing: 2,
            }}>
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
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginTop: 24, marginBottom: 12 }}>
                {/* Glowing dot */}
                <View style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: '#10b981',
                  marginRight: 10,
                  shadowColor: '#10b981',
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.8,
                  shadowRadius: 6,
                  elevation: 4,
                }} />
                <Text style={{
                  color: '#10b981',
                  fontSize: 12,
                  fontFamily: 'Manrope_700Bold',
                  textTransform: 'uppercase',
                  letterSpacing: 2,
                }}>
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
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16 }}>
          <ActivityIndicator size="small" color={colors.accentLight} />
          <Text style={{ color: colors.textMuted, fontSize: 12, marginLeft: 8, fontFamily: 'Manrope_400Regular' }}>Loading deeper connections...</Text>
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
