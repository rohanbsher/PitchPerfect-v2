/**
 * useExercise Hook
 *
 * Orchestration hook that combines exercise engine with stores.
 * Handles the complete exercise flow.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Exercise, NoteEvaluation, PitchData } from '../types';
import { ExerciseSequencer, SequencerCallbacks } from '../engines/ExerciseSequencer';
import { PitchEvaluator } from '../engines/PitchEvaluator';
import { useExerciseStore } from '../stores/exerciseStore';
import { useSessionStore } from '../stores/sessionStore';
import { usePitchDetector } from './usePitchDetector';
import { PianoPlayer } from '../audio/PianoPlayer';

interface UseExerciseOptions {
  playReferenceTone?: boolean;
  pianoVolume?: number;
}

interface UseExerciseResult {
  // State
  isRunning: boolean;
  isPracticing: boolean;
  currentNote: { note: string; frequency: number } | null;
  progress: { current: number; total: number };
  liveAccuracy: number | null;
  evaluations: NoteEvaluation[];

  // Actions
  startExercise: (exercise: Exercise) => Promise<void>;
  stopExercise: () => void;

  // Results
  averageAccuracy: number;
}

export function useExercise(options: UseExerciseOptions = {}): UseExerciseResult {
  const { playReferenceTone = true, pianoVolume = 80 } = options;

  // Refs for engines
  const sequencerRef = useRef<ExerciseSequencer | null>(null);
  const evaluatorRef = useRef<PitchEvaluator | null>(null);
  const pianoRef = useRef<PianoPlayer | null>(null);

  // Store hooks
  const store = useExerciseStore();
  const sessionStore = useSessionStore();

  // Local state
  const [liveAccuracy, setLiveAccuracy] = useState<number | null>(null);

  // Pitch detector
  const { start: startPitch, stop: stopPitch } = usePitchDetector({
    onPitchDetected: (pitch: PitchData) => {
      if (!evaluatorRef.current) return;

      evaluatorRef.current.addSample(pitch.frequency, pitch.confidence);
      store.setCurrentPitch(pitch);

      // Update live accuracy
      const accuracy = evaluatorRef.current.getLiveAccuracy();
      setLiveAccuracy(accuracy);
      store.setLiveAccuracy(accuracy);
    },
  });

  // Initialize engines
  useEffect(() => {
    pianoRef.current = new PianoPlayer({ volume: pianoVolume / 100 });
    evaluatorRef.current = new PitchEvaluator();

    return () => {
      pianoRef.current = null;
      evaluatorRef.current = null;
    };
  }, [pianoVolume]);

  // Start exercise
  const startExercise = useCallback(
    async (exercise: Exercise) => {
      // Stop any running exercise
      if (sequencerRef.current) {
        await sequencerRef.current.stop();
      }

      // Reset store
      store.startExercise(exercise);

      // Create sequencer with callbacks
      const callbacks: SequencerCallbacks = {
        onStateChange: (state) => {
          store.setState(state);
        },

        onNoteChange: async (note, index, total) => {
          store.setCurrentNote(note, index);

          // Set up evaluator for this note
          evaluatorRef.current?.setTarget(note.note, note.frequency);

          // Play reference tone
          if (playReferenceTone && pianoRef.current) {
            await pianoRef.current.playNote(note.note);
          }
        },

        onCountdown: (count) => {
          store.setCountdown(count);
        },

        onNoteComplete: (evaluation, index) => {
          store.addEvaluation(evaluation);
        },

        onExerciseComplete: (evaluations) => {
          // Stop pitch detection
          stopPitch();

          // Calculate session summary
          const avgAccuracy =
            evaluations.reduce((sum, e) => sum + e.accuracy, 0) /
            evaluations.length;
          const notesHit = evaluations.filter((e) => e.accuracy >= 70).length;

          // Save session to progress
          sessionStore.addSession({
            id: Date.now().toString(),
            date: new Date().toISOString(),
            exerciseId: exercise.id,
            exerciseName: exercise.name,
            duration: exercise.notes.reduce((sum, n) => sum + n.duration, 0),
            accuracy: Math.round(avgAccuracy),
            notesAttempted: evaluations.length,
            notesHit,
            noteAttempts: evaluations.map((e) => ({
              note: e.targetNote,
              targetFrequency: e.targetFrequency,
              actualFrequency: e.actualFrequency,
              accuracy: e.accuracy,
              duration: 0, // TODO: track actual duration
              timestamp: Date.now(),
            })),
          });
        },
      };

      sequencerRef.current = new ExerciseSequencer(callbacks, {
        playReferenceTone,
      });

      // Start pitch detection
      await startPitch();

      // Start the exercise
      await sequencerRef.current.start(exercise);
    },
    [playReferenceTone, store, sessionStore, startPitch, stopPitch]
  );

  // Stop exercise
  const stopExercise = useCallback(() => {
    sequencerRef.current?.stop();
    stopPitch();
    store.stopExercise();
    setLiveAccuracy(null);
  }, [stopPitch, store]);

  // Submit evaluation when listening ends
  useEffect(() => {
    if (store.state === 'evaluating' && evaluatorRef.current) {
      const evaluation = evaluatorRef.current.evaluate();
      if (evaluation && sequencerRef.current) {
        sequencerRef.current.submitEvaluation(evaluation);
      }
    }
  }, [store.state]);

  // Calculate average accuracy
  const averageAccuracy =
    store.evaluations.length > 0
      ? Math.round(
          store.evaluations.reduce((sum, e) => sum + e.accuracy, 0) /
            store.evaluations.length
        )
      : 0;

  return {
    isRunning: store.isRunning,
    isPracticing: store.state === 'listening',
    currentNote: store.currentNote
      ? { note: store.currentNote.note, frequency: store.currentNote.frequency }
      : null,
    progress: {
      current: store.currentNoteIndex,
      total: store.exercise?.notes.length ?? 0,
    },
    liveAccuracy,
    evaluations: store.evaluations,
    startExercise,
    stopExercise,
    averageAccuracy,
  };
}
