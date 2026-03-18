# Phase 1: Content Depth — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deploy the live scraper with Firestore caching, replace the flat sample list with a vertical story scroll, and add genre/era browsing to the Discover tab.

**Architecture:** Three independent features sharing a common data layer. The scraper + Firestore cache (Task 1-5) provides the data foundation. The vertical story scroll (Task 6-10) replaces the Song Detail sample UI. Genre/era browsing (Task 11-13) adds a new discovery path on the Discover tab. Each feature is independently testable and deployable.

**Tech Stack:** React Native (Expo 54), TypeScript, Firebase web SDK (Firestore), React Native Reanimated 4, NativeWind/Tailwind, Zustand, FastAPI (Python scraper), Railway/Render (scraper hosting)

**Spec:** `docs/superpowers/specs/2026-03-18-new-features-design.md`

---

## File Structure

### New Files
| File | Responsibility |
|------|---------------|
| `types/cache.ts` | `CachedSampleRef`, `CachedSongData`, `NormalizedGenre` types |
| `utils/normalizeGenre.ts` | Maps free-form genre strings to 5+1 categories |
| `services/sampleCache.ts` | Firestore read/write for `samples/{spotifyId}` collection |
| `hooks/useSampleChain.ts` | 2-level chain fetching with progressive loading |
| `components/song/SampleChain.tsx` | Vertical story scroll container (replaces `SampleList.tsx`) |
| `components/song/SampleChainNode.tsx` | Individual song card in the chain (replaces `SampleNode.tsx`) |
| `components/song/SampleChainRibbon.tsx` | Glowing gradient ribbon connecting nodes |
| `components/song/FullChainButton.tsx` | "View Full Chain" button |
| `app/song/chain/[id].tsx` | Full-screen immersive chain view |
| `__tests__/utils/normalizeGenre.test.ts` | Tests for genre normalization |
| `__tests__/services/sampleCache.test.ts` | Tests for Firestore cache logic |
| `__tests__/hooks/useSampleChain.test.ts` | Tests for 2-level chain fetching |
| `jest.config.js` | Jest configuration for the project |

### Modified Files
| File | Changes |
|------|---------|
| `services/samples.ts` | Add Firestore cache layer around existing scraper/local flow |
| `app/song/[id].tsx` | Replace `SampleList` with `SampleChain`, add "View Full Chain" button |
| `app/(tabs)/index.tsx` | Add genre cards and decade filter pills above quick-starters |
| `types/index.ts` | Export new types from `types/cache.ts` |
| `constants/api.ts` | Add `SAMPLES_COLLECTION`, `CACHE_MAX_AGE_DAYS` constants |
| `constants/theme.ts` | Add ribbon gradient colors, chain-specific design tokens |
| `package.json` | Add `jest`, `@testing-library/react-native` test dependencies |

### Deprecated (kept but unused after migration)
| File | Reason |
|------|--------|
| `components/song/SampleList.tsx` | Replaced by `SampleChain.tsx` |
| `components/song/SampleNode.tsx` | Replaced by `SampleChainNode.tsx` |

---

## Task 1: Test Infrastructure Setup

**Files:**
- Create: `jest.config.js`
- Create: `__tests__/setup.ts`
- Modify: `package.json` (add test dependencies and script)

- [ ] **Step 1: Install test dependencies**

```bash
cd D:/music/sample-detective
npm install --save-dev jest @types/jest ts-jest @testing-library/react-native @testing-library/jest-native react-test-renderer @types/react-test-renderer
```

- [ ] **Step 2: Create Jest config**

Create `jest.config.js`:
```javascript
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterSetup: ['<rootDir>/__tests__/setup.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|nativewind)',
  ],
};
```

Create `__tests__/setup.ts`:
```typescript
// Mock expo modules not available in test environment
jest.mock('expo-av', () => ({ Audio: { Sound: jest.fn() } }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn() }));
```

- [ ] **Step 3: Add test script to package.json**

Add to `scripts` in `package.json`:
```json
"test": "jest",
"test:watch": "jest --watch"
```

- [ ] **Step 4: Run tests to verify setup**

```bash
npx jest --passWithNoTests
```
Expected: 0 tests, passes with no errors.

- [ ] **Step 5: Commit**

```bash
git add jest.config.js __tests__/setup.ts package.json package-lock.json
git commit -m "chore: add Jest test infrastructure"
```

---

## Task 2: Types & Constants

**Files:**
- Create: `types/cache.ts`
- Modify: `types/index.ts`
- Modify: `constants/api.ts`
- Modify: `constants/theme.ts`

- [ ] **Step 1: Create cache types**

Create `types/cache.ts`:
```typescript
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
```

- [ ] **Step 2: Re-export from types/index.ts**

Add at the bottom of `types/index.ts`:
```typescript
export type { NormalizedGenre, CachedSampleRef, CachedSongData } from './cache';
```

- [ ] **Step 3: Add constants**

Add to `constants/api.ts`:
```typescript
export const SAMPLES_COLLECTION = 'samples';
export const CACHE_MAX_AGE_DAYS = 30;
```

- [ ] **Step 4: Add chain theme tokens**

Add to `constants/theme.ts` in the colors section:
```typescript
export const CHAIN_COLORS = {
  originGradientStart: 'rgba(245, 166, 35, 0.6)',   // amber
  originGradientEnd: 'rgba(245, 166, 35, 0.1)',
  descendantGradientStart: 'rgba(16, 185, 129, 0.6)', // green
  descendantGradientEnd: 'rgba(16, 185, 129, 0.1)',
  focusedBorder: '#8b5cf6',                           // purple
  focusedGlow: 'rgba(139, 92, 246, 0.3)',
  ribbonWidth: 12,
  ribbonLabelBg: 'rgba(255, 255, 255, 0.08)',
};
```

- [ ] **Step 5: Commit**

```bash
git add types/cache.ts types/index.ts constants/api.ts constants/theme.ts
git commit -m "feat: add cache types, genre normalization type, and chain theme tokens"
```

---

## Task 3: Genre Normalization Utility

**Files:**
- Create: `utils/normalizeGenre.ts`
- Create: `__tests__/utils/normalizeGenre.test.ts`

