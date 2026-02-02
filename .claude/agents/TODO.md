# PitchPerfect v2 - Task List

> Last updated: 2026-02-01

## Legend
- [ ] Pending
- [x] Completed
- [~] In Progress
- [!] Blocked

---

## Phase 1: Core Audio (CRITICAL)

### 1.1 Piano Playback
- [!] **Implement real PianoPlayer** - BLOCKED: No audio assets
  - Current: `src/audio/PianoPlayer.ts` uses setTimeout (mock)
  - Need: Piano sample files (C2-C6, ~49 .aiff files)
  - Solution: Copy from v1 or generate new samples
  - Files: `src/audio/PianoPlayer.ts:70-91`

- [ ] **Copy piano samples from v1**
  - Source: `../PitchPerfect/assets/audio/piano/*.aiff`
  - Dest: `assets/audio/piano/`
  - Expected: 22+ files (C3-C6)

- [ ] **Implement expo-av playback**
  - Use `onPlaybackStatusUpdate` for completion detection
  - Reference: `src/audio/AudioPlayer.ts` (has correct pattern)

### 1.2 Native Pitch Detection
- [~] **PitchDetectorModule exists** - Needs integration
  - Swift code: `ios/PitchPerfect/PitchDetectorModule.swift` (218 lines, working YIN algorithm)
  - Hook: `src/hooks/usePitchDetector.ts` (exists, module not linked)

- [ ] **Run expo prebuild**
  - Command: `npx expo prebuild --platform ios`
  - Creates: Native iOS project with module linking

- [ ] **Create Objective-C bridge**
  - File: `ios/PitchPerfect/PitchDetectorModule.m`
  - Purpose: Bridge Swift to React Native

- [ ] **Test pitch detection in isolation**
  - Create test screen with real-time frequency display
  - Verify event emission works

---

## Phase 2: Exercise Flow

### 2.1 ExerciseSequencer
- [x] **Create ExerciseSequencer module** - DONE
  - File: `src/engines/ExerciseSequencer.ts`
  - States: countdown → playing_reference → listening → evaluating → feedback
  - Lines: ~180 (target was <200)

- [ ] **Write unit tests**
  - Target: 80% coverage
  - Focus: State transitions, callback invocation

- [ ] **Integrate with PianoPlayer**
  - Replace mock `playNote()` with real audio
  - Blocked by: Phase 1.1 completion

### 2.2 PitchEvaluator
- [x] **Create PitchEvaluator module** - DONE
  - File: `src/engines/PitchEvaluator.ts`
  - Implements: Sample collection, accuracy calculation
  - Lines: ~100

- [ ] **Write unit tests**
  - Test: Sample filtering, accuracy formula
  - Test: Edge cases (no samples, all low confidence)

### 2.3 BreathingEngine
- [x] **Create BreathingEngine module** - DONE
  - File: `src/engines/BreathingEngine.ts`
  - States: inhale → hold → exhale (cycles)
  - Lines: ~120

- [ ] **Write unit tests**
  - Test: Phase progression, cycle counting

---

## Phase 3: State & Persistence

### 3.1 Zustand Stores
- [x] **Create exerciseStore** - DONE
  - File: `src/stores/exerciseStore.ts`
  - Purpose: Ephemeral session state

- [x] **Create sessionStore** - DONE
  - File: `src/stores/sessionStore.ts`
  - Purpose: Persisted user progress

- [ ] **Write tests for stores**
  - Test: State mutations, selectors
  - Test: AsyncStorage persistence

### 3.2 Storage Layer
- [ ] **Verify storage integration**
  - AsyncStorage for hot data
  - Confirm data migration works

---

## Phase 4: UI & Screens

### 4.1 Screens
- [x] **HomeScreen** - Basic shell exists
- [x] **PracticeScreen** - Basic shell exists
- [x] **ProgressScreen** - Basic implementation
- [x] **SettingsScreen** - Basic implementation

- [ ] **Create OnboardingScreen**
  - 3-slide intro
  - Name/goal collection
  - Initial range check trigger

- [ ] **Enhance ProgressScreen**
  - Add charts (accuracy over time)
  - Add calendar view
  - Add achievements

### 4.2 Components
- [x] **PitchIndicator** - In `src/features/practice/components/`
- [ ] **Connect PitchIndicator to real pitch data**
- [ ] **Create ExerciseCard component**
- [ ] **Create ProgressBar component**

---

## Phase 5: Voice Coaching (Optional)

- [ ] **Implement VoiceCoach service**
  - ElevenLabs AI voice (primary)
  - iOS native voice (fallback)

- [ ] **Add exercise announcements**
- [ ] **Add feedback based on accuracy**

---

## Phase 6: AI Features (Optional)

- [ ] **Claude API integration**
  - Requires backend setup
  - Real-time coaching tips

- [ ] **Session summary feedback**

---

## Blockers

| Blocker | Impact | Resolution |
|---------|--------|------------|
| No piano samples | Exercises won't play reference tones | Copy from v1 or generate |
| Native module not linked | No pitch detection | Run expo prebuild |
| No tests for engines | Can't verify correctness | Write Jest tests |

---

## Test Coverage Goals

| Module | Current | Target |
|--------|---------|--------|
| `src/core/accuracy/` | 100% | 80% |
| `src/core/pitch/` | 100% | 80% |
| `src/engines/*` | 0% | 80% |
| `src/stores/*` | 0% | 80% |
| `src/audio/*` | 0% | 70% |

---

## Quick Reference Commands

```bash
# Development
npm start                  # Expo dev server
npm test                   # Run tests
npm run test:coverage      # Coverage report

# Native Build (required for pitch detection)
npx expo prebuild          # Generate native projects
npx expo run:ios           # Build native iOS app

# Copy piano samples (from v1)
cp -r ../PitchPerfect/assets/audio/piano assets/audio/
```

---

## Next Agent Should

1. **Copy piano samples from v1** (if they exist)
2. **Run `npx expo prebuild`** to set up native modules
3. **Write tests for ExerciseSequencer** (highest priority)
4. **Test pitch detection** on real iOS device/simulator
