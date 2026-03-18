import React, { useEffect, useRef } from 'react';
import { Animated, View, ViewStyle } from 'react-native';
import { colors } from '@/constants/theme';

interface SkeletonProps {
  width?: number | string;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}

function Skeleton({ width = '100%', height, borderRadius = 8, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width: width as number,
          height,
          borderRadius,
          backgroundColor: colors.surfaceElevated,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function SongCardSkeleton() {
  return (
    <View style={{ flexDirection: 'row', padding: 12, gap: 12, alignItems: 'center' }}>
      <Skeleton width={56} height={56} borderRadius={8} />
      <View style={{ flex: 1, gap: 8 }}>
        <Skeleton height={14} width="70%" />
        <Skeleton height={12} width="45%" />
      </View>
    </View>
  );
}

export function SongHeroSkeleton() {
  return (
    <View style={{ padding: 20, gap: 16, alignItems: 'center' }}>
      <Skeleton width={220} height={220} borderRadius={12} />
      <Skeleton height={22} width="75%" />
      <Skeleton height={16} width="50%" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Skeleton width={70} height={26} borderRadius={100} />
        <Skeleton width={70} height={26} borderRadius={100} />
        <Skeleton width={80} height={26} borderRadius={100} />
      </View>
    </View>
  );
}

export function SampleListSkeleton() {
  return (
    <View style={{ gap: 12, padding: 16 }}>
      {[1, 2, 3].map((i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <Skeleton width={48} height={48} borderRadius={8} />
          <View style={{ flex: 1, gap: 8 }}>
            <Skeleton height={13} width="65%" />
            <Skeleton height={11} width="40%" />
          </View>
          <Skeleton width={60} height={22} borderRadius={100} />
        </View>
      ))}
    </View>
  );
}

export { Skeleton };