- [ ] **Step 1: Write failing tests**

Create `__tests__/utils/normalizeGenre.test.ts`:
```typescript
import { normalizeGenre } from '../../utils/normalizeGenre';

describe('normalizeGenre', () => {
  it('maps hip-hop variants', () => {
    expect(normalizeGenre('hip hop')).toBe('hip-hop');
    expect(normalizeGenre('Hip-Hop')).toBe('hip-hop');
    expect(normalizeGenre('Rap')).toBe('hip-hop');
    expect(normalizeGenre('trap')).toBe('hip-hop');
    expect(normalizeGenre('Boom Bap')).toBe('hip-hop');
  });

  it('maps electronic variants', () => {
    expect(normalizeGenre('Electronic')).toBe('electronic');
    expect(normalizeGenre('house')).toBe('electronic');
    expect(normalizeGenre('techno')).toBe('electronic');
    expect(normalizeGenre('EDM')).toBe('electronic');
    expect(normalizeGenre('drum and bass')).toBe('electronic');
  });

  it('maps soul/funk variants', () => {
    expect(normalizeGenre('Soul')).toBe('soul-funk');
    expect(normalizeGenre('Funk')).toBe('soul-funk');
    expect(normalizeGenre('R&B')).toBe('soul-funk');
    expect(normalizeGenre('Motown')).toBe('soul-funk');
    expect(normalizeGenre('Disco')).toBe('soul-funk');
  });

  it('maps rock variants', () => {
    expect(normalizeGenre('Rock')).toBe('rock');
    expect(normalizeGenre('alternative')).toBe('rock');
    expect(normalizeGenre('punk')).toBe('rock');
    expect(normalizeGenre('indie')).toBe('rock');
  });

  it('maps pop variants', () => {
    expect(normalizeGenre('Pop')).toBe('pop');
    expect(normalizeGenre('synth-pop')).toBe('pop');
    expect(normalizeGenre('dance-pop')).toBe('pop');
  });

  it('returns other for unrecognized genres', () => {
    expect(normalizeGenre('Jazz')).toBe('other');
    expect(normalizeGenre('Classical')).toBe('other');
    expect(normalizeGenre('Reggae')).toBe('other');
    expect(normalizeGenre('')).toBe('other');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx jest __tests__/utils/normalizeGenre.test.ts
```
Expected: FAIL — module not found.

- [ ] **Step 3: Implement normalizeGenre**

Create `utils/normalizeGenre.ts`:
```typescript
import { NormalizedGenre } from '@/types/cache';

const GENRE_MAP: Array<{ keywords: string[]; genre: NormalizedGenre }> = [
  { keywords: ['hip hop', 'hip-hop', 'rap', 'trap', 'boom bap', 'gangsta rap', 'conscious rap', 'dirty south', 'crunk', 'grime'], genre: 'hip-hop' },
  { keywords: ['electronic', 'house', 'techno', 'edm', 'drum and bass', 'dnb', 'dubstep', 'trance', 'ambient', 'idm', 'breakbeat', 'garage'], genre: 'electronic' },
  { keywords: ['soul', 'funk', 'r&b', 'rnb', 'motown', 'disco', 'neo-soul', 'neo soul', 'rhythm and blues', 'gospel'], genre: 'soul-funk' },
  { keywords: ['rock', 'alternative', 'punk', 'metal', 'indie', 'grunge', 'classic rock', 'hard rock', 'post-punk', 'new wave'], genre: 'rock' },
  { keywords: ['pop', 'synth-pop', 'synth pop', 'dance-pop', 'dance pop', 'electropop', 'art pop', 'teen pop', 'k-pop'], genre: 'pop' },
];

export function normalizeGenre(genre: string): NormalizedGenre {
  const lower = genre.toLowerCase().trim();
  if (!lower) return 'other';

  for (const { keywords, genre: normalized } of GENRE_MAP) {
    if (keywords.some((kw) => lower.includes(kw) || kw.includes(lower))) {
      return normalized;
    }
  }

  return 'other';
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx jest __tests__/utils/normalizeGenre.test.ts
```
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add utils/normalizeGenre.ts __tests__/utils/normalizeGenre.test.ts
git commit -m "feat: add genre normalization utility with tests"
```

---

## Task 4: Firestore Sample Cache Service

**Files:**
- Create: `services/sampleCache.ts`
- Create: `__tests__/services/sampleCache.test.ts`

- [ ] **Step 1: Write failing tests**

Create `__tests__/services/sampleCache.test.ts`:
```typescript
import { isCacheExpired, buildCachedSongData } from '../../services/sampleCache';

// Mock firebase
jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(),
  doc: jest.fn(),
  getDoc: jest.fn(),
  setDoc: jest.fn(),
  collection: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  orderBy: jest.fn(),
  limit: jest.fn(),
  getDocs: jest.fn(),
}));

describe('isCacheExpired', () => {
  it('returns true when scrapedAt is older than max age', () => {
    const thirtyOneDaysAgo = Date.now() - 31 * 24 * 60 * 60 * 1000;
    expect(isCacheExpired(thirtyOneDaysAgo)).toBe(true);
  });

  it('returns false when scrapedAt is within max age', () => {
    const oneDayAgo = Date.now() - 1 * 24 * 60 * 60 * 1000;
    expect(isCacheExpired(oneDayAgo)).toBe(false);
  });

  it('returns false when scrapedAt is now', () => {
    expect(isCacheExpired(Date.now())).toBe(false);
  });
});

