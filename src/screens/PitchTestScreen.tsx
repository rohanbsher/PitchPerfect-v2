/**
 * PitchTestScreen - Test screen for native pitch detection module
 *
 * Displays real-time pitch detection data from the native module.
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { usePitchDetector } from '../hooks/usePitchDetector';

export function PitchTestScreen() {
  const {
    isRunning,
    state,
    permissionStatus,
    currentPitch,
    error,
    start,
    stop,
    requestPermission,
  } = usePitchDetector();

  const handleToggle = async () => {
    if (isRunning) {
      stop();
    } else {
      await start();
    }
  };

  const getButtonText = () => {
    switch (state) {
      case 'requesting_permission':
        return 'Requesting Permission...';
      case 'starting':
        return 'Starting...';
      case 'running':
        return 'Stop Detection';
      case 'stopping':
        return 'Stopping...';
      default:
        return 'Start Detection';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Pitch Detection Test</Text>

        {/* Status */}
        <View style={styles.statusContainer}>
          <Text style={styles.label}>State: {state}</Text>
          <Text style={styles.label}>Permission: {permissionStatus}</Text>
          {error && <Text style={styles.error}>Error: {error}</Text>}
        </View>

        {/* Pitch Data */}
        {currentPitch && (
          <View style={styles.pitchContainer}>
            <Text style={styles.noteText}>{currentPitch.note}</Text>
            <Text style={styles.frequencyText}>
              {currentPitch.frequency.toFixed(1)} Hz
            </Text>
            <Text style={styles.centsText}>
              {currentPitch.centsOff > 0 ? '+' : ''}
              {currentPitch.centsOff} cents
            </Text>
            <View style={styles.metersContainer}>
              <Text style={styles.label}>
                Confidence: {(currentPitch.confidence * 100).toFixed(0)}%
              </Text>
              <View style={styles.meterBackground}>
                <View
                  style={[
                    styles.meterFill,
                    { width: `${currentPitch.confidence * 100}%` },
                  ]}
                />
              </View>
              <Text style={styles.label}>
                Volume: {(currentPitch.rms * 100).toFixed(0)}%
              </Text>
              <View style={styles.meterBackground}>
                <View
                  style={[
                    styles.meterFill,
                    styles.volumeMeter,
                    { width: `${Math.min(currentPitch.rms * 200, 100)}%` },
                  ]}
                />
              </View>
            </View>
          </View>
        )}

        {!currentPitch && isRunning && (
          <View style={styles.pitchContainer}>
            <Text style={styles.waitingText}>Sing or hum a note...</Text>
          </View>
        )}

        {/* Control Button */}
        <Pressable
          style={[
            styles.button,
            isRunning && styles.buttonActive,
            state === 'starting' && styles.buttonDisabled,
          ]}
          onPress={handleToggle}
          disabled={state === 'starting' || state === 'stopping'}
        >
          <Text style={styles.buttonText}>{getButtonText()}</Text>
        </Pressable>

        {permissionStatus === 'denied' && (
          <Pressable style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>
              Request Permission Again
            </Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 32,
  },
  statusContainer: {
    marginBottom: 24,
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    color: '#888888',
    marginBottom: 4,
  },
  error: {
    fontSize: 14,
    color: '#ff6b6b',
    marginTop: 8,
  },
  pitchContainer: {
    alignItems: 'center',
    marginBottom: 32,
    backgroundColor: '#16213e',
    padding: 32,
    borderRadius: 16,
    width: '100%',
  },
  noteText: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#4ecca3',
  },
  frequencyText: {
    fontSize: 24,
    color: '#ffffff',
    marginTop: 8,
  },
  centsText: {
    fontSize: 18,
    color: '#888888',
    marginTop: 4,
  },
  metersContainer: {
    width: '100%',
    marginTop: 24,
  },
  meterBackground: {
    height: 8,
    backgroundColor: '#0f3460',
    borderRadius: 4,
    marginBottom: 16,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    backgroundColor: '#4ecca3',
    borderRadius: 4,
  },
  volumeMeter: {
    backgroundColor: '#e94560',
  },
  waitingText: {
    fontSize: 18,
    color: '#888888',
    fontStyle: 'italic',
  },
  button: {
    backgroundColor: '#4ecca3',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 30,
    marginTop: 16,
  },
  buttonActive: {
    backgroundColor: '#e94560',
  },
  buttonDisabled: {
    backgroundColor: '#555555',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
  },
  permissionButton: {
    marginTop: 16,
    padding: 12,
  },
  permissionButtonText: {
    fontSize: 14,
    color: '#4ecca3',
    textDecorationLine: 'underline',
  },
});
