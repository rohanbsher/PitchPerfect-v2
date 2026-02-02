/**
 * PitchEvaluator Unit Tests
 *
 * Tests for the real-time pitch scoring system.
 * Focus areas:
 * - Sample collection and filtering
 * - Accuracy calculation
 * - Low confidence sample filtering
 * - Median-based evaluation for outlier handling
 * - Live accuracy feedback
 */

import {
  PitchEvaluator,
  EvaluationConfig,
  PitchSample,
  evaluateSinglePitch,
} from '../PitchEvaluator';
import { NoteEvaluation } from '../../types';

// Helper to create samples
const createSample = (
  frequency: number,
  confidence: number = 0.9,
  timestamp?: number
): { frequency: number; confidence: number; timestamp: number } => ({
  frequency,
  confidence,
  timestamp: timestamp ?? Date.now(),
});

describe('PitchEvaluator', () => {
  describe('constructor', () => {
    it('initializes with default config', () => {
      const evaluator = new PitchEvaluator();
      expect(evaluator.getSampleCount()).toBe(0);
      expect(evaluator.getTarget()).toBeNull();
    });

    it('accepts custom config', () => {
      const config: EvaluationConfig = {
        minSamples: 10,
        minConfidence: 0.8,
        hitThreshold: 80,
      };
      const evaluator = new PitchEvaluator(config);
      expect(evaluator.getSampleCount()).toBe(0);
    });
  });

  describe('setTarget()', () => {
    it('sets target note and frequency', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('A4', 440);

      const target = evaluator.getTarget();
      expect(target).not.toBeNull();
      expect(target?.note).toBe('A4');
      expect(target?.frequency).toBe(440);
    });

    it('clears previous samples when setting new target', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('A4', 440);
      evaluator.addSample(441, 0.9);
      evaluator.addSample(442, 0.9);

      expect(evaluator.getSampleCount()).toBe(2);

      evaluator.setTarget('C4', 261.63);

      expect(evaluator.getSampleCount()).toBe(0);
      expect(evaluator.getTarget()?.note).toBe('C4');
    });
  });

  describe('clear()', () => {
    it('clears target and samples', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('A4', 440);
      evaluator.addSample(441, 0.9);

      evaluator.clear();

      expect(evaluator.getTarget()).toBeNull();
      expect(evaluator.getSampleCount()).toBe(0);
    });
  });

  describe('addSample()', () => {
    it('adds samples with sufficient confidence', () => {
      const evaluator = new PitchEvaluator({ minConfidence: 0.5 });
      evaluator.setTarget('A4', 440);

      evaluator.addSample(441, 0.9);
      evaluator.addSample(442, 0.8);
      evaluator.addSample(443, 0.6);

      expect(evaluator.getSampleCount()).toBe(3);
    });

    it('filters out low confidence samples', () => {
      const evaluator = new PitchEvaluator({ minConfidence: 0.5 });
      evaluator.setTarget('A4', 440);

      evaluator.addSample(441, 0.9); // Keep
      evaluator.addSample(442, 0.3); // Filter out
      evaluator.addSample(443, 0.1); // Filter out
      evaluator.addSample(444, 0.5); // Keep (exactly at threshold)

      expect(evaluator.getSampleCount()).toBe(2);
    });

    it('uses default minConfidence from constants', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('A4', 440);

      // Default MIN_CONFIDENCE is 0.5
      evaluator.addSample(441, 0.5);
      evaluator.addSample(442, 0.49);

      expect(evaluator.getSampleCount()).toBe(1);
    });
  });

  describe('getSampleCount()', () => {
    it('returns 0 when no samples', () => {
      const evaluator = new PitchEvaluator();
      expect(evaluator.getSampleCount()).toBe(0);
    });

    it('returns correct count after adding samples', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('A4', 440);

      for (let i = 0; i < 10; i++) {
        evaluator.addSample(440 + i, 0.9);
      }

      expect(evaluator.getSampleCount()).toBe(10);
    });
  });

  describe('hasEnoughSamples()', () => {
    it('returns false when below minimum', () => {
      const evaluator = new PitchEvaluator({ minSamples: 5 });
      evaluator.setTarget('A4', 440);

      for (let i = 0; i < 4; i++) {
        evaluator.addSample(440 + i, 0.9);
      }

      expect(evaluator.hasEnoughSamples()).toBe(false);
    });

    it('returns true when at minimum', () => {
      const evaluator = new PitchEvaluator({ minSamples: 5 });
      evaluator.setTarget('A4', 440);

      for (let i = 0; i < 5; i++) {
        evaluator.addSample(440 + i, 0.9);
      }

      expect(evaluator.hasEnoughSamples()).toBe(true);
    });

    it('returns true when above minimum', () => {
      const evaluator = new PitchEvaluator({ minSamples: 5 });
      evaluator.setTarget('A4', 440);

      for (let i = 0; i < 10; i++) {
        evaluator.addSample(440 + i, 0.9);
      }

      expect(evaluator.hasEnoughSamples()).toBe(true);
    });
  });

  describe('getCurrentPitch()', () => {
    it('returns null when no samples', () => {
      const evaluator = new PitchEvaluator();
      expect(evaluator.getCurrentPitch()).toBeNull();
    });

    it('returns latest sample pitch', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('A4', 440);

      evaluator.addSample(441, 0.9);
      evaluator.addSample(442, 0.9);
      evaluator.addSample(443, 0.9);

      const current = evaluator.getCurrentPitch();
      expect(current).not.toBeNull();
      expect(current?.frequency).toBe(443);
      expect(current?.note).toBe('A4'); // 443 is closest to A4
    });

    it('returns correct note name for frequency', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('C4', 261.63);

      evaluator.addSample(261.63, 0.9);

      const current = evaluator.getCurrentPitch();
      expect(current?.note).toBe('C4');
    });
  });

  describe('evaluate()', () => {
    it('returns null when not enough samples', () => {
      const evaluator = new PitchEvaluator({ minSamples: 5 });
      evaluator.setTarget('A4', 440);

      evaluator.addSample(440, 0.9);
      evaluator.addSample(441, 0.9);

      expect(evaluator.evaluate()).toBeNull();
    });

    it('returns null when no target set', () => {
      const evaluator = new PitchEvaluator({ minSamples: 1 });
      evaluator.addSample(440, 0.9);

      expect(evaluator.evaluate()).toBeNull();
    });

    it('returns excellent for accurate pitch', () => {
      const evaluator = new PitchEvaluator({ minSamples: 3 });
      evaluator.setTarget('A4', 440);

      // Sing very close to target
      evaluator.addSample(440, 0.9);
      evaluator.addSample(441, 0.9);
      evaluator.addSample(440, 0.9);

      const result = evaluator.evaluate();
      expect(result).not.toBeNull();
      expect(result?.rating).toBe('excellent');
      expect(result?.accuracy).toBeGreaterThanOrEqual(90);
    });

    it('returns poor for very off pitch', () => {
      const evaluator = new PitchEvaluator({ minSamples: 3 });
      evaluator.setTarget('A4', 440);

      // Sing way off (about 200 cents off)
      evaluator.addSample(500, 0.9);
      evaluator.addSample(510, 0.9);
      evaluator.addSample(505, 0.9);

      const result = evaluator.evaluate();
      expect(result).not.toBeNull();
      expect(result?.rating).toBe('poor');
      expect(result?.accuracy).toBe(0);
    });

    it('uses median frequency for evaluation', () => {
      const evaluator = new PitchEvaluator({ minSamples: 5 });
      evaluator.setTarget('A4', 440);

      // Add samples with one outlier
      evaluator.addSample(440, 0.9);
      evaluator.addSample(441, 0.9);
      evaluator.addSample(440, 0.9);
      evaluator.addSample(442, 0.9);
      evaluator.addSample(800, 0.9); // Outlier - should not affect median much

      const result = evaluator.evaluate();
      expect(result).not.toBeNull();
      // Median should be around 441, not pulled up by 800 outlier
      expect(result?.actualFrequency).toBeLessThan(450);
      expect(result?.rating).toBe('excellent');
    });

    it('calculates correct median for odd number of samples', () => {
      const evaluator = new PitchEvaluator({ minSamples: 5 });
      evaluator.setTarget('A4', 440);

      // 5 samples: sorted = [438, 439, 440, 441, 442] -> median = 440
      evaluator.addSample(440, 0.9);
      evaluator.addSample(442, 0.9);
      evaluator.addSample(438, 0.9);
      evaluator.addSample(441, 0.9);
      evaluator.addSample(439, 0.9);

      const result = evaluator.evaluate();
      expect(result?.actualFrequency).toBe(440);
    });

    it('calculates correct median for even number of samples', () => {
      const evaluator = new PitchEvaluator({ minSamples: 4 });
      evaluator.setTarget('A4', 440);

      // 4 samples: sorted = [438, 440, 442, 444] -> median = (440+442)/2 = 441
      evaluator.addSample(440, 0.9);
      evaluator.addSample(444, 0.9);
      evaluator.addSample(438, 0.9);
      evaluator.addSample(442, 0.9);

      const result = evaluator.evaluate();
      expect(result?.actualFrequency).toBe(441);
    });

    it('includes all evaluation fields', () => {
      const evaluator = new PitchEvaluator({ minSamples: 3 });
      evaluator.setTarget('C4', 261.63);

      evaluator.addSample(262, 0.9);
      evaluator.addSample(263, 0.9);
      evaluator.addSample(262, 0.9);

      const result = evaluator.evaluate();
      expect(result).toMatchObject({
        targetNote: 'C4',
        targetFrequency: 261.63,
      });
      expect(result).toHaveProperty('actualFrequency');
      expect(result).toHaveProperty('accuracy');
      expect(result).toHaveProperty('centsOff');
      expect(result).toHaveProperty('rating');
    });

    it('rounds centsOff to integer', () => {
      const evaluator = new PitchEvaluator({ minSamples: 3 });
      evaluator.setTarget('A4', 440);

      // Add samples that will produce non-integer cents
      evaluator.addSample(445, 0.9);
      evaluator.addSample(445, 0.9);
      evaluator.addSample(445, 0.9);

      const result = evaluator.evaluate();
      expect(Number.isInteger(result?.centsOff)).toBe(true);
    });
  });

  describe('isNoteHit()', () => {
    it('returns false when not enough samples', () => {
      const evaluator = new PitchEvaluator({ minSamples: 5, hitThreshold: 70 });
      evaluator.setTarget('A4', 440);

      evaluator.addSample(440, 0.9);

      expect(evaluator.isNoteHit()).toBe(false);
    });

    it('returns true when accuracy above threshold', () => {
      const evaluator = new PitchEvaluator({ minSamples: 3, hitThreshold: 70 });
      evaluator.setTarget('A4', 440);

      // Accurate samples
      evaluator.addSample(440, 0.9);
      evaluator.addSample(441, 0.9);
      evaluator.addSample(440, 0.9);

      expect(evaluator.isNoteHit()).toBe(true);
    });

    it('returns false when accuracy below threshold', () => {
      const evaluator = new PitchEvaluator({ minSamples: 3, hitThreshold: 70 });
      evaluator.setTarget('A4', 440);

      // Moderately off samples (about 25-30 cents off)
      evaluator.addSample(450, 0.9);
      evaluator.addSample(451, 0.9);
      evaluator.addSample(450, 0.9);

      // 450Hz is about 39 cents sharp from 440Hz, which should give ~50% accuracy
      expect(evaluator.isNoteHit()).toBe(false);
    });

    it('uses custom hit threshold', () => {
      const evaluator = new PitchEvaluator({ minSamples: 3, hitThreshold: 50 });
      evaluator.setTarget('A4', 440);

      // Samples about 25 cents off (~50% accuracy)
      evaluator.addSample(447, 0.9);
      evaluator.addSample(447, 0.9);
      evaluator.addSample(447, 0.9);

      // With threshold of 50, this should count as hit
      expect(evaluator.isNoteHit()).toBe(true);
    });
  });

  describe('getLiveAccuracy()', () => {
    it('returns null when no samples', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('A4', 440);

      expect(evaluator.getLiveAccuracy()).toBeNull();
    });

    it('returns null when no target', () => {
      const evaluator = new PitchEvaluator();
      evaluator.addSample(440, 0.9);

      expect(evaluator.getLiveAccuracy()).toBeNull();
    });

    it('uses sliding window of recent samples', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('A4', 440);

      // Add many samples, with recent ones being accurate
      for (let i = 0; i < 20; i++) {
        const freq = i < 10 ? 500 : 440; // First 10 are off, last 10 are accurate
        evaluator.addSample(freq, 0.9);
      }

      // Default window size is 10, so should use only the recent accurate samples
      const accuracy = evaluator.getLiveAccuracy(10);
      expect(accuracy).not.toBeNull();
      expect(accuracy).toBeGreaterThan(90);
    });

    it('respects custom window size', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('A4', 440);

      // Add mix of accurate and inaccurate samples
      evaluator.addSample(500, 0.9); // Off
      evaluator.addSample(500, 0.9); // Off
      evaluator.addSample(440, 0.9); // Accurate
      evaluator.addSample(440, 0.9); // Accurate
      evaluator.addSample(440, 0.9); // Accurate

      // Window of 3 uses only last 3 (all accurate)
      const accuracy3 = evaluator.getLiveAccuracy(3);
      expect(accuracy3).toBeGreaterThan(90);

      // Window of 5 uses all samples (mix)
      const accuracy5 = evaluator.getLiveAccuracy(5);
      expect(accuracy5).toBeLessThan(accuracy3!);
    });

    it('handles window larger than sample count', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('A4', 440);

      evaluator.addSample(440, 0.9);
      evaluator.addSample(441, 0.9);

      // Request window of 100, but only 2 samples exist
      const accuracy = evaluator.getLiveAccuracy(100);
      expect(accuracy).not.toBeNull();
    });
  });

  describe('getTarget()', () => {
    it('returns null when no target set', () => {
      const evaluator = new PitchEvaluator();
      expect(evaluator.getTarget()).toBeNull();
    });

    it('returns target info', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('D4', 293.66);

      const target = evaluator.getTarget();
      expect(target?.note).toBe('D4');
      expect(target?.frequency).toBe(293.66);
    });

    it('returns null after clear', () => {
      const evaluator = new PitchEvaluator();
      evaluator.setTarget('D4', 293.66);
      evaluator.clear();

      expect(evaluator.getTarget()).toBeNull();
    });
  });
});

