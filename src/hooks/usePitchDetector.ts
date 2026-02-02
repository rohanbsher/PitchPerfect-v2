/**
 * usePitchDetector Hook
 *
 * React hook for pitch detection using the native module.
 * Handles permission requests, starting/stopping, and pitch events.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  NativeModules,
  NativeEventEmitter,
  Platform,
  EmitterSubscription,
} from 'react-native';
import { PitchData, PitchDetectorState, PermissionStatus } from '../types';
import { configureForRecording } from '../audio/AudioSession';

const { PitchDetectorModule } = NativeModules;

interface UsePitchDetectorOptions {
  onPitchDetected?: (pitch: PitchData) => void;
  autoStart?: boolean;
}

interface UsePitchDetectorResult {
  isRunning: boolean;
  state: PitchDetectorState;
  permissionStatus: PermissionStatus;
  currentPitch: PitchData | null;
  error: string | null;
  start: () => Promise<boolean>;
  stop: () => void;
  requestPermission: () => Promise<boolean>;
}

/**
 * Hook for native pitch detection
 */
export function usePitchDetector(
  options: UsePitchDetectorOptions = {}
): UsePitchDetectorResult {
  const { onPitchDetected, autoStart = false } = options;

  const [state, setState] = useState<PitchDetectorState>('idle');
  const [permissionStatus, setPermissionStatus] =
    useState<PermissionStatus>('undetermined');
  const [currentPitch, setCurrentPitch] = useState<PitchData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const subscriptionRef = useRef<EmitterSubscription | null>(null);
  const onPitchDetectedRef = useRef(onPitchDetected);

  // Keep callback ref updated
  useEffect(() => {
    onPitchDetectedRef.current = onPitchDetected;
  }, [onPitchDetected]);

  // Check if native module is available
  const isAvailable = PitchDetectorModule != null;

  // Request microphone permission
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isAvailable) {
      setError('Pitch detection not available on this platform');
      return false;
    }

    setState('requesting_permission');
    try {
      const result = await PitchDetectorModule.requestPermissions();
      const granted = result === 'granted';
      setPermissionStatus(granted ? 'granted' : 'denied');
      setState('idle');
      return granted;
    } catch (e) {
      setError('Failed to request microphone permission');
      setState('error');
      return false;
    }
  }, [isAvailable]);

  // Start pitch detection
  const start = useCallback(async (): Promise<boolean> => {
    if (!isAvailable) {
      setError('Pitch detection not available');
      return false;
    }

    if (state === 'running') {
      return true;
    }

    // Check/request permission
    if (permissionStatus !== 'granted') {
      const granted = await requestPermission();
      if (!granted) {
        setError('Microphone permission denied');
        return false;
      }
    }

    // Configure audio session
    await configureForRecording();

    setState('starting');
    setError(null);

    return new Promise((resolve) => {
      PitchDetectorModule.startPitchDetection(
        (err: string | null, result: string | null) => {
          if (err) {
            setError(err);
            setState('error');
            resolve(false);
          } else if (result === 'started' || result === 'already_running') {
            setState('running');
            resolve(true);
          } else {
            setState('idle');
            resolve(false);
          }
        }
      );
    });
  }, [isAvailable, state, permissionStatus, requestPermission]);

  // Stop pitch detection
  const stop = useCallback(() => {
    if (!isAvailable) return;

    setState('stopping');
    PitchDetectorModule.stopPitchDetection();
    setState('idle');
    setCurrentPitch(null);
  }, [isAvailable]);

  // Set up event listener
  useEffect(() => {
    if (!isAvailable || Platform.OS !== 'ios') return;

    const eventEmitter = new NativeEventEmitter(PitchDetectorModule);

    subscriptionRef.current = eventEmitter.addListener(
      'onPitchDetected',
      (data: PitchData) => {
        setCurrentPitch(data);
        onPitchDetectedRef.current?.(data);
      }
    );

    return () => {
      subscriptionRef.current?.remove();
      subscriptionRef.current = null;
    };
  }, [isAvailable]);

  // Auto-start if enabled
  useEffect(() => {
    if (autoStart && permissionStatus === 'granted') {
      start();
    }
  }, [autoStart, permissionStatus, start]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (state === 'running') {
        stop();
      }
    };
  }, [state, stop]);

  return {
    isRunning: state === 'running',
    state,
    permissionStatus,
    currentPitch,
    error,
    start,
    stop,
    requestPermission,
  };
}

// Re-export types for convenience
export type { PitchData, PitchDetectorState, PermissionStatus };
