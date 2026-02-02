/**
 * Range Check Engine
 *
 * Simple, natural vocal range detection - like a real vocal coach would do it.
 * Just two prompts:
 * 1. "Sing your lowest comfortable note"
 * 2. "Sing your highest comfortable note"
 *
 * Ported from PitchPerfect v1 with minimal changes.
 */

import { frequencyToNoteName } from '../core/pitch';

/**
 * State machine for range check flow
 */
export type RangeCheckState =
  | 'idle'
  | 'intro' // Voice: "Let's find your range"
  | 'prompt_low' // Voice: "Sing your lowest note"
  | 'countdown_low' // 3..2..1 countdown before listening
  | 'listening_low' // Record for 4 seconds
  | 'prompt_high' // Voice: "Now sing your highest note"
  | 'countdown_high' // 3..2..1 countdown before listening
  | 'listening_high' // Record for 4 seconds
  | 'complete'; // Voice: "Your range is X to Y"

/**
 * Detected note with frequency
 */
export interface DetectedNote {
  note: string;
  frequency: number;
}

/**
 * Range check result
 */
export interface RangeCheckResult {
  lowest: DetectedNote;
  highest: DetectedNote;
  octaves: number;
}

/**
 * Callbacks for UI integration
 */
export interface RangeCheckCallbacks {
  onStateChange?: (state: RangeCheckState) => void;
  onCurrentPitch?: (note: string | null, frequency: number) => void;
  onCountdownUpdate?: (count: number | null) => void;
  onListeningCountdown?: (secondsRemaining: number) => void;
  onLowNoteDetected?: (note: DetectedNote) => void;
  onHighNoteDetected?: (note: DetectedNote) => void;
  onComplete?: (result: RangeCheckResult) => void;
  onError?: (error: string) => void;
  onSpeakRequest?: (text: string) => void;
}

// Memory bounds
const MAX_PITCH_SAMPLES = 300; // ~5 seconds at 60Hz

/**
 * Calculate octave span between two frequencies
 */
function calculateOctaves(lowFreq: number, highFreq: number): number {
  if (lowFreq <= 0 || highFreq <= 0) return 0;
  return Math.log2(highFreq / lowFreq);
}

export class RangeCheckEngine {
  private state: RangeCheckState = 'idle';
  private callbacks: RangeCheckCallbacks = {};
  private isRunning: boolean = false;

  // Pitch collection
  private pitchSamples: number[] = [];
  private listeningDuration: number = 4; // seconds

  // Results
  private lowestNote: DetectedNote | null = null;
  private highestNote: DetectedNote | null = null;

  // Timers
  private listeningTimeout: NodeJS.Timeout | null = null;
  private countdownInterval: NodeJS.Timeout | null = null;

  constructor(callbacks: RangeCheckCallbacks = {}) {
    this.callbacks = callbacks;
  }

  /**
   * Start the range check flow
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.lowestNote = null;
    this.highestNote = null;

    // Start with intro
    await this.runIntro();
  }

  /**
   * Stop the range check
   */
  async stop(): Promise<void> {
    this.isRunning = false;

    if (this.listeningTimeout) {
      clearTimeout(this.listeningTimeout);
      this.listeningTimeout = null;
    }

    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }

