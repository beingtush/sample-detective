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

    const localSong = sampleDetail?.song ?? null;
    if (localSong) {
      setSong(localSong);
      navigation.setOptions({ title: localSong.title });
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
        if (localSong) {
          setSong({ ...localSong, ...track, genre: localSong.genre || track.genre });
        } else {
          setSong(track);
        }
        navigation.setOptions({ title: track.title });
      } catch (err) {
        console.error('Track fetch error:', err);
        if (!cancelled && !localSong) setSongError('Could not load track. Check your connection.');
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
      <View style={{ flex: 1, backgroundColor: colors.backgroundDeep, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 40 }}>
        <Ionicons name="alert-circle-outline" size={52} color={colors.error} />
        <Text style={{ color: colors.textPrimary, fontSize: 18, fontFamily: 'PlusJakartaSans_700Bold', textAlign: 'center' }}>
          Something went wrong
        </Text>
        <Text style={{ color: colors.textSecondary, textAlign: 'center', fontFamily: 'Manrope_400Regular' }}>{songError}</Text>
        <Pressable
          onPress={() => { setSongError(null); }}
          style={{ backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 }}
        >
          <Text style={{ color: colors.backgroundDeep, fontFamily: 'Manrope_700Bold' }}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  const displaySong = sampleDetail?.song ?? song;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.backgroundDeep }}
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
