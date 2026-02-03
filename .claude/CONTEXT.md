# PitchPerfect v2 - Project Context

> Auto-loaded on session start. Keep this current.

## Current State

**Status:** Foundation complete, all feature branches merged to main
**Last Updated:** 2026-02-02

## Recent Activity

- Merged 4 feature branches into main:
  - `feature/engine-tests` - Unit tests for engine modules
  - `feature/piano-audio` - Real piano audio playback with expo-av
  - `feature/native-module` - Native pitch detection integration
  - `feature/onboarding-screen` - New user onboarding flow

## Active Work

- App.tsx has uncommitted changes (integrates AppNavigator)
- package-lock.json may need regeneration after merges

## Tech Stack

- **Framework:** React Native with Expo SDK 54
- **State:** Zustand
- **Navigation:** React Navigation v7
- **Audio:** expo-av + native Swift pitch detection
- **Testing:** Jest with ts-jest

## Key Files

| File | Purpose |
|------|---------|
| `src/engines/ExerciseSequencer.ts` | Exercise flow state machine |
| `src/engines/PitchEvaluator.ts` | Pitch scoring logic |
| `src/audio/PianoPlayer.ts` | Piano note playback |
| `ios/PitchPerfect/PitchDetectorModule.swift` | Native YIN pitch detection |

## Known Issues

- None currently tracked

## Next Steps

- Integrate navigation in App.tsx
- Run `npm install` to sync package-lock.json
- Verify all tests pass
