import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SongHero } from '@/components/song/SongHero';
import { SongHeroSkeleton } from '@/components/ui/LoadingSkeleton';
import { SampleChain } from '@/components/song/SampleChain';
import { useSampleChain } from '@/hooks/useSampleChain';
import { ProducerCredits } from '@/components/song/ProducerCredits';
import { TriviaCard } from '@/components/song/TriviaCard';
import { useCrateStore } from '@/stores/crateStore';
import { useAuthStore } from '@/stores/authStore';
import { getTrack, getAudioFeatures } from '@/services/spotify';
import { colors } from '@/constants/theme';
import type { Song } from '@/types';

export default function SongDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const router = useRouter();

  const [song, setSong] = useState<Song | null>(null);
  const [songError, setSongError] = useState<string | null>(null);

  const {
    nodes,
    ribbons,
    detail: sampleDetail,
    isLoadingL1,
    isLoadingL2,
    error: sampleError,
    retry: retrySamples,
  } = useSampleChain(id);
  const { isInCrate, addToCrate, removeFromCrate } = useCrateStore();
  const { user } = useAuthStore();

  const inCrate = id ? isInCrate(id) : false;

  useEffect(() => {
    if (!id) return;
    setSongError(null);
    let cancelled = false;

    // Use resolved song from sample data if available, else fetch
    if (sampleDetail?.song) {
      setSong(sampleDetail.song);
      navigation.setOptions({ title: sampleDetail.song.title });
      return;
    }

    (async () => {
      try {
        const [track, features] = await Promise.all([
          getTrack(id),
          getAudioFeatures(id),
        ]);
        if (cancelled) return;
        if (features) {
          track.bpm = features.bpm;
          track.key = features.key;
          track.energy = features.energy;
          track.danceability = features.danceability;
        }
        setSong(track);
        navigation.setOptions({ title: track.title });
      } catch {
        if (!cancelled) setSongError('Could not load track. Check your connection.');
      }
    })();

    return () => { cancelled = true; };
  }, [id, sampleDetail, navigation]);

  function handleToggleCrate() {
    if (!user || !song) return;
    if (inCrate) {
      removeFromCrate(song.id, user.uid);
    } else {
      addToCrate(song, user.uid);
    }
  }

  if (songError) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 40 }}>
        <Ionicons name="alert-circle-outline" size={52} color={colors.error} />
        <Text style={{ color: colors.textPrimary, fontSize: 18, fontWeight: '700', textAlign: 'center' }}>
          Something went wrong
        </Text>
        <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>{songError}</Text>
        <Pressable
          onPress={() => { setSongError(null); }}
          style={{ backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 }}
        >
          <Text style={{ color: colors.background, fontWeight: '700' }}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  const displaySong = sampleDetail?.song ?? song;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 48 }}
    >
      {!displaySong ? (
        <SongHeroSkeleton />
      ) : (
        <SongHero
          song={displaySong}
          isInCrate={inCrate}
          onToggleCrate={user ? handleToggleCrate : undefined}
        />
      )}

      {/* Producer credits */}
      {sampleDetail?.producers && sampleDetail.producers.length > 0 && (
        <View style={{ marginTop: 20 }}>
          <ProducerCredits producers={sampleDetail.producers} />
        </View>
      )}

      {/* Sample connections */}
      <SampleChain
        nodes={nodes}
        ribbons={ribbons}
        isLoadingL1={isLoadingL1}
        isLoadingL2={isLoadingL2}
        error={sampleError}
        totalConnections={sampleDetail?.totalConnections ?? 0}
        onSongPress={(songId) => router.push(`/song/${songId}`)}
        onViewFullChain={() => router.push(`/song/chain/${id}`)}
        onRetry={retrySamples}
      />

      {/* Trivia */}
      {sampleDetail?.trivia ? (
        <View style={{ marginTop: 24 }}>
          <TriviaCard trivia={sampleDetail.trivia} />
        </View>
      ) : null}
    </ScrollView>
  );
}
