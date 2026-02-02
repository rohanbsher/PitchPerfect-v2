# PitchPerfect v2 - Architecture

> Last updated: 2026-02-01

## Tech Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Framework | React Native | 0.81.5 | Cross-platform mobile |
| Development | Expo | SDK 54 | Build tooling and managed workflow |
| Language | TypeScript | 5.9.x | Type-safe JavaScript |
| Navigation | React Navigation | 7.x | Native stack + bottom tabs |
| State | Zustand | 5.x | Lightweight state management |
| Audio | expo-av | 16.x | Audio playback (piano samples) |
| Native | Swift | - | YIN algorithm pitch detection |
| Persistence | AsyncStorage | 2.x | Local data storage |

## Directory Structure

```
PitchPerfect-v2/
├── App.tsx                     # Root component
├── index.ts                    # Entry point
├── app.json                    # Expo configuration
│
├── ios/
│   └── PitchPerfect/
│       └── PitchDetectorModule.swift  # Native YIN pitch detection
│
└── src/
    ├── types/                  # TypeScript type definitions
    │   ├── audio.types.ts      # PitchData, PlaybackResult
    │   ├── exercise.types.ts   # Exercise, NoteEvaluation
    │   └── session.types.ts    # UserProgress, SessionRecord
    │
    ├── constants/              # Configuration values
    │   ├── accuracy.constants.ts  # Thresholds (5/15/25/50 cents)
    │   └── exercises.constants.ts # Exercises and workouts
    │
    ├── core/                   # Pure business logic (fully tested)
    │   ├── accuracy/           # Cosine-based accuracy formula
    │   └── pitch/              # Freq/MIDI/note conversions
    │
    ├── audio/                  # Audio playback layer
    │   ├── AudioSession.ts     # iOS audio session config
    │   ├── AudioPlayer.ts      # Generic audio playback
    │   └── PianoPlayer.ts      # Piano note playback (⚠️ MOCK)
    │
    ├── engines/                # State machines
    │   ├── ExerciseSequencer.ts  # Exercise flow control
    │   ├── PitchEvaluator.ts     # Real-time scoring
    │   ├── BreathingEngine.ts    # Breathing exercise flow
    │   └── RangeCheckEngine.ts   # Vocal range detection
    │
    ├── hooks/                  # React hooks
    │   ├── usePitchDetector.ts # Native pitch detection
    │   └── useExercise.ts      # Exercise orchestration
    │
    ├── stores/                 # Zustand state management
    │   ├── exerciseStore.ts    # Ephemeral session state
    │   └── sessionStore.ts     # Persisted user progress
    │
    ├── components/             # UI components
    │   ├── pitch/              # PitchIndicator
    │   └── exercise/           # ExerciseCard, ProgressBar
    │
    ├── screens/                # Screen components
    │   ├── HomeScreen.tsx
    │   ├── PracticeScreen.tsx
    │   ├── ProgressScreen.tsx
    │   └── SettingsScreen.tsx
    │
    └── navigation/             # React Navigation
        └── AppNavigator.tsx
```

## Data Flow

### Exercise Flow (Happy Path)

```
1. USER STARTS EXERCISE
   HomeScreen → useExercise.start(exercise)
        │
        ▼
2. EXERCISE SEQUENCER CONTROLS FLOW
   ExerciseSequencer.start(exercise)
        │
        ├──► State: 'countdown' (3..2..1)
        │
        ▼
3. PIANO PLAYER PLAYS REFERENCE TONE
   PianoPlayer.playNote('C4')
        │
        ├──► ⚠️ Currently MOCKED - no actual audio
        │
        ▼
4. PITCH DETECTOR CAPTURES AUDIO
   PitchDetectorModule (Native Swift)
        │
        ├──► AVAudioEngine tap at 44.1kHz
        ├──► YIN algorithm detects pitch
        ├──► Sends 'onPitchDetected' events to JS
        │
        ▼
5. PITCH EVALUATOR SCORES
   PitchEvaluator.addSample(frequency, confidence)
        │
        ├──► Cosine-based accuracy formula
        │
        ▼
6. RESULTS STORED
   exerciseStore → sessionStore (persisted)
```

## Service Communication

```
┌─────────────────────┐
│   PracticeScreen    │
└──────────┬──────────┘
           │
┌──────────┼──────────┐
│          │          │
▼          ▼          ▼
useExercise usePitch   exerciseStore
    │       Detector       │
    │          │           │
    ▼          ▼           │
Exercise   Native          │
Sequencer  Module          │
    │          │           │
    ├────┬─────┤           │
    ▼    ▼     ▼           │
Piano  Pitch   onPitch     │
Player Eval    Detected────┘
(MOCK)
```

## Critical Issues

### 1. PianoPlayer Has NO AUDIO ⚠️

**Location**: `src/audio/PianoPlayer.ts:70-91`

```typescript
// THIS IS A MOCK - setTimeout pretending to play audio
async playFrequency(frequency: number): Promise<PlaybackResult> {
  return new Promise((resolve) => {
    this.isPlaying = true;
    const duration = 1500; // Fake duration
    setTimeout(() => {
      this.isPlaying = false;
      resolve({ success: true, duration });
    }, duration);
  });
}
```

**Fix Required**: Add piano sample assets + use expo-av for real playback

### 2. Native Module Not Integrated ⚠️

**What exists**: `ios/PitchPerfect/PitchDetectorModule.swift`

**What's missing**:
- No `expo prebuild` run
- No Objective-C bridge file (`PitchDetectorModule.m`)
- No bridging header

**Command needed**: `npx expo prebuild --platform ios`

### 3. No Piano Sample Assets

**Current assets/**: Only icons, no audio files

**Needed**: Piano samples (C2-C6) ~49 files

## Accuracy Formula (CORRECT)

```typescript
// Location: src/core/accuracy/accuracy.ts
// Cosine curve for smooth decay:
// - 5 cents = 100%
// - 15 cents ≈ 85%
// - 25 cents ≈ 50%
// - 50 cents = 0%

const normalized = (absCents - 5) / (50 - 5);
const accuracy = 50 * (1 + Math.cos(normalized * Math.PI));
```

## Environment Variables

Currently none required (no backend).

Future (when AI coaching added):
```
ANTHROPIC_API_KEY=sk-ant-...
```

## Known Gotchas

1. **Audio Session Conflicts**: expo-av playback and native recording can interfere
   - Solution: Configure for BOTH recording AND playback

2. **Native Module Undefined**: `NativeModules.PitchDetectorModule` is undefined
   - Cause: Running in Expo Go without prebuild
   - Solution: `npx expo prebuild && npx expo run:ios`

3. **Low Confidence Samples**: Filter samples below 0.5 confidence

## Build Commands

```bash
# Development
npm start                  # Expo dev server

# Native Build (required for pitch detection)
npx expo prebuild          # Generate native projects
npx expo run:ios           # Build native iOS app

# Testing
npm test                   # Run Jest tests
npm run test:coverage      # Coverage report
```

## Test Coverage

| Module | Current | Target |
|--------|---------|--------|
| core/accuracy | 100% | 80% |
| core/pitch | 100% | 80% |
| engines/* | 0% | 80% |
| hooks/* | 0% | 70% |
| stores/* | 0% | 80% |
