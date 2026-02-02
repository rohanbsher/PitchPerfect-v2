/**
 * Exercise Library
 *
 * Contains vocal exercise patterns for the voice-guided workout feature.
 * Ported from PitchPerfect v1 with generators removed for simplicity.
 */

import {
  Exercise,
  ExerciseNote,
  BreathingExercise,
  DailyWorkout,
  QuickWarmup,
  CategorizedExercises,
  CategoryInfo,
  ExerciseCategory,
} from '../types';

// Note frequency lookup (A4 = 440Hz standard)
export const NOTE_FREQUENCIES: Record<string, number> = {
  C2: 65.41, 'C#2': 69.3, D2: 73.42, 'D#2': 77.78, E2: 82.41, F2: 87.31,
  'F#2': 92.5, G2: 98.0, 'G#2': 103.83, A2: 110.0, 'A#2': 116.54, B2: 123.47,
  C3: 130.81, 'C#3': 138.59, D3: 146.83, 'D#3': 155.56, E3: 164.81, F3: 174.61,
  'F#3': 185.0, G3: 196.0, 'G#3': 207.65, A3: 220.0, 'A#3': 233.08, B3: 246.94,
  C4: 261.63, 'C#4': 277.18, D4: 293.66, 'D#4': 311.13, E4: 329.63, F4: 349.23,
  'F#4': 369.99, G4: 392.0, 'G#4': 415.3, A4: 440.0, 'A#4': 466.16, B4: 493.88,
  C5: 523.25, 'C#5': 554.37, D5: 587.33, 'D#5': 622.25, E5: 659.26, F5: 698.46,
  'F#5': 739.99, G5: 783.99, 'G#5': 830.61, A5: 880.0, 'A#5': 932.33, B5: 987.77,
  C6: 1046.5,
};

