# PitchPerfect v2 - Complete Rebuild

> Vocal training app built with React Native (Expo SDK 54)

## Key Changes from v1

### Critical Fixes
1. **Accuracy Formula**: Uses cosine-based curve instead of broken linear formula
   - Old: `100 - centsDiff` (50 cents = 50% - WRONG)
   - New: Cosine curve where 15 cents ≈ 85%, 50 cents = 0%

2. **Audio Playback**: Uses proper `onPlaybackStatusUpdate` completion
   - Old: `await delay(800)` timing guesses
   - New: Promise-based completion with status listener

3. **Engine Architecture**: Monolith split into focused modules
   - `ExerciseSequencer.ts` (~180 lines) - Flow only
   - `BreathingEngine.ts` (~120 lines) - Breathing only
   - `PitchEvaluator.ts` (~100 lines) - Scoring only

## Quick Reference

| Command | What it does |
|---------|--------------|
| `npm start` | Start Expo dev server |
| `npm run ios` | Build and run on iOS simulator |
| `npm test` | Run Jest tests |
| `npm run test:coverage` | Run tests with coverage |

## Project Structure

```
src/
├── types/              # TypeScript type definitions
├── constants/          # Accuracy thresholds, exercise data
├── core/               # Pure business logic (tested)
│   ├── accuracy/       # FIXED: Proper accuracy formula
│   └── pitch/          # Frequency/note conversions
├── audio/              # FIXED: Reliable audio playback
│   ├── AudioPlayer.ts  # Status-based completion
│   └── PianoPlayer.ts  # Piano note playback
├── engines/            # Split from monolith
│   ├── ExerciseSequencer.ts
│   ├── BreathingEngine.ts
│   ├── PitchEvaluator.ts
│   └── RangeCheckEngine.ts
├── stores/             # Zustand state management
├── hooks/              # React hooks
├── components/         # UI components
├── screens/            # Screen components
└── navigation/         # React Navigation setup
```

## Test Coverage

Core modules (`src/core/`) require 80% coverage:
- `accuracy.ts` - 100% coverage
- `frequency.ts` - 100% coverage

## Architecture Notes

### State Management
- **Zustand** for global state
- `sessionStore` - Persisted user progress/settings
- `exerciseStore` - Ephemeral exercise session state

### Engine Pattern
Engines are state machines that emit callbacks:
```typescript
const engine = new ExerciseSequencer({
  onStateChange: (state) => store.setState(state),
  onNoteComplete: (evaluation) => store.addEvaluation(evaluation),
});
```

### Audio Flow
1. Configure audio session (`AudioSession.ts`)
2. Play reference tone (`PianoPlayer.ts`)
3. Wait for completion via status update
4. Start pitch detection

## Native Module

The pitch detector is a native Swift module:
- Location: `ios/PitchPerfect/PitchDetectorModule.swift`
- Algorithm: YIN pitch detection
- Events: `onPitchDetected` with frequency, note, cents, confidence

## Don't

- Don't use `delay()` for audio timing - use status callbacks
- Don't modify accuracy formula without understanding the curve
- Don't skip tests for core modules
