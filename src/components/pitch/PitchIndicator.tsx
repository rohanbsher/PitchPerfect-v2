/**
 * PitchIndicator - Visual pitch feedback component
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AccuracyRating } from '../../core/accuracy';

interface PitchIndicatorProps {
  note: string | null;
  centsOff: number;
  accuracy: number | null;
  rating: AccuracyRating | null;
  isActive: boolean;
}

const RATING_COLORS: Record<AccuracyRating, string> = {
  excellent: '#10B981',
  good: '#3B82F6',
  acceptable: '#F59E0B',
  poor: '#EF4444',
};

export function PitchIndicator({
  note,
  centsOff,
  accuracy,
  rating,
  isActive,
}: PitchIndicatorProps) {
  const indicatorColor = rating ? RATING_COLORS[rating] : '#6B7280';
  const centsDisplay = centsOff > 0 ? `+${centsOff}` : `${centsOff}`;

  return (
    <View style={styles.container}>
      {/* Main note display */}
      <View
        style={[
          styles.noteCircle,
          { borderColor: indicatorColor },
          isActive && styles.activeCircle,
        ]}
      >
        <Text style={[styles.noteText, { color: indicatorColor }]}>
          {note || '--'}
        </Text>
      </View>

      {/* Cents indicator */}
      <View style={styles.centsContainer}>
        <View style={styles.centsBar}>
          <View
            style={[
              styles.centsMarker,
              {
                left: `${50 + centsOff}%`,
                backgroundColor: indicatorColor,
              },
            ]}
          />
        </View>
        <Text style={styles.centsText}>
          {isActive ? `${centsDisplay} cents` : '--'}
        </Text>
      </View>

      {/* Accuracy display */}
      {accuracy !== null && (
        <View style={styles.accuracyContainer}>
          <Text style={[styles.accuracyText, { color: indicatorColor }]}>
            {accuracy}%
          </Text>
          {rating && (
            <Text style={[styles.ratingText, { color: indicatorColor }]}>
              {rating.charAt(0).toUpperCase() + rating.slice(1)}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
  },
  noteCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1F2937',
  },
  activeCircle: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  noteText: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  centsContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },
  centsBar: {
    width: '80%',
    height: 4,
    backgroundColor: '#374151',
    borderRadius: 2,
    position: 'relative',
  },
  centsMarker: {
    position: 'absolute',
    width: 8,
    height: 16,
    borderRadius: 4,
    top: -6,
    marginLeft: -4,
  },
  centsText: {
    color: '#9CA3AF',
    fontSize: 14,
    marginTop: 8,
  },
  accuracyContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  accuracyText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  ratingText: {
    fontSize: 18,
    marginTop: 4,
  },
});
