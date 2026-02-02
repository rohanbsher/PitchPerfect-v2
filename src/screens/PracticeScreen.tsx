/**
 * PracticeScreen - Exercise practice interface
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { PitchIndicator } from '../components/pitch';
import { ProgressBar } from '../components/exercise';
import { useExercise } from '../hooks';
import { useExerciseStore } from '../stores';
import { EXERCISES, EXERCISE_CATEGORIES } from '../constants';
import { Exercise, ExerciseCategory } from '../types';
import { getAccuracyRating } from '../core/accuracy';

type PracticeRouteParams = {
  Practice: {
    exerciseId?: string;
    warmupId?: string;
    category?: ExerciseCategory;
  };
};

export function PracticeScreen() {
  const route = useRoute<RouteProp<PracticeRouteParams, 'Practice'>>();
  const navigation = useNavigation();

  const { exerciseId, warmupId, category } = route.params || {};

  const {
    isRunning,
    isPracticing,
    currentNote,
    progress,
    liveAccuracy,
    evaluations,
    startExercise,
    stopExercise,
    averageAccuracy,
  } = useExercise();

  const store = useExerciseStore();
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null
  );

  // Get exercises for the category
  const exercises = category
    ? EXERCISE_CATEGORIES[category]?.filter(
        (e): e is Exercise => 'notes' in e
      ) ?? []
    : [];

  // Get initial exercise
  useEffect(() => {
    if (exerciseId && EXERCISES[exerciseId]) {
      setSelectedExercise(EXERCISES[exerciseId]);
    } else if (exercises.length > 0) {
      setSelectedExercise(exercises[0]);
    }
  }, [exerciseId, exercises]);

  const handleStart = useCallback(() => {
    if (selectedExercise) {
      startExercise(selectedExercise);
    }
  }, [selectedExercise, startExercise]);

  const handleStop = useCallback(() => {
    stopExercise();
  }, [stopExercise]);

  // Current pitch display
  const displayNote = isPracticing ? store.currentPitch?.note : null;
  const displayCents = isPracticing ? store.currentPitch?.centsOff ?? 0 : 0;
  const displayRating =
    liveAccuracy !== null ? getAccuracyRating(liveAccuracy) : null;

  if (!selectedExercise) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>No exercise selected</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{selectedExercise.name}</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Main content */}
      <View style={styles.content}>
        {/* Target note */}
        {currentNote && (
          <View style={styles.targetContainer}>
            <Text style={styles.targetLabel}>Target</Text>
            <Text style={styles.targetNote}>{currentNote.note}</Text>
          </View>
        )}

        {/* Pitch indicator */}
        <PitchIndicator
          note={displayNote ?? null}
          centsOff={displayCents}
          accuracy={liveAccuracy}
          rating={displayRating}
          isActive={isPracticing}
        />

        {/* Progress */}
        {isRunning && (
          <ProgressBar
            current={progress.current}
            total={progress.total}
            label="Progress"
          />
        )}

        {/* State indicator */}
        <View style={styles.stateContainer}>
          <Text style={styles.stateText}>
            {store.state === 'countdown' && `Get ready... ${store.countdown}`}
            {store.state === 'playing_reference' && 'Listen...'}
            {store.state === 'listening' && 'Sing!'}
            {store.state === 'evaluating' && 'Evaluating...'}
            {store.state === 'showing_feedback' &&
              `${evaluations[evaluations.length - 1]?.accuracy ?? 0}%`}
            {store.state === 'complete' && `Complete! ${averageAccuracy}% avg`}
          </Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        {!isRunning ? (
          <TouchableOpacity style={styles.startButton} onPress={handleStart}>
            <Text style={styles.startButtonText}>Start</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.stopButton} onPress={handleStop}>
            <Text style={styles.stopButtonText}>Stop</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 18,
    marginBottom: 20,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#374151',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#F9FAFB',
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backArrow: {
    fontSize: 24,
    color: '#F9FAFB',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F9FAFB',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  targetContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  targetLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  targetNote: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#F9FAFB',
  },
  stateContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  stateText: {
    fontSize: 18,
    color: '#9CA3AF',
  },
  controls: {
    padding: 24,
    paddingBottom: 40,
  },
  startButton: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '600',
  },
  stopButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  stopButtonText: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '600',
  },
});