describe('evaluateSinglePitch()', () => {
  it('evaluates single pitch without needing evaluator instance', () => {
    const result = evaluateSinglePitch(440, 441, 'A4');

    expect(result).toMatchObject({
      targetNote: 'A4',
      targetFrequency: 440,
      actualFrequency: 441,
    });
    expect(result.rating).toBe('excellent');
  });

  it('returns excellent for accurate pitch', () => {
    const result = evaluateSinglePitch(261.63, 262, 'C4');
    expect(result.rating).toBe('excellent');
    expect(result.accuracy).toBeGreaterThanOrEqual(90);
  });

  it('returns good for slightly off pitch', () => {
    // About 15 cents off
    const slightlyOff = 440 * Math.pow(2, 15 / 1200);
    const result = evaluateSinglePitch(440, slightlyOff, 'A4');
    expect(result.rating).toBe('good');
  });

  it('returns acceptable for moderately off pitch', () => {
    // About 25 cents off
    const moderatelyOff = 440 * Math.pow(2, 25 / 1200);
    const result = evaluateSinglePitch(440, moderatelyOff, 'A4');
    expect(result.rating).toBe('acceptable');
  });

  it('returns poor for very off pitch', () => {
    // More than 50 cents off
    const veryOff = 440 * Math.pow(2, 60 / 1200);
    const result = evaluateSinglePitch(440, veryOff, 'A4');
    expect(result.rating).toBe('poor');
    expect(result.accuracy).toBe(0);
  });

  it('handles flat pitch (below target)', () => {
    // 20 cents flat
    const flat = 440 * Math.pow(2, -20 / 1200);
    const result = evaluateSinglePitch(440, flat, 'A4');
    expect(result.centsOff).toBeLessThan(0);
    expect(result.rating).toBe('good');
  });

  it('rounds centsOff to integer', () => {
    const result = evaluateSinglePitch(440, 445, 'A4');
    expect(Number.isInteger(result.centsOff)).toBe(true);
  });
});

