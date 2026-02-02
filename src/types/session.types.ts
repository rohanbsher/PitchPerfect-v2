/**
 * Session & Progress Type Definitions
 *
 * Defines all types for tracking user progress, sessions, and settings.
 * Ported from PitchPerfect v1 userProgress.ts
 */

// Individual note attempt during an exercise
export interface NoteAttempt {
  note: string; // e.g., "C4"
  targetFrequency: number; // Hz
  actualFrequency: number; // Hz (average of samples)
  accuracy: number; // 0-100
  duration: number; // seconds
  timestamp: number; // Unix timestamp
}

// Single practice session record
export interface SessionRecord {
  id: string; // UUID
  date: string; // ISO date string
  exerciseId: string; // e.g., "warmup_scale"
  exerciseName: string; // e.g., "Warm-up Scale"
  workoutId?: string; // Optional workout ID if part of workout
  duration: number; // seconds
  accuracy: number; // 0-100 (overall)
  notesAttempted: number; // Total notes in exercise
  notesHit: number; // Notes with >70% accuracy
  noteAttempts: NoteAttempt[]; // Detailed per-note data
  lowestNote?: string; // Lowest note sung in session
  highestNote?: string; // Highest note sung in session
}

// Streak tracking
export interface StreakData {
  current: number; // Current streak (days)
  longest: number; // Longest streak ever
  lastPracticeDate: string; // ISO date string
}

// Vocal range tracking
export interface VocalRange {
  lowest: string; // e.g., "C3"
  lowestFrequency: number; // Hz
  highest: string; // e.g., "G5"
  highestFrequency: number; // Hz
  comfortableLow: string; // Comfortable lower limit
  comfortableHigh: string; // Comfortable upper limit
  lastUpdated: string; // ISO date string
}

// User's overall progress
export interface UserProgress {
  streak: StreakData;
  totalSessions: number;
  totalPracticeTime: number; // seconds
  sessionHistory: SessionRecord[];
  vocalRange: VocalRange;
  averageAccuracy: number; // 0-100
  exercisesCompleted: string[]; // Exercise IDs completed at least once
  favoritesExercises: string[]; // User-marked favorites
  lastSessionDate?: string; // ISO date string
}

// User settings
export interface UserSettings {
  // Audio
  pianoVolume: number; // 0-100
  voiceVolume: number; // 0-100

  // Display
  showNoteLabels: boolean;
  showCents: boolean;
  theme: 'dark' | 'light';

  // Voice Coaching
  voiceCoachEnabled: boolean;
  voiceCoachSpeed: number; // 0.5-2.0 (1.0 = normal)
  voiceCoachPitch: number; // 0.5-2.0 (1.0 = normal)
  skipDemonstrations: boolean; // Skip vocal demos, go straight to singing
  breathingVoiceEnabled: boolean; // Voice cues during breathing exercises

  // Notifications
  dailyReminderEnabled: boolean;
  dailyReminderTime: string; // HH:MM format

  // Account
  userName: string;
  userGoal: 'accuracy' | 'range' | 'daily_practice';

  // Onboarding
  hasCompletedOnboarding: boolean;
  onboardingCompletedDate?: string;
}

// Stats for display
export interface UserStats {
  currentStreak: number;
  longestStreak: number;
  totalSessions: number;
  totalPracticeTime: number; // seconds
  averageAccuracy: number;
  sessionsThisWeek: number;
  practiceTimeThisWeek: number; // seconds
  improvementRate: number; // Percentage change in accuracy over last 7 days
}

// AI Coach feedback
export interface AIFeedback {
  sessionId: string;
  feedback: string; // Main feedback message
  techniqueTip?: string; // Specific technique suggestion
  recommendedExercise?: string; // Exercise ID
  strengths: string[]; // What user did well
  improvements: string[]; // Areas to work on
  generatedAt: string; // ISO date string
}

// Daily tip cache
export interface DailyTip {
  tip: string;
  date: string; // ISO date string
  category: 'breathing' | 'technique' | 'practice' | 'motivation';
}

// Default values
export const DEFAULT_STREAK: StreakData = {
  current: 0,
  longest: 0,
  lastPracticeDate: '',
};

export const DEFAULT_VOCAL_RANGE: VocalRange = {
  lowest: 'C3',
  lowestFrequency: 130.81,
  highest: 'C5',
  highestFrequency: 523.25,
  comfortableLow: 'C3',
  comfortableHigh: 'C5',
  lastUpdated: '',
};

export const DEFAULT_USER_PROGRESS: UserProgress = {
  streak: DEFAULT_STREAK,
  totalSessions: 0,
  totalPracticeTime: 0,
  sessionHistory: [],
  vocalRange: DEFAULT_VOCAL_RANGE,
  averageAccuracy: 0,
  exercisesCompleted: [],
  favoritesExercises: [],
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  pianoVolume: 80,
  voiceVolume: 80,
  showNoteLabels: true,
  showCents: true,
  theme: 'dark',
  voiceCoachEnabled: true,
  voiceCoachSpeed: 1.0,
  voiceCoachPitch: 1.0,
  skipDemonstrations: false,
  breathingVoiceEnabled: true,
  dailyReminderEnabled: false,
  dailyReminderTime: '09:00',
  userName: '',
  userGoal: 'accuracy',
  hasCompletedOnboarding: false,
};
