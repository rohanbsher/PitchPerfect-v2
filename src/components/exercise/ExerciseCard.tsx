/**
 * ExerciseCard - Exercise selection card
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Exercise, Difficulty } from '../../types';

interface ExerciseCardProps {
  exercise: Exercise;
  onPress: () => void;
}

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  beginner: '#10B981',
  intermediate: '#F59E0B',
  advanced: '#EF4444',
};

export function ExerciseCard({ exercise, onPress }: ExerciseCardProps) {
  const difficultyColor = DIFFICULTY_COLORS[exercise.difficulty];
  const noteCount = exercise.notes.length;
  const totalDuration = exercise.notes.reduce((sum, n) => sum + n.duration, 0);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <Text style={styles.name}>{exercise.name}</Text>
        <View
          style={[styles.difficultyBadge, { backgroundColor: difficultyColor }]}
        >
          <Text style={styles.difficultyText}>{exercise.difficulty}</Text>
        </View>
      </View>

      <Text style={styles.description}>{exercise.description}</Text>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{noteCount} notes</Text>
        <Text style={styles.footerDot}>·</Text>
        <Text style={styles.footerText}>{Math.round(totalDuration)}s</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F9FAFB',
    flex: 1,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#111827',
    textTransform: 'capitalize',
  },
  description: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: '#6B7280',
  },
  footerDot: {
    fontSize: 13,
    color: '#6B7280',
    marginHorizontal: 6,
  },
});
