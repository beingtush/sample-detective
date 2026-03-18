export type NormalizedGenre = 'hip-hop' | 'electronic' | 'soul-funk' | 'rock' | 'pop' | 'other';

export interface CachedSampleRef {
  spotifyId: string;
  title: string;
  artist: string;
  year: number;
  albumArtUrl?: string;
  element: string;        // "synth", "vocal", "drums", "bass", "hook", etc.
  timestamp?: string;     // e.g. "0:32"
  confidence?: number;    // 0-100
}

export interface CachedSongData {
  title: string;
  artist: string;
  year: number;
  genre: string;
  normalizedGenre: NormalizedGenre;
  producers: string[];
  sampledFrom: CachedSampleRef[];
  sampledBy: CachedSampleRef[];
  trivia?: string;
  bpm?: number;
  key?: string;
  scrapedAt: number;      // Firestore timestamp (ms)
  source: 'scraper' | 'curated';
}
