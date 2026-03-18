import React, { useState } from 'react';
import { FlatList, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SongCard } from '@/components/ui/SongCard';
import { TriviaCard } from '@/components/song/TriviaCard';
import { colors } from '@/constants/theme';
import type { Song } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const trendingData = require('@/assets/data/trending.json');

interface Section {
  id: string;
  title: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  songs: Song[];
}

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
    },
  ];

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 }}>
          <Text style={{ color: colors.textPrimary, fontSize: 28, fontWeight: '800' }}>Trending</Text>
          <Text style={{ color: colors.textMuted, fontSize: 14, marginTop: 4 }}>
            The most sampled songs in history
          </Text>
        </View>

        {/* Sample of the Day */}
        {trendingData.sampleOfTheDay && (
          <View style={{ marginBottom: 28 }}>
            <View style={{ paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Ionicons name="today-outline" size={18} color={colors.primary} />
              <Text style={{ color: colors.textPrimary, fontSize: 17, fontWeight: '700' }}>
                Sample of the Day
              </Text>
            </View>
            <SongCard
              song={trendingData.sampleOfTheDay}
              onPress={() => router.push(`/song/${trendingData.sampleOfTheDay.id}`)}
              showYear
            />
            {trendingData.sampleOfTheDayTrivia && (
              <TriviaCard trivia={trendingData.sampleOfTheDayTrivia} />
            )}
          </View>
        )}

        {/* Sections */}
        {sections.map((section) => (
          <View key={section.id} style={{ marginBottom: 28 }}>
            <View style={{ paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Ionicons name={section.icon} size={18} color={colors.primary} />
              <Text style={{ color: colors.textPrimary, fontSize: 17, fontWeight: '700' }}>
                {section.title}
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
            >
              {section.songs.map((song: Song, i: number) => (
                <View key={song.id} style={{ width: 160 }}>
                  <SongCard
                    song={song}
                    onPress={() => router.push(`/song/${song.id}`)}
                    index={i}
                    showYear
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
