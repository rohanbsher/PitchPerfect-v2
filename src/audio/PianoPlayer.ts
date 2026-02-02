/**
 * PianoPlayer - Piano Note Playback
 *
 * Plays piano reference tones for exercises.
 * Uses preloaded sounds for instant playback.
 */

import { Audio, AVPlaybackStatus } from 'expo-av';
import { PlaybackResult, PianoNote } from '../types';
import { noteNameToMidi, midiToFrequency } from '../core/pitch';

// Piano note assets would be loaded here
// For now, we'll use a synthesized approach or asset mapping

export interface PianoPlayerOptions {
  volume?: number;
}

const DEFAULT_OPTIONS: PianoPlayerOptions = {
  volume: 0.8,
};

/**
 * PianoPlayer class for playing reference tones
 */
export class PianoPlayer {
  private volume: number;
  private currentSound: Audio.Sound | null = null;
  private isPlaying = false;

  constructor(options: PianoPlayerOptions = {}) {
    const opts = { ...DEFAULT_OPTIONS, ...options };
    this.volume = opts.volume ?? 0.8;
  }

  /**
   * Play a piano note by name (e.g., "C4")
   *
   * @param note - Note name like "C4", "A#3", etc.
   * @returns Promise that resolves when playback completes
   */
  async playNote(note: string): Promise<PlaybackResult> {
    const midi = noteNameToMidi(note);
    const frequency = midiToFrequency(midi);

    return this.playFrequency(frequency);
  }

  /**
   * Play a piano note by MIDI number
   *
   * @param midi - MIDI note number (60 = C4)
   * @returns Promise that resolves when playback completes
   */
  async playMidi(midi: number): Promise<PlaybackResult> {
    const frequency = midiToFrequency(midi);
    return this.playFrequency(frequency);
  }

  /**
   * Play a tone at a specific frequency
   *
   * Note: This is a placeholder implementation.
   * In production, you'd use preloaded piano samples mapped to MIDI notes,
   * or an audio synthesis library.
   *
   * @param frequency - Frequency in Hz
   * @returns Promise that resolves when playback completes
   */
  async playFrequency(frequency: number): Promise<PlaybackResult> {
    // Stop any currently playing sound
    await this.stop();

    // In a real implementation, you would:
    // 1. Map frequency to nearest piano sample
    // 2. Load and play that sample
    // 3. Or use Web Audio API for synthesis

    // For now, return a mock result
    // The actual implementation would depend on having piano sample assets
    return new Promise((resolve) => {
      this.isPlaying = true;

      // Simulate playback duration (typical piano note)
      const duration = 1500; // 1.5 seconds

      setTimeout(() => {
        this.isPlaying = false;
        resolve({ success: true, duration });
      }, duration);
    });
  }

  /**
   * Play multiple notes in sequence
   *
   * @param notes - Array of note names or PianoNote objects
   * @returns Promise that resolves when all notes have played
   */
  async playSequence(
    notes: (string | PianoNote)[],
    delayBetween: number = 100
  ): Promise<PlaybackResult[]> {
    const results: PlaybackResult[] = [];

    for (const note of notes) {
      const noteName = typeof note === 'string' ? note : note.note;
      const result = await this.playNote(noteName);
      results.push(result);

      if (delayBetween > 0) {
        await this.delay(delayBetween);
      }
    }

    return results;
  }

  /**
   * Stop current playback
   */
  async stop(): Promise<void> {
    if (this.currentSound) {
      try {
        await this.currentSound.stopAsync();
        await this.currentSound.unloadAsync();
      } catch {
        // Ignore errors during cleanup
      }
      this.currentSound = null;
    }
    this.isPlaying = false;
  }

  /**
   * Set volume (0-1)
   */
  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.currentSound) {
      this.currentSound.setVolumeAsync(this.volume).catch(() => {});
    }
  }

  /**
   * Get current volume
   */
  getVolume(): number {
    return this.volume;
  }

  /**
   * Check if currently playing
   */
  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  /**
   * Helper delay function
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Singleton instance for convenience
let sharedPlayer: PianoPlayer | null = null;

/**
 * Get shared PianoPlayer instance
 */
export function getSharedPianoPlayer(): PianoPlayer {
  if (!sharedPlayer) {
    sharedPlayer = new PianoPlayer();
  }
  return sharedPlayer;
}

/**
 * Create PianoNote from note name
 */
export function createPianoNote(note: string): PianoNote {
  const midi = noteNameToMidi(note);
  const frequency = midiToFrequency(midi);
  return { note, frequency, midi };
}