describe('buildCachedSongData', () => {
  it('builds a CachedSongData from scraper result and Spotify data', () => {
    const result = buildCachedSongData({
      title: 'Stronger',
      artist: 'Kanye West',
      year: 2007,
      genre: 'Hip-Hop',
      producers: ['Kanye West', 'Timbaland'],
      sampledFrom: [
        { spotifyId: 'abc123', title: 'Harder Better', artist: 'Daft Punk', year: 2001, element: 'Synth', confidence: 99 },
      ],
      sampledBy: [],
      trivia: 'Sample trivia',
      source: 'scraper',
    });

    expect(result.normalizedGenre).toBe('hip-hop');
    expect(result.title).toBe('Stronger');
    expect(result.scrapedAt).toBeGreaterThan(0);
    expect(result.source).toBe('scraper');
    expect(result.sampledFrom).toHaveLength(1);
    expect(result.sampledFrom[0].spotifyId).toBe('abc123');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx jest __tests__/services/sampleCache.test.ts
```
Expected: FAIL — module not found.

- [ ] **Step 3: Implement sampleCache service**

Create `services/sampleCache.ts`:
```typescript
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

const db = getFirestore();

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
    const docRef = doc(db, SAMPLES_COLLECTION, spotifyId);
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
    const docRef = doc(db, SAMPLES_COLLECTION, spotifyId);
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
    const collectionRef = collection(db, SAMPLES_COLLECTION);
    const constraints = [where('normalizedGenre', '==', genre)];

    if (decadeStart !== undefined) {
      constraints.push(where('year', '>=', decadeStart));
    }
    if (decadeEnd !== undefined) {
      constraints.push(where('year', '<=', decadeEnd));
    }

    const q = query(collectionRef, ...constraints, orderBy('year', 'desc'), limit(maxResults));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      spotifyId: doc.id,
      data: doc.data() as CachedSongData,
    }));
  } catch (error) {
    console.warn('Failed to query samples by genre/era:', error);
    return [];
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx jest __tests__/services/sampleCache.test.ts
```
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add services/sampleCache.ts __tests__/services/sampleCache.test.ts
git commit -m "feat: add Firestore sample cache service with genre/era queries"
```

---

## Task 5: Integrate Cache into samples.ts

**Files:**
- Modify: `services/samples.ts`

This task adds the Firestore cache layer around the existing scraper + local JSON flow.

- [ ] **Step 1: Read the current samples.ts to understand exact integration points**

Read `services/samples.ts` in full. Identify:
- Where `getSampleData` starts (the entry point)
- Where it calls the scraper API
- Where it falls back to local JSON
- Where it resolves songs and builds connections

- [ ] **Step 2: Add imports**

At the top of `services/samples.ts`, add:
```typescript
import { getCachedSample, setCachedSample, buildCachedSongData, BuildCacheInput } from './sampleCache';
import { CachedSampleRef } from '@/types/cache';
```

- [ ] **Step 3: Add helper to convert CachedSampleRef to SampleConnection**

Add a helper function above `getSampleData`:
```typescript
function cachedRefToConnection(
  ref: CachedSampleRef,
  direction: 'sampled_from' | 'sampled_by',
): SampleConnection {
  return {
    id: ref.spotifyId,
    song: {
      id: ref.spotifyId,
      title: ref.title,
      artist: ref.artist,
      album: '',
      year: ref.year,
      albumArtUrl: ref.albumArtUrl ?? '',
      previewUrl: null,
      spotifyUrl: `https://open.spotify.com/track/${ref.spotifyId}`,
      genre: '',
    },
    direction,
    element: ref.element,
    confidence: ref.confidence ?? 0,
    timestamp: ref.timestamp,
  };
}

function songDetailToCacheRefs(connections: SampleConnection[]): CachedSampleRef[] {
  return connections.map((c) => ({
    spotifyId: c.song.id,
    title: c.song.title,
    artist: c.song.artist,
    year: c.song.year,
    albumArtUrl: c.song.albumArtUrl,
    element: c.element,
    timestamp: c.timestamp,
    confidence: c.confidence,
  }));
}
```

- [ ] **Step 4: Add Firestore cache check at the start of getSampleData**

At the beginning of `getSampleData`, before the scraper call, add:
```typescript
// Check Firestore cache first
const cached = await getCachedSample(spotifyId);
if (cached) {
  // Convert CachedSongData to SongDetail
  // resolveSong expects RawSongData? — pass a full object with empty arrays for unused fields
  const song = await resolveSong(spotifyId, {
    title: cached.title,
    artist: cached.artist,
    year: cached.year,
    genre: cached.genre,
    producers: cached.producers,
    sampledFrom: [],
    sampledBy: [],
    bpm: cached.bpm,
    key: cached.key,
  });

  const sampledFrom = cached.sampledFrom.map((ref) => cachedRefToConnection(ref, 'sampled_from'));
  const sampledBy = cached.sampledBy.map((ref) => cachedRefToConnection(ref, 'sampled_by'));

  return {
    song,
    producers: cached.producers,
    sampledFrom,
    sampledBy,
    trivia: cached.trivia,
    totalConnections: sampledFrom.length + sampledBy.length,
  };
}
```

- [ ] **Step 5: Add cache write after successful scraper response**

The current scraper branch (lines 71-81 of `samples.ts`) returns `res.data` directly as `SongDetail`. Restructure it to cache before returning:
```typescript
if (SAMPLE_API_BASE_URL) {
  try {
    const res = await axios.get<SongDetail>(`${SAMPLE_API_BASE_URL}/api/samples`, {
      params: { id: spotifyId },
      timeout: 5000,
    });
    const scraperResult = res.data;

    // Fire-and-forget cache write — don't block the user
    setCachedSample(spotifyId, buildCachedSongData({
      title: scraperResult.song.title,
      artist: scraperResult.song.artist,
      year: scraperResult.song.year,
      genre: scraperResult.song.genre,
      producers: scraperResult.producers,
      sampledFrom: songDetailToCacheRefs(scraperResult.sampledFrom),
      sampledBy: songDetailToCacheRefs(scraperResult.sampledBy),
      trivia: scraperResult.trivia,
      bpm: scraperResult.song.bpm,
      key: scraperResult.song.key,
      source: 'scraper',
    }));

    return scraperResult;
  } catch {
    // Fall through to local dataset
  }
}
```

This replaces lines 71-81 of the current `samples.ts`. The key change: instead of `return res.data`, we capture the result, write it to cache, then return it.

- [ ] **Step 6: Verify the app still compiles**

```bash
npx expo start --no-dev --minify 2>&1 | head -20
```
Expected: No TypeScript compilation errors.

- [ ] **Step 7: Commit**

```bash
git add services/samples.ts
git commit -m "feat: integrate Firestore cache layer into sample data resolution"
```

---

## Task 6: Scraper Deployment

**Files:**
- Modify: `scraper/main.py` (add health check improvements)
- Modify: `scraper/railway.json` (verify deployment config)
- No test files — deployment task

- [ ] **Step 1: Verify scraper has CORS configured for mobile app**

Read `scraper/main.py` and check for CORS middleware. If missing, add:
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)
```

