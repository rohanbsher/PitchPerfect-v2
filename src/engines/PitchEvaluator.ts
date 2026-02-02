/**
 * PitchEvaluator - Real-time Pitch Scoring
 *
 * Focused module (~100 lines) for evaluating pitch accuracy.
 * Extracted from the monolithic ExerciseEngine.
 */

import {
  calculateAccuracy,
  getAccuracyRating,
  calculateCentsDiff,
  AccuracyRating,
} from '../core/accuracy';
import { frequencyToNoteName } from '../core/pitch';
import { NoteEvaluation } from '../types';
import {
  MIN_SAMPLES_FOR_EVAL,
  MIN_CONFIDENCE,
  HIT_THRESHOLD,
} from '../constants/accuracy.constants';

export interface PitchSample {
  frequency: number;
  confidence: number;
  timestamp: number;
}

export interface EvaluationConfig {
  minSamples?: number;
  minConfidence?: number;
  hitThreshold?: number;
}

const DEFAULT_CONFIG: Required<EvaluationConfig> = {
  minSamples: MIN_SAMPLES_FOR_EVAL,
  minConfidence: MIN_CONFIDENCE,
  hitThreshold: HIT_THRESHOLD,
};

/**
 * PitchEvaluator class for real-time pitch evaluation
 */
export class PitchEvaluator {
  private samples: PitchSample[] = [];
  private config: Required<EvaluationConfig>;
  private targetFrequency: number = 0;
  private targetNote: string = '';

  constructor(config: EvaluationConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Set the target note to evaluate against
   */
  setTarget(note: string, frequency: number): void {
    this.targetNote = note;
    this.targetFrequency = frequency;
    this.samples = [];
  }

  /**
   * Clear target and samples
   */
  clear(): void {
    this.targetNote = '';
    this.targetFrequency = 0;
    this.samples = [];
  }

  /**
   * Add a pitch sample for evaluation
   * Filters out low-confidence samples
   */
  addSample(frequency: number, confidence: number): void {
    if (confidence < this.config.minConfidence) {
      return;
    }

    this.samples.push({
      frequency,
      confidence,
      timestamp: Date.now(),
    });
  }

  /**
   * Get the number of valid samples collected
   */
  getSampleCount(): number {
    return this.samples.length;
  }

  /**
   * Check if we have enough samples for evaluation
   */
  hasEnoughSamples(): boolean {
    return this.samples.length >= this.config.minSamples;
  }

  /**
   * Get the current pitch in real-time (latest sample)
   */
  getCurrentPitch(): { note: string; frequency: number } | null {
    if (this.samples.length === 0) return null;

    const latest = this.samples[this.samples.length - 1];
    return {
      note: frequencyToNoteName(latest.frequency),
      frequency: latest.frequency,
    };
  }

  /**
   * Evaluate the collected samples against the target
   */
  evaluate(): NoteEvaluation | null {
    if (!this.hasEnoughSamples() || this.targetFrequency === 0) {
      return null;
    }

    // Use median frequency to reduce outlier impact
    const frequencies = this.samples.map((s) => s.frequency);
    const sortedFreqs = [...frequencies].sort((a, b) => a - b);
    const midIndex = Math.floor(sortedFreqs.length / 2);
    const medianFrequency =
      sortedFreqs.length % 2 !== 0
        ? sortedFreqs[midIndex]
        : (sortedFreqs[midIndex - 1] + sortedFreqs[midIndex]) / 2;

    const centsDiff = calculateCentsDiff(this.targetFrequency, medianFrequency);
    const accuracy = calculateAccuracy(centsDiff);
    const rating = getAccuracyRating(accuracy);

    return {
      targetNote: this.targetNote,
      targetFrequency: this.targetFrequency,
      actualFrequency: medianFrequency,
      accuracy,
      centsOff: Math.round(centsDiff),
      rating,
    };
  }

  /**
   * Check if the note was "hit" (above threshold)
   */
  isNoteHit(): boolean {
    const evaluation = this.evaluate();
    return evaluation !== null && evaluation.accuracy >= this.config.hitThreshold;
  }

  /**
   * Get real-time accuracy (for live feedback)
   * Uses a sliding window of recent samples
   */
  getLiveAccuracy(windowSize: number = 10): number | null {
    if (this.samples.length === 0 || this.targetFrequency === 0) {
      return null;
    }

    // Use last N samples for live feedback
    const recentSamples = this.samples.slice(-windowSize);
    const avgFreq =
      recentSamples.reduce((sum, s) => sum + s.frequency, 0) / recentSamples.length;

    const centsDiff = calculateCentsDiff(this.targetFrequency, avgFreq);
    return calculateAccuracy(centsDiff);
  }

  /**
   * Get the current target info
   */
  getTarget(): { note: string; frequency: number } | null {
    if (!this.targetNote) return null;
    return { note: this.targetNote, frequency: this.targetFrequency };
  }
}

/**
 * Quick evaluation function (stateless)
 */
export function evaluateSinglePitch(
  targetFreq: number,
  actualFreq: number,
  targetNote: string
): NoteEvaluation {
  const centsDiff = calculateCentsDiff(targetFreq, actualFreq);
  const accuracy = calculateAccuracy(centsDiff);
  const rating = getAccuracyRating(accuracy);

  return {
    targetNote,
    targetFrequency: targetFreq,
    actualFrequency: actualFreq,
    accuracy,
    centsOff: Math.round(centsDiff),
    rating,
  };
}
