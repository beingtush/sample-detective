import { useCallback, useEffect, useState } from 'react';
import { getSampleData } from '@/services/samples';
import type { SongDetail } from '@/types';

interface State {
  data: SongDetail | null;
  isLoading: boolean;
  error: string | null;
}

const cache = new Map<string, SongDetail>();

export function useSampleData(spotifyId: string | null) {
  const [state, setState] = useState<State>({
    data: spotifyId ? (cache.get(spotifyId) ?? null) : null,
    isLoading: !!spotifyId && !cache.has(spotifyId ?? ''),
    error: null,
  });

  const load = useCallback(
    async (id: string) => {
      if (cache.has(id)) {
        setState({ data: cache.get(id)!, isLoading: false, error: null });
        return;
      }
      setState((s) => ({ ...s, isLoading: true, error: null }));
      try {
        const detail = await getSampleData(id);
        cache.set(id, detail);
        setState({ data: detail, isLoading: false, error: null });
      } catch (err) {
        setState({ data: null, isLoading: false, error: 'Failed to load sample data.' });
      }
    },
    [],
  );

  useEffect(() => {
    if (spotifyId) load(spotifyId);
  }, [spotifyId, load]);

  const retry = useCallback(() => {
    if (spotifyId) load(spotifyId);
  }, [spotifyId, load]);

  return { ...state, retry };
}
