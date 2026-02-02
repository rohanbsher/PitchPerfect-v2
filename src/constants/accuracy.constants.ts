/**
 * Accuracy Constants
 *
 * Defines thresholds for pitch accuracy evaluation.
 * Based on vocal coach standards:
 * - Excellent: within 5 cents (barely perceptible)
 * - Good: within 15 cents (professional standard)
 * - Acceptable: within 25 cents (casual listener won't notice)
 * - Poor: beyond 25 cents (clearly out of tune)
 */

// Cents thresholds for accuracy ratings
export const ACCURACY_THRESHOLDS = {
  EXCELLENT: 5, // cents - virtually perfect
  GOOD: 15, // cents - professional standard
  ACCEPTABLE: 25, // cents - passable
  POOR: 50, // cents - maximum considered (beyond = 0%)
} as const;

// Accuracy percentages for display
export const ACCURACY_RATINGS = {
  EXCELLENT: { min: 90, label: 'Excellent', color: '#10B981' }, // green
  GOOD: { min: 70, label: 'Good', color: '#3B82F6' }, // blue
  ACCEPTABLE: { min: 50, label: 'Okay', color: '#F59E0B' }, // amber
  POOR: { min: 0, label: 'Keep trying', color: '#EF4444' }, // red
} as const;

// Hit threshold - notes above this accuracy count as "hit"
export const HIT_THRESHOLD = 70;

// Minimum samples required for accurate evaluation
export const MIN_SAMPLES_FOR_EVAL = 5;

// Confidence threshold for pitch detection
export const MIN_CONFIDENCE = 0.5;

// Vocal frequency range (Hz)
export const VOCAL_FREQUENCY_RANGE = {
  MIN: 60, // ~B1
  MAX: 2000, // ~B6
} as const;
