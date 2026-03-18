import axios from 'axios';
import { SAMPLE_API_BASE_URL } from '@/constants/api';
import { getTrack } from '@/services/spotify';
import type { RawDataset, RawSongData, Song, SampleConnection, SongDetail } from '@/types';
import { getCachedSample, setCachedSample, buildCachedSongData } from './sampleCache';
import { CachedSampleRef } from '@/types/cache';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const localDataset: RawDataset = require('@/assets/data/samples.json');

// In-memory Spotify track cache to avoid duplicate fetches
const songCache = new Map<string, Song>();

async function resolveSong(spotifyId: string, raw?: RawSongData): Promise<Song> {
  if (songCache.has(spotifyId)) return songCache.get(spotifyId)!;

  // Try Spotify first
  try {
    const song = await getTrack(spotifyId);
    // Merge genre/bpm/key from local dataset if available
    if (raw) {
      if (raw.genre) song.genre = raw.genre;
      if (raw.bpm) song.bpm = raw.bpm;
      if (raw.key) song.key = raw.key;
    }
    songCache.set(spotifyId, song);
    return song;
  } catch {
    // Fallback to local data if Spotify fails
    if (raw) {
      const fallback: Song = {
        id: spotifyId,
        title: raw.title,
        artist: raw.artist,
        album: '',
        year: raw.year,
        albumArtUrl: '',
        previewUrl: null,
        spotifyUrl: `https://open.spotify.com/track/${spotifyId}`,
        genre: raw.genre,
        bpm: raw.bpm,
        key: raw.key,
      };
      songCache.set(spotifyId, fallback);
      return fallback;
    }
    throw new Error(`Could not resolve song: ${spotifyId}`);
  }
}

async function buildSampleConnection(
  ref: { spotifyId: string; element: string; timestamp?: string; confidence?: number },
  direction: 'sampled_from' | 'sampled_by',
): Promise<SampleConnection | null> {
  try {
    const raw = localDataset.songs[ref.spotifyId];
    const song = await resolveSong(ref.spotifyId, raw);
    return {
      id: `${direction}-${ref.spotifyId}`,
      song,
      direction,
      element: ref.element,
      confidence: ref.confidence ?? 95,
      timestamp: ref.timestamp,
    };
  } catch {
    return null;
  }
}

function cachedRefToConnection(ref: CachedSampleRef, direction: 'sampled_from' | 'sampled_by'): SampleConnection {
  return {
    id: ref.spotifyId,
    song: {
      id: ref.spotifyId, title: ref.title, artist: ref.artist, album: '', year: ref.year,
      albumArtUrl: ref.albumArtUrl ?? '', previewUrl: null,
      spotifyUrl: `https://open.spotify.com/track/${ref.spotifyId}`, genre: '',
    },
    direction, element: ref.element, confidence: ref.confidence ?? 0, timestamp: ref.timestamp,
  };
}

function songDetailToCacheRefs(connections: SampleConnection[]): CachedSampleRef[] {
  return connections.map((c) => ({
    spotifyId: c.song.id, title: c.song.title, artist: c.song.artist, year: c.song.year,
    albumArtUrl: c.song.albumArtUrl, element: c.element, timestamp: c.timestamp, confidence: c.confidence,
  }));
}

export async function getSampleData(spotifyId: string): Promise<SongDetail> {
  // Check Firestore cache first
  const cached = await getCachedSample(spotifyId);
  if (cached) {
    const song = await resolveSong(spotifyId, {
      title: cached.title, artist: cached.artist, year: cached.year, genre: cached.genre,
      producers: cached.producers, sampledFrom: [], sampledBy: [],
      bpm: cached.bpm, key: cached.key,
    });
    const sampledFrom = cached.sampledFrom.map((ref) => cachedRefToConnection(ref, 'sampled_from'));
    const sampledBy = cached.sampledBy.map((ref) => cachedRefToConnection(ref, 'sampled_by'));
    return { song, producers: cached.producers, sampledFrom, sampledBy, trivia: cached.trivia, totalConnections: sampledFrom.length + sampledBy.length };
  }

  // Try live scraper API first (Week 6 stretch goal)
  if (SAMPLE_API_BASE_URL) {
    try {
      const res = await axios.get<SongDetail>(`${SAMPLE_API_BASE_URL}/api/samples`, {
        params: { id: spotifyId }, timeout: 5000,
      });
      const scraperResult = res.data;
      // Fire-and-forget cache write
      setCachedSample(spotifyId, buildCachedSongData({
        title: scraperResult.song.title, artist: scraperResult.song.artist,
        year: scraperResult.song.year, genre: scraperResult.song.genre,
        producers: scraperResult.producers,
        sampledFrom: songDetailToCacheRefs(scraperResult.sampledFrom),
        sampledBy: songDetailToCacheRefs(scraperResult.sampledBy),
        trivia: scraperResult.trivia, bpm: scraperResult.song.bpm,
        key: scraperResult.song.key, source: 'scraper',
      }));
      return scraperResult;
    } catch {
      // Fall through to local dataset
    }
  }

  // Use local dataset
  const raw = localDataset.songs[spotifyId];
  const song = await resolveSong(spotifyId, raw);

  if (!raw) {
    return {
      song,
      producers: [],
      sampledFrom: [],
      sampledBy: [],
      totalConnections: 0,
    };
  }

  const [sampledFromResults, sampledByResults] = await Promise.all([
    Promise.all(raw.sampledFrom.map((ref) => buildSampleConnection(ref, 'sampled_from'))),
    Promise.all(raw.sampledBy.map((ref) => buildSampleConnection(ref, 'sampled_by'))),
  ]);

  const sampledFrom = sampledFromResults.filter((c): c is SampleConnection => c !== null);
  const sampledBy = sampledByResults.filter((c): c is SampleConnection => c !== null);

  return {
    song,
    producers: raw.producers,
    sampledFrom,
    sampledBy,
    trivia: raw.trivia,
    totalConnections: sampledFrom.length + sampledBy.length,
  };
}

/** Fuzzy search local dataset by title + artist */
export function searchLocalDataset(query: string, limit = 10): Array<{ spotifyId: string; raw: RawSongData }> {
  const q = query.toLowerCase();
  const entries = Object.entries(localDataset.songs);
  return entries
    .filter(([, v]) => v.title.toLowerCase().includes(q) || v.artist.toLowerCase().includes(q))
    .slice(0, limit)
    .map(([id, raw]) => ({ spotifyId: id, raw }));
}
