import React, { useState } from 'react';
import { Dimensions, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadows } from '@/constants/theme';
import type { Song } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const trendingData = require('@/assets/data/trending.json');

interface Section {
  id: string;
  title: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  songs: Song[];
  badge?: string;
}

const screenWidth = Dimensions.get('window').width;

export default function TrendingScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const sections: Section[] = [
    {
      id: 'most-sampled',
      title: 'Most Sampled Ever',
      icon: 'trophy-outline',
      songs: trendingData.mostSampled ?? [],
    },
    {
      id: 'rabbit-holes',
      title: 'Deepest Rabbit Holes',
      icon: 'infinite-outline',
      songs: trendingData.deepestRabbitHoles ?? [],
    },
    {
      id: 'new-connections',
      title: 'Freshly Uncovered',
      icon: 'sparkles-outline',
      songs: trendingData.newConnections ?? [],
      badge: 'New Today',
    },
  ];

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }

  const sotd = trendingData.sampleOfTheDay;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.backgroundDeep }} edges={['top']}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 }}>
          <Text style={{ color: colors.textPrimary, fontSize: 34, fontFamily: 'PlusJakartaSans_800ExtraBold' }}>
            Trending
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 14, marginTop: 4, fontFamily: 'Manrope_400Regular' }}>
            The most sampled songs in history
          </Text>
        </View>

        {/* Sample of the Day — Hero Card */}
        {sotd && (
          <Pressable
            onPress={() => router.push(`/song/${sotd.id}`)}
            style={({ pressed }) => ({
              marginHorizontal: 16,
              marginBottom: 28,
              borderRadius: 20,
              overflow: 'hidden',
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <View style={{ aspectRatio: 4 / 5, maxHeight: 420 }}>
              <Image
                source={{ uri: sotd.albumArtUrl }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                transition={300}
              />
              {/* Gradient overlay */}
              <View style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '60%',
                backgroundColor: 'rgba(0,0,0,0.7)',
              }} />
              {/* Content overlay */}
              <View style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: 20,
              }}>
                {/* Badge */}
                <View style={{
                  backgroundColor: colors.primary,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  borderRadius: 100,
                  alignSelf: 'flex-start',
                  marginBottom: 12,
                }}>
                  <Text style={{
                    color: colors.backgroundDeep,
                    fontSize: 11,
                    fontFamily: 'Manrope_700Bold',
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                  }}>
                    Sample of the Day
                  </Text>
                </View>

                <Text style={{ color: '#fff', fontSize: 22, fontFamily: 'PlusJakartaSans_700Bold', marginBottom: 4 }} numberOfLines={2}>
                  {sotd.title}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, fontFamily: 'Manrope_400Regular', marginBottom: 16 }}>
                  {sotd.artist} · {sotd.year}
                </Text>

                <View style={[
                  {
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    backgroundColor: colors.primary,
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                    borderRadius: 100,
                    alignSelf: 'flex-start',
                  },
                  shadows.glow,
                ]}>
                  <Ionicons name="shuffle" size={16} color={colors.backgroundDeep} />
                  <Text style={{ color: colors.backgroundDeep, fontSize: 13, fontFamily: 'Manrope_700Bold' }}>
                    Explore Flip
                  </Text>
                </View>
              </View>
            </View>
          </Pressable>
        )}

        {/* Trivia */}
        {trendingData.sampleOfTheDayTrivia && (
          <View style={{
            marginHorizontal: 16,
            marginBottom: 28,
            backgroundColor: colors.surfaceHigh,
            borderRadius: 20,
            padding: 16,
            flexDirection: 'row',
            gap: 12,
          }}>
            <Ionicons name="bulb-outline" size={20} color={colors.primary} style={{ marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.onSurfaceVariant, fontSize: 11, fontFamily: 'Manrope_700Bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                Did you know?
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 13, fontFamily: 'Manrope_400Regular', lineHeight: 20 }}>
                {trendingData.sampleOfTheDayTrivia}
              </Text>
            </View>
          </View>
        )}

        {/* Horizontal Carousel Sections */}
        {sections.map((section) => (
          <View key={section.id} style={{ marginBottom: 28 }}>
            <View style={{ paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Text style={{ color: colors.textPrimary, fontSize: 17, fontFamily: 'PlusJakartaSans_700Bold' }}>
                {section.title}
              </Text>
              {section.badge && (
                <View style={{
                  backgroundColor: colors.error,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 100,
                }}>
                  <Text style={{ color: '#fff', fontSize: 9, fontFamily: 'Manrope_700Bold', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {section.badge}
                  </Text>
                </View>
              )}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            >
              {section.songs.map((song: Song, i: number) => (
                <Pressable
                  key={song.id}
                  onPress={() => router.push(`/song/${song.id}`)}
                  style={({ pressed }) => ({
                    width: 160,
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <View style={{ position: 'relative' }}>
                    <Image
                      source={{ uri: song.albumArtUrl }}
                      style={{ width: 160, height: 160, borderRadius: 14 }}
                      contentFit="cover"
                      transition={200}
                    />
                    {/* Overlay badge for Rabbit Holes */}
                    {section.id === 'rabbit-holes' && (
                      <View style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        backgroundColor: 'rgba(0,0,0,0.7)',
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 100,
                      }}>
                        <Text style={{ color: colors.primaryLight, fontSize: 10, fontFamily: 'Manrope_700Bold' }}>
                          {i < 3 ? `${12 - i * 2} Layers` : `${8 - i} Generations`}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text
                    style={{ color: colors.textPrimary, fontSize: 13, fontFamily: 'PlusJakartaSans_600SemiBold', marginTop: 10 }}
                    numberOfLines={1}
                  >
                    {song.title}
                  </Text>
                  <Text
                    style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2, fontFamily: 'Manrope_400Regular' }}
                    numberOfLines={1}
                  >
                    {song.artist}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