    this.setState('idle');
  }

  /**
   * Record a pitch sample from the pitch detector
   * Call this continuously while listening
   */
  recordPitch(frequency: number, confidence: number): void {
    // Only collect during listening phases
    if (this.state !== 'listening_low' && this.state !== 'listening_high') {
      return;
    }

    // Require minimum confidence
    if (confidence < 0.5) {
      return;
    }

    // Validate frequency is in vocal range
    if (frequency < 60 || frequency > 2000) {
      return;
    }

    // Add to samples with rolling window
    if (this.pitchSamples.length >= MAX_PITCH_SAMPLES) {
      this.pitchSamples.shift();
    }
    this.pitchSamples.push(frequency);

    // Report current pitch to UI
    const note = frequencyToNoteName(frequency);
    this.callbacks.onCurrentPitch?.(note, frequency);
  }

  /**
   * Get current state
   */
  getState(): RangeCheckState {
    return this.state;
  }

  /**
   * Check if running
   */
  isActive(): boolean {
    return this.isRunning;
  }

  // ========================================
  // Private flow methods
  // ========================================

  private async runIntro(): Promise<void> {
    if (!this.isRunning) return;

    this.setState('intro');
    this.callbacks.onSpeakRequest?.("Let's find your vocal range!");
    await this.delay(2500);

    await this.runPromptLow();
  }

  private async runPromptLow(): Promise<void> {
    if (!this.isRunning) return;

    this.setState('prompt_low');
    this.callbacks.onSpeakRequest?.(
      'Sing the lowest note you can comfortably hold.'
    );
    await this.delay(3000);

    await this.runCountdown('countdown_low');
    await this.listenForLowNote();
  }

  private async runPromptHigh(): Promise<void> {
    if (!this.isRunning) return;

    this.setState('prompt_high');
    this.callbacks.onSpeakRequest?.(
      'Now sing the highest note you can comfortably hold.'
    );
    await this.delay(3000);

    await this.runCountdown('countdown_high');
    await this.listenForHighNote();
  }

  private async runCountdown(
    state: 'countdown_low' | 'countdown_high'
  ): Promise<void> {
    if (!this.isRunning) return;

    this.setState(state);

    for (let i = 3; i >= 1; i--) {
      if (!this.isRunning) return;
      this.callbacks.onCountdownUpdate?.(i);
      await this.delay(1000);
    }

    this.callbacks.onCountdownUpdate?.(null);
  }

  private async listenForLowNote(): Promise<void> {
    if (!this.isRunning) return;

    this.setState('listening_low');
    this.pitchSamples = [];

    let remaining = this.listeningDuration;
    this.callbacks.onListeningCountdown?.(remaining);

    this.countdownInterval = setInterval(() => {
      remaining--;
      this.callbacks.onListeningCountdown?.(remaining);
      if (remaining <= 0 && this.countdownInterval) {
        clearInterval(this.countdownInterval);
        this.countdownInterval = null;
      }
    }, 1000);

    await this.delay(this.listeningDuration * 1000);

    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
    this.callbacks.onListeningCountdown?.(0);

    this.lowestNote = this.extractLowestStablePitch();

    if (this.lowestNote) {
      this.callbacks.onLowNoteDetected?.(this.lowestNote);
      this.callbacks.onSpeakRequest?.(`Got it! ${this.lowestNote.note}`);
      await this.delay(1500);
      await this.runPromptHigh();
    } else {
      this.callbacks.onError?.("Couldn't detect your voice. Let's try again.");
      this.callbacks.onSpeakRequest?.(
        "I couldn't hear you. Let's try again."
      );
      await this.delay(2000);
      await this.runPromptLow();
    }
  }

  private async listenForHighNote(): Promise<void> {
    if (!this.isRunning) return;

    this.setState('listening_high');
    this.pitchSamples = [];

    let remaining = this.listeningDuration;
    this.callbacks.onListeningCountdown?.(remaining);

    this.countdownInterval = setInterval(() => {
      remaining--;
      this.callbacks.onListeningCountdown?.(remaining);
      if (remaining <= 0 && this.countdownInterval) {
        clearInterval(this.countdownInterval);
        this.countdownInterval = null;
      }
    }, 1000);

    await this.delay(this.listeningDuration * 1000);

    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
    this.callbacks.onListeningCountdown?.(0);

    this.highestNote = this.extractHighestStablePitch();

    if (this.highestNote) {
      this.callbacks.onHighNoteDetected?.(this.highestNote);
      await this.completeRangeCheck();
    } else {
      this.callbacks.onError?.("Couldn't detect your voice. Let's try again.");
      this.callbacks.onSpeakRequest?.(
        "I couldn't hear you. Let's try again."
      );
      await this.delay(2000);
      await this.runPromptHigh();
    }
  }

  private async completeRangeCheck(): Promise<void> {
    if (!this.isRunning || !this.lowestNote || !this.highestNote) return;

    this.setState('complete');

    const octaves = calculateOctaves(
      this.lowestNote.frequency,
      this.highestNote.frequency
    );
    const octavesRounded = Math.round(octaves * 10) / 10;

    const result: RangeCheckResult = {
      lowest: this.lowestNote,
      highest: this.highestNote,
      octaves: octavesRounded,
    };

    const octaveText =
      octavesRounded === 1 ? '1 octave' : `${octavesRounded} octaves`;
    this.callbacks.onSpeakRequest?.(
      `Your range is ${this.lowestNote.note} to ${this.highestNote.note}. That's about ${octaveText}!`
    );

    this.callbacks.onComplete?.(result);
    this.isRunning = false;
  }

  private extractLowestStablePitch(): DetectedNote | null {
    if (this.pitchSamples.length < 10) {
      return null;
    }

    const sorted = [...this.pitchSamples].sort((a, b) => a - b);
    const lowCount = Math.max(5, Math.floor(sorted.length * 0.1));
    const lowSamples = sorted.slice(0, lowCount);
    const medianIndex = Math.floor(lowSamples.length / 2);
    const medianFreq = lowSamples[medianIndex];

    const note = frequencyToNoteName(medianFreq);
    return { note, frequency: medianFreq };
  }

  private extractHighestStablePitch(): DetectedNote | null {
    if (this.pitchSamples.length < 10) {
      return null;
    }

    const sorted = [...this.pitchSamples].sort((a, b) => b - a);
    const highCount = Math.max(5, Math.floor(sorted.length * 0.1));
    const highSamples = sorted.slice(0, highCount);
    const medianIndex = Math.floor(highSamples.length / 2);
    const medianFreq = highSamples[medianIndex];

    const note = frequencyToNoteName(medianFreq);
    return { note, frequency: medianFreq };
  }

  private setState(state: RangeCheckState): void {
    this.state = state;
    this.callbacks.onStateChange?.(state);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.listeningTimeout = setTimeout(resolve, ms);
    });
  }
}
