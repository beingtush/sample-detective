import { create } from 'zustand';
import type { CrateItem, Song } from '@/types';
import { addToCrateFirestore, removeFromCrateFirestore, syncCrateFromFirestore } from '@/services/firebase';

interface CrateStore {
  items: CrateItem[];
  isLoading: boolean;
  unsubscribe: (() => void) | null;
  setItems: (items: CrateItem[]) => void;
  addToCrate: (song: Song, userId: string) => Promise<void>;
  removeFromCrate: (songId: string, userId: string) => Promise<void>;
  syncFromFirestore: (userId: string) => void;
  stopSync: () => void;
  isInCrate: (songId: string) => boolean;
}

export const useCrateStore = create<CrateStore>((set, get) => ({
  items: [],
  isLoading: false,
  unsubscribe: null,

  setItems: (items) => set({ items }),

  addToCrate: async (song, userId) => {
    const item: CrateItem = {
      id: song.id,
      songId: song.id,
      song,
      addedAt: new Date(),
    };
    set((state) => ({ items: [item, ...state.items] }));
    try {
      await addToCrateFirestore(userId, item);
    } catch {
      // Revert optimistic update on error
      set((state) => ({ items: state.items.filter((i) => i.songId !== song.id) }));
    }
  },

  removeFromCrate: async (songId, userId) => {
    const prev = get().items;
    set((state) => ({ items: state.items.filter((i) => i.songId !== songId) }));
    try {
      await removeFromCrateFirestore(userId, songId);
    } catch {
      set({ items: prev });
    }
  },

  syncFromFirestore: (userId) => {
    const unsub = syncCrateFromFirestore(userId, (items) => {
      set({ items });
    });
    set({ unsubscribe: unsub });
  },

  stopSync: () => {
    const { unsubscribe } = get();
    unsubscribe?.();
    set({ unsubscribe: null, items: [] });
  },

  isInCrate: (songId) => get().items.some((i) => i.songId === songId),
}));
