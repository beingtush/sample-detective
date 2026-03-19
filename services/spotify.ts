import { SPOTIFY_BASE_URL } from '@/constants/api';
import { formatKey, formatYear } from '@/utils/formatters';
import { SpotifyError } from '@/utils/errorHandler';
import type { Song } from '@/types';

// In dev, use the local proxy which handles auth and avoids mobile User-Agent issues.
// The proxy runs on your PC at port 3001. In production, use Spotify directly.
const PROXY_BASE_URL = process.env.EXPO_PUBLIC_SPOTIFY_PROXY_URL ?? '';
const API_BASE = PROXY_BASE_URL || SPOTIFY_BASE_URL;
const USE_PROXY = !!PROXY_BASE_URL;

// ---- Base64 encoder (for direct Spotify auth, production only) ----
function base64Encode(str: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  const bytes = [...str].map(c => c.charCodeAt(0));
  for (let i = 0; i < bytes.length; i += 3) {
    const b1 = bytes[i], b2 = bytes[i + 1] ?? 0, b3 = bytes[i + 2] ?? 0;
    result += chars[b1 >> 2] + chars[((b1 & 3) << 4) | (b2 >> 4)]
      + (i + 1 < bytes.length ? chars[((b2 & 15) << 2) | (b3 >> 6)] : '=')
      + (i + 2 < bytes.length ? chars[b3 & 63] : '=');
  }
  return result;
}

// ---- Token cache (only used when NOT using proxy) ----
let tokenCache: { token: string; expiresAt: number } | null = null;

async function getAccessToken(forceRefresh = false): Promise<string> {
  if (USE_PROXY) return ''; // proxy handles auth
  if (!forceRefresh && tokenCache && Date.now() < tokenCache.expiresAt) return tokenCache.token;

  const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET } = require('@/constants/api');
  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET) {
    throw new SpotifyError('Spotify credentials are missing. Check your .env file.', 'SPOTIFY_AUTH');
  }

  const credentials = base64Encode(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`);
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!res.ok) throw new SpotifyError('Spotify authentication failed.', 'SPOTIFY_AUTH');
  const data = await res.json();
  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  return tokenCache.token;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Parse Spotify error body for a meaningful message
function parseSpotifyError(text: string): string {
  try {
    const json = JSON.parse(text);
    return json.error?.message ?? json.message ?? text;
  } catch {
    return text;
  }
}

async function spotifyGet<T>(path: string, params?: Record<string, string>, retryCount = 0): Promise<T> {
  try {
    let url = `${API_BASE}${path}`;
    if (params) {
      const qs = Object.entries(params)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join('&');
      url += `?${qs}`;
    }

    const headers: Record<string, string> = {};
    if (!USE_PROXY) {
      const token = await getAccessToken();
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(url, { headers });

    if (!res.ok) {
      const text = await res.text();
      const errorMessage = parseSpotifyError(text);
      console.error('Spotify API error:', res.status, errorMessage);

      // 401 — token expired, refresh and retry once
      if (res.status === 401 && retryCount === 0) {
        tokenCache = null;
        return spotifyGet<T>(path, params, retryCount + 1);
      }

      // 429 — rate limited, exponential backoff respecting Retry-After
      if (res.status === 429 && retryCount < 3) {
        const retryAfter = parseInt(res.headers.get('Retry-After') ?? '1', 10);
        const delay = retryAfter * 1000 * Math.pow(2, retryCount);
        console.log(`Spotify rate limited, waiting ${delay}ms (retry ${retryCount + 1}/3)...`);
        await sleep(delay);
        return spotifyGet<T>(path, params, retryCount + 1);
      }

      if (res.status === 401) throw new SpotifyError('Authentication failed.', 'SPOTIFY_AUTH');
      if (res.status === 429) throw new SpotifyError('Rate limit exceeded. Try again shortly.', 'SPOTIFY_RATE_LIMIT');
      if (res.status === 404) throw new SpotifyError('Track not found on Spotify.', 'SPOTIFY_NOT_FOUND');
      if (res.status === 400) throw new SpotifyError(`Bad request: ${errorMessage}`, 'SPOTIFY_ERROR');
      if (res.status === 403) throw new SpotifyError(`Forbidden: ${errorMessage}`, 'SPOTIFY_ERROR');
      throw new SpotifyError(`Spotify request failed (${res.status}): ${errorMessage}`, 'SPOTIFY_ERROR');
    }

    return await res.json() as T;
  } catch (err) {
    if (err instanceof SpotifyError) throw err;
    console.error('Spotify unexpected error:', err);
    throw new SpotifyError('Could not connect to Spotify. Check your connection.', 'SPOTIFY_ERROR');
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
export async function searchTracks(query: string, limit = 10): Promise<Song[]> {
  if (!query.trim()) return [];
  const safeLimit = Math.min(limit, 10);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await spotifyGet<any>('/search', {
    q: query.trim(),
    type: 'track',
    market: 'US',
    limit: String(safeLimit),
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data.tracks?.items ?? []).map((t: any) => mapTrack(t));
}

export async function getTrack(id: string): Promise<Song> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = await spotifyGet<any>(`/tracks/${id}`, { market: 'US' });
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
    // audio-features may be unavailable for some tracks or restricted apps
    return null;
  }
}
