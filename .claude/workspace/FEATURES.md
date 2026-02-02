# PitchPerfect v2 - Features

> Last updated: 2026-02-01

## Overview

PitchPerfect v2 is a ground-up rewrite of the vocal training app with:
- Clean, modular architecture (~200 lines per module vs 1200+ in v1)
- Comprehensive test coverage (82+ passing tests)
- Focused separation of concerns

---

## Shipped Features ✅

| Feature | Description | Tests |
|---------|-------------|-------|
| Accuracy Formula | Cosine-based decay (5→100%, 50→0%) | 31 tests |
| Pitch Utilities | Freq/MIDI/note conversions | 51 tests |
| Exercise Data | Warmups, arpeggios, breathing patterns | N/A |
| Type Definitions | Complete TypeScript types | N/A |

---

## In Development 🚧

| Feature | Status | Blocker |
|---------|--------|---------|
| Pitch Detection | Module exists, NOT INTEGRATED | Needs expo prebuild |
| Piano Playback | Mock only, NO AUDIO | Needs sample assets |
| Exercise Flow | Logic exists, untested | Needs Piano + Pitch |
| Breathing Engine | Logic exists, untested | Needs tests |
| Range Check | Logic exists, untested | Needs Pitch |

---

## Planned 📋

| Feature | Priority | Effort |
|---------|----------|--------|
| Voice Coaching (TTS) | Medium | Medium |
| Onboarding Flow | Medium | Medium |
| AI Feedback | Low | Medium |
| Daily Tips | Low | Low |
| Android Support | Medium | High |

---

## Feature Details

### 1. Pitch Detection (Native Module)

**Status**: EXISTS BUT NOT INTEGRATED

**What's Implemented**:
- Swift native module with YIN algorithm
- 44.1kHz sample rate, 2048 buffer size
- Event emission to React Native

**What's Missing**:
- Expo prebuild configuration
- React Native module bridge
- Audio session configuration

**Files**:
- `ios/PitchPerfect/PitchDetectorModule.swift` (exists)
- `src/hooks/usePitchDetector.ts` (exists, module not linked)

---

### 2. Piano Reference Tones

**Status**: BROKEN - Mock Implementation

**What's Implemented**:
- `PianoPlayer` class with correct interface
- Note name to MIDI/frequency conversion

**What's Missing**:
- Actual audio playback (uses setTimeout)
- Piano sample assets

**v1 Reference**:
```typescript
// v1 has actual audio assets
export const pianoSamples = {
  'C3': require('../../assets/audio/piano/C3.aiff'),
  // ... 22 total samples
};
```

---

### 3. Accuracy Evaluation ✅

**Status**: WORKING - 82 Passing Tests

**What's Implemented**:
- Cosine curve accuracy formula
- 5 cents = 100%, 15 cents ≈ 85%, 50 cents = 0%
- Rating system (excellent/good/acceptable/poor)

**Files**:
- `src/core/accuracy/accuracy.ts`
- `src/core/accuracy/__tests__/accuracy.test.ts`

---

### 4. Exercise Sequencer

**Status**: PARTIAL - Logic Exists, Not Tested

**What's Implemented**:
- State machine: countdown → playing_reference → listening → evaluating → feedback
- Note progression through exercise
- Callbacks for UI integration

**What's Missing**:
- Unit tests
- Integration with PianoPlayer
- Integration with PitchEvaluator

---

### 5. Breathing Exercises

**Status**: PARTIAL - Engine Exists, Not Tested

**What's Implemented**:
- `BreathingEngine` class with state machine
- Phase progression (inhale/hold/exhale)
- Cycle counting

**What's Missing**:
- Unit tests
- Voice cues for phases

---

### 6. Range Check

**Status**: PARTIAL - Engine Exists, Not Tested

**What's Implemented**:
- Two-prompt flow (lowest note, highest note)
- Pitch sample collection
- Median extraction

**What's Missing**:
- Unit tests
- Integration with pitch detector

---

### 7. Voice Coaching (TTS)

**Status**: NOT IMPLEMENTED

**v1 Had**:
- ElevenLabs AI voice primary
- iOS native voice fallback
- Exercise announcements
- Feedback based on accuracy

**What's Missing in v2**: Everything

---

### 8. Onboarding

**Status**: NOT IMPLEMENTED

**v1 Had**:
- 3-slide intro
- Name/goal collection
- Initial range check

**What's Missing in v2**: OnboardingScreen

---

### 9. Voice Assistant

**Status**: NOT IMPLEMENTED (Low Priority)

**v1 Had**:
- Speech recognition
- Intent parsing
- Voice commands

---

### 10. AI Coaching

**Status**: NOT IMPLEMENTED (Low Priority)

**v1 Had**:
- Claude API integration
- Real-time coaching tips
- Session summary feedback

---

## UI Screens Status

| Screen | Status | Notes |
|--------|--------|-------|
| HomeScreen | Basic | Missing voice assistant button |
| PracticeScreen | Shell | Needs pitch/piano integration |
| ProgressScreen | Minimal | Missing charts, calendar, achievements |
| SettingsScreen | Basic | Working toggles |
| OnboardingScreen | Missing | Needs creation |

---

## Implementation Order (Recommended)

### Phase 1: Core Audio (Make It Work)
1. Copy piano samples from v1 to v2
2. Implement real PianoPlayer with expo-av
3. Run expo prebuild and set up native module bridge
4. Test pitch detection in isolation

### Phase 2: Exercise Flow
1. Write tests for ExerciseSequencer
2. Integrate PianoPlayer with ExerciseSequencer
3. Integrate pitch detection with PitchEvaluator
4. Complete Practice Screen integration

### Phase 3: Polish
1. Add voice coaching (TTS)
2. Enhance Progress Screen
3. Add Onboarding
4. Write tests for BreathingEngine and RangeCheckEngine

### Phase 4: Nice-to-Have
1. Voice Assistant
2. AI Coaching
3. Advanced analytics

---

## Test Coverage Status

| Module | Tests | Status |
|--------|-------|--------|
| `core/accuracy` | 31 | ✅ PASSING |
| `core/pitch` | 51 | ✅ PASSING |
| `engines/ExerciseSequencer` | 0 | ❌ MISSING |
| `engines/BreathingEngine` | 0 | ❌ MISSING |
| `engines/RangeCheckEngine` | 0 | ❌ MISSING |
| `engines/PitchEvaluator` | 0 | ❌ MISSING |
| `stores/sessionStore` | 0 | ❌ MISSING |
| `audio/PianoPlayer` | 0 | ❌ MISSING |

---

## Assets Needed

### From v1 (Copy)
- `assets/audio/piano/*.aiff` (22 files, C3-C6)
- `assets/audio/voice/*.mp3` (16 files, coaching clips)

### To Generate/Download
- Full chromatic piano samples (C2-C6) if v1's 22 files insufficient
