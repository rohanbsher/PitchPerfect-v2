# PitchPerfect v2 - Technical Architecture

## Overview

PitchPerfect is a vocal training app built with React Native (Expo SDK 54). The v2 rebuild fixes critical bugs from v1 and introduces a modular architecture.

## Directory Structure

```
src/
├── types/              # TypeScript type definitions
├── constants/          # Accuracy thresholds, exercise data
├── core/               # Pure business logic (tested)
│   ├── accuracy/       # Cosine-based accuracy formula
│   └── pitch/          # Frequency/note conversions
├── audio/              # Audio playback
│   ├── AudioPlayer.ts  # Status-based completion
│   └── PianoPlayer.ts  # Piano note playback
├── engines/            # State machine engines
│   ├── ExerciseSequencer.ts  # Exercise flow (~180 lines)
│   ├── BreathingEngine.ts    # Breathing exercises (~120 lines)
│   ├── PitchEvaluator.ts     # Scoring logic (~100 lines)
│   └── RangeCheckEngine.ts   # Vocal range detection
├── stores/             # Zustand state management
├── hooks/              # React hooks
├── components/         # UI components
├── screens/            # Screen components
└── navigation/         # React Navigation setup

ios/
└── PitchPerfect/
    └── PitchDetectorModule.swift  # Native YIN pitch detection
```

## Key Design Decisions

### 1. Engine Pattern
Engines are state machines that emit callbacks instead of managing state directly:
```typescript
const engine = new ExerciseSequencer({
  onStateChange: (state) => store.setState(state),
  onNoteComplete: (evaluation) => store.addEvaluation(evaluation),
});
```

### 2. Audio Completion via Status Updates
Uses `onPlaybackStatusUpdate` instead of timing delays:
```typescript
await new Promise((resolve) => {
  sound.setOnPlaybackStatusUpdate((status) => {
    if (status.didJustFinish) resolve();
  });
});
```

### 3. Cosine-Based Accuracy
Accuracy = cos(centsDiff * π / 100) transformed to 0-100 scale:
- 0 cents = 100%
- 15 cents ≈ 85%
- 50 cents = 0%

## State Management

- **sessionStore:** Persisted user progress/settings (AsyncStorage)
- **exerciseStore:** Ephemeral exercise session state

## Native Module

The pitch detector is a Swift module using YIN algorithm:
- Location: `ios/PitchPerfect/PitchDetectorModule.swift`
- Events: `onPitchDetected` with frequency, note, cents, confidence