// All note names for MIDI conversion
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Convert note name to MIDI number
export function noteToMidi(note: string): number {
  const match = note.match(/^([A-G]#?)(\d)$/);
  if (!match) return 60; // Default to C4
  const [, noteName, octave] = match;
  const noteIndex = NOTE_NAMES.indexOf(noteName);
  return (parseInt(octave) + 1) * 12 + noteIndex;
}

// Convert MIDI to note name
export function midiToNote(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  const noteIndex = midi % 12;
  return `${NOTE_NAMES[noteIndex]}${octave}`;
}

// Helper to create exercise notes
function createNote(note: string, duration: number = 3): ExerciseNote {
  return {
    note,
    frequency: NOTE_FREQUENCIES[note] || 261.63,
    duration,
    midi: noteToMidi(note),
  };
}

// === EXERCISES ===

export const EXERCISES: Record<string, Exercise> = {
  warmup_scale: {
    id: 'warmup_scale',
    name: 'Warm-up Scale',
    description: 'Simple 5-note ascending scale to warm up your voice',
    difficulty: 'beginner',
    notes: [
      createNote('C4', 2),
      createNote('D4', 2),
      createNote('E4', 2),
      createNote('F4', 2),
      createNote('G4', 2),
    ],
  },

  descending_scale: {
    id: 'descending_scale',
    name: 'Descending Scale',
    description: '5-note descending scale',
    difficulty: 'beginner',
    notes: [
      createNote('G4', 2),
      createNote('F4', 2),
      createNote('E4', 2),
      createNote('D4', 2),
      createNote('C4', 2),
    ],
  },

  octave_jump: {
    id: 'octave_jump',
    name: 'Octave Jump',
    description: 'Practice jumping between octaves',
    difficulty: 'intermediate',
    notes: [
      createNote('C4', 2),
      createNote('C5', 2),
      createNote('C4', 2),
      createNote('C5', 2),
    ],
  },

  major_arpeggio: {
    id: 'major_arpeggio',
    name: 'Major Arpeggio',
    description: 'C major arpeggio up and down',
    difficulty: 'intermediate',
    notes: [
      createNote('C4', 1.5),
      createNote('E4', 1.5),
      createNote('G4', 1.5),
      createNote('C5', 2),
      createNote('G4', 1.5),
      createNote('E4', 1.5),
      createNote('C4', 2),
    ],
  },

  siren: {
    id: 'siren',
    name: 'Siren',
    description: 'Smooth transitions between notes',
    difficulty: 'advanced',
    notes: [
      createNote('C4', 2),
      createNote('E4', 2),
      createNote('G4', 2),
      createNote('B4', 2),
      createNote('C5', 3),
    ],
  },

  extended_range: {
    id: 'extended_range',
    name: 'Extended Range',
    description: 'Push your vocal range',
    difficulty: 'advanced',
    notes: [
      createNote('C3', 2),
      createNote('G3', 2),
      createNote('C4', 2),
      createNote('G4', 2),
      createNote('C5', 2),
      createNote('G5', 2),
    ],
  },

  range_test: {
    id: 'range_test',
    name: 'Full Range Test',
    description: 'Systematic range assessment from C3 to C6',
    difficulty: 'intermediate',
    notes: [
      createNote('C3', 1.5),
      createNote('D3', 1.5),
      createNote('E3', 1.5),
      createNote('F3', 1.5),
      createNote('G3', 1.5),
      createNote('A3', 1.5),
      createNote('B3', 1.5),
      createNote('C4', 1.5),
      createNote('D4', 1.5),
      createNote('E4', 1.5),
      createNote('F4', 1.5),
      createNote('G4', 1.5),
      createNote('A4', 1.5),
      createNote('B4', 1.5),
      createNote('C5', 1.5),
      createNote('D5', 1.5),
      createNote('E5', 1.5),
      createNote('F5', 1.5),
      createNote('G5', 1.5),
      createNote('A5', 1.5),
      createNote('B5', 1.5),
      createNote('C6', 1.5),
    ],
  },
};

// === BREATHING EXERCISES ===

export const BREATHING_EXERCISES: Record<string, BreathingExercise> = {
  four_seven_eight: {
    id: 'four_seven_eight',
    name: 'Breath Control',
    description: 'Diaphragmatic breathing for sustained tone',
    phases: [
      { type: 'inhale', duration: 4 },
      { type: 'hold', duration: 7 },
      { type: 'exhale', duration: 8 },
    ],
    cycles: 7,
  },

  box_breathing: {
    id: 'box_breathing',
    name: 'Box Breathing',
    description: 'Equal parts: inhale 4s, hold 4s, exhale 4s, hold 4s',
    phases: [
      { type: 'inhale', duration: 4 },
      { type: 'hold', duration: 4 },
      { type: 'exhale', duration: 4 },
      { type: 'hold', duration: 4 },
    ],
    cycles: 4,
  },
};

// === DAILY WORKOUTS ===

export const DAILY_WORKOUTS: DailyWorkout[] = [
  {
    id: 'quick_session',
    name: 'Quick Session',
    description: 'Perfect for daily practice',
    duration: '5 min',
    details: [
      'Range check (C3-C6)',
      'Pitch accuracy drill',
      'Basic scale patterns',
    ],
    exercises: [
      EXERCISES.warmup_scale,
      EXERCISES.descending_scale,
      EXERCISES.major_arpeggio,
    ],
    recommended: true,
  },
  {
    id: 'full_workout',
    name: 'Full Workout',
    description: 'Comprehensive voice training',
    duration: '15 min',
    details: [
      'Complete warm-up sequence',
      'Interval training',
      'Range expansion',
    ],
    exercises: [
      EXERCISES.warmup_scale,
      EXERCISES.descending_scale,
      EXERCISES.major_arpeggio,
      EXERCISES.octave_jump,
      EXERCISES.siren,
    ],
  },
];

// === EXERCISE CATEGORIES ===

export const EXERCISE_CATEGORIES: CategorizedExercises = {
  warmups: [EXERCISES.warmup_scale, EXERCISES.descending_scale],
  arpeggios: [EXERCISES.major_arpeggio, EXERCISES.octave_jump, EXERCISES.siren],
  range: [EXERCISES.range_test, EXERCISES.extended_range],
  breathing: [BREATHING_EXERCISES.four_seven_eight, BREATHING_EXERCISES.box_breathing],
};

export const CATEGORY_INFO: Record<ExerciseCategory, CategoryInfo> = {
  warmups: {
    title: 'Warmups',
    icon: 'flame-outline',
    description: 'Start your practice with gentle scales',
  },
  arpeggios: {
    title: 'Arpeggios & Intervals',
    icon: 'musical-notes-outline',
    description: 'Build control and accuracy',
  },
  range: {
    title: 'Range Building',
    icon: 'trending-up-outline',
    description: 'Expand your vocal range',
  },
  breathing: {
    title: 'Breathing',
    icon: 'water-outline',
    description: 'Master breath control',
  },
};

// === QUICK WARMUPS ===

export const QUICK_WARMUPS: QuickWarmup[] = [
  {
    id: 'morning_warmup',
    name: 'Morning Warmup',
    icon: 'sunny-outline',
    duration: '4 min',
    description: 'Perfect way to wake up your voice',
    breathingExercise: BREATHING_EXERCISES.four_seven_eight,
    exercises: [EXERCISES.warmup_scale, EXERCISES.descending_scale],
  },
  {
    id: 'breathing_only',
    name: 'Breathing Only',
    icon: 'water-outline',
    duration: '2 min',
    description: 'Focus on breath control and support',
    breathingExercise: BREATHING_EXERCISES.four_seven_eight,
    exercises: [],
  },
  {
    id: 'vocal_wakeup',
    name: 'Vocal Wake-up',
    icon: 'musical-notes-outline',
    duration: '3 min',
    description: 'Quick scales and arpeggios',
    exercises: [EXERCISES.warmup_scale, EXERCISES.descending_scale, EXERCISES.major_arpeggio],
  },
  {
    id: 'range_check',
    name: 'Check Your Range',
    icon: 'analytics-outline',
    duration: '2 min',
    description: 'Test your full vocal range',
    exercises: [EXERCISES.range_test],
  },
];

// === HELPER FUNCTIONS ===

export function getDefaultWorkout(): DailyWorkout {
  return DAILY_WORKOUTS[0];
}

export function getDefaultBreathingExercise(): BreathingExercise {
  return BREATHING_EXERCISES.four_seven_eight;
}

export function getExerciseById(id: string): Exercise | undefined {
  return EXERCISES[id];
}

export function getBreathingExerciseById(id: string): BreathingExercise | undefined {
  return BREATHING_EXERCISES[id];
}
