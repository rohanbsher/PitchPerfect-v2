/**
 * BreathingEngine - Breathing Exercise Control
 *
 * Focused module (~120 lines) for breathing exercises.
 * Extracted from the monolithic ExerciseEngine.
 */

import { BreathingExercise, BreathingPhase, BreathingState } from '../types';

export interface BreathingCallbacks {
  onStateChange?: (state: BreathingState) => void;
  onPhaseChange?: (phase: BreathingPhase, phaseIndex: number) => void;
  onProgress?: (progress: number, timeRemaining: number) => void;
  onCycleComplete?: (cycleNumber: number, totalCycles: number) => void;
  onComplete?: () => void;
}

export interface BreathingProgress {
  currentPhase: BreathingPhase | null;
  phaseIndex: number;
  cycleNumber: number;
  totalCycles: number;
  phaseProgress: number; // 0-1
  phaseTimeRemaining: number; // seconds
}

/**
 * BreathingEngine class for managing breathing exercises
 */
export class BreathingEngine {
  private exercise: BreathingExercise | null = null;
  private callbacks: BreathingCallbacks;
  private state: BreathingState = 'idle';
  private isRunning = false;

  // Progress tracking
  private currentCycle = 0;
  private currentPhaseIndex = 0;
  private phaseStartTime = 0;

  // Timers
  private phaseTimer: NodeJS.Timeout | null = null;
  private progressTimer: NodeJS.Timeout | null = null;

  constructor(callbacks: BreathingCallbacks = {}) {
    this.callbacks = callbacks;
  }

  /**
   * Start a breathing exercise
   */
  async start(exercise: BreathingExercise): Promise<void> {
    if (this.isRunning) {
      await this.stop();
    }

    this.exercise = exercise;
    this.currentCycle = 0;
    this.currentPhaseIndex = 0;
    this.isRunning = true;

    this.setState('countdown');

    // Brief countdown before starting
    await this.delay(3000);

    if (this.isRunning) {
      await this.runNextPhase();
    }
  }

  /**
   * Stop the exercise
   */
  async stop(): Promise<void> {
    this.isRunning = false;
    this.clearTimers();
    this.setState('idle');
    this.exercise = null;
  }

  /**
   * Pause the exercise
   */
  pause(): void {
    this.clearTimers();
    // State remains but timers are cleared
  }

  /**
   * Resume the exercise
   */
  resume(): void {
    if (this.exercise && !this.isRunning) {
      this.isRunning = true;
      this.runNextPhase();
    }
  }

  /**
   * Get current progress
   */
  getProgress(): BreathingProgress {
    const phase = this.getCurrentPhase();
    const elapsed = phase ? (Date.now() - this.phaseStartTime) / 1000 : 0;
    const duration = phase?.duration ?? 0;

    return {
      currentPhase: phase,
      phaseIndex: this.currentPhaseIndex,
      cycleNumber: this.currentCycle,
      totalCycles: this.exercise?.cycles ?? 0,
      phaseProgress: duration > 0 ? Math.min(elapsed / duration, 1) : 0,
      phaseTimeRemaining: Math.max(0, duration - elapsed),
    };
  }

  /**
   * Get current state
   */
  getState(): BreathingState {
    return this.state;
  }

  /**
   * Check if running
   */
  getIsRunning(): boolean {
    return this.isRunning;
  }

  // ========================================
  // Private methods
  // ========================================

  private getCurrentPhase(): BreathingPhase | null {
    if (!this.exercise) return null;
    return this.exercise.phases[this.currentPhaseIndex] ?? null;
  }

  private async runNextPhase(): Promise<void> {
    if (!this.isRunning || !this.exercise) return;

    const phase = this.getCurrentPhase();
    if (!phase) {
      // End of cycle
      this.currentCycle++;
      this.callbacks.onCycleComplete?.(this.currentCycle, this.exercise.cycles);

      if (this.currentCycle >= this.exercise.cycles) {
        // Exercise complete
        this.setState('complete');
        this.callbacks.onComplete?.();
        this.isRunning = false;
        return;
      }

      // Start next cycle
      this.currentPhaseIndex = 0;
      this.setState('cycle_complete');
      await this.delay(500);

      if (this.isRunning) {
        await this.runNextPhase();
      }
      return;
    }

    // Set state based on phase type
    this.setState(phase.type);
    this.callbacks.onPhaseChange?.(phase, this.currentPhaseIndex);

    // Start tracking progress
    this.phaseStartTime = Date.now();
    this.startProgressUpdates(phase.duration);

    // Wait for phase duration
    await this.delay(phase.duration * 1000);

    if (this.isRunning) {
      this.currentPhaseIndex++;
      await this.runNextPhase();
    }
  }

  private startProgressUpdates(duration: number): void {
    this.clearTimers();

    const updateInterval = 100; // 10fps updates
    let elapsed = 0;

    this.progressTimer = setInterval(() => {
      elapsed += updateInterval;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      const remaining = Math.max(0, duration - elapsed / 1000);
      this.callbacks.onProgress?.(progress, remaining);
    }, updateInterval);
  }

  private clearTimers(): void {
    if (this.phaseTimer) {
      clearTimeout(this.phaseTimer);
      this.phaseTimer = null;
    }
    if (this.progressTimer) {
      clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
  }

  private setState(state: BreathingState): void {
    this.state = state;
    this.callbacks.onStateChange?.(state);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.phaseTimer = setTimeout(resolve, ms);
    });
  }
}
