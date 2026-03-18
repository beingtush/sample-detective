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
