import axios from 'axios';
import { SPOTIFY_AUTH_URL, SPOTIFY_BASE_URL, SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET } from '@/constants/api';
import { formatKey, formatYear } from '@/utils/formatters';
import { SpotifyError } from '@/utils/errorHandler';
import type { Song } from '@/types';

// ---- Token cache ----
let tokenCache: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (tokenCache && Date.now() < tokenCache.expiresAt) return tokenCache.token;

  const credentials = btoa(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`);
  const res = await axios.post(
    SPOTIFY_AUTH_URL,
    'grant_type=client_credentials',
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    },
  );

  tokenCache = {
    token: res.data.access_token,
    expiresAt: Date.now() + (res.data.expires_in - 60) * 1000, // refresh 1 min early
  };
  return tokenCache.token;
}

async function spotifyGet<T>(path: string, params?: Record<string, string>): Promise<T> {
  try {
    const token = await getAccessToken();
    const res = await axios.get<T>(`${SPOTIFY_BASE_URL}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      params,
    });
    return res.data;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      if (status === 401) {
        tokenCache = null; // force token refresh
        throw new SpotifyError('Authentication failed. Retrying...', 'SPOTIFY_AUTH');
      }
      if (status === 429) throw new SpotifyError('Rate limit exceeded. Try again shortly.', 'SPOTIFY_RATE_LIMIT');
      if (status === 404) throw new SpotifyError('Track not found on Spotify.', 'SPOTIFY_NOT_FOUND');
    }
    throw new SpotifyError('Spotify request failed.', 'SPOTIFY_ERROR');
  }
}

// ---- Data mappers ----
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapTrack(t: any): Song {
  return {
    id: t.id,
    title: t.name,
    artist: t.artists.map((a: { name: string }) => a.name).join(', '),
    album: t.album?.name ?? '',
    year: t.album?.release_date ? formatYear(t.album.release_date) : 0,
    albumArtUrl: t.album?.images?.[0]?.url ?? '',
    previewUrl: t.preview_url ?? null,
    spotifyUrl: t.external_urls?.spotify ?? '',
    genre: '',
  };
}

// ---- Public API ----
export async function searchTracks(query: string, limit = 20): Promise<Song[]> {
  if (!query.trim()) return [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await spotifyGet<any>('/search', {
    q: query,
    type: 'track',
    limit: String(limit),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data.tracks?.items ?? []).map((t: any) => mapTrack(t));
}

export async function getTrack(id: string): Promise<Song> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = await spotifyGet<any>(`/tracks/${id}`);
  return mapTrack(t);
}

export interface AudioFeatures {
  bpm: number;
  key: string;
  energy: number;
  danceability: number;
  valence: number;
}

export async function getAudioFeatures(id: string): Promise<AudioFeatures | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const f = await spotifyGet<any>(`/audio-features/${id}`);
    return {
      bpm: Math.round(f.tempo),
      key: formatKey(f.key, f.mode),
      energy: f.energy,
      danceability: f.danceability,
      valence: f.valence,
    };
  } catch {
    return null;
  }
}