- [ ] **Step 2: Verify railway.json deployment config**

Read `scraper/railway.json`. Ensure it specifies:
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": { "builder": "NIXPACKS" },
  "deploy": {
    "startCommand": "uvicorn main:app --host 0.0.0.0 --port $PORT",
    "healthcheckPath": "/health"
  }
}
```

- [ ] **Step 3: Document deployment steps**

The user will deploy manually. Note in the spec that after deployment:
1. Set `EXPO_PUBLIC_SAMPLE_API_BASE_URL` in `.env` to the Railway/Render URL
2. The scraper URL should be the base (e.g., `https://sample-detective-scraper.up.railway.app`)
3. The app calls `${SAMPLE_API_BASE_URL}/api/samples?artist=...&song=...`

- [ ] **Step 4: Commit any scraper changes**

```bash
git add scraper/
git commit -m "chore: verify scraper deployment config and CORS"
```

---

## Task 7: useSampleChain Hook (2-Level Fetching)

**Files:**
- Create: `hooks/useSampleChain.ts`
- Create: `__tests__/hooks/useSampleChain.test.ts`

- [ ] **Step 1: Write failing test**

Create `__tests__/hooks/useSampleChain.test.ts`:
```typescript
import { buildChainOrder, MAX_LEVEL2_PER_DIRECTION } from '../../hooks/useSampleChain';
import { SampleConnection, SongDetail } from '@/types';

describe('buildChainOrder', () => {
  const mockConnection = (id: string, direction: 'sampled_from' | 'sampled_by', confidence: number): SampleConnection => ({
    id,
    song: { id, title: `Song ${id}`, artist: 'Artist', album: '', year: 2000, albumArtUrl: '', previewUrl: null, spotifyUrl: '', genre: '' },
    direction,
    element: 'Vocal',
    confidence,
  });

  it('returns focused song in the middle with origins above and descendants below', () => {
    const focusedSong = { id: 'focused', title: 'Focused', artist: 'A', album: '', year: 2000, albumArtUrl: '', previewUrl: null, spotifyUrl: '', genre: '' };
    const detail: SongDetail = {
      song: focusedSong,
      producers: [],
      sampledFrom: [mockConnection('origin1', 'sampled_from', 99)],
      sampledBy: [mockConnection('desc1', 'sampled_by', 80)],
      totalConnections: 2,
    };

    const chain = buildChainOrder(detail, {});
    const focusedIndex = chain.findIndex((n) => n.type === 'focused');
    const originIndices = chain.filter((n) => n.type === 'origin').map((_, i) => i);
    const descendantIndices = chain.filter((n) => n.type === 'descendant').map((n) => chain.indexOf(n));

    expect(focusedIndex).toBeGreaterThan(0);
    originIndices.forEach((i) => expect(i).toBeLessThan(focusedIndex));
    descendantIndices.forEach((i) => expect(i).toBeGreaterThan(focusedIndex));
  });

  it('limits level-2 expansions to MAX_LEVEL2_PER_DIRECTION', () => {
    const focusedSong = { id: 'focused', title: 'Focused', artist: 'A', album: '', year: 2000, albumArtUrl: '', previewUrl: null, spotifyUrl: '', genre: '' };
    const sampledFrom = Array.from({ length: 8 }, (_, i) =>
      mockConnection(`origin${i}`, 'sampled_from', 90 - i),
    );
    const detail: SongDetail = {
      song: focusedSong,
      producers: [],
      sampledFrom,
      sampledBy: [],
      totalConnections: 8,
    };

    // Only top 5 by confidence should have level2Data entries
    const level2Data: Record<string, SongDetail> = {};
    for (let i = 0; i < 8; i++) {
      level2Data[`origin${i}`] = {
        song: sampledFrom[i].song,
        producers: [],
        sampledFrom: [mockConnection(`deep${i}`, 'sampled_from', 50)],
        sampledBy: [],
        totalConnections: 1,
      };
    }

    const chain = buildChainOrder(detail, level2Data);
    const level2Nodes = chain.filter((n) => n.level === 2);
    expect(level2Nodes.length).toBeLessThanOrEqual(MAX_LEVEL2_PER_DIRECTION);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx jest __tests__/hooks/useSampleChain.test.ts
```
Expected: FAIL — module not found.

- [ ] **Step 3: Implement useSampleChain**

