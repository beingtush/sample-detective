import { Audio } from 'expo-av';
import type { AVPlaybackStatus } from 'expo-av';

type ProgressCallback = (positionMillis: number, durationMillis: number) => void;

class AudioManager {
  private sound: Audio.Sound | null = null;
  private progressCallback: ProgressCallback | null = null;

  async play(url: string, onProgress?: ProgressCallback): Promise<void> {
    await this.stop();

    this.progressCallback = onProgress ?? null;

    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });

    const { sound } = await Audio.Sound.createAsync(
      { uri: url },
      { shouldPlay: true },
      this.handlePlaybackStatus,
    );
    this.sound = sound;
  }

  private handlePlaybackStatus = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    this.progressCallback?.(
      status.positionMillis ?? 0,
      status.durationMillis ?? 0,
    );
    if (status.didJustFinish) {
      this.progressCallback?.(0, 0);
    }
  };

  async pause(): Promise<void> {
    await this.sound?.pauseAsync();
  }

  async resume(): Promise<void> {
    await this.sound?.playAsync();
  }

  async stop(): Promise<void> {
    if (this.sound) {
      await this.sound.stopAsync();
      await this.sound.unloadAsync();
      this.sound = null;
    }
    this.progressCallback = null;
  }

  async seekTo(positionMillis: number): Promise<void> {
    await this.sound?.setPositionAsync(positionMillis);
  }
}

export const audioManager = new AudioManager();