describe('edge cases', () => {
  it('handles very small frequency differences', () => {
    const evaluator = new PitchEvaluator({ minSamples: 1 });
    evaluator.setTarget('A4', 440);
    evaluator.addSample(440.0001, 0.9);

    const result = evaluator.evaluate();
    expect(result?.accuracy).toBe(100);
  });

  it('handles frequency at octave boundary', () => {
    const evaluator = new PitchEvaluator({ minSamples: 1 });
    evaluator.setTarget('A5', 880);
    evaluator.addSample(880, 0.9);

    const result = evaluator.evaluate();
    expect(result?.targetNote).toBe('A5');
    expect(result?.accuracy).toBe(100);
  });

  it('handles low bass frequencies', () => {
    const evaluator = new PitchEvaluator({ minSamples: 1 });
    evaluator.setTarget('E2', 82.41);
    evaluator.addSample(82, 0.9);

    const result = evaluator.evaluate();
    expect(result).not.toBeNull();
    expect(result?.accuracy).toBeGreaterThan(80);
  });

  it('handles high soprano frequencies', () => {
    const evaluator = new PitchEvaluator({ minSamples: 1 });
    evaluator.setTarget('C6', 1046.5);
    evaluator.addSample(1047, 0.9);

    const result = evaluator.evaluate();
    expect(result).not.toBeNull();
    expect(result?.accuracy).toBeGreaterThan(90);
  });

  it('handles confidence exactly at threshold', () => {
    const evaluator = new PitchEvaluator({ minSamples: 1, minConfidence: 0.7 });
    evaluator.setTarget('A4', 440);

    evaluator.addSample(440, 0.7); // Exactly at threshold
    expect(evaluator.getSampleCount()).toBe(1);

    evaluator.addSample(441, 0.699); // Just below threshold
    expect(evaluator.getSampleCount()).toBe(1);
  });

  it('handles all samples filtered out due to low confidence', () => {
    const evaluator = new PitchEvaluator({ minSamples: 3, minConfidence: 0.9 });
    evaluator.setTarget('A4', 440);

    // All samples below confidence threshold
    evaluator.addSample(440, 0.5);
    evaluator.addSample(441, 0.6);
    evaluator.addSample(442, 0.7);

    expect(evaluator.getSampleCount()).toBe(0);
    expect(evaluator.hasEnoughSamples()).toBe(false);
    expect(evaluator.evaluate()).toBeNull();
  });
});