Create `hooks/useSampleChain.ts`:
```typescript
import { useEffect, useState, useCallback, useRef } from 'react';
import { getSampleData } from '@/services/samples';
import { SongDetail, SampleConnection, Song } from '@/types';

export const MAX_LEVEL2_PER_DIRECTION = 5;

export type ChainNodeType = 'origin' | 'focused' | 'descendant';

export interface ChainNode {
  id: string;
  song: Song;
  type: ChainNodeType;
  level: 1 | 2;
  connection?: SampleConnection;    // undefined for focused song
  parentId?: string;                // which song this is connected to
  isLeaf?: boolean;                 // has children but wasn't expanded
}

export interface ChainRibbon {
  fromId: string;
  toId: string;
  element: string;
  confidence?: number;
}

export function buildChainOrder(
  detail: SongDetail,
  level2Data: Record<string, SongDetail>,
): ChainNode[] {
  const nodes: ChainNode[] = [];

  // Sort connections by confidence descending
  const sortedFrom = [...detail.sampledFrom].sort((a, b) => b.confidence - a.confidence);
  const sortedBy = [...detail.sampledBy].sort((a, b) => b.confidence - a.confidence);

  // Level 2 origins (grandparents) — only for top N origins
  const expandedFromIds = new Set(sortedFrom.slice(0, MAX_LEVEL2_PER_DIRECTION).map((c) => c.song.id));
  for (const conn of sortedFrom.slice(0, MAX_LEVEL2_PER_DIRECTION)) {
    const l2 = level2Data[conn.song.id];
    if (l2) {
      for (const l2Conn of l2.sampledFrom) {
        nodes.push({
          id: l2Conn.song.id,
          song: l2Conn.song,
          type: 'origin',
          level: 2,
          connection: l2Conn,
          parentId: conn.song.id,
        });
      }
    }
  }

  // Level 1 origins (parents)
  for (const conn of sortedFrom) {
    nodes.push({
      id: conn.song.id,
      song: conn.song,
      type: 'origin',
      level: 1,
      connection: conn,
      parentId: detail.song.id,
      isLeaf: !expandedFromIds.has(conn.song.id),
    });
  }

  // Focused song
  nodes.push({
    id: detail.song.id,
    song: detail.song,
    type: 'focused',
    level: 1,
  });

  // Level 1 descendants (children)
  const expandedByIds = new Set(sortedBy.slice(0, MAX_LEVEL2_PER_DIRECTION).map((c) => c.song.id));
  for (const conn of sortedBy) {
    nodes.push({
      id: conn.song.id,
      song: conn.song,
      type: 'descendant',
      level: 1,
      connection: conn,
      parentId: detail.song.id,
      isLeaf: !expandedByIds.has(conn.song.id),
    });
  }

  // Level 2 descendants (grandchildren)
  for (const conn of sortedBy.slice(0, MAX_LEVEL2_PER_DIRECTION)) {
    const l2 = level2Data[conn.song.id];
    if (l2) {
      for (const l2Conn of l2.sampledBy) {
        nodes.push({
          id: l2Conn.song.id,
          song: l2Conn.song,
          type: 'descendant',
          level: 2,
          connection: l2Conn,
          parentId: conn.song.id,
        });
      }
    }
  }

  return nodes;
}

export function buildRibbons(nodes: ChainNode[]): ChainRibbon[] {
  return nodes
    .filter((n) => n.parentId && n.connection)
    .map((n) => ({
      fromId: n.type === 'origin' ? n.id : n.parentId!,
      toId: n.type === 'origin' ? n.parentId! : n.id,
      element: n.connection!.element,
      confidence: n.connection?.confidence,
    }));
}

export function useSampleChain(spotifyId: string | null) {
  const [level1, setLevel1] = useState<SongDetail | null>(null);
  const [level2Data, setLevel2Data] = useState<Record<string, SongDetail>>({});
  const [isLoadingL1, setIsLoadingL1] = useState(false);
  const [isLoadingL2, setIsLoadingL2] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelledRef = useRef(false);

  const load = useCallback(async () => {
    if (!spotifyId) return;
    cancelledRef.current = false;
    setIsLoadingL1(true);
    setIsLoadingL2(false);
    setError(null);
    setLevel1(null);
    setLevel2Data({});

    try {
      // Phase 1: fetch direct connections
      const detail = await getSampleData(spotifyId);
      if (cancelledRef.current) return;
      setLevel1(detail);
      setIsLoadingL1(false);

      // Phase 2: fetch level-2 connections in parallel
      const sortedFrom = [...detail.sampledFrom].sort((a, b) => b.confidence - a.confidence);
      const sortedBy = [...detail.sampledBy].sort((a, b) => b.confidence - a.confidence);
      const toExpand = [
        ...sortedFrom.slice(0, MAX_LEVEL2_PER_DIRECTION),
        ...sortedBy.slice(0, MAX_LEVEL2_PER_DIRECTION),
      ];

      if (toExpand.length === 0) return;

      setIsLoadingL2(true);
      const results = await Promise.allSettled(
        toExpand.map((c) => getSampleData(c.song.id)),
      );
      if (cancelledRef.current) return;

      const l2: Record<string, SongDetail> = {};
      results.forEach((result, i) => {
        if (result.status === 'fulfilled') {
          l2[toExpand[i].song.id] = result.value;
        }
      });
      setLevel2Data(l2);
      setIsLoadingL2(false);
    } catch {
      if (!cancelledRef.current) {
        setError('Failed to load sample chain');
        setIsLoadingL1(false);
        setIsLoadingL2(false);
      }
    }
  }, [spotifyId]);

  useEffect(() => {
    load();
    return () => { cancelledRef.current = true; };
  }, [load]);

  const nodes = level1 ? buildChainOrder(level1, level2Data) : [];
  const ribbons = buildRibbons(nodes);

  return {
    nodes,
    ribbons,
    detail: level1,
    isLoadingL1,
    isLoadingL2,
    error,
    retry: load,
  };
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx jest __tests__/hooks/useSampleChain.test.ts
```
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add hooks/useSampleChain.ts __tests__/hooks/useSampleChain.test.ts
git commit -m "feat: add useSampleChain hook with 2-level progressive fetching"
```

---

## Task 8: SampleChainRibbon Component

**Files:**
- Create: `components/song/SampleChainRibbon.tsx`

- [ ] **Step 1: Implement the ribbon component**

Create `components/song/SampleChainRibbon.tsx`:
```typescript
import React, { memo } from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { CHAIN_COLORS } from '@/constants/theme';

interface SampleChainRibbonProps {
  element: string;
  direction: 'origin' | 'descendant';
  index: number;
}

export const SampleChainRibbon = memo(function SampleChainRibbon({
  element,
  direction,
  index,
}: SampleChainRibbonProps) {
  const isOrigin = direction === 'origin';
  const gradientStart = isOrigin
    ? CHAIN_COLORS.originGradientStart
    : CHAIN_COLORS.descendantGradientStart;

  return (
    <Animated.View
      entering={FadeIn.delay(index * 60).duration(400)}
      className="items-center py-1"
    >
      {/* Ribbon line */}
      <View
        className="w-[3px] h-8 rounded-full"
        style={{ backgroundColor: gradientStart }}
      />

      {/* Element label */}
      <View
        className="px-3 py-1 rounded-full mt-1 mb-1"
        style={{ backgroundColor: CHAIN_COLORS.ribbonLabelBg }}
      >
        <Text
          className="text-[10px] font-semibold uppercase tracking-wider"
          style={{ color: isOrigin ? '#f5a623' : '#10b981' }}
        >
          {element}
        </Text>
      </View>

      {/* Ribbon line */}
      <View
        className="w-[3px] h-8 rounded-full"
        style={{ backgroundColor: gradientStart }}
      />
    </Animated.View>
  );
});
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```
Expected: No errors related to `SampleChainRibbon`.

- [ ] **Step 3: Commit**

```bash
git add components/song/SampleChainRibbon.tsx
git commit -m "feat: add SampleChainRibbon component for chain connections"
```

---

## Task 9: SampleChainNode Component

**Files:**
- Create: `components/song/SampleChainNode.tsx`

- [ ] **Step 1: Implement the chain node card**

Create `components/song/SampleChainNode.tsx`:
```typescript
import React, { memo } from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { ChainNode } from '@/hooks/useSampleChain';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { CHAIN_COLORS } from '@/constants/theme';

