/**
 * ExerciseSequencer Unit Tests
 *
 * Tests for the exercise flow state machine.
 * Focus areas:
 * - State transitions (countdown -> playing_reference -> listening -> evaluating -> feedback)
 * - Callback invocations
 * - Note sequencing
 * - Edge cases (stop during exercise, empty exercises)
 */

import {
  ExerciseSequencer,
  SequencerCallbacks,
  SequencerConfig,
} from '../ExerciseSequencer';
import { Exercise, ExerciseNote, ExerciseState, NoteEvaluation } from '../../types';

// Mock exercise data
const createMockNote = (overrides: Partial<ExerciseNote> = {}): ExerciseNote => ({
  note: 'C4',
  frequency: 261.63,
  duration: 1, // 1 second
  midi: 60,
  ...overrides,
});

const createMockExercise = (overrides: Partial<Exercise> = {}): Exercise => ({
  id: 'test-exercise',
  name: 'Test Exercise',
  description: 'A test exercise',
  difficulty: 'beginner',
  notes: [createMockNote()],
  ...overrides,
});

const createMockEvaluation = (overrides: Partial<NoteEvaluation> = {}): NoteEvaluation => ({
  targetNote: 'C4',
  targetFrequency: 261.63,
  actualFrequency: 262,
  accuracy: 95,
  centsOff: 3,
  rating: 'excellent',
  ...overrides,
});

// Helper to flush promises and advance timers
const flushPromisesAndTimers = async (ms: number = 0) => {
  if (ms > 0) {
    jest.advanceTimersByTime(ms);
  }
  await Promise.resolve();
  await Promise.resolve();
};

