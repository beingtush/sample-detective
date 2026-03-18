export interface Song {
  id: string;               // Spotify track ID
  title: string;
  artist: string;
  album: string;
  year: number;
  albumArtUrl: string;      // Spotify image URL
  previewUrl: string | null; // 30-second preview clip
  spotifyUrl: string;       // Deep link to Spotify
  genre: string;
  bpm?: number;
  key?: string;
  energy?: number;          // 0-1 from Spotify audio features
  danceability?: number;    // 0-1 from Spotify audio features
}

export interface SampleConnection {
  id: string;
  song: Song;
  direction: 'sampled_from' | 'sampled_by';
  element: string;          // "Vocal/Hook", "Drum Pattern", "Bass", etc.
  confidence: number;       // 0-100 match confidence
  timestamp?: string;       // Where in the song the sample appears, e.g. "0:04"
}

export interface SongDetail {
  song: Song;
  producers: string[];
  sampledFrom: SampleConnection[];
  sampledBy: SampleConnection[];
  trivia?: string;
  totalConnections: number;
}

export interface CrateItem {
  id: string;               // Firestore doc ID
  songId: string;           // Spotify track ID
  song: Song;
  addedAt: Date;
  notes?: string;
}

export interface SearchResult {
  songs: Song[];
  query: string;
  timestamp: Date;
}

export interface PlayerState {
  currentTrack: Song | null;
  isPlaying: boolean;
  progress: number;         // 0-1 playback progress
  duration: number;         // Total duration in ms
  positionMillis: number;
}

// ---- Raw dataset shapes (assets/data/samples.json) ----

export interface RawSampleRef {
  spotifyId: string;
  element: string;
  timestamp?: string;
  confidence?: number;
}

export interface RawSongData {
  title: string;
  artist: string;
  year: number;
  genre: string;
  producers: string[];
  sampledFrom: RawSampleRef[];
  sampledBy: RawSampleRef[];
  trivia?: string;
  bpm?: number;
  key?: string;
}

export interface RawDataset {
  songs: Record<string, RawSongData>;
}

export interface User {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
}

export type { NormalizedGenre, CachedSampleRef, CachedSongData } from './cache';