interface SampleChainNodeProps {
  node: ChainNode;
  onPress: (songId: string) => void;
  index: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const SampleChainNode = memo(function SampleChainNode({
  node,
  onPress,
  index,
}: SampleChainNodeProps) {
  const { song, type, level, isLeaf } = node;
  const { play, currentTrack, isPlaying } = useAudioPlayer();
  const isCurrentTrack = currentTrack?.id === song.id;
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isFocused = type === 'focused';
  const isOrigin = type === 'origin';
  const borderColor = isFocused
    ? CHAIN_COLORS.focusedBorder
    : isOrigin
      ? 'rgba(245, 166, 35, 0.3)'
      : 'rgba(16, 185, 129, 0.3)';
  const accentColor = isFocused ? '#8b5cf6' : isOrigin ? '#f5a623' : '#10b981';

  const handlePressIn = () => { scale.value = withSpring(0.97); };
  const handlePressOut = () => { scale.value = withSpring(1); };
  const handlePress = () => onPress(song.id);
  const handlePlay = () => {
    if (song.previewUrl) {
      play(song);
    }
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(350).springify()}>
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          animatedStyle,
          {
            backgroundColor: isFocused ? 'rgba(139, 92, 246, 0.08)' : 'rgba(255, 255, 255, 0.04)',
            borderWidth: isFocused ? 1.5 : 1,
            borderColor,
            borderRadius: 16,
            marginHorizontal: level === 2 ? 32 : 16,
            paddingVertical: isFocused ? 20 : 12,
            paddingHorizontal: isFocused ? 16 : 12,
          },
        ]}
      >
        <View className="flex-row items-center">
          {/* Album art */}
          <View
            className={`rounded-xl overflow-hidden ${isFocused ? 'w-14 h-14' : 'w-12 h-12'}`}
            style={{ borderWidth: 1, borderColor: `${accentColor}33` }}
          >
            <Image
              source={{ uri: song.albumArtUrl || undefined }}
              className="w-full h-full"
              contentFit="cover"
              placeholder={require('@/assets/images/album-placeholder.png')}
            />
          </View>

          {/* Song info */}
          <View className="flex-1 ml-3">
            <Text
              className={`text-white font-semibold ${isFocused ? 'text-base' : 'text-sm'}`}
              numberOfLines={1}
            >
              {song.title}
            </Text>
            <Text className="text-textSecondary text-xs mt-0.5" numberOfLines={1}>
              {song.artist} · {song.year}
            </Text>
            {isFocused && (
              <View className="flex-row mt-1">
                <Text
                  className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
                >
                  FOCUSED
                </Text>
              </View>
            )}
            {isLeaf && (
              <Text className="text-textMuted text-[10px] mt-1">
                Tap to explore →
              </Text>
            )}
          </View>

