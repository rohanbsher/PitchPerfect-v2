# PitchPerfect v2 - Project Context

> Last updated: 2026-02-01

## Current State

**Status**: Foundation complete, blocked on audio assets and native module integration.

### What Works
- Core accuracy formula (cosine curve) - 31 passing tests
- Pitch utilities (freq/MIDI/note conversions) - 51 passing tests
- Exercise data definitions - comprehensive workout library
- TypeScript compilation - no errors
- Basic screen shells - Home, Practice, Progress, Settings

### What Doesn't Work
- **Piano playback** - Mock implementation (setTimeout, no audio)
- **Pitch detection** - Native module exists but not integrated
- **Exercise flow** - Logic exists but untested, needs Piano + Pitch

---

## Architecture Overview

```
PitchPerfect-v2/
├── ios/PitchPerfect/
│   └── PitchDetectorModule.swift    # Native YIN pitch detection (EXISTS)
│
└── src/
    ├── core/                        # Pure business logic (TESTED)
    │   ├── accuracy/                # Fixed accuracy formula ✅
    │   └── pitch/                   # Frequency conversions ✅
    │
    ├── audio/                       # Audio playback layer
    │   ├── AudioPlayer.ts           # Status-based completion ✅
    │   └── PianoPlayer.ts           # MOCK - needs real audio ⚠️
    │
    ├── engines/                     # State machines
    │   ├── ExerciseSequencer.ts     # Flow control (UNTESTED)
    │   ├── PitchEvaluator.ts        # Scoring (UNTESTED)
    │   ├── BreathingEngine.ts       # Breathing (UNTESTED)
    │   └── RangeCheckEngine.ts      # Range detection (UNTESTED)
    │
    ├── stores/                      # Zustand state management
    │   ├── exerciseStore.ts         # Session state
    │   └── sessionStore.ts          # Persisted progress
    │
    ├── hooks/                       # React hooks
    │   └── usePitchDetector.ts      # Module not linked ⚠️
    │
    └── screens/                     # UI screens
        ├── HomeScreen.tsx           # Basic shell
        ├── PracticeScreen.tsx       # Basic shell
        ├── ProgressScreen.tsx       # Stats display
        └── SettingsScreen.tsx       # Working toggles
```

---

## Key Decisions Made

### 1. Accuracy Formula (CRITICAL FIX)
- **Old (v1)**: `100 - centsDiff` (50 cents = 50% - WRONG)
- **New (v2)**: Cosine curve (5 cents = 100%, 15 cents ≈ 85%, 50 cents = 0%)
- **Location**: `src/core/accuracy/accuracy.ts`
- **Tests**: 31 passing in `src/core/accuracy/__tests__/`

### 2. Audio Playback Pattern
- **Old (v1)**: `await delay(800)` timing guesses
- **New (v2)**: `onPlaybackStatusUpdate` completion detection
- **Location**: `src/audio/AudioPlayer.ts`

### 3. Engine Architecture
- **Old (v1)**: 1,239-line ExerciseEngine monolith
- **New (v2)**: Split into focused modules
  - ExerciseSequencer (~180 lines) - flow only
  - PitchEvaluator (~100 lines) - scoring only
  - BreathingEngine (~120 lines) - breathing only

### 4. State Management
- **Choice**: Zustand with subscribeWithSelector middleware
- **Rationale**: High-frequency pitch updates without re-renders

---

## Critical Issues

### 1. PianoPlayer Has NO AUDIO
**File**: `src/audio/PianoPlayer.ts:70-91`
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
**Fix**: Add piano sample assets + use expo-av for real playback

### 2. Native Module Not Integrated
**What exists**: `ios/PitchPerfect/PitchDetectorModule.swift`
**What's missing**:
- No `expo prebuild` run
- No Objective-C bridge file
- No bridging header

**Fix**: Run `npx expo prebuild --platform ios`

### 3. No Piano Sample Assets
**Current**: `assets/` has only icons
**Needed**: Piano samples (C2-C6, ~49 files)
**Source**: Copy from v1 at `../PitchPerfect/assets/audio/piano/`

---

## Recent Session History

### Session: 2026-02-01 (Initial Documentation)
**What was done**:
- Created `.claude/` directory structure
- Wrote ARCHITECTURE.md with complete tech stack and data flow
- Wrote FEATURES.md with feature status tracking
- Created TODO.md with prioritized task list
- Analyzed git changes from v1

**Blockers identified**:
- Piano samples missing
- Native module needs expo prebuild
- Tests missing for engines

---

## Environment Setup

```bash
# Prerequisites
node >= 18.0.0
npm >= 9.0.0
Xcode >= 15.0 (for iOS builds)

# Install
npm install

# Development
npm start          # Expo dev server
npm test           # Run Jest tests

# Native Build (required for pitch detection)
npx expo prebuild  # Generate native projects
npx expo run:ios   # Build and run on iOS
```

---

## Related Files

- **Project README**: `CLAUDE.md` (quick reference)
- **Architecture**: `.claude/workspace/ARCHITECTURE.md`
- **Features**: `.claude/workspace/FEATURES.md`
- **Tasks**: `.claude/agents/TODO.md`
- **Sessions**: `.claude/agents/sessions/`

---

## Next Steps (Priority Order)

1. **Copy piano samples** from v1 (`../PitchPerfect/assets/audio/piano/`)
2. **Run expo prebuild** to set up native module
3. **Write tests** for ExerciseSequencer (highest value)
4. **Implement real PianoPlayer** with expo-av
5. **Test pitch detection** on iOS simulator
