import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
} from 'firebase/firestore';
import { SAMPLES_COLLECTION, CACHE_MAX_AGE_DAYS } from '@/constants/api';
import { CachedSongData, CachedSampleRef, NormalizedGenre } from '@/types/cache';
import { normalizeGenre } from '@/utils/normalizeGenre';

// Lazy Firestore instance — imports the already-initialized instance from firebase.ts
// to avoid calling getFirestore() without an app reference.
function getDb() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { firestore } = require('@/services/firebase');
  return firestore;
}

export function isCacheExpired(scrapedAt: number): boolean {
  const maxAgeMs = CACHE_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() - scrapedAt > maxAgeMs;
}

export interface BuildCacheInput {
  title: string;
  artist: string;
  year: number;
  genre: string;
  producers: string[];
  sampledFrom: CachedSampleRef[];
  sampledBy: CachedSampleRef[];
  trivia?: string;
  bpm?: number;
  key?: string;
  source: 'scraper' | 'curated';
}

export function buildCachedSongData(input: BuildCacheInput): CachedSongData {
  return {
    ...input,
    normalizedGenre: normalizeGenre(input.genre),
    scrapedAt: Date.now(),
  };
}

export async function getCachedSample(spotifyId: string): Promise<CachedSongData | null> {
  try {
    const docRef = doc(getDb(), SAMPLES_COLLECTION, spotifyId);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) return null;

    const data = snapshot.data() as CachedSongData;
    if (isCacheExpired(data.scrapedAt)) return null;

    return data;
  } catch {
    return null;
  }
}

export async function setCachedSample(spotifyId: string, data: CachedSongData): Promise<void> {
  try {
    const docRef = doc(getDb(), SAMPLES_COLLECTION, spotifyId);
    await setDoc(docRef, data);
  } catch (error) {
    console.warn('Failed to cache sample data:', error);
  }
}

export async function querySamplesByGenreAndEra(
  genre: NormalizedGenre,
  decadeStart?: number,
  decadeEnd?: number,
  maxResults = 20,
): Promise<Array<{ spotifyId: string; data: CachedSongData }>> {
  try {
    const collectionRef = collection(getDb(), SAMPLES_COLLECTION);
    const constraints = [where('normalizedGenre', '==', genre)];

    if (decadeStart !== undefined) {
      constraints.push(where('year', '>=', decadeStart));
    }
    if (decadeEnd !== undefined) {
      constraints.push(where('year', '<=', decadeEnd));
    }

    const q = query(collectionRef, ...constraints, orderBy('year', 'desc'), limit(maxResults));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((d) => ({
      spotifyId: d.id,
      data: d.data() as CachedSongData,
    }));
  } catch (error) {
    console.warn('Failed to query samples by genre/era:', error);
    return [];
  }
}
