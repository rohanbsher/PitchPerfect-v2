/**
 * Accuracy Module Tests
 *
 * Verifies the fixed exponential decay formula works correctly.
 */

import {
  calculateAccuracy,
  getAccuracyRating,
  evaluateAccuracy,
  calculateCentsDiff,
  evaluatePitch,
  isNoteHit,
  calculateAverageAccuracy,
} from '../accuracy';

describe('calculateAccuracy', () => {
  describe('boundary conditions', () => {
    it('returns 100% for 0 cents (perfect pitch)', () => {
      expect(calculateAccuracy(0)).toBe(100);
    });

    it('returns 100% for 5 cents (within excellent threshold)', () => {
      expect(calculateAccuracy(5)).toBe(100);
      expect(calculateAccuracy(-5)).toBe(100);
    });

    it('returns 0% for 50 cents or more', () => {
      expect(calculateAccuracy(50)).toBe(0);
      expect(calculateAccuracy(-50)).toBe(0);
      expect(calculateAccuracy(100)).toBe(0);
    });
  });

  describe('exponential decay curve', () => {
    it('returns ~80-90% for 15 cents (professional standard)', () => {
      const accuracy = calculateAccuracy(15);
      expect(accuracy).toBeGreaterThanOrEqual(75);
      expect(accuracy).toBeLessThanOrEqual(90);
    });

    it('returns ~50% for 25 cents (acceptable)', () => {
      const accuracy = calculateAccuracy(25);
      expect(accuracy).toBeGreaterThanOrEqual(45);
      expect(accuracy).toBeLessThanOrEqual(60);
    });

    it('returns ~20% for 40 cents (poor)', () => {
      const accuracy = calculateAccuracy(40);
      expect(accuracy).toBeGreaterThanOrEqual(0);
      expect(accuracy).toBeLessThanOrEqual(25);
    });

    it('handles negative cents (flat pitch) same as positive', () => {
      expect(calculateAccuracy(-15)).toBe(calculateAccuracy(15));
      expect(calculateAccuracy(-25)).toBe(calculateAccuracy(25));
      expect(calculateAccuracy(-40)).toBe(calculateAccuracy(40));
    });
  });

  describe('OLD vs NEW formula comparison', () => {
    it('50 cents should NOT be 50% (that was the bug)', () => {
      const accuracy = calculateAccuracy(50);
      expect(accuracy).not.toBe(50);
      expect(accuracy).toBe(0);
    });

    it('25 cents should NOT be 75% (that was the bug)', () => {
      const accuracy = calculateAccuracy(25);
      expect(accuracy).not.toBe(75);
      // Should be around 50% with exponential decay
      expect(accuracy).toBeLessThan(60);
    });
  });
});

describe('getAccuracyRating', () => {
  it('returns excellent for 90-100%', () => {
    expect(getAccuracyRating(100)).toBe('excellent');
    expect(getAccuracyRating(95)).toBe('excellent');
    expect(getAccuracyRating(90)).toBe('excellent');
  });

  it('returns good for 70-89%', () => {
    expect(getAccuracyRating(89)).toBe('good');
    expect(getAccuracyRating(80)).toBe('good');
    expect(getAccuracyRating(70)).toBe('good');
  });

  it('returns acceptable for 50-69%', () => {
    expect(getAccuracyRating(69)).toBe('acceptable');
    expect(getAccuracyRating(60)).toBe('acceptable');
    expect(getAccuracyRating(50)).toBe('acceptable');
  });

  it('returns poor for 0-49%', () => {
    expect(getAccuracyRating(49)).toBe('poor');
    expect(getAccuracyRating(25)).toBe('poor');
    expect(getAccuracyRating(0)).toBe('poor');
  });
});

