import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { querySamplesByGenreAndEra } from '@/services/sampleCache';
import type { NormalizedGenre, CachedSongData } from '@/types/cache';
import type { Song } from '@/types';

const GENRES: Array<{ id: NormalizedGenre; label: string; icon: string }> = [
  { id: 'hip-hop', label: 'Hip-Hop', icon: 'mic-outline' },
  { id: 'electronic', label: 'Electronic', icon: 'pulse-outline' },
  { id: 'soul-funk', label: 'Soul/Funk', icon: 'musical-notes-outline' },
  { id: 'rock', label: 'Rock', icon: 'flash-outline' },
  { id: 'pop', label: 'Pop', icon: 'star-outline' },
];

const DECADES = [
  { label: '70s', start: 1970, end: 1979 },
  { label: '80s', start: 1980, end: 1989 },
  { label: '90s', start: 1990, end: 1999 },
  { label: '00s', start: 2000, end: 2009 },
  { label: '10s', start: 2010, end: 2019 },
];

// eslint-disable-next-line @typescript-eslint/no-require-imports
const trendingData = require('@/assets/data/trending.json');

export default function DiscoverScreen() {
  const router = useRouter();
  const { query, results, history, isLoading, error, setQuery, setResults, setIsLoading, setError, addToHistory, clearHistory, reset } =
    useSearchStore();

  const debouncedQuery = useDebounce(query, 300);
  const [refreshing, setRefreshing] = React.useState(false);
  const [selectedGenre, setSelectedGenre] = useState<NormalizedGenre | null>(null);
  const [selectedDecade, setSelectedDecade] = useState<{ start: number; end: number } | null>(null);
  const [browseResults, setBrowseResults] = useState<Array<{ spotifyId: string; data: CachedSongData }>>([]);
  const [isBrowsing, setIsBrowsing] = useState(false);

  useEffect(() => {
    if (!selectedGenre) {
      setBrowseResults([]);
      return;
    }
    setIsBrowsing(true);
    querySamplesByGenreAndEra(
      selectedGenre,
      selectedDecade?.start,
      selectedDecade?.end,
    ).then((results) => {
      setBrowseResults(results);
      setIsBrowsing(false);
    });
  }, [selectedGenre, selectedDecade]);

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
              {/* Genre Cards */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 16, marginTop: 16 }}>
                {GENRES.map((genre) => (
                  <Pressable
                    key={genre.id}
                    onPress={() => setSelectedGenre(selectedGenre === genre.id ? null : genre.id)}
                    style={{
                      marginRight: 12,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderRadius: 12,
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: selectedGenre === genre.id
                        ? 'rgba(124, 58, 237, 0.2)'
                        : 'rgba(255, 255, 255, 0.06)',
                      borderWidth: 1,
                      borderColor: selectedGenre === genre.id
                        ? 'rgba(124, 58, 237, 0.4)'
                        : 'rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    <Ionicons
                      name={genre.icon as any}
                      size={16}
                      color={selectedGenre === genre.id ? '#7c3aed' : '#a0a0a0'}
                    />
                    <Text
                      style={{
                        marginLeft: 8,
                        fontSize: 14,
                        fontWeight: '500',
                        color: selectedGenre === genre.id ? '#c084fc' : '#a0a0a0',
                      }}
                    >
                      {genre.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              {/* Decade Filter Pills */}
              {selectedGenre && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 16, marginTop: 8 }}>
                  {DECADES.map((decade) => (
                    <Pressable
                      key={decade.label}
                      onPress={() => setSelectedDecade(
                        selectedDecade?.start === decade.start ? null : decade
                      )}
                      style={{
                        marginRight: 8,
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 999,
                        backgroundColor: selectedDecade?.start === decade.start
                          ? 'rgba(245, 166, 35, 0.2)'
                          : 'rgba(255, 255, 255, 0.04)',
                        borderWidth: 1,
                        borderColor: selectedDecade?.start === decade.start
                          ? 'rgba(245, 166, 35, 0.4)'
                          : 'rgba(255, 255, 255, 0.06)',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '500',
                          color: selectedDecade?.start === decade.start ? '#f5a623' : '#606060',
                        }}
                      >
                        {decade.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              )}

              {/* Browse Results */}
              {selectedGenre && (
                <View style={{ marginTop: 16 }}>
                  {isBrowsing ? (
                    <ActivityIndicator size="small" color="#7c3aed" style={{ paddingVertical: 32 }} />
                  ) : browseResults.length === 0 ? (
                    <Text style={{ color: colors.textMuted, textAlign: 'center', paddingVertical: 32 }}>
                      No songs found for this filter yet. Explore more songs to grow the database!
                    </Text>
                  ) : (
                    browseResults.map((result) => (
                      <Pressable
                        key={result.spotifyId}
                        onPress={() => router.push(`/song/${result.spotifyId}`)}
                        style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: colors.textPrimary, fontWeight: '500' }} numberOfLines={1}>
                            {result.data.title}
                          </Text>
                          <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                            {result.data.artist} · {result.data.year}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={16} color="#606060" />
                      </Pressable>
                    ))
                  )}
                </View>
              )}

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
