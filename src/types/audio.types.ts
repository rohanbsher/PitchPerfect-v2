/**
 * Audio Type Definitions
 *
 * Types for audio playback, pitch detection, and related functionality.
 */

// Pitch detection result from native module
export interface PitchData {
  frequency: number; // Hz
  confidence: number; // 0-1
  note: string; // e.g., "C4"
  rms: number; // Volume level
  centsOff: number; // Cents deviation from perfect pitch (-50 to +50)
  timestamp: number; // Unix timestamp in milliseconds
}

// Audio playback status
export interface PlaybackStatus {
  isLoaded: boolean;
  isPlaying: boolean;
  isBuffering: boolean;
  didJustFinish: boolean;
  positionMillis: number;
  durationMillis: number;
  error?: string;
}

// Result from audio player
export interface PlaybackResult {
  success: boolean;
  duration: number; // Duration played in milliseconds
  error?: string;
}

// Piano note to play
export interface PianoNote {
  note: string; // e.g., "C4"
  frequency: number; // Hz
  midi: number; // MIDI note number
}

// Audio session configuration
export interface AudioSessionConfig {
  allowsRecordingIOS: boolean;
  playsInSilentModeIOS: boolean;
  staysActiveInBackground: boolean;
  shouldDuckAndroid: boolean;
}

// Pitch detector state
export type PitchDetectorState =
  | 'idle'
  | 'requesting_permission'
  | 'starting'
  | 'running'
  | 'stopping'
  | 'error';

// Permission status
export type PermissionStatus = 'undetermined' | 'granted' | 'denied';

// Audio player state
export type AudioPlayerState =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'error';
