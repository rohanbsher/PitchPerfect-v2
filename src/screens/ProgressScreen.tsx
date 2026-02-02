/**
 * ProgressScreen - User progress and stats
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSessionStore, selectVocalRange } from '../stores';

export function ProgressScreen() {
  const progress = useSessionStore((state) => state.progress);
  const vocalRange = useSessionStore(selectVocalRange);

  // Calculate stats
  const totalMinutes = Math.floor(progress.totalPracticeTime / 60);
  const sessionsThisWeek = progress.sessionHistory.filter((s) => {
    const sessionDate = new Date(s.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return sessionDate > weekAgo;
  }).length;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Progress</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{progress.streak.current}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{progress.streak.longest}</Text>
          <Text style={styles.statLabel}>Best Streak</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{progress.totalSessions}</Text>
          <Text style={styles.statLabel}>Total Sessions</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{totalMinutes}</Text>
          <Text style={styles.statLabel}>Minutes Practiced</Text>
        </View>
      </View>

      {/* Vocal Range */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Vocal Range</Text>
        <View style={styles.rangeCard}>
          <View style={styles.rangeEndpoint}>
            <Text style={styles.rangeNote}>{vocalRange.lowest}</Text>
            <Text style={styles.rangeLabel}>Lowest</Text>
          </View>
          <View style={styles.rangeLine} />
          <View style={styles.rangeEndpoint}>
            <Text style={styles.rangeNote}>{vocalRange.highest}</Text>
            <Text style={styles.rangeLabel}>Highest</Text>
          </View>
        </View>
      </View>

      {/* Accuracy */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Average Accuracy</Text>
        <View style={styles.accuracyCard}>
          <Text style={styles.accuracyValue}>{progress.averageAccuracy}%</Text>
          <Text style={styles.accuracyLabel}>
            Based on {progress.totalSessions} sessions
          </Text>
        </View>
      </View>

      {/* This Week */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>This Week</Text>
        <View style={styles.weekCard}>
          <Text style={styles.weekValue}>{sessionsThisWeek}</Text>
          <Text style={styles.weekLabel}>sessions completed</Text>
        </View>
      </View>

      {/* Recent Sessions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Sessions</Text>
        {progress.sessionHistory.length === 0 ? (
          <Text style={styles.emptyText}>
            No sessions yet. Start practicing!
          </Text>
        ) : (
          progress.sessionHistory.slice(0, 5).map((session) => (
            <View key={session.id} style={styles.sessionCard}>
              <View>
                <Text style={styles.sessionName}>{session.exerciseName}</Text>
                <Text style={styles.sessionDate}>
                  {new Date(session.date).toLocaleDateString()}
                </Text>
              </View>
              <Text style={styles.sessionAccuracy}>{session.accuracy}%</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F9FAFB',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
  },
  statCard: {
    width: '50%',
    padding: 8,
  },
  statCardInner: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#10B981',
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: -8,
    backgroundColor: '#1F2937',
    textAlign: 'center',
    paddingBottom: 16,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F9FAFB',
    marginBottom: 12,
  },
  rangeCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rangeEndpoint: {
    alignItems: 'center',
  },
  rangeNote: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10B981',
  },
  rangeLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  rangeLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#374151',
    marginHorizontal: 16,
  },
  accuracyCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  accuracyValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#10B981',
  },
  accuracyLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  weekCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  weekValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  weekLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 14,
    textAlign: 'center',
    padding: 20,
  },
  sessionCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#F9FAFB',
  },
  sessionDate: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 2,
  },
  sessionAccuracy: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
  },
});
