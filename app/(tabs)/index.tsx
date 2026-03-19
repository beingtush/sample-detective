import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Keyboard,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { SearchBar } from '@/components/ui/SearchBar';
import { SongCard } from '@/components/ui/SongCard';
import { SongCardSkeleton } from '@/components/ui/LoadingSkeleton';
import { useSearchStore } from '@/stores/searchStore';
import { useDebounce } from '@/hooks/useDebounce';
import { searchTracks } from '@/services/spotify';
import { colors, shadows } from '@/constants/theme';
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
        if (!cancelled) {
          setResults(songs);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error('Search error:', err);
        if (!cancelled) {
          setError('Search failed. Check your connection.');
          setIsLoading(false);
        }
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
  const tileWidth = (Dimensions.get('window').width - 60) / 2;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.backgroundDeep }} edges={['top']}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{ flex: 1 }}>
          {/* Header */}
          <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Text style={{
                color: colors.primary,
                fontSize: 24,
                fontFamily: 'PlusJakartaSans_800ExtraBold',
                letterSpacing: -0.5,
              }}>
                Sample Detective
              </Text>
              <View style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: colors.surfaceHighest,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Ionicons name="person" size={18} color={colors.textSecondary} />
              </View>
            </View>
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
                    <Text style={{ color: colors.textSecondary, textAlign: 'center', fontFamily: 'Manrope_400Regular' }}>{error}</Text>
                    <Pressable onPress={() => setQuery(query)} style={{ backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8 }}>
                      <Text style={{ color: colors.backgroundDeep, fontFamily: 'Manrope_700Bold' }}>Retry</Text>
                    </Pressable>
                  </View>
                ) : results.length === 0 && debouncedQuery ? (
                  <View style={{ alignItems: 'center', padding: 40 }}>
                    <Text style={{ color: colors.textMuted, fontFamily: 'Manrope_400Regular' }}>No songs found for "{debouncedQuery}"</Text>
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
              {/* Genre Filter Pills */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 16, marginTop: 8 }}>
                {GENRES.map((genre) => {
                  const isSelected = selectedGenre === genre.id;
                  return (
                    <Pressable
                      key={genre.id}
                      onPress={() => setSelectedGenre(isSelected ? null : genre.id)}
                      style={[
                        {
                          marginRight: 10,
                          paddingHorizontal: 16,
                          paddingVertical: 10,
                          borderRadius: 16,
                          flexDirection: 'row',
                          alignItems: 'center',
                          backgroundColor: isSelected
                            ? 'rgba(96, 1, 209, 0.25)'
                            : 'rgba(255, 255, 255, 0.06)',
                        },
                        isSelected ? shadows.purpleGlow : {},
                      ]}
                    >
                      <Ionicons
                        name={genre.icon as any}
                        size={15}
                        color={isSelected ? '#d2bbff' : '#9ca3af'}
                      />
                      <Text
                        style={{
                          marginLeft: 8,
                          fontSize: 13,
                          fontFamily: isSelected ? 'Manrope_600SemiBold' : 'Manrope_500Medium',
                          color: isSelected ? '#d2bbff' : '#9ca3af',
                        }}
                      >
                        {genre.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Decade Filter Pills */}
              {selectedGenre && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 16, marginTop: 10 }}>
                  {DECADES.map((decade) => {
                    const isSelected = selectedDecade?.start === decade.start;
                    return (
                      <Pressable
                        key={decade.label}
                        onPress={() => setSelectedDecade(isSelected ? null : decade)}
                        style={{
                          marginRight: 8,
                          paddingHorizontal: 14,
                          paddingVertical: 6,
                          borderRadius: 999,
                          backgroundColor: isSelected
                            ? 'rgba(245, 166, 35, 0.2)'
                            : 'rgba(255, 255, 255, 0.04)',
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontFamily: isSelected ? 'Manrope_600SemiBold' : 'Manrope_500Medium',
                            color: isSelected ? '#ffc880' : '#606060',
                          }}
                        >
                          {decade.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}

              {/* Browse Results */}
              {selectedGenre && (
                <View style={{ marginTop: 16 }}>
                  {isBrowsing ? (
                    <ActivityIndicator size="small" color="#d2bbff" style={{ paddingVertical: 32 }} />
                  ) : browseResults.length === 0 ? (
                    <Text style={{ color: colors.textMuted, textAlign: 'center', paddingVertical: 32, fontFamily: 'Manrope_400Regular' }}>
                      No songs found for this filter yet. Explore more songs to grow the database!
                    </Text>
                  ) : (
                    browseResults.map((result) => (
                      <Pressable
                        key={result.spotifyId}
                        onPress={() => router.push(`/song/${result.spotifyId}`)}
                        style={({ pressed }) => ({
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingHorizontal: 16,
                          paddingVertical: 12,
                          backgroundColor: pressed ? colors.surface : 'transparent',
                          borderRadius: 12,
                          marginHorizontal: 8,
                        })}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: colors.textPrimary, fontFamily: 'Manrope_600SemiBold' }} numberOfLines={1}>
                            {result.data.title}
                          </Text>
                          <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2, fontFamily: 'Manrope_400Regular' }} numberOfLines={1}>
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
                    <Text style={{ color: colors.textPrimary, fontSize: 17, fontFamily: 'PlusJakartaSans_700Bold' }}>Recent</Text>
                    <Pressable onPress={clearHistory}>
                      <Text style={{ color: colors.textMuted, fontSize: 13, fontFamily: 'Manrope_400Regular' }}>Clear</Text>
                    </Pressable>
                  </View>
                  {history.map((term) => (
                    <Pressable
                      key={term}
                      onPress={() => handleHistoryPress(term)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}
                    >
                      <Ionicons name="time-outline" size={18} color={colors.textMuted} />
                      <Text style={{ color: colors.textSecondary, fontSize: 15, flex: 1, fontFamily: 'Manrope_400Regular' }}>{term}</Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {/* Where to Start Grid */}
              <View style={{ paddingHorizontal: 20, marginTop: 8 }}>
                <Text style={{ color: colors.textPrimary, fontSize: 17, fontFamily: 'PlusJakartaSans_700Bold', marginBottom: 4 }}>
                  Where to start
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 13, marginBottom: 16, fontFamily: 'Manrope_400Regular' }}>
                  Search any song or tap a classic below
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                  {(trendingData.quickStarters as Song[] ?? []).map((song: Song) => (
                    <Pressable
                      key={song.id}
                      onPress={() => handleSongPress(song)}
                      style={({ pressed }) => ({
                        width: tileWidth,
                        marginBottom: 20,
                        opacity: pressed ? 0.8 : 1,
                      })}
                    >
                      <View style={{ borderRadius: 16, overflow: 'hidden', position: 'relative' }}>
                        <Image
                          source={{ uri: song.albumArtUrl }}
                          style={{ width: tileWidth, height: tileWidth, borderRadius: 16 }}
                          contentFit="cover"
                          transition={200}
                        />
                        {/* Gradient overlay */}
                        <View style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: tileWidth * 0.5,
                          backgroundColor: 'transparent',
                        }}>
                          <View style={{
                            flex: 1,
                            backgroundColor: 'rgba(0,0,0,0.6)',
                            borderBottomLeftRadius: 16,
                            borderBottomRightRadius: 16,
                          }} />
                        </View>
                        {/* Play icon */}
                        <View style={{
                          position: 'absolute',
                          bottom: 10,
                          right: 10,
                          width: 28,
                          height: 28,
                          borderRadius: 14,
                          backgroundColor: 'rgba(245,166,35,0.9)',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          <Ionicons name="play" size={14} color="#0a0a0a" style={{ marginLeft: 2 }} />
                        </View>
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
                </View>
              </View>
            </ScrollView>
          )}
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}