describe('evaluateAccuracy', () => {
  it('returns complete result with all fields', () => {
    const result = evaluateAccuracy(10);
    expect(result).toHaveProperty('accuracy');
    expect(result).toHaveProperty('rating');
    expect(result).toHaveProperty('centsOff');
  });

  it('rounds cents to nearest integer', () => {
    const result = evaluateAccuracy(10.7);
    expect(result.centsOff).toBe(11);
  });
});

describe('calculateCentsDiff', () => {
  it('returns 0 for identical frequencies', () => {
    expect(calculateCentsDiff(440, 440)).toBe(0);
  });

  it('returns ~100 cents for one semitone up', () => {
    // A4 (440Hz) to A#4 (~466.16Hz) is 100 cents
    const cents = calculateCentsDiff(440, 466.16);
    expect(cents).toBeCloseTo(100, 0);
  });

  it('returns ~-100 cents for one semitone down', () => {
    // A4 (440Hz) to G#4 (~415.30Hz) is -100 cents
    const cents = calculateCentsDiff(440, 415.30);
    expect(cents).toBeCloseTo(-100, 0);
  });

  it('returns 1200 cents for one octave up', () => {
    const cents = calculateCentsDiff(220, 440);
    expect(cents).toBeCloseTo(1200, 0);
  });

  it('handles edge case of zero frequencies', () => {
    expect(calculateCentsDiff(0, 440)).toBe(0);
    expect(calculateCentsDiff(440, 0)).toBe(0);
  });
});

describe('evaluatePitch', () => {
  it('returns excellent for accurate pitch', () => {
    // C4 = 261.63Hz, singing 262Hz is within 5 cents
    const result = evaluatePitch(261.63, 262);
    expect(result.rating).toBe('excellent');
    expect(result.accuracy).toBeGreaterThanOrEqual(90);
  });

  it('returns poor for very off pitch', () => {
    // C4 = 261.63Hz, singing 300Hz is way off (about 200 cents)
    const result = evaluatePitch(261.63, 300);
    expect(result.rating).toBe('poor');
    expect(result.accuracy).toBe(0);
  });

  it('handles real-world vocal frequencies', () => {
    // Typical scenario: target C4 (261.63Hz), sung slightly sharp at 265Hz
    const result = evaluatePitch(261.63, 265);
    // Should be around 22 cents off
    expect(result.accuracy).toBeGreaterThan(40);
    expect(result.accuracy).toBeLessThan(70);
  });
});

describe('isNoteHit', () => {
  it('returns true for accuracy >= threshold', () => {
    expect(isNoteHit(70)).toBe(true);
    expect(isNoteHit(100)).toBe(true);
    expect(isNoteHit(70, 70)).toBe(true);
  });

  it('returns false for accuracy < threshold', () => {
    expect(isNoteHit(69)).toBe(false);
    expect(isNoteHit(0)).toBe(false);
    expect(isNoteHit(50, 70)).toBe(false);
  });

  it('respects custom threshold', () => {
    expect(isNoteHit(50, 50)).toBe(true);
    expect(isNoteHit(49, 50)).toBe(false);
  });
});

describe('calculateAverageAccuracy', () => {
  it('returns 0 for empty array', () => {
    expect(calculateAverageAccuracy([])).toBe(0);
  });

  it('returns single value for single element', () => {
    expect(calculateAverageAccuracy([75])).toBe(75);
  });

  it('returns median for odd length array', () => {
    // Median of [60, 70, 80] is 70
    expect(calculateAverageAccuracy([80, 60, 70])).toBe(70);
  });

  it('returns average of middle two for even length array', () => {
    // Middle two of [60, 70, 80, 90] are 70, 80 -> average is 75
    expect(calculateAverageAccuracy([90, 60, 80, 70])).toBe(75);
  });

  it('reduces impact of outliers', () => {
    // With median, single outlier doesn't skew result
    // [10, 80, 85, 90] -> median is (80+85)/2 = 82.5 -> 83 rounded
    const result = calculateAverageAccuracy([85, 10, 90, 80]);
    expect(result).toBeGreaterThan(75);
  });
});
