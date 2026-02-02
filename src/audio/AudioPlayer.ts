/**
 * AudioPlayer - Reliable Audio Playback
 *
 * CRITICAL FIX: Uses proper onPlaybackStatusUpdate completion
 * instead of timing guesses like `delay(800)`.
 *
 * OLD (broken):
 *   await sound.playAsync();
 *   await delay(800); // Hope it's done?
 *
 * NEW (correct):
 *   Uses promise-based completion with status update listener.
 */

import { Audio, AVPlaybackStatus } from 'expo-av';
import { PlaybackResult, PlaybackStatus } from '../types';

export interface AudioPlayerOptions {
  volume?: number;
  rate?: number;
  shouldCorrectPitch?: boolean;
}

const DEFAULT_OPTIONS: AudioPlayerOptions = {
  volume: 1.0,
  rate: 1.0,
  shouldCorrectPitch: true,
};

/**
 * Play an audio asset with guaranteed completion notification
 *
 * @param source - Audio source (require() asset or { uri: string })
 * @param options - Playback options
 * @returns Promise that resolves when playback completes
 */
export async function playAudio(
  source: number | { uri: string },
  options: AudioPlayerOptions = {}
): Promise<PlaybackResult> {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  try {
    const { sound } = await Audio.Sound.createAsync(source, {
      volume: opts.volume,
      rate: opts.rate,
      shouldCorrectPitch: opts.shouldCorrectPitch,
    });

    return new Promise((resolve) => {
      let duration = 0;

      sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
        if (!status.isLoaded) {
          // Handle unloaded state (error or unloading)
          if ('error' in status && status.error) {
            sound.unloadAsync().catch(() => {});
            resolve({ success: false, duration: 0, error: status.error });
          }
          return;
        }

        // Track position for duration
        duration = status.positionMillis;

        // Check for completion
        if (status.didJustFinish) {
          // Clean up and resolve
          sound.unloadAsync().catch(() => {});
          resolve({ success: true, duration });
        }
      });

      // Start playback
      sound.playAsync().catch((error) => {
        sound.unloadAsync().catch(() => {});
        resolve({ success: false, duration: 0, error: String(error) });
      });
    });
  } catch (error) {
    return {
      success: false,
      duration: 0,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Create a reusable sound instance
 */
export class AudioSound {
  private sound: Audio.Sound | null = null;
  private isLoaded = false;
  private source: number | { uri: string };
  private options: AudioPlayerOptions;

  constructor(source: number | { uri: string }, options: AudioPlayerOptions = {}) {
    this.source = source;
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  /**
   * Load the sound (call before first play)
   */
  async load(): Promise<boolean> {
    if (this.isLoaded) return true;

    try {
      const { sound } = await Audio.Sound.createAsync(this.source, {
        volume: this.options.volume,
        rate: this.options.rate,
        shouldCorrectPitch: this.options.shouldCorrectPitch,
      });

      this.sound = sound;
      this.isLoaded = true;
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Play the sound and wait for completion
   */
  async play(): Promise<PlaybackResult> {
    if (!this.sound || !this.isLoaded) {
      const loaded = await this.load();
      if (!loaded) {
        return { success: false, duration: 0, error: 'Failed to load sound' };
      }
    }

    const sound = this.sound!;

    return new Promise((resolve) => {
      let duration = 0;

      const statusHandler = (status: AVPlaybackStatus) => {
        if (!status.isLoaded) return;

        duration = status.positionMillis;

        if (status.didJustFinish) {
          sound.setOnPlaybackStatusUpdate(null);
          sound.setPositionAsync(0).catch(() => {}); // Reset for replay
          resolve({ success: true, duration });
        }
      };

      sound.setOnPlaybackStatusUpdate(statusHandler);

      sound.playFromPositionAsync(0).catch((error) => {
        sound.setOnPlaybackStatusUpdate(null);
        resolve({ success: false, duration: 0, error: String(error) });
      });
    });
  }

  /**
   * Stop playback
   */
  async stop(): Promise<void> {
    if (this.sound && this.isLoaded) {
      await this.sound.stopAsync().catch(() => {});
      await this.sound.setPositionAsync(0).catch(() => {});
    }
  }

  /**
   * Set volume (0-1)
   */
  async setVolume(volume: number): Promise<void> {
    if (this.sound && this.isLoaded) {
      await this.sound.setVolumeAsync(volume).catch(() => {});
    }
    this.options.volume = volume;
  }

  /**
   * Unload and cleanup
   */
  async unload(): Promise<void> {
    if (this.sound) {
      this.sound.setOnPlaybackStatusUpdate(null);
      await this.sound.unloadAsync().catch(() => {});
      this.sound = null;
      this.isLoaded = false;
    }
  }

  /**
   * Check if loaded
   */
  getIsLoaded(): boolean {
    return this.isLoaded;
  }
}

/**
 * Get current playback status (type-safe helper)
 */
export function getPlaybackStatus(status: AVPlaybackStatus): PlaybackStatus {
  if (!status.isLoaded) {
    return {
      isLoaded: false,
      isPlaying: false,
      isBuffering: false,
      didJustFinish: false,
      positionMillis: 0,
      durationMillis: 0,
      error: 'error' in status ? status.error : undefined,
    };
  }

  return {
    isLoaded: true,
    isPlaying: status.isPlaying,
    isBuffering: status.isBuffering,
    didJustFinish: status.didJustFinish ?? false,
    positionMillis: status.positionMillis,
    durationMillis: status.durationMillis ?? 0,
  };
}
