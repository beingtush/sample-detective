import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { SEARCH_HISTORY_MAX } from '@/constants/api';
import type { Song } from '@/types';

interface SearchStore {
  query: string;
  results: Song[];
  history: string[];
  isLoading: boolean;
  error: string | null;
  setQuery: (query: string) => void;
  setResults: (results: Song[]) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addToHistory: (query: string) => void;
  clearHistory: () => void;
  reset: () => void;
}

export const useSearchStore = create<SearchStore>()(
  persist(
    (set) => ({
      query: '',
      results: [],
      history: [],
      isLoading: false,
      error: null,

      setQuery: (query) => set({ query }),
      setResults: (results) => set({ results, isLoading: false, error: null }),
      setIsLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error, isLoading: false }),

      addToHistory: (query) =>
        set((state) => {
          const trimmed = query.trim();
          if (!trimmed) return state;
          const filtered = state.history.filter((h) => h !== trimmed);
          return { history: [trimmed, ...filtered].slice(0, SEARCH_HISTORY_MAX) };
        }),

      clearHistory: () => set({ history: [] }),

      reset: () => set({ query: '', results: [], isLoading: false, error: null }),
    }),
    {
      name: 'search-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ history: state.history }),
    },
  ),
);
