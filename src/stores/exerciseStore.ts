/**
 * Exercise Store - Current Exercise State
 *
 * Zustand store for managing the current exercise session.
 * Does NOT persist - resets each session.
 */

import { create } from 'zustand';
import {
  Exercise,
  ExerciseNote,
  ExerciseState,
  NoteEvaluation,
  BreathingExercise,
  BreathingState,
  BreathingPhase,
  PitchData,
} from '../types';

interface ExerciseStoreState {
  // Current exercise
  exercise: Exercise | null;
  breathingExercise: BreathingExercise | null;
  isBreathing: boolean;

  // State
  state: ExerciseState | BreathingState;
  isRunning: boolean;

  // Progress
  currentNoteIndex: number;
  currentNote: ExerciseNote | null;
  evaluations: NoteEvaluation[];

  // Breathing progress
  currentCycle: number;
  currentPhase: BreathingPhase | null;
  phaseProgress: number;

  // Live pitch data
  currentPitch: PitchData | null;
  liveAccuracy: number | null;

  // Countdown
  countdown: number | null;
  listeningCountdown: number | null;

  // Actions
  startExercise: (exercise: Exercise) => void;
  startBreathingExercise: (exercise: BreathingExercise) => void;
  stopExercise: () => void;
  setState: (state: ExerciseState | BreathingState) => void;
  setCurrentNote: (note: ExerciseNote | null, index: number) => void;
  addEvaluation: (evaluation: NoteEvaluation) => void;
  setCurrentPitch: (pitch: PitchData | null) => void;
  setLiveAccuracy: (accuracy: number | null) => void;
  setCountdown: (count: number | null) => void;
  setListeningCountdown: (count: number | null) => void;
  setBreathingProgress: (
    cycle: number,
    phase: BreathingPhase | null,
    progress: number
  ) => void;
  reset: () => void;
}

const initialState = {
  exercise: null,
  breathingExercise: null,
  isBreathing: false,
  state: 'idle' as ExerciseState,
  isRunning: false,
  currentNoteIndex: 0,
  currentNote: null,
  evaluations: [],
  currentCycle: 0,
  currentPhase: null,
  phaseProgress: 0,
  currentPitch: null,
  liveAccuracy: null,
  countdown: null,
  listeningCountdown: null,
};

export const useExerciseStore = create<ExerciseStoreState>()((set) => ({
  ...initialState,

  startExercise: (exercise: Exercise) => {
    set({
      ...initialState,
      exercise,
      isBreathing: false,
      isRunning: true,
      state: 'countdown',
    });
  },

  startBreathingExercise: (exercise: BreathingExercise) => {
    set({
      ...initialState,
      breathingExercise: exercise,
      isBreathing: true,
      isRunning: true,
      state: 'countdown',
    });
  },

  stopExercise: () => {
    set({
      ...initialState,
    });
  },

  setState: (state: ExerciseState | BreathingState) => {
    set({ state });
  },

  setCurrentNote: (note: ExerciseNote | null, index: number) => {
    set({ currentNote: note, currentNoteIndex: index });
  },

  addEvaluation: (evaluation: NoteEvaluation) => {
    set((state) => ({
      evaluations: [...state.evaluations, evaluation],
    }));
  },

  setCurrentPitch: (pitch: PitchData | null) => {
    set({ currentPitch: pitch });
  },

  setLiveAccuracy: (accuracy: number | null) => {
    set({ liveAccuracy: accuracy });
  },

  setCountdown: (count: number | null) => {
    set({ countdown: count });
  },

  setListeningCountdown: (count: number | null) => {
    set({ listeningCountdown: count });
  },

  setBreathingProgress: (
    cycle: number,
    phase: BreathingPhase | null,
    progress: number
  ) => {
    set({
      currentCycle: cycle,
      currentPhase: phase,
      phaseProgress: progress,
    });
  },

  reset: () => {
    set(initialState);
  },
}));

// Selectors
export const selectIsRunning = (state: ExerciseStoreState) => state.isRunning;

export const selectCurrentNote = (state: ExerciseStoreState) =>
  state.currentNote;

export const selectEvaluations = (state: ExerciseStoreState) =>
  state.evaluations;

export const selectExerciseProgress = (state: ExerciseStoreState) => ({
  currentIndex: state.currentNoteIndex,
  totalNotes: state.exercise?.notes.length ?? 0,
  progress:
    state.exercise?.notes.length
      ? state.currentNoteIndex / state.exercise.notes.length
      : 0,
});

export const selectAverageAccuracy = (state: ExerciseStoreState) => {
  if (state.evaluations.length === 0) return 0;
  const sum = state.evaluations.reduce((acc, e) => acc + e.accuracy, 0);
  return Math.round(sum / state.evaluations.length);
};