describe('ExerciseSequencer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('constructor', () => {
    it('initializes with default config', () => {
      const sequencer = new ExerciseSequencer();
      expect(sequencer.getState()).toBe('idle');
      expect(sequencer.getIsRunning()).toBe(false);
      expect(sequencer.getCurrentNote()).toBeNull();
    });

    it('accepts custom callbacks', () => {
      const callbacks: SequencerCallbacks = {
        onStateChange: jest.fn(),
        onNoteChange: jest.fn(),
      };
      const sequencer = new ExerciseSequencer(callbacks);
      expect(sequencer.getState()).toBe('idle');
    });

    it('accepts custom config', () => {
      const config: SequencerConfig = {
        countdownSeconds: 5,
        playReferenceTone: false,
      };
      const sequencer = new ExerciseSequencer({}, config);
      expect(sequencer.getState()).toBe('idle');
    });
  });

  describe('start()', () => {
    it('transitions to countdown state', async () => {
      const onStateChange = jest.fn();
      const sequencer = new ExerciseSequencer({ onStateChange });
      const exercise = createMockExercise();

      // Don't await - just start it
      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Should enter countdown immediately
      expect(onStateChange).toHaveBeenCalledWith('countdown');
      expect(sequencer.getState()).toBe('countdown');
      expect(sequencer.getIsRunning()).toBe(true);

      // Cleanup
      await sequencer.stop();
    });

    it('emits countdown callbacks', async () => {
      const onCountdown = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onCountdown },
        { countdownSeconds: 3 }
      );
      const exercise = createMockExercise();

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Countdown: 3
      expect(onCountdown).toHaveBeenCalledWith(3);

      await flushPromisesAndTimers(1000);
      expect(onCountdown).toHaveBeenCalledWith(2);

      await flushPromisesAndTimers(1000);
      expect(onCountdown).toHaveBeenCalledWith(1);

      // Cleanup
      await sequencer.stop();
    });

    it('transitions to playing_reference after countdown', async () => {
      const stateChanges: ExerciseState[] = [];
      const onStateChange = (state: ExerciseState) => stateChanges.push(state);

      const sequencer = new ExerciseSequencer(
        { onStateChange },
        { countdownSeconds: 1, playReferenceTone: true }
      );

      const exercise = createMockExercise();

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Complete countdown
      await flushPromisesAndTimers(1000);

      expect(stateChanges).toContain('countdown');
      expect(stateChanges).toContain('playing_reference');

      await sequencer.stop();
    });

    it('transitions to listening after reference', async () => {
      const stateChanges: ExerciseState[] = [];
      const onStateChange = (state: ExerciseState) => stateChanges.push(state);

      const sequencer = new ExerciseSequencer(
        { onStateChange },
        { countdownSeconds: 1, playReferenceTone: true }
      );

      const exercise = createMockExercise({
        notes: [createMockNote({ duration: 1 })],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Complete countdown
      await flushPromisesAndTimers(1000);

      // Complete reference playback
      await flushPromisesAndTimers(500);

      expect(stateChanges).toContain('listening');

      await sequencer.stop();
    });
  });

  describe('stop()', () => {
    it('transitions to idle state', async () => {
      const sequencer = new ExerciseSequencer();
      const exercise = createMockExercise();

      sequencer.start(exercise);
      await flushPromisesAndTimers();
      expect(sequencer.getIsRunning()).toBe(true);

      await sequencer.stop();

      expect(sequencer.getState()).toBe('idle');
      expect(sequencer.getIsRunning()).toBe(false);
      expect(sequencer.getCurrentNote()).toBeNull();
    });

    it('clears timers when stopped', async () => {
      const onStateChange = jest.fn();
      const sequencer = new ExerciseSequencer({ onStateChange });
      const exercise = createMockExercise();

      sequencer.start(exercise);
      await flushPromisesAndTimers(500);

      await sequencer.stop();
      onStateChange.mockClear();

      // Advancing timers should not cause any state changes
      await flushPromisesAndTimers(10000);
      expect(onStateChange).not.toHaveBeenCalled();
    });

    it('clears pending evaluation state', async () => {
      const sequencer = new ExerciseSequencer();
      const exercise = createMockExercise();

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Pre-submit an evaluation
      sequencer.submitEvaluation(createMockEvaluation());

      await sequencer.stop();

      // State should be completely reset
      expect(sequencer.getEvaluations()).toEqual([]);
    });
  });

  describe('submitEvaluation()', () => {
    it('stores evaluation when in evaluating state', async () => {
      const onNoteComplete = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onNoteComplete },
        { countdownSeconds: 0, playReferenceTone: false, feedbackDisplayMs: 100, transitionDelayMs: 100 }
      );

      const exercise = createMockExercise({
        notes: [createMockNote({ duration: 0.1 })],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Wait for listening phase to complete
      await flushPromisesAndTimers(100);

      // Now in evaluating state
      expect(sequencer.getState()).toBe('evaluating');

      // Submit evaluation
      const evaluation = createMockEvaluation();
      sequencer.submitEvaluation(evaluation);
      await flushPromisesAndTimers(100);

      expect(onNoteComplete).toHaveBeenCalledWith(evaluation, 0);

      await sequencer.stop();
    });

    it('queues evaluation if submitted before evaluating state', async () => {
      const sequencer = new ExerciseSequencer(
        {},
        { countdownSeconds: 1, playReferenceTone: false }
      );

      const exercise = createMockExercise({
        notes: [createMockNote({ duration: 0.5 })],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Submit evaluation during countdown (before needed)
      const evaluation = createMockEvaluation();
      sequencer.submitEvaluation(evaluation);

      // The evaluation should be queued
      expect(sequencer.getEvaluations()).toEqual([]);

      await sequencer.stop();
    });
  });

  describe('getCurrentNote()', () => {
    it('returns null when no exercise', () => {
      const sequencer = new ExerciseSequencer();
      expect(sequencer.getCurrentNote()).toBeNull();
    });

    it('returns current note during exercise', async () => {
      const sequencer = new ExerciseSequencer({}, { countdownSeconds: 0 });
      const note = createMockNote({ note: 'D4', frequency: 293.66 });
      const exercise = createMockExercise({ notes: [note] });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      const currentNote = sequencer.getCurrentNote();
      expect(currentNote).not.toBeNull();
      expect(currentNote?.note).toBe('D4');
      expect(currentNote?.frequency).toBe(293.66);

      await sequencer.stop();
    });
  });

  describe('getCurrentNoteIndex()', () => {
    it('returns 0 initially', () => {
      const sequencer = new ExerciseSequencer();
      expect(sequencer.getCurrentNoteIndex()).toBe(0);
    });

    it('returns 0 when exercise started', async () => {
      const sequencer = new ExerciseSequencer(
        {},
        { countdownSeconds: 0, playReferenceTone: false }
      );

      const exercise = createMockExercise({
        notes: [
          createMockNote({ note: 'C4', duration: 0.1 }),
          createMockNote({ note: 'D4', duration: 0.1 }),
        ],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      expect(sequencer.getCurrentNoteIndex()).toBe(0);

      await sequencer.stop();
    });
  });

  describe('getTotalNotes()', () => {
    it('returns 0 when no exercise', () => {
      const sequencer = new ExerciseSequencer();
      expect(sequencer.getTotalNotes()).toBe(0);
    });

    it('returns correct count for exercise', async () => {
      const sequencer = new ExerciseSequencer();
      const exercise = createMockExercise({
        notes: [
          createMockNote({ note: 'C4' }),
          createMockNote({ note: 'D4' }),
          createMockNote({ note: 'E4' }),
        ],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      expect(sequencer.getTotalNotes()).toBe(3);

      await sequencer.stop();
    });
  });

  describe('getEvaluations()', () => {
    it('returns empty array initially', () => {
      const sequencer = new ExerciseSequencer();
      expect(sequencer.getEvaluations()).toEqual([]);
    });

    it('returns copy of evaluations array', async () => {
      const sequencer = new ExerciseSequencer();
      sequencer.start(createMockExercise());
      await flushPromisesAndTimers();

      const evaluations = sequencer.getEvaluations();
      expect(Array.isArray(evaluations)).toBe(true);

      // Modifying returned array should not affect internal state
      evaluations.push(createMockEvaluation());
      expect(sequencer.getEvaluations()).toHaveLength(0);

      await sequencer.stop();
    });
  });

  describe('callbacks', () => {
    it('invokes onStateChange with correct state', async () => {
      const onStateChange = jest.fn();
      const sequencer = new ExerciseSequencer({ onStateChange });

      sequencer.start(createMockExercise());
      await flushPromisesAndTimers();

      expect(onStateChange).toHaveBeenCalledWith('countdown');

      await sequencer.stop();
      expect(onStateChange).toHaveBeenCalledWith('idle');
    });

    it('invokes onCountdown with decreasing numbers', async () => {
      const onCountdown = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onCountdown },
        { countdownSeconds: 3 }
      );

      sequencer.start(createMockExercise());
      await flushPromisesAndTimers();

      expect(onCountdown).toHaveBeenCalledWith(3);

      await flushPromisesAndTimers(1000);
      expect(onCountdown).toHaveBeenCalledWith(2);

      await flushPromisesAndTimers(1000);
      expect(onCountdown).toHaveBeenCalledWith(1);

      await sequencer.stop();
    });

    it('invokes onNoteChange when note starts', async () => {
      const onNoteChange = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onNoteChange },
        { countdownSeconds: 1 }
      );

      const notes = [
        createMockNote({ note: 'C4' }),
        createMockNote({ note: 'D4' }),
      ];
      const exercise = createMockExercise({ notes });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Complete countdown
      await flushPromisesAndTimers(1000);

      expect(onNoteChange).toHaveBeenCalledWith(notes[0], 0, 2);

      await sequencer.stop();
    });
  });

  describe('edge cases', () => {
    it('handles stop during countdown', async () => {
      const onNoteChange = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onNoteChange },
        { countdownSeconds: 3 }
      );

      sequencer.start(createMockExercise());
      await flushPromisesAndTimers(1000); // Partial countdown

      await sequencer.stop();

      // Note change should not have been called
      expect(onNoteChange).not.toHaveBeenCalled();
      expect(sequencer.getState()).toBe('idle');
    });

    it('handles start while already running', async () => {
      const sequencer = new ExerciseSequencer();
      const exercise1 = createMockExercise({ id: 'ex1' });
      const exercise2 = createMockExercise({ id: 'ex2' });

      sequencer.start(exercise1);
      await flushPromisesAndTimers();

      expect(sequencer.getIsRunning()).toBe(true);

      // Starting new exercise should stop the old one
      sequencer.start(exercise2);
      await flushPromisesAndTimers();

      expect(sequencer.getIsRunning()).toBe(true);

      await sequencer.stop();
    });

    it('skips reference tone when disabled', async () => {
      const stateChanges: ExerciseState[] = [];
      const onStateChange = (state: ExerciseState) => stateChanges.push(state);

      const sequencer = new ExerciseSequencer(
        { onStateChange },
        { countdownSeconds: 1, playReferenceTone: false }
      );

      sequencer.start(createMockExercise({
        notes: [createMockNote({ duration: 0.1 })],
      }));
      await flushPromisesAndTimers();

      // Complete countdown
      await flushPromisesAndTimers(1000);

      // Should go directly to listening, skipping playing_reference
      expect(stateChanges).toContain('listening');
      expect(stateChanges).not.toContain('playing_reference');

      await sequencer.stop();
    });
  });

  describe('config options', () => {
    it('uses default config when not provided', () => {
      const sequencer = new ExerciseSequencer();
      // Default values should be applied internally
      expect(sequencer.getState()).toBe('idle');
    });

    it('merges partial config with defaults', async () => {
      const onCountdown = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onCountdown },
        { countdownSeconds: 2 } // Only override countdown
      );

      sequencer.start(createMockExercise());
      await flushPromisesAndTimers();

      // Should use custom countdown
      expect(onCountdown).toHaveBeenCalledWith(2);

      await flushPromisesAndTimers(1000);
      expect(onCountdown).toHaveBeenCalledWith(1);

      // Only 2 countdown calls
      expect(onCountdown).toHaveBeenCalledTimes(2);

      await sequencer.stop();
    });
  });

  describe('complete exercise flow', () => {
    it('completes exercise after all notes are evaluated', async () => {
      const onExerciseComplete = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onExerciseComplete },
        { countdownSeconds: 0, playReferenceTone: false, feedbackDisplayMs: 100, transitionDelayMs: 100 }
      );

      const exercise = createMockExercise({
        notes: [createMockNote({ duration: 0.1 })],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Wait for listening to complete
      await flushPromisesAndTimers(100);

      // Submit evaluation
      sequencer.submitEvaluation(createMockEvaluation());
      await flushPromisesAndTimers(100);

      // Wait for feedback and transition
      await flushPromisesAndTimers(100); // feedback
      await flushPromisesAndTimers(100); // transition
      await flushPromisesAndTimers(100); // complete

      expect(onExerciseComplete).toHaveBeenCalled();
      expect(sequencer.getState()).toBe('complete');
      expect(sequencer.getIsRunning()).toBe(false);
    });

    it('handles empty exercise with no notes', async () => {
      const onExerciseComplete = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onExerciseComplete },
        { countdownSeconds: 0 }
      );

      const exercise = createMockExercise({ notes: [] });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Should complete immediately
      await flushPromisesAndTimers(100);

      expect(onExerciseComplete).toHaveBeenCalledWith([]);
      expect(sequencer.getState()).toBe('complete');
    });

    it('handles evaluation timeout with default poor rating', async () => {
      const onNoteComplete = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onNoteComplete },
        { countdownSeconds: 0, playReferenceTone: false, feedbackDisplayMs: 100, transitionDelayMs: 100 }
      );

      const exercise = createMockExercise({
        notes: [createMockNote({ note: 'C4', frequency: 261.63, duration: 0.1 })],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Wait for listening to complete
      await flushPromisesAndTimers(100);

      // Don't submit evaluation - wait for timeout
      await flushPromisesAndTimers(5000);
      await flushPromisesAndTimers(100);

      expect(onNoteComplete).toHaveBeenCalled();
      const evaluation = onNoteComplete.mock.calls[0][0];
      expect(evaluation.accuracy).toBe(0);
      expect(evaluation.rating).toBe('poor');
      expect(evaluation.targetNote).toBe('C4');
      expect(evaluation.targetFrequency).toBe(261.63);

      await sequencer.stop();
    });

    it('uses pending evaluation if submitted early', async () => {
      const onNoteComplete = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onNoteComplete },
        { countdownSeconds: 0, playReferenceTone: false, feedbackDisplayMs: 100, transitionDelayMs: 100 }
      );

      const exercise = createMockExercise({
        notes: [createMockNote({ duration: 0.5 })],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Submit evaluation during listening (before evaluating state)
      const earlyEvaluation = createMockEvaluation({ accuracy: 95, rating: 'excellent' });
      sequencer.submitEvaluation(earlyEvaluation);

      // Wait for listening to complete and enter evaluating
      await flushPromisesAndTimers(500);
      await flushPromisesAndTimers(100);

      // Should use the early-submitted evaluation
      expect(onNoteComplete).toHaveBeenCalledWith(earlyEvaluation, 0);

      await sequencer.stop();
    });

    it('completes multi-note exercise', async () => {
      const onNoteComplete = jest.fn();
      const onExerciseComplete = jest.fn();
      const sequencer = new ExerciseSequencer(
        { onNoteComplete, onExerciseComplete },
        { countdownSeconds: 0, playReferenceTone: false, feedbackDisplayMs: 100, transitionDelayMs: 100 }
      );

      const exercise = createMockExercise({
        notes: [
          createMockNote({ note: 'C4', duration: 0.1 }),
          createMockNote({ note: 'D4', duration: 0.1 }),
        ],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // First note
      await flushPromisesAndTimers(100); // listening
      sequencer.submitEvaluation(createMockEvaluation({ targetNote: 'C4' }));
      await flushPromisesAndTimers(100); // evaluation processed
      await flushPromisesAndTimers(100); // feedback
      await flushPromisesAndTimers(100); // transition

      // Second note
      await flushPromisesAndTimers(100); // listening
      sequencer.submitEvaluation(createMockEvaluation({ targetNote: 'D4' }));
      await flushPromisesAndTimers(100); // evaluation processed
      await flushPromisesAndTimers(100); // feedback
      await flushPromisesAndTimers(100); // transition/complete

      expect(onNoteComplete).toHaveBeenCalledTimes(2);
      expect(onExerciseComplete).toHaveBeenCalled();

      const evaluations = onExerciseComplete.mock.calls[0][0];
      expect(evaluations).toHaveLength(2);
    });

    it('stops cleanly during feedback display', async () => {
      const sequencer = new ExerciseSequencer(
        {},
        { countdownSeconds: 0, playReferenceTone: false, feedbackDisplayMs: 1000, transitionDelayMs: 100 }
      );

      const exercise = createMockExercise({
        notes: [createMockNote({ duration: 0.1 })],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Complete listening and evaluation
      await flushPromisesAndTimers(100);
      sequencer.submitEvaluation(createMockEvaluation());
      await flushPromisesAndTimers(100);

      // Should be in feedback state
      expect(sequencer.getState()).toBe('showing_feedback');

      // Stop during feedback
      await sequencer.stop();

      expect(sequencer.getState()).toBe('idle');
      expect(sequencer.getIsRunning()).toBe(false);
    });

    it('stops cleanly during transition', async () => {
      const sequencer = new ExerciseSequencer(
        {},
        { countdownSeconds: 0, playReferenceTone: false, feedbackDisplayMs: 100, transitionDelayMs: 1000 }
      );

      const exercise = createMockExercise({
        notes: [
          createMockNote({ duration: 0.1 }),
          createMockNote({ duration: 0.1 }),
        ],
      });

      sequencer.start(exercise);
      await flushPromisesAndTimers();

      // Complete first note
      await flushPromisesAndTimers(100);
      sequencer.submitEvaluation(createMockEvaluation());
      await flushPromisesAndTimers(100);
      await flushPromisesAndTimers(100); // feedback

      // Should be in transitioning state
      expect(sequencer.getState()).toBe('transitioning');

      // Stop during transition
      await sequencer.stop();

      expect(sequencer.getState()).toBe('idle');
    });
  });

  describe('state machine integrity', () => {
    it('maintains consistent state through transitions', async () => {
      const sequencer = new ExerciseSequencer(
        {},
        { countdownSeconds: 1, playReferenceTone: true }
      );

      sequencer.start(createMockExercise());
      await flushPromisesAndTimers();

      expect(sequencer.getState()).toBe('countdown');
      expect(sequencer.getIsRunning()).toBe(true);

      await flushPromisesAndTimers(1000);
      expect(sequencer.getState()).toBe('playing_reference');
      expect(sequencer.getIsRunning()).toBe(true);

      await flushPromisesAndTimers(500);
      expect(sequencer.getState()).toBe('listening');
      expect(sequencer.getIsRunning()).toBe(true);

      await sequencer.stop();
      expect(sequencer.getState()).toBe('idle');
      expect(sequencer.getIsRunning()).toBe(false);
    });

    it('getState always returns valid ExerciseState', async () => {
      const validStates: ExerciseState[] = [
        'idle',
        'countdown',
        'playing_reference',
        'listening',
        'evaluating',
        'showing_feedback',
        'transitioning',
        'complete',
      ];

      const sequencer = new ExerciseSequencer();

      expect(validStates).toContain(sequencer.getState());

      sequencer.start(createMockExercise());
      await flushPromisesAndTimers();

      expect(validStates).toContain(sequencer.getState());

      await sequencer.stop();
      expect(validStates).toContain(sequencer.getState());
    });
  });
});
