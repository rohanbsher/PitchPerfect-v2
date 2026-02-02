/**
 * HomeScreen - Main dashboard
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSessionStore, selectCurrentStreak, selectTotalSessions } from '../stores';
import { QUICK_WARMUPS, EXERCISE_CATEGORIES, CATEGORY_INFO } from '../constants';

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const currentStreak = useSessionStore(selectCurrentStreak);
  const totalSessions = useSessionStore(selectTotalSessions);

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Ready to practice?</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{currentStreak}</Text>
            <Text style={styles.statLabel}>day streak</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{totalSessions}</Text>
            <Text style={styles.statLabel}>sessions</Text>
          </View>
        </View>
      </View>

      {/* Quick Warmups */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Start</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {QUICK_WARMUPS.slice(0, 3).map((warmup) => (
            <TouchableOpacity
              key={warmup.id}
              style={styles.warmupCard}
              onPress={() =>
                navigation.navigate('Practice', { warmupId: warmup.id })
              }
            >
              <Text style={styles.warmupName}>{warmup.name}</Text>
              <Text style={styles.warmupDuration}>{warmup.duration}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Categories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Exercises</Text>
        {(Object.keys(CATEGORY_INFO) as Array<keyof typeof CATEGORY_INFO>).map(
          (category) => (
            <TouchableOpacity
              key={category}
              style={styles.categoryCard}
              onPress={() =>
                navigation.navigate('Practice', { category })
              }
            >
              <View style={styles.categoryContent}>
                <Text style={styles.categoryTitle}>
                  {CATEGORY_INFO[category].title}
                </Text>
                <Text style={styles.categoryDescription}>
                  {CATEGORY_INFO[category].description}
                </Text>
              </View>
              <Text style={styles.categoryArrow}>→</Text>
            </TouchableOpacity>
          )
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
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F9FAFB',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 24,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10B981',
  },
  statLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#F9FAFB',
    marginBottom: 16,
  },
  warmupCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    width: 140,
  },
  warmupName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F9FAFB',
    marginBottom: 8,
  },
  warmupDuration: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  categoryCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryContent: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F9FAFB',
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  categoryArrow: {
    fontSize: 24,
    color: '#6B7280',
  },
});
