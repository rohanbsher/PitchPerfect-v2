/**
 * ExerciseSequencer - Exercise Flow Control
 *
 * Focused module (~180 lines) for managing exercise flow.
 * Extracted from the monolithic ExerciseEngine.
 *
 * Responsibilities:
 * - State machine for exercise flow
 * - Note sequencing
 * - Transition timing
 *
 * Does NOT handle:
 * - Pitch evaluation (use PitchEvaluator)
 * - Breathing exercises (use BreathingEngine)
 */

import { Exercise, ExerciseNote, ExerciseState, NoteEvaluation } from '../types';

export interface SequencerCallbacks {
  onStateChange?: (state: ExerciseState) => void;
  onNoteChange?: (note: ExerciseNote, index: number, total: number) => void;
  onCountdown?: (count: number) => void;
  onNoteComplete?: (evaluation: NoteEvaluation, noteIndex: number) => void;
  onExerciseComplete?: (evaluations: NoteEvaluation[]) => void;
}

export interface SequencerConfig {
  countdownSeconds?: number;
  playReferenceTone?: boolean;
  transitionDelayMs?: number;
  feedbackDisplayMs?: number;
}

const DEFAULT_CONFIG: Required<SequencerConfig> = {
  countdownSeconds: 3,
  playReferenceTone: true,
  transitionDelayMs: 500,
  feedbackDisplayMs: 1500,
};

/**
 * ExerciseSequencer class for managing exercise flow
 */
export class ExerciseSequencer {
  private exercise: Exercise | null = null;
  private callbacks: SequencerCallbacks;
  private config: Required<SequencerConfig>;
  private state: ExerciseState = 'idle';
  private isRunning = false;

  // Progress tracking
  private currentNoteIndex = 0;
  private evaluations: NoteEvaluation[] = [];

  // For external control
  private pendingEvaluation: NoteEvaluation | null = null;
  private evaluationResolver: ((evaluation: NoteEvaluation) => void) | null = null;

  // Timers
  private timers: NodeJS.Timeout[] = [];

  constructor(callbacks: SequencerCallbacks = {}, config: SequencerConfig = {}) {
    this.callbacks = callbacks;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Start an exercise
   */
  async start(exercise: Exercise): Promise<void> {
    if (this.isRunning) {
      await this.stop();
    }

    this.exercise = exercise;
    this.currentNoteIndex = 0;
    this.evaluations = [];
    this.isRunning = true;

    // Run countdown
    await this.runCountdown();

    // Start first note
    if (this.isRunning) {
      await this.runNextNote();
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
    this.pendingEvaluation = null;
    this.evaluationResolver = null;
  }

  /**
   * Submit evaluation for current note
   * Call this when pitch evaluation is complete
   */
  submitEvaluation(evaluation: NoteEvaluation): void {
    if (this.evaluationResolver) {
      this.evaluationResolver(evaluation);
      this.evaluationResolver = null;
    } else {
      this.pendingEvaluation = evaluation;
    }
  }

  /**
   * Get current note being practiced
   */
  getCurrentNote(): ExerciseNote | null {
    if (!this.exercise) return null;
    return this.exercise.notes[this.currentNoteIndex] ?? null;
  }

  /**
   * Get current note index
   */
  getCurrentNoteIndex(): number {
    return this.currentNoteIndex;
  }

  /**
   * Get total notes in exercise
   */
  getTotalNotes(): number {
    return this.exercise?.notes.length ?? 0;
  }

  /**
   * Get current state
   */
  getState(): ExerciseState {
    return this.state;
  }

  /**
   * Check if running
   */
  getIsRunning(): boolean {
    return this.isRunning;
  }

  /**
   * Get all evaluations so far
   */
  getEvaluations(): NoteEvaluation[] {
    return [...this.evaluations];
  }

  // ========================================
  // Private methods
  // ========================================

  private async runCountdown(): Promise<void> {
    this.setState('countdown');

    for (let i = this.config.countdownSeconds; i > 0; i--) {
      if (!this.isRunning) return;
      this.callbacks.onCountdown?.(i);
      await this.delay(1000);
    }
  }

  private async runNextNote(): Promise<void> {
    if (!this.isRunning || !this.exercise) return;

    const note = this.getCurrentNote();
    if (!note) {
      // Exercise complete
      await this.completeExercise();
      return;
    }

    // Notify of new note
    this.callbacks.onNoteChange?.(
      note,
      this.currentNoteIndex,
      this.exercise.notes.length
    );

    // Play reference tone (if enabled)
    if (this.config.playReferenceTone) {
      this.setState('playing_reference');
      // Note: actual playback is handled externally
      // Wait brief moment for tone to play
      await this.delay(500);
    }

    if (!this.isRunning) return;

    // Listening phase
    this.setState('listening');

    // Wait for note duration
    await this.delay(note.duration * 1000);

    if (!this.isRunning) return;

    // Evaluation phase
    this.setState('evaluating');

    // Wait for evaluation to be submitted
    const evaluation = await this.waitForEvaluation();

    if (!this.isRunning) return;

    // Store evaluation
    this.evaluations.push(evaluation);
    this.callbacks.onNoteComplete?.(evaluation, this.currentNoteIndex);

    // Show feedback
    this.setState('showing_feedback');
    await this.delay(this.config.feedbackDisplayMs);

    if (!this.isRunning) return;

    // Transition to next note
    this.setState('transitioning');
    await this.delay(this.config.transitionDelayMs);

    // Move to next note
    this.currentNoteIndex++;
    await this.runNextNote();
  }

  private async waitForEvaluation(): Promise<NoteEvaluation> {
    // Check if evaluation was already submitted
    if (this.pendingEvaluation) {
      const evaluation = this.pendingEvaluation;
      this.pendingEvaluation = null;
      return evaluation;
    }

    // Wait for evaluation to be submitted
    return new Promise((resolve) => {
      this.evaluationResolver = resolve;

      // Timeout after 5 seconds with default evaluation
      const timeout = setTimeout(() => {
        if (this.evaluationResolver) {
          const note = this.getCurrentNote();
          this.evaluationResolver({
            targetNote: note?.note ?? '',
            targetFrequency: note?.frequency ?? 0,
            actualFrequency: 0,
            accuracy: 0,
            centsOff: 0,
            rating: 'poor',
          });
          this.evaluationResolver = null;
        }
      }, 5000);

      this.timers.push(timeout);
    });
  }

  private async completeExercise(): Promise<void> {
    this.setState('complete');
    this.callbacks.onExerciseComplete?.(this.evaluations);
    this.isRunning = false;
  }

  private setState(state: ExerciseState): void {
    this.state = state;
    this.callbacks.onStateChange?.(state);
  }

  private clearTimers(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers = [];
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, ms);
      this.timers.push(timer);
    });
  }
}
