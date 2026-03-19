import { useCallback } from 'react';
import { usePlayerStore } from '@/stores/playerStore';
import { useToastStore } from '@/stores/toastStore';
import { audioManager } from '@/services/audio';
import type { Song } from '@/types';

export function useAudioPlayer() {
  const { currentTrack, isPlaying, progress, duration, setCurrentTrack, setIsPlaying, setProgress, setDuration } =
    usePlayerStore();
  const showToast = useToastStore((s) => s.showToast);

  const play = useCallback(
    async (song: Song) => {
      if (!song.previewUrl) {
        showToast('Preview not available for this track', 'info');
        return;
      }
      if (currentTrack?.id === song.id) {
        if (isPlaying) {
          await audioManager.pause();
          setIsPlaying(false);
        } else {
          await audioManager.resume();
          setIsPlaying(true);
        }
        return;
      }
      setCurrentTrack(song);
      setProgress(0);
      try {
        await audioManager.play(song.previewUrl, (pos, dur) => {
          setProgress(dur > 0 ? pos / dur : 0);
          setDuration(dur);
        });
        setIsPlaying(true);
      } catch (err) {
        console.error('Audio playback error:', err);
        setIsPlaying(false);
        showToast('Could not play preview', 'error');
      }
    },
    [currentTrack, isPlaying, setCurrentTrack, setIsPlaying, setProgress, setDuration, showToast],
  );

  const pause = useCallback(async () => {
    await audioManager.pause();
    setIsPlaying(false);
  }, [setIsPlaying]);

  const resume = useCallback(async () => {
    await audioManager.resume();
    setIsPlaying(true);
  }, [setIsPlaying]);

  const stop = useCallback(async () => {
    await audioManager.stop();
    setIsPlaying(false);
    setCurrentTrack(null);
    setProgress(0);
  }, [setIsPlaying, setCurrentTrack, setProgress]);

  const toggle = useCallback(
    async (song: Song) => {
      await play(song);
    },
    [play],
  );

  return { currentTrack, isPlaying, progress, duration, play, pause, resume, stop, toggle };
}
