/**
 * Accuracy Calculation Module
 *
 * CRITICAL FIX: Uses exponential decay formula instead of linear.
 *
 * Old (wrong): accuracy = 100 - centsDiff  (50 cents = 50%)
 * New (correct): exponential decay where 50 cents = 0%
 *
 * Based on vocal coach standards:
 * - 5 cents or less = 100% (virtually perfect)
 * - 15 cents = ~80% (professional standard)
 * - 25 cents = ~50% (acceptable)
 * - 50 cents = 0% (clearly out of tune)
 */

import { ACCURACY_THRESHOLDS } from '../../constants/accuracy.constants';

export type AccuracyRating = 'excellent' | 'good' | 'acceptable' | 'poor';

export interface AccuracyResult {
  accuracy: number; // 0-100
  rating: AccuracyRating;
  centsOff: number;
}

/**
 * Calculate accuracy percentage from cents deviation
 *
 * Uses a cosine-based curve for smooth decay:
 * - 5 cents or less = 100% (virtually perfect)
 * - 15 cents ≈ 80% (professional standard)
 * - 25 cents ≈ 50% (acceptable)
 * - 50 cents = 0% (clearly out of tune)
 *
 * @param centsDiff - Cents deviation from target (can be negative)
 * @returns Accuracy percentage 0-100
 */
export function calculateAccuracy(centsDiff: number): number {
  const absCents = Math.abs(centsDiff);

  // Perfect - within excellent threshold
  if (absCents <= ACCURACY_THRESHOLDS.EXCELLENT) {
    return 100;
  }

  // Beyond poor threshold - completely off
  if (absCents >= ACCURACY_THRESHOLDS.POOR) {
    return 0;
  }

  // Cosine curve between EXCELLENT and POOR thresholds
  // cos(0) = 1 -> 100%, cos(π) = -1 -> 0%
  // This gives a gentler curve that matches vocal coach expectations:
  // - 15 cents ≈ 80%
  // - 25 cents ≈ 50%
  // - 40 cents ≈ 10%
  const range = ACCURACY_THRESHOLDS.POOR - ACCURACY_THRESHOLDS.EXCELLENT;
  const normalized = (absCents - ACCURACY_THRESHOLDS.EXCELLENT) / range;
  const accuracy = 50 * (1 + Math.cos(normalized * Math.PI));

  return Math.round(accuracy);
}

/**
 * Get accuracy rating based on percentage
 */
export function getAccuracyRating(accuracy: number): AccuracyRating {
  if (accuracy >= 90) return 'excellent';
  if (accuracy >= 70) return 'good';
  if (accuracy >= 50) return 'acceptable';
  return 'poor';
}

/**
 * Calculate full accuracy result from cents deviation
 */
export function evaluateAccuracy(centsDiff: number): AccuracyResult {
  const accuracy = calculateAccuracy(centsDiff);
  const rating = getAccuracyRating(accuracy);

  return {
    accuracy,
    rating,
    centsOff: Math.round(centsDiff),
  };
}

/**
 * Calculate cents difference between two frequencies
 *
 * Cents = 1200 * log2(f2/f1)
 * where f1 is target and f2 is actual
 */
export function calculateCentsDiff(targetFreq: number, actualFreq: number): number {
  if (targetFreq <= 0 || actualFreq <= 0) {
    return 0;
  }
  return 1200 * Math.log2(actualFreq / targetFreq);
}

/**
 * Evaluate pitch accuracy given target and actual frequencies
 */
export function evaluatePitch(targetFreq: number, actualFreq: number): AccuracyResult {
  const centsDiff = calculateCentsDiff(targetFreq, actualFreq);
  return evaluateAccuracy(centsDiff);
}

/**
 * Check if a note was "hit" (above threshold accuracy)
 */
export function isNoteHit(accuracy: number, threshold: number = 70): boolean {
  return accuracy >= threshold;
}

/**
 * Calculate average accuracy from multiple samples
 * Uses median to reduce impact of outliers
 */
export function calculateAverageAccuracy(samples: number[]): number {
  if (samples.length === 0) return 0;

  const sorted = [...samples].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  // Use median for odd length, average of two middle for even
  const median =
    sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

  return Math.round(median);
}
