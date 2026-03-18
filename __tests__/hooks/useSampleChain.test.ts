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
      song: focusedSong, producers: [],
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
      song: focusedSong, producers: [], sampledFrom, sampledBy: [], totalConnections: 8,
    };

    const level2Data: Record<string, SongDetail> = {};
    for (let i = 0; i < 8; i++) {
      level2Data[`origin${i}`] = {
        song: sampledFrom[i].song, producers: [],
        sampledFrom: [mockConnection(`deep${i}`, 'sampled_from', 50)],
        sampledBy: [], totalConnections: 1,
      };
    }

    const chain = buildChainOrder(detail, level2Data);
    const level2Nodes = chain.filter((n) => n.level === 2);
    expect(level2Nodes.length).toBeLessThanOrEqual(MAX_LEVEL2_PER_DIRECTION);
  });
});
