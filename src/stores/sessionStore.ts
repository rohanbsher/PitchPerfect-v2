/**
 * Session Store - User Progress & Settings
 *
 * Zustand store for managing user progress, settings, and session data.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  UserProgress,
  UserSettings,
  SessionRecord,
  VocalRange,
  DEFAULT_USER_PROGRESS,
  DEFAULT_USER_SETTINGS,
} from '../types';

interface SessionState {
  // Hydration state (for async storage loading)
  _hasHydrated: boolean;
  _setHasHydrated: (value: boolean) => void;

  // Data
  progress: UserProgress;
  settings: UserSettings;

  // Actions - Progress
  addSession: (session: SessionRecord) => void;
  updateStreak: () => void;
  updateVocalRange: (range: Partial<VocalRange>) => void;
  resetProgress: () => void;

  // Actions - Settings
  updateSettings: (settings: Partial<UserSettings>) => void;
  resetSettings: () => void;

  // Actions - Onboarding
  setUserProfile: (name: string, goal: 'accuracy' | 'range' | 'daily_practice') => void;
  completeOnboarding: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      // Hydration state - starts false, set to true after AsyncStorage loads
      _hasHydrated: false,
      _setHasHydrated: (value: boolean) => set({ _hasHydrated: value }),

      // Initial state
      progress: DEFAULT_USER_PROGRESS,
      settings: DEFAULT_USER_SETTINGS,

      // Progress actions
      addSession: (session: SessionRecord) => {
        set((state) => {
          const newHistory = [session, ...state.progress.sessionHistory].slice(
            0,
            100
          ); // Keep last 100 sessions
          const totalSessions = state.progress.totalSessions + 1;
          const totalPracticeTime =
            state.progress.totalPracticeTime + session.duration;

          // Recalculate average accuracy
          const allAccuracies = newHistory.map((s) => s.accuracy);
          const averageAccuracy =
            allAccuracies.reduce((a, b) => a + b, 0) / allAccuracies.length;

          // Track completed exercises
          const exercisesCompleted = [
            ...new Set([
              ...state.progress.exercisesCompleted,
              session.exerciseId,
            ]),
          ];

          return {
            progress: {
              ...state.progress,
              sessionHistory: newHistory,
              totalSessions,
              totalPracticeTime,
              averageAccuracy: Math.round(averageAccuracy),
              exercisesCompleted,
              lastSessionDate: session.date,
            },
          };
        });

        // Update streak after adding session
        get().updateStreak();
      },

      updateStreak: () => {
        set((state) => {
          const today = new Date().toISOString().split('T')[0];
          const lastDate = state.progress.streak.lastPracticeDate;

          let newCurrent = state.progress.streak.current;
          let newLongest = state.progress.streak.longest;

          if (lastDate === today) {
            // Already practiced today, no change
            return state;
          }

          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];

          if (lastDate === yesterdayStr) {
            // Continuing streak
            newCurrent += 1;
          } else if (lastDate !== today) {
            // Streak broken, start fresh
            newCurrent = 1;
          }

          newLongest = Math.max(newLongest, newCurrent);

          return {
            progress: {
              ...state.progress,
              streak: {
                current: newCurrent,
                longest: newLongest,
                lastPracticeDate: today,
              },
            },
          };
        });
      },

      updateVocalRange: (range: Partial<VocalRange>) => {
        set((state) => ({
          progress: {
            ...state.progress,
            vocalRange: {
              ...state.progress.vocalRange,
              ...range,
              lastUpdated: new Date().toISOString(),
            },
          },
        }));
      },

      resetProgress: () => {
        set({ progress: DEFAULT_USER_PROGRESS });
      },

      // Settings actions
      updateSettings: (settings: Partial<UserSettings>) => {
        set((state) => ({
          settings: {
            ...state.settings,
            ...settings,
          },
        }));
      },

      resetSettings: () => {
        set({ settings: DEFAULT_USER_SETTINGS });
      },

      // Onboarding
      setUserProfile: (
        name: string,
        goal: 'accuracy' | 'range' | 'daily_practice'
      ) => {
        set((state) => ({
          settings: {
            ...state.settings,
            userName: name,
            userGoal: goal,
          },
        }));
      },

      completeOnboarding: () => {
        set((state) => ({
          settings: {
            ...state.settings,
            hasCompletedOnboarding: true,
            onboardingCompletedDate: new Date().toISOString(),
          },
        }));
      },
    }),
    {
      name: 'pitchperfect-session',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        // Called when hydration completes (success or failure)
        state?._setHasHydrated(true);
      },
      partialize: (state) => ({
        // Don't persist hydration state - it's runtime only
        progress: state.progress,
        settings: state.settings,
      }),
    }
  )
);

// Selectors for common use cases
export const selectHasHydrated = (state: SessionState) => state._hasHydrated;

export const selectCurrentStreak = (state: SessionState) =>
  state.progress.streak.current;

export const selectTotalSessions = (state: SessionState) =>
  state.progress.totalSessions;

export const selectVocalRange = (state: SessionState) =>
  state.progress.vocalRange;

export const selectHasCompletedOnboarding = (state: SessionState) =>
  state.settings.hasCompletedOnboarding === true; // Strict boolean check

export const selectPianoVolume = (state: SessionState) =>
  state.settings.pianoVolume;

export const selectVoiceCoachEnabled = (state: SessionState) =>
  state.settings.voiceCoachEnabled;
