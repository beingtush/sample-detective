import { create } from 'zustand';
import type { Song } from '@/types';

interface PlayerStore {
  currentTrack: Song | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  positionMillis: number;
  setCurrentTrack: (track: Song | null) => void;
  setIsPlaying: (playing: boolean) => void;
  setProgress: (progress: number) => void;
  setDuration: (duration: number) => void;
  setPositionMillis: (millis: number) => void;
  reset: () => void;
}

export const usePlayerStore = create<PlayerStore>((set) => ({
  currentTrack: null,
  isPlaying: false,
  progress: 0,
  duration: 0,
  positionMillis: 0,

  setCurrentTrack: (currentTrack) => set({ currentTrack }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setProgress: (progress) => set({ progress }),
  setDuration: (duration) => set({ duration }),
  setPositionMillis: (positionMillis) => set({ positionMillis }),
  reset: () =>
    set({ currentTrack: null, isPlaying: false, progress: 0, duration: 0, positionMillis: 0 }),
}));
