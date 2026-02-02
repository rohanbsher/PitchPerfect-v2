/**
 * BreathingEngine Unit Tests
 *
 * Tests for the breathing exercise flow control.
 * Focus areas:
 * - Phase transitions (inhale/hold/exhale)
 * - Cycle counting and completion
 * - Progress tracking
 * - Pause/resume functionality
 * - Callback invocations
 */

import {
  BreathingEngine,
  BreathingCallbacks,
  BreathingProgress,
} from '../BreathingEngine';
import { BreathingExercise, BreathingPhase, BreathingState } from '../../types';

// Mock exercise data
const createMockPhase = (overrides: Partial<BreathingPhase> = {}): BreathingPhase => ({
  type: 'inhale',
  duration: 1, // 1 second for fast tests
  ...overrides,
});

const createMockExercise = (
  overrides: Partial<BreathingExercise> = {}
): BreathingExercise => ({
  id: 'test-breathing',
  name: 'Test Breathing',
  description: 'A test breathing exercise',
  phases: [
    createMockPhase({ type: 'inhale', duration: 1 }),
    createMockPhase({ type: 'hold', duration: 1 }),
    createMockPhase({ type: 'exhale', duration: 1 }),
  ],
  cycles: 2,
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

describe('BreathingEngine', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('constructor', () => {
    it('initializes with idle state', () => {
      const engine = new BreathingEngine();
      expect(engine.getState()).toBe('idle');
      expect(engine.getIsRunning()).toBe(false);
    });

    it('accepts callbacks', () => {
      const callbacks: BreathingCallbacks = {
        onStateChange: jest.fn(),
        onPhaseChange: jest.fn(),
      };
      const engine = new BreathingEngine(callbacks);
      expect(engine.getState()).toBe('idle');
    });
  });

  describe('start()', () => {
    it('transitions to countdown state', async () => {
      const onStateChange = jest.fn();
      const engine = new BreathingEngine({ onStateChange });
      const exercise = createMockExercise();

      engine.start(exercise);
      await flushPromisesAndTimers();

      expect(onStateChange).toHaveBeenCalledWith('countdown');
      expect(engine.getState()).toBe('countdown');
      expect(engine.getIsRunning()).toBe(true);

      await engine.stop();
    });

    it('waits 3 seconds during countdown then starts first phase', async () => {
      const stateChanges: BreathingState[] = [];
      const onStateChange = (state: BreathingState) => stateChanges.push(state);
      const engine = new BreathingEngine({ onStateChange });
      const exercise = createMockExercise();

      engine.start(exercise);
      await flushPromisesAndTimers();

      // State should still be countdown
      expect(engine.getState()).toBe('countdown');

      // Advance 2 seconds - still countdown
      await flushPromisesAndTimers(2000);
      expect(engine.getState()).toBe('countdown');

      // Advance to 3 seconds - should start first phase
      await flushPromisesAndTimers(1000);
      expect(stateChanges).toContain('inhale');

      await engine.stop();
    });

    it('transitions through inhale -> hold -> exhale', async () => {
      const stateChanges: BreathingState[] = [];
      const onStateChange = (state: BreathingState) => stateChanges.push(state);

      const engine = new BreathingEngine({ onStateChange });
      const exercise = createMockExercise({
        phases: [
          createMockPhase({ type: 'inhale', duration: 1 }),
          createMockPhase({ type: 'hold', duration: 1 }),
          createMockPhase({ type: 'exhale', duration: 1 }),
        ],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers();

      // Countdown (3s)
      await flushPromisesAndTimers(3000);
      expect(stateChanges).toContain('inhale');

      // Inhale (1s)
      await flushPromisesAndTimers(1000);
      expect(stateChanges).toContain('hold');

      // Hold (1s)
      await flushPromisesAndTimers(1000);
      expect(stateChanges).toContain('exhale');

      await engine.stop();
    });

    it('completes exercise after all cycles', async () => {
      const onComplete = jest.fn();
      const engine = new BreathingEngine({ onComplete });
      const exercise = createMockExercise({
        phases: [createMockPhase({ type: 'inhale', duration: 1 })],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers();

      // Countdown
      await flushPromisesAndTimers(3000);
      // Phase - needs extra flush for async callback chain
      await flushPromisesAndTimers(1000);
      await flushPromisesAndTimers(100); // Allow cycle completion to process

      expect(onComplete).toHaveBeenCalled();
      expect(engine.getState()).toBe('complete');

      await engine.stop();
    });
  });

  describe('stop()', () => {
    it('transitions to idle state', async () => {
      const engine = new BreathingEngine();
      const exercise = createMockExercise();

      engine.start(exercise);
      await flushPromisesAndTimers(3500);

      await engine.stop();

      expect(engine.getState()).toBe('idle');
      expect(engine.getIsRunning()).toBe(false);
    });

    it('clears timers when stopped', async () => {
      const onStateChange = jest.fn();
      const engine = new BreathingEngine({ onStateChange });
      const exercise = createMockExercise();

      engine.start(exercise);
      await flushPromisesAndTimers(3500);

      await engine.stop();
      onStateChange.mockClear();

      // Advancing timers should not cause state changes
      await flushPromisesAndTimers(10000);
      expect(onStateChange).not.toHaveBeenCalled();
    });
  });

  describe('pause() and resume()', () => {
    it('pause clears timers', async () => {
      const onPhaseChange = jest.fn();
      const engine = new BreathingEngine({ onPhaseChange });
      const exercise = createMockExercise({
        phases: [
          createMockPhase({ type: 'inhale', duration: 2 }),
          createMockPhase({ type: 'exhale', duration: 2 }),
        ],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers(3000); // Enter inhale

      const callsBefore = onPhaseChange.mock.calls.length;
      engine.pause();

      // Paused - time passes but no new phase changes
      await flushPromisesAndTimers(5000);
      expect(onPhaseChange.mock.calls.length).toBe(callsBefore);

      await engine.stop();
    });

    it('resume does nothing if already running', async () => {
      const engine = new BreathingEngine();
      const exercise = createMockExercise();

      engine.start(exercise);
      await flushPromisesAndTimers(3000);

      const stateBeforeResume = engine.getState();
      const runningBefore = engine.getIsRunning();

      engine.resume(); // Should do nothing since already running

      expect(engine.getState()).toBe(stateBeforeResume);
      expect(engine.getIsRunning()).toBe(runningBefore);

      await engine.stop();
    });

    it('resume does nothing if no exercise', () => {
      const engine = new BreathingEngine();

      engine.resume();

      expect(engine.getState()).toBe('idle');
      expect(engine.getIsRunning()).toBe(false);
    });
  });

  describe('getProgress()', () => {
    it('returns default progress when no exercise', () => {
      const engine = new BreathingEngine();
      const progress = engine.getProgress();

      expect(progress.currentPhase).toBeNull();
      expect(progress.phaseIndex).toBe(0);
      expect(progress.cycleNumber).toBe(0);
      expect(progress.totalCycles).toBe(0);
    });

    it('returns correct cycle info during exercise', async () => {
      const engine = new BreathingEngine();
      const exercise = createMockExercise({
        phases: [createMockPhase({ type: 'inhale', duration: 2 })],
        cycles: 3,
      });

      engine.start(exercise);
      await flushPromisesAndTimers(3000); // Past countdown

      const progress = engine.getProgress();
      expect(progress.currentPhase?.type).toBe('inhale');
      expect(progress.cycleNumber).toBe(0);
      expect(progress.totalCycles).toBe(3);

      await engine.stop();
    });
  });

  describe('getState()', () => {
    it('returns current state', async () => {
      const engine = new BreathingEngine();
      expect(engine.getState()).toBe('idle');

      engine.start(createMockExercise());
      await flushPromisesAndTimers();
      expect(engine.getState()).toBe('countdown');

      await flushPromisesAndTimers(3000);
      expect(engine.getState()).toBe('inhale');

      await engine.stop();
      expect(engine.getState()).toBe('idle');
    });
  });

  describe('getIsRunning()', () => {
    it('returns running status', async () => {
      const engine = new BreathingEngine();
      expect(engine.getIsRunning()).toBe(false);

      engine.start(createMockExercise());
      await flushPromisesAndTimers();
      expect(engine.getIsRunning()).toBe(true);

      await engine.stop();
      expect(engine.getIsRunning()).toBe(false);
    });
  });

  describe('callbacks', () => {
    it('invokes onStateChange for each state transition', async () => {
      const onStateChange = jest.fn();
      const engine = new BreathingEngine({ onStateChange });
      const exercise = createMockExercise({
        phases: [createMockPhase({ type: 'inhale', duration: 1 })],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers();

      expect(onStateChange).toHaveBeenCalledWith('countdown');

      await flushPromisesAndTimers(3000);
      expect(onStateChange).toHaveBeenCalledWith('inhale');

      await flushPromisesAndTimers(1000);
      expect(onStateChange).toHaveBeenCalledWith('complete');

      await engine.stop();
    });

    it('invokes onPhaseChange with correct arguments', async () => {
      const onPhaseChange = jest.fn();
      const engine = new BreathingEngine({ onPhaseChange });

      const inhalePhase = createMockPhase({ type: 'inhale', duration: 1 });
      const holdPhase = createMockPhase({ type: 'hold', duration: 1 });

      const exercise = createMockExercise({
        phases: [inhalePhase, holdPhase],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers(3000);

      expect(onPhaseChange).toHaveBeenCalledWith(inhalePhase, 0);

      await flushPromisesAndTimers(1000);
      expect(onPhaseChange).toHaveBeenCalledWith(holdPhase, 1);

      await engine.stop();
    });

    it('invokes onProgress during phase', async () => {
      const onProgress = jest.fn();
      const engine = new BreathingEngine({ onProgress });
      const exercise = createMockExercise({
        phases: [createMockPhase({ type: 'inhale', duration: 1 })],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers(3000); // Past countdown

      // Progress updates every 100ms
      await flushPromisesAndTimers(500);

      expect(onProgress).toHaveBeenCalled();

      await engine.stop();
    });

    it('invokes onCycleComplete at end of each cycle', async () => {
      const onCycleComplete = jest.fn();
      const engine = new BreathingEngine({ onCycleComplete });
      const exercise = createMockExercise({
        phases: [createMockPhase({ type: 'inhale', duration: 1 })],
        cycles: 2,
      });

      engine.start(exercise);
      await flushPromisesAndTimers();

      // Countdown
      await flushPromisesAndTimers(3000);
      // First cycle phase
      await flushPromisesAndTimers(1000);
      await flushPromisesAndTimers(100); // Allow cycle completion callback
      expect(onCycleComplete).toHaveBeenCalledWith(1, 2);

      // Transition between cycles
      await flushPromisesAndTimers(500);
      // Second cycle phase
      await flushPromisesAndTimers(1000);
      await flushPromisesAndTimers(100); // Allow cycle completion callback
      expect(onCycleComplete).toHaveBeenCalledWith(2, 2);

      await engine.stop();
    });

    it('invokes onComplete when all cycles done', async () => {
      const onComplete = jest.fn();
      const engine = new BreathingEngine({ onComplete });
      const exercise = createMockExercise({
        phases: [createMockPhase({ type: 'inhale', duration: 1 })],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers();

      // Countdown
      await flushPromisesAndTimers(3000);
      // Phase
      await flushPromisesAndTimers(1000);
      // Allow completion callback
      await flushPromisesAndTimers(100);

      expect(onComplete).toHaveBeenCalled();
      expect(engine.getState()).toBe('complete');
      expect(engine.getIsRunning()).toBe(false);
    });
  });

  describe('cycle behavior', () => {
    it('repeats phases for multiple cycles', async () => {
      const stateChanges: BreathingState[] = [];
      const onStateChange = (state: BreathingState) => stateChanges.push(state);

      const engine = new BreathingEngine({ onStateChange });
      const exercise = createMockExercise({
        phases: [
          createMockPhase({ type: 'inhale', duration: 1 }),
          createMockPhase({ type: 'exhale', duration: 1 }),
        ],
        cycles: 2,
      });

      engine.start(exercise);
      await flushPromisesAndTimers();

      // Countdown
      await flushPromisesAndTimers(3000);

      // First cycle: inhale + exhale
      await flushPromisesAndTimers(1000); // inhale
      await flushPromisesAndTimers(1000); // exhale

      // Transition between cycles
      await flushPromisesAndTimers(500);

      // Second cycle: inhale + exhale
      await flushPromisesAndTimers(1000); // inhale
      await flushPromisesAndTimers(1000); // exhale

      // Count inhale states (should be 2)
      const inhaleCount = stateChanges.filter((s) => s === 'inhale').length;
      expect(inhaleCount).toBe(2);

      // Count exhale states (should be 2)
      const exhaleCount = stateChanges.filter((s) => s === 'exhale').length;
      expect(exhaleCount).toBe(2);

      await engine.stop();
    });

    it('shows cycle_complete state between cycles', async () => {
      const stateChanges: BreathingState[] = [];
      const onStateChange = (state: BreathingState) => stateChanges.push(state);

      const engine = new BreathingEngine({ onStateChange });
      const exercise = createMockExercise({
        phases: [createMockPhase({ type: 'inhale', duration: 1 })],
        cycles: 2,
      });

      engine.start(exercise);
      await flushPromisesAndTimers();

      // Countdown
      await flushPromisesAndTimers(3000);
      // First phase
      await flushPromisesAndTimers(1000);
      // Allow cycle completion processing
      await flushPromisesAndTimers(100);

      expect(stateChanges).toContain('cycle_complete');

      await engine.stop();
    });
  });

  describe('edge cases', () => {
    it('handles single phase exercise', async () => {
      const onComplete = jest.fn();
      const engine = new BreathingEngine({ onComplete });
      const exercise = createMockExercise({
        phases: [createMockPhase({ type: 'inhale', duration: 1 })],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers();

      // Countdown
      await flushPromisesAndTimers(3000);
      // Phase
      await flushPromisesAndTimers(1000);
      // Allow completion
      await flushPromisesAndTimers(100);

      expect(onComplete).toHaveBeenCalled();
    });

    it('handles single cycle exercise', async () => {
      const onCycleComplete = jest.fn();
      const onComplete = jest.fn();
      const engine = new BreathingEngine({ onCycleComplete, onComplete });
      const exercise = createMockExercise({
        phases: [
          createMockPhase({ type: 'inhale', duration: 1 }),
          createMockPhase({ type: 'exhale', duration: 1 }),
        ],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers();

      // Countdown
      await flushPromisesAndTimers(3000);
      // Inhale phase
      await flushPromisesAndTimers(1000);
      // Exhale phase
      await flushPromisesAndTimers(1000);
      // Allow completion
      await flushPromisesAndTimers(100);

      expect(onCycleComplete).toHaveBeenCalledWith(1, 1);
      expect(onComplete).toHaveBeenCalled();
    });

    it('handles stop during countdown', async () => {
      const onPhaseChange = jest.fn();
      const engine = new BreathingEngine({ onPhaseChange });
      const exercise = createMockExercise();

      engine.start(exercise);
      await flushPromisesAndTimers(1000); // Partial countdown

      await engine.stop();

      // Phase should never have started
      expect(onPhaseChange).not.toHaveBeenCalled();
      expect(engine.getState()).toBe('idle');
    });

    it('handles stop during phase', async () => {
      const engine = new BreathingEngine();
      const exercise = createMockExercise({
        phases: [createMockPhase({ type: 'inhale', duration: 5 })],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers(3000 + 2000); // Countdown + partial inhale

      expect(engine.getState()).toBe('inhale');

      await engine.stop();

      expect(engine.getState()).toBe('idle');
      expect(engine.getIsRunning()).toBe(false);
    });

    it('handles very short phase durations', async () => {
      const stateChanges: BreathingState[] = [];
      const onStateChange = (state: BreathingState) => stateChanges.push(state);

      const engine = new BreathingEngine({ onStateChange });
      const exercise = createMockExercise({
        phases: [
          createMockPhase({ type: 'inhale', duration: 0.1 }),
          createMockPhase({ type: 'hold', duration: 0.1 }),
          createMockPhase({ type: 'exhale', duration: 0.1 }),
        ],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers(3000); // Countdown
      await flushPromisesAndTimers(100); // inhale
      await flushPromisesAndTimers(100); // hold
      await flushPromisesAndTimers(100); // exhale

      expect(stateChanges).toContain('inhale');
      expect(stateChanges).toContain('hold');
      expect(stateChanges).toContain('exhale');
      expect(stateChanges).toContain('complete');

      await engine.stop();
    });
  });

  describe('progress updates', () => {
    it('sends progress updates at regular intervals', async () => {
      const onProgress = jest.fn();
      const engine = new BreathingEngine({ onProgress });
      const exercise = createMockExercise({
        phases: [createMockPhase({ type: 'inhale', duration: 1 })],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers(3000); // Countdown

      onProgress.mockClear();

      // Progress updates every 100ms during 1 second phase
      await flushPromisesAndTimers(500);

      // Should have approximately 5 updates in 500ms
      expect(onProgress.mock.calls.length).toBeGreaterThanOrEqual(4);

      await engine.stop();
    });
  });

  describe('state machine integrity', () => {
    it('getState always returns valid BreathingState', async () => {
      const validStates: BreathingState[] = [
        'idle',
        'countdown',
        'inhale',
        'hold',
        'exhale',
        'cycle_complete',
        'complete',
      ];

      const engine = new BreathingEngine();

      expect(validStates).toContain(engine.getState());

      engine.start(createMockExercise());
      await flushPromisesAndTimers();

      expect(validStates).toContain(engine.getState());

      await engine.stop();
      expect(validStates).toContain(engine.getState());
    });

    it('maintains consistent state through full exercise', async () => {
      const stateChanges: BreathingState[] = [];
      const onStateChange = (state: BreathingState) => stateChanges.push(state);

      const engine = new BreathingEngine({ onStateChange });
      const exercise = createMockExercise({
        phases: [
          createMockPhase({ type: 'inhale', duration: 1 }),
          createMockPhase({ type: 'hold', duration: 1 }),
          createMockPhase({ type: 'exhale', duration: 1 }),
        ],
        cycles: 1,
      });

      engine.start(exercise);
      await flushPromisesAndTimers();

      expect(engine.getState()).toBe('countdown');

      await flushPromisesAndTimers(3000);
      expect(engine.getState()).toBe('inhale');

      await flushPromisesAndTimers(1000);
      expect(engine.getState()).toBe('hold');

      await flushPromisesAndTimers(1000);
      expect(engine.getState()).toBe('exhale');

      await flushPromisesAndTimers(1000);
      expect(engine.getState()).toBe('complete');

      await engine.stop();
    });
  });
});