          {/* Play button */}
          <Pressable
            onPress={handlePlay}
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{
              backgroundColor: `${accentColor}15`,
              borderWidth: 1,
              borderColor: `${accentColor}40`,
            }}
          >
            <Ionicons
              name={isCurrentTrack && isPlaying ? 'pause' : 'play'}
              size={16}
              color={accentColor}
              style={!isCurrentTrack || !isPlaying ? { marginLeft: 2 } : undefined}
            />
          </Pressable>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
});
```

- [ ] **Step 2: Verify it compiles**

```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```
Expected: No errors related to `SampleChainNode`.

- [ ] **Step 3: Commit**

```bash
git add components/song/SampleChainNode.tsx
git commit -m "feat: add SampleChainNode card component with play and animation"
```

---

## Task 10: SampleChain Container Component

**Files:**
- Create: `components/song/SampleChain.tsx`
- Create: `components/song/FullChainButton.tsx`

- [ ] **Step 1: Implement FullChainButton**

Create `components/song/FullChainButton.tsx`:
```typescript
import React from 'react';
import { Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';

interface FullChainButtonProps {
  onPress: () => void;
  totalConnections: number;
}

export function FullChainButton({ onPress, totalConnections }: FullChainButtonProps) {
  return (
    <Animated.View entering={FadeIn.delay(300).duration(400)} className="mx-4 mt-4 mb-2">
      <Pressable
        onPress={onPress}
        className="flex-row items-center justify-center py-3 rounded-2xl"
        style={{
          backgroundColor: 'rgba(139, 92, 246, 0.08)',
          borderWidth: 1,
          borderColor: 'rgba(139, 92, 246, 0.2)',
        }}
      >
        <Ionicons name="expand-outline" size={18} color="#8b5cf6" />
        <Text className="text-[#8b5cf6] font-semibold ml-2">
          View Full Chain ({totalConnections} connections)
        </Text>
      </Pressable>
    </Animated.View>
  );
}
```

- [ ] **Step 2: Implement SampleChain container**

Create `components/song/SampleChain.tsx`:
```typescript
import React from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { ChainNode, ChainRibbon } from '@/hooks/useSampleChain';
import { SampleChainNode } from './SampleChainNode';
import { SampleChainRibbon } from './SampleChainRibbon';
import { FullChainButton } from './FullChainButton';
import { SampleListSkeleton } from '@/components/ui/LoadingSkeleton';

interface SampleChainProps {
  nodes: ChainNode[];
  ribbons: ChainRibbon[];
  isLoadingL1: boolean;
  isLoadingL2: boolean;
  error: string | null;
  totalConnections: number;
  onSongPress: (songId: string) => void;
  onViewFullChain: () => void;
  onRetry: () => void;
}

export function SampleChain({
  nodes,
  ribbons,
  isLoadingL1,
  isLoadingL2,
  error,
  totalConnections,
  onSongPress,
  onViewFullChain,
  onRetry,
}: SampleChainProps) {
  if (isLoadingL1) {
    return (
      <View className="px-4 py-6">
        <SampleListSkeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View className="items-center py-8 px-4">
        <Ionicons name="alert-circle-outline" size={40} color="#ef4444" />
        <Text className="text-textSecondary text-center mt-3 mb-4">{error}</Text>
        <Pressable onPress={onRetry} className="px-6 py-2 rounded-full bg-accent">
          <Text className="text-white font-semibold">Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (nodes.length <= 1) {
    return (
      <Animated.View entering={FadeIn} className="items-center py-8 px-4">
        <Ionicons name="musical-notes-outline" size={40} color="#606060" />
        <Text className="text-textSecondary text-center mt-3">
          No sample connections found for this track.
        </Text>
      </Animated.View>
    );
  }

  // Build ribbon lookup: key = `${fromId}-${toId}`
  const ribbonMap = new Map<string, ChainRibbon>();
  for (const r of ribbons) {
    ribbonMap.set(`${r.fromId}-${r.toId}`, r);
  }

  // Section labels
  const hasOrigins = nodes.some((n) => n.type === 'origin');
  const hasDescendants = nodes.some((n) => n.type === 'descendant');

  return (
    <View className="py-4">
      {/* Section: Origins */}
      {hasOrigins && (
        <Animated.View entering={FadeIn}>
          <View className="flex-row items-center px-4 mb-3">
            <View className="w-2 h-2 rounded-full bg-[#f5a623] mr-2" />
            <Text className="text-[#f5a623] text-xs font-semibold uppercase tracking-wider">
              Sampled From
            </Text>
          </View>
        </Animated.View>
      )}

      {nodes.map((node, index) => {
        const prevNode = index > 0 ? nodes[index - 1] : null;
        const showRibbon =
          node.connection &&
          prevNode &&
          node.parentId &&
          (prevNode.id === node.parentId || prevNode.parentId === node.parentId);

        // Section divider before focused song
        const showFocusedLabel = node.type === 'focused';

        // Section divider before descendants
        const showDescendantLabel =
          node.type === 'descendant' && prevNode?.type !== 'descendant';

        return (
          <React.Fragment key={`${node.id}-${index}`}>
            {showRibbon && node.connection && (
              <SampleChainRibbon
                element={node.connection.element}
                direction={node.type === 'origin' ? 'origin' : 'descendant'}
                index={index}
              />
            )}

            {showDescendantLabel && (
              <View className="flex-row items-center px-4 mt-6 mb-3">
                <View className="w-2 h-2 rounded-full bg-[#10b981] mr-2" />
                <Text className="text-[#10b981] text-xs font-semibold uppercase tracking-wider">
                  Sampled By
                </Text>
              </View>
            )}

            <SampleChainNode node={node} onPress={onSongPress} index={index} />
          </React.Fragment>
        );
      })}

      {/* Level 2 loading indicator */}
      {isLoadingL2 && (
        <View className="flex-row items-center justify-center py-4">
          <ActivityIndicator size="small" color="#8b5cf6" />
          <Text className="text-textMuted text-xs ml-2">Loading deeper connections...</Text>
        </View>
      )}

      {/* View Full Chain button */}
      {totalConnections > 0 && (
        <FullChainButton
          onPress={onViewFullChain}
          totalConnections={totalConnections}
        />
      )}
    </View>
  );
}
```

- [ ] **Step 3: Verify compilation**

```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```
Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add components/song/SampleChain.tsx components/song/FullChainButton.tsx
git commit -m "feat: add SampleChain container and FullChainButton components"
```

---

## Task 11: Full-Screen Chain View

**Files:**
- Create: `app/song/chain/[id].tsx`

- [ ] **Step 1: Implement full-screen chain screen**

Create `app/song/chain/[id].tsx`:
```typescript
import React from 'react';
import { View, ScrollView, Text, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSampleChain } from '@/hooks/useSampleChain';
import { SampleChain } from '@/components/song/SampleChain';

export default function FullChainScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    nodes,
    ribbons,
    detail,
    isLoadingL1,
    isLoadingL2,
    error,
    retry,
  } = useSampleChain(id);

  const handleSongPress = (songId: string) => {
    router.push(`/song/${songId}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-border">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <Ionicons name="close" size={24} color="#ffffff" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-white font-semibold text-base" numberOfLines={1}>
            {detail?.song.title ?? 'Sample Chain'}
          </Text>
          <Text className="text-textSecondary text-xs">
            Full sample chain
          </Text>
        </View>
      </View>

      {/* Chain scroll view */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <SampleChain
          nodes={nodes}
          ribbons={ribbons}
          isLoadingL1={isLoadingL1}
          isLoadingL2={isLoadingL2}
          error={error}
          totalConnections={detail?.totalConnections ?? 0}
          onSongPress={handleSongPress}
          onViewFullChain={() => {}} // Already in full chain view
          onRetry={retry}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Verify the route works with Expo Router**

```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add app/song/chain/
git commit -m "feat: add full-screen immersive chain view"
```

---

## Task 12: Wire SampleChain into Song Detail Screen

**Files:**
- Modify: `app/song/[id].tsx`

- [ ] **Step 1: Read current song detail screen**

Read `app/song/[id].tsx` completely to identify exact insertion/replacement points.

- [ ] **Step 2: Replace SampleList imports with SampleChain**

Replace:
```typescript
import { SampleList } from '@/components/song/SampleList';
```
With:
```typescript
import { SampleChain } from '@/components/song/SampleChain';
import { useSampleChain } from '@/hooks/useSampleChain';
```

- [ ] **Step 3: Replace useSampleData with useSampleChain**

Replace the `useSampleData` hook call with `useSampleChain`:
```typescript
const {
  nodes,
  ribbons,
  detail: sampleDetail,
  isLoadingL1,
  isLoadingL2,
  error: sampleError,
  retry: retrySamples,
} = useSampleChain(id);
```

Adjust downstream references from the old `data` variable to `sampleDetail` to match the existing code's usage of the sample data.

- [ ] **Step 4: Replace SampleList JSX with SampleChain**

Replace the `<SampleList ... />` element with:
```typescript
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
```

- [ ] **Step 5: Verify the screen compiles and renders**

```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```
Expected: No errors.

- [ ] **Step 6: Commit**

```bash
git add app/song/[id].tsx
git commit -m "feat: replace SampleList with SampleChain on song detail screen"
```

---

## Task 13: Genre/Era Browsing — Discover Tab

**Files:**
- Modify: `app/(tabs)/index.tsx`

- [ ] **Step 1: Read current Discover tab**

Read `app/(tabs)/index.tsx` in full to understand exact layout and identify insertion point (below search bar, above quick-starters).

- [ ] **Step 2: Add genre card data and state**

Add these imports at the top of the file (alongside existing imports). Note: the file uses `React.useState` pattern — add `useState` to the React import, and `ActivityIndicator` to the react-native import:
```typescript
// Add to existing React import: import React, { useEffect, useState } from 'react';
// Add ActivityIndicator to existing react-native import
import { querySamplesByGenreAndEra } from '@/services/sampleCache';
import { NormalizedGenre, CachedSongData } from '@/types/cache';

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
```

Add state:
```typescript
const [selectedGenre, setSelectedGenre] = useState<NormalizedGenre | null>(null);
const [selectedDecade, setSelectedDecade] = useState<{ start: number; end: number } | null>(null);
const [browseResults, setBrowseResults] = useState<Array<{ spotifyId: string; data: CachedSongData }>>([]);
const [isBrowsing, setIsBrowsing] = useState(false);
```

- [ ] **Step 3: Add genre/era fetch effect**

```typescript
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
```

- [ ] **Step 4: Add genre cards UI (horizontal scroll)**

Insert below the SearchBar, before the existing home content:
```typescript
{/* Genre Cards */}
<ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 mt-4">
  {GENRES.map((genre) => (
    <Pressable
      key={genre.id}
      onPress={() => setSelectedGenre(
        selectedGenre === genre.id ? null : genre.id
      )}
      className="mr-3 px-4 py-3 rounded-xl flex-row items-center"
      style={{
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
        className="ml-2 text-sm font-medium"
        style={{ color: selectedGenre === genre.id ? '#c084fc' : '#a0a0a0' }}
      >
        {genre.label}
      </Text>
    </Pressable>
  ))}
</ScrollView>
```

- [ ] **Step 5: Add decade filter pills (shown when genre selected)**

```typescript
{selectedGenre && (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 mt-2">
    {DECADES.map((decade) => (
      <Pressable
        key={decade.label}
        onPress={() => setSelectedDecade(
          selectedDecade?.start === decade.start ? null : decade
        )}
        className="mr-2 px-3 py-1.5 rounded-full"
        style={{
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
          className="text-xs font-medium"
          style={{
            color: selectedDecade?.start === decade.start ? '#f5a623' : '#606060',
          }}
        >
          {decade.label}
        </Text>
      </Pressable>
    ))}
  </ScrollView>
)}
```

- [ ] **Step 6: Add browse results section (shown when genre selected)**

```typescript
{selectedGenre && (
  <View className="mt-4">
    {isBrowsing ? (
      <ActivityIndicator size="small" color="#7c3aed" className="py-8" />
    ) : browseResults.length === 0 ? (
      <Text className="text-textMuted text-center py-8">
        No songs found for this filter yet. Explore more songs to grow the database!
      </Text>
    ) : (
      browseResults.map((result) => (
        <SongCard
          key={result.spotifyId}
          song={{
            id: result.spotifyId,
            title: result.data.title,
            artist: result.data.artist,
            album: '',
            year: result.data.year,
            albumArtUrl: '',
            previewUrl: null,
            spotifyUrl: '',
            genre: result.data.genre,
          }}
          onPress={() => router.push(`/song/${result.spotifyId}`)}
        />
      ))
    )}
  </View>
)}
```

- [ ] **Step 7: Verify compilation**

```bash
npx tsc --noEmit --pretty 2>&1 | head -20
```
Expected: No errors.

- [ ] **Step 8: Commit**

```bash
git add app/(tabs)/index.tsx
git commit -m "feat: add genre/era browsing to Discover tab"
```

---

## Task 14: Cleanup & Final Verification

**Files:**
- Remove imports: references to old `SampleList` and `SampleNode` in any remaining files
- Verify: all screens compile and no dead imports

- [ ] **Step 1: Search for remaining SampleList imports**

```bash
grep -r "SampleList" --include="*.tsx" --include="*.ts" -l
```
Any files besides the deprecated `SampleList.tsx` itself should be updated.

- [ ] **Step 2: Run full type check**

```bash
npx tsc --noEmit --pretty
```
Expected: 0 errors.

- [ ] **Step 3: Run all tests**

```bash
npx jest
```
Expected: All tests pass.

- [ ] **Step 4: Add .superpowers to .gitignore**

Check if `.superpowers/` is in `.gitignore`. If not, add it:
```
# Brainstorming sessions
.superpowers/
```

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "chore: cleanup dead imports and add .superpowers to gitignore"
```

---

## Summary

| Task | Description | Est. Steps |
|------|-------------|-----------|
| 1 | Test infrastructure setup | 5 |
| 2 | Types & constants | 5 |
| 3 | Genre normalization utility + tests | 5 |
| 4 | Firestore sample cache service + tests | 5 |
| 5 | Integrate cache into samples.ts | 7 |
| 6 | Scraper deployment verification | 4 |
| 7 | useSampleChain hook + tests | 5 |
| 8 | SampleChainRibbon component | 3 |
| 9 | SampleChainNode component | 3 |
| 10 | SampleChain container + FullChainButton | 4 |
| 11 | Full-screen chain view | 3 |
| 12 | Wire chain into Song Detail | 6 |
| 13 | Genre/era browsing on Discover tab | 8 |
| 14 | Cleanup & verification | 5 |
| **Total** | | **68 steps** |
