import React, { useEffect } from 'react';
import {
  FlatList,
  Keyboard,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SearchBar } from '@/components/ui/SearchBar';
import { SongCard } from '@/components/ui/SongCard';
import { SongCardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useSearchStore } from '@/stores/searchStore';
import { useDebounce } from '@/hooks/useDebounce';
import { searchTracks } from '@/services/spotify';
import { colors } from '@/constants/theme';
import type { Song } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const trendingData = require('@/assets/data/trending.json');

export default function DiscoverScreen() {
  const router = useRouter();
  const { query, results, history, isLoading, error, setQuery, setResults, setIsLoading, setError, addToHistory, clearHistory, reset } =
    useSearchStore();

  const debouncedQuery = useDebounce(query, 300);
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    searchTracks(debouncedQuery)
      .then((songs) => {
        if (!cancelled) setResults(songs);
      })
      .catch(() => {
        if (!cancelled) setError('Search failed. Check your connection.');
      });
    return () => { cancelled = true; };
  }, [debouncedQuery, setResults, setIsLoading, setError]);

  function handleSongPress(song: Song) {
    if (query.trim()) addToHistory(query.trim());
    router.push(`/song/${song.id}`);
  }

  function handleHistoryPress(term: string) {
    setQuery(term);
  }

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }

  const showSearch = query.length > 0;
  const showHistory = !showSearch && history.length > 0;
  const featuredSongs: Song[] = trendingData.sampleOfTheDay ? [trendingData.sampleOfTheDay] : [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{ flex: 1 }}>
          {/* Header */}
          <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
            <Text style={{ color: colors.textPrimary, fontSize: 28, fontWeight: '800', marginBottom: 12 }}>
              Discover
            </Text>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              onClear={reset}
              onSubmit={() => { if (query.trim()) addToHistory(query.trim()); }}
            />
          </View>

          {/* Results / History / Home */}
          {showSearch ? (
            <FlatList
              data={isLoading ? [] : results}
              keyExtractor={(s) => s.id}
              renderItem={({ item, index }) => (
                <SongCard song={item} onPress={() => handleSongPress(item)} index={index} />
              )}
              ListHeaderComponent={
                isLoading ? (
                  <>{[1, 2, 3, 4, 5].map((i) => <SongCardSkeleton key={i} />)}</>
                ) : error ? (
                  <View style={{ alignItems: 'center', padding: 40, gap: 12 }}>
                    <Ionicons name="alert-circle-outline" size={40} color={colors.error} />
                    <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>{error}</Text>
                    <Pressable onPress={() => setQuery(query)} style={{ backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8 }}>
                      <Text style={{ color: colors.background, fontWeight: '700' }}>Retry</Text>
                    </Pressable>
                  </View>
                ) : results.length === 0 && debouncedQuery ? (
                  <View style={{ alignItems: 'center', padding: 40 }}>
                    <Text style={{ color: colors.textMuted }}>No songs found for "{debouncedQuery}"</Text>
                  </View>
                ) : null
              }
              contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 20 }}
              keyboardShouldPersistTaps="handled"
            />
          ) : (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              {/* Recent searches */}
              {showHistory && (
                <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <Text style={{ color: colors.textPrimary, fontSize: 17, fontWeight: '700' }}>Recent</Text>
                    <Pressable onPress={clearHistory}>
                      <Text style={{ color: colors.textMuted, fontSize: 13 }}>Clear</Text>
                    </Pressable>
                  </View>
                  {history.map((term) => (
                    <Pressable
                      key={term}
                      onPress={() => handleHistoryPress(term)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}
                    >
                      <Ionicons name="time-outline" size={18} color={colors.textMuted} />
                      <Text style={{ color: colors.textSecondary, fontSize: 15, flex: 1 }}>{term}</Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {/* Trending picks preview */}
              <View style={{ paddingHorizontal: 20 }}>
                <Text style={{ color: colors.textPrimary, fontSize: 17, fontWeight: '700', marginBottom: 4 }}>
                  Where to start
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 13, marginBottom: 16 }}>
                  Search any song or tap a classic below
                </Text>
                {(trendingData.quickStarters as Song[] ?? []).map((song: Song, i: number) => (
                  <SongCard
                    key={song.id}
                    song={song}
                    onPress={() => handleSongPress(song)}
                    index={i}
                  />
                ))}
              </View>
            </ScrollView>
          )}
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}
