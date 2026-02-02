/**
 * Exercise Type Definitions
 *
 * Types for exercises, workouts, and breathing patterns.
 */

// Difficulty levels
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

// Exercise note with timing
export interface ExerciseNote {
  note: string; // e.g., "C4"
  frequency: number; // Hz
  duration: number; // seconds to hold the note
  midi: number; // MIDI note number
}

// Exercise definition
export interface Exercise {
  id: string;
  name: string;
  description: string;
  difficulty: Difficulty;
  notes: ExerciseNote[];
}

// Breathing phase definition
export interface BreathingPhase {
  type: 'inhale' | 'hold' | 'exhale';
  duration: number; // seconds
}

// Breathing exercise definition
export interface BreathingExercise {
  id: string;
  name: string;
  description: string;
  phases: BreathingPhase[];
  cycles: number; // Number of times to repeat the pattern
}

// Daily workout definition
export interface DailyWorkout {
  id: string;
  name: string;
  description: string;
  duration: string; // e.g., "5 min", "15 min"
  details: string[]; // Bullet points of what you'll practice
  exercises: Exercise[];
  isBreathing?: boolean; // Flag for breathing-only workouts
  recommended?: boolean; // Show as recommended
}

// Quick warmup preset
export interface QuickWarmup {
  id: string;
  name: string;
  icon: string;
  duration: string;
  description: string;
  exercises: Exercise[];
  breathingExercise?: BreathingExercise;
}

// Exercise category
export type ExerciseCategory = 'warmups' | 'arpeggios' | 'range' | 'breathing';

// Category info for UI
export interface CategoryInfo {
  title: string;
  icon: string;
  description: string;
}

// Categorized exercises collection
export interface CategorizedExercises {
  warmups: Exercise[];
  arpeggios: Exercise[];
  range: Exercise[];
  breathing: BreathingExercise[];
}

// Exercise state during practice
export type ExerciseState =
  | 'idle'
  | 'countdown'
  | 'playing_reference'
  | 'listening'
  | 'evaluating'
  | 'showing_feedback'
  | 'transitioning'
  | 'complete';

// Breathing state during practice
export type BreathingState =
  | 'idle'
  | 'countdown'
  | 'inhale'
  | 'hold'
  | 'exhale'
  | 'cycle_complete'
  | 'complete';

// Note evaluation result
export interface NoteEvaluation {
  targetNote: string;
  targetFrequency: number;
  actualFrequency: number;
  accuracy: number; // 0-100
  centsOff: number;
  rating: 'excellent' | 'good' | 'acceptable' | 'poor';
}
