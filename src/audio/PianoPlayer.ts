/**
 * PianoPlayer - Real Piano Note Playback
 *
 * Plays piano reference tones using preloaded audio samples.
 * Uses expo-av with onPlaybackStatusUpdate for reliable completion detection.
 *
 * CRITICAL: Uses proper playback status callbacks instead of setTimeout.
 * This ensures accurate timing for exercise sequences.
 */

import { Audio, AVPlaybackStatus } from 'expo-av';
import { PlaybackResult, PianoNote } from '../types';
import { noteNameToMidi, midiToFrequency, midiToNoteName } from '../core/pitch';
import { pianoSamples, PIANO_SAMPLE_RANGE, hasPianoSample } from '../utils/pianoSamples';

export interface PianoPlayerOptions {
  volume?: number;
}

const DEFAULT_OPTIONS: PianoPlayerOptions = {
  volume: 0.8,
};

/**
 * PianoPlayer class for playing reference tones
 *
 * Uses real piano samples for authentic sound.
 * Properly handles playback completion via status callbacks.
 */
export class PianoPlayer {
  private volume: number;
  private currentSound: Audio.Sound | null = null;
  private isPlaying = false;
  private loadedSounds: Map<string, Audio.Sound> = new Map();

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
    // Stop any currently playing sound
    await this.stop();

    // Check if we have a sample for this note
    if (!hasPianoSample(note)) {
      // Try to find the nearest available sample
      const nearestNote = this.findNearestSample(note);
      if (nearestNote) {
        return this.playSample(nearestNote);
      }
      return {
        success: false,
        duration: 0,
        error: `No piano sample available for note: ${note}`,
      };
    }

    return this.playSample(note);
  }

  /**
   * Play a piano note by MIDI number
   *
   * @param midi - MIDI note number (60 = C4)
   * @returns Promise that resolves when playback completes
   */
  async playMidi(midi: number): Promise<PlaybackResult> {
    const note = midiToNoteName(midi);
    return this.playNote(note);
  }

  /**
   * Play a tone at a specific frequency
   *
   * Finds the nearest piano sample to the given frequency.
   *
   * @param frequency - Frequency in Hz
   * @returns Promise that resolves when playback completes
   */
  async playFrequency(frequency: number): Promise<PlaybackResult> {
    // Convert frequency to MIDI and then to note name
    const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
    return this.playMidi(midi);
  }

  /**
   * Play a piano sample by note name
   *
   * Uses onPlaybackStatusUpdate for proper completion detection.
   */
  private async playSample(note: string): Promise<PlaybackResult> {
    const sampleAsset = pianoSamples[note];
    if (!sampleAsset) {
      return {
        success: false,
        duration: 0,
        error: `Sample not found for note: ${note}`,
      };
    }

    try {
      // Create and load the sound
      const { sound } = await Audio.Sound.createAsync(sampleAsset, {
        volume: this.volume,
        shouldPlay: false,
      });

      this.currentSound = sound;
      this.isPlaying = true;

      return new Promise((resolve) => {
        let duration = 0;

        sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
          if (!status.isLoaded) {
            // Handle unloaded state (error or unloading)
            if ('error' in status && status.error) {
              this.cleanup(sound);
              resolve({ success: false, duration: 0, error: status.error });
            }
            return;
          }

          // Track position for duration
          duration = status.positionMillis;

          // Check for completion
          if (status.didJustFinish) {
            this.cleanup(sound);
            resolve({ success: true, duration });
          }
        });

        // Start playback
        sound.playAsync().catch((error) => {
          this.cleanup(sound);
          resolve({ success: false, duration: 0, error: String(error) });
        });
      });
    } catch (error) {
      this.isPlaying = false;
      return {
        success: false,
        duration: 0,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * Find the nearest available sample for a note outside our range
   */
  private findNearestSample(note: string): string | null {
    const midi = noteNameToMidi(note);

    // Clamp to available range
    if (midi < PIANO_SAMPLE_RANGE.lowestMidi) {
      // Transpose up to the available range
      const octavesUp = Math.ceil(
        (PIANO_SAMPLE_RANGE.lowestMidi - midi) / 12
      );
      const transposedMidi = midi + octavesUp * 12;
      const transposedNote = midiToNoteName(transposedMidi);
      if (hasPianoSample(transposedNote)) {
        return transposedNote;
      }
    } else if (midi > PIANO_SAMPLE_RANGE.highestMidi) {
      // Transpose down to the available range
      const octavesDown = Math.ceil(
        (midi - PIANO_SAMPLE_RANGE.highestMidi) / 12
      );
      const transposedMidi = midi - octavesDown * 12;
      const transposedNote = midiToNoteName(transposedMidi);
      if (hasPianoSample(transposedNote)) {
        return transposedNote;
      }
    }

    return null;
  }

  /**
   * Clean up a sound instance
   */
  private cleanup(sound: Audio.Sound): void {
    sound.setOnPlaybackStatusUpdate(null);
    sound.unloadAsync().catch(() => {});
    if (this.currentSound === sound) {
      this.currentSound = null;
      this.isPlaying = false;
    }
  }

  /**
   * Play multiple notes in sequence
   *
   * @param notes - Array of note names or PianoNote objects
   * @param delayBetween - Milliseconds to wait between notes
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
   * Clean up all resources
   */
  async dispose(): Promise<void> {
    await this.stop();
    // Clear any cached sounds
    for (const sound of this.loadedSounds.values()) {
      await sound.unloadAsync().catch(() => {});
    }
    this.loadedSounds.clear();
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
