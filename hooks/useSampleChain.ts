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
  connection?: SampleConnection;
  parentId?: string;
  isLeaf?: boolean;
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

  const sortedFrom = [...detail.sampledFrom].sort((a, b) => b.confidence - a.confidence);
  const sortedBy = [...detail.sampledBy].sort((a, b) => b.confidence - a.confidence);

  // Level 2 origins (grandparents)
  const expandedFromIds = new Set(sortedFrom.slice(0, MAX_LEVEL2_PER_DIRECTION).map((c) => c.song.id));
  for (const conn of sortedFrom.slice(0, MAX_LEVEL2_PER_DIRECTION)) {
    const l2 = level2Data[conn.song.id];
    if (l2) {
      for (const l2Conn of l2.sampledFrom) {
        nodes.push({ id: l2Conn.song.id, song: l2Conn.song, type: 'origin', level: 2, connection: l2Conn, parentId: conn.song.id });
      }
    }
  }

  // Level 1 origins
  for (const conn of sortedFrom) {
    nodes.push({ id: conn.song.id, song: conn.song, type: 'origin', level: 1, connection: conn, parentId: detail.song.id, isLeaf: !expandedFromIds.has(conn.song.id) });
  }

  // Focused song
  nodes.push({ id: detail.song.id, song: detail.song, type: 'focused', level: 1 });

  // Level 1 descendants
  const expandedByIds = new Set(sortedBy.slice(0, MAX_LEVEL2_PER_DIRECTION).map((c) => c.song.id));
  for (const conn of sortedBy) {
    nodes.push({ id: conn.song.id, song: conn.song, type: 'descendant', level: 1, connection: conn, parentId: detail.song.id, isLeaf: !expandedByIds.has(conn.song.id) });
  }

  // Level 2 descendants (grandchildren)
  for (const conn of sortedBy.slice(0, MAX_LEVEL2_PER_DIRECTION)) {
    const l2 = level2Data[conn.song.id];
    if (l2) {
      for (const l2Conn of l2.sampledBy) {
        nodes.push({ id: l2Conn.song.id, song: l2Conn.song, type: 'descendant', level: 2, connection: l2Conn, parentId: conn.song.id });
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
      const detail = await getSampleData(spotifyId);
      if (cancelledRef.current) return;
      setLevel1(detail);
      setIsLoadingL1(false);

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

  return { nodes, ribbons, detail: level1, isLoadingL1, isLoadingL2, error, retry: load };
}
