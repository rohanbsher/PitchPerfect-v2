/**
 * Piano Sample Mappings
 *
 * Maps note names to their corresponding audio asset files.
 * Samples cover the range from C3 to C6, including all sharps/flats.
 *
 * Note naming convention:
 * - Sharps are represented as flats (e.g., C# = Db)
 * - This matches the audio file naming from the original samples
 */

/**
 * Piano sample assets indexed by note name
 * Use require() for static asset bundling with Expo/Metro
 */
export const pianoSamples: Record<string, number> = {
  // Octave 3
  'C3': require('../../assets/audio/piano/C3.aiff'),
  'C#3': require('../../assets/audio/piano/Db3.aiff'),
  'Db3': require('../../assets/audio/piano/Db3.aiff'),
  'D3': require('../../assets/audio/piano/D3.aiff'),
  'D#3': require('../../assets/audio/piano/Eb3.aiff'),
  'Eb3': require('../../assets/audio/piano/Eb3.aiff'),
  'E3': require('../../assets/audio/piano/E3.aiff'),
  'F3': require('../../assets/audio/piano/F3.aiff'),
  'F#3': require('../../assets/audio/piano/Gb3.aiff'),
  'Gb3': require('../../assets/audio/piano/Gb3.aiff'),
  'G3': require('../../assets/audio/piano/G3.aiff'),
  'G#3': require('../../assets/audio/piano/Ab3.aiff'),
  'Ab3': require('../../assets/audio/piano/Ab3.aiff'),
  'A3': require('../../assets/audio/piano/A3.aiff'),
  'A#3': require('../../assets/audio/piano/Bb3.aiff'),
  'Bb3': require('../../assets/audio/piano/Bb3.aiff'),
  'B3': require('../../assets/audio/piano/B3.aiff'),

  // Octave 4
  'C4': require('../../assets/audio/piano/C4.aiff'),
  'C#4': require('../../assets/audio/piano/Db4.aiff'),
  'Db4': require('../../assets/audio/piano/Db4.aiff'),
  'D4': require('../../assets/audio/piano/D4.aiff'),
  'D#4': require('../../assets/audio/piano/Eb4.aiff'),
  'Eb4': require('../../assets/audio/piano/Eb4.aiff'),
  'E4': require('../../assets/audio/piano/E4.aiff'),
  'F4': require('../../assets/audio/piano/F4.aiff'),
  'F#4': require('../../assets/audio/piano/Gb4.aiff'),
  'Gb4': require('../../assets/audio/piano/Gb4.aiff'),
  'G4': require('../../assets/audio/piano/G4.aiff'),
  'G#4': require('../../assets/audio/piano/Ab4.aiff'),
  'Ab4': require('../../assets/audio/piano/Ab4.aiff'),
  'A4': require('../../assets/audio/piano/A4.aiff'),
  'A#4': require('../../assets/audio/piano/Bb4.aiff'),
  'Bb4': require('../../assets/audio/piano/Bb4.aiff'),
  'B4': require('../../assets/audio/piano/B4.aiff'),

  // Octave 5
  'C5': require('../../assets/audio/piano/C5.aiff'),
  'C#5': require('../../assets/audio/piano/Db5.aiff'),
  'Db5': require('../../assets/audio/piano/Db5.aiff'),
  'D5': require('../../assets/audio/piano/D5.aiff'),
  'D#5': require('../../assets/audio/piano/Eb5.aiff'),
  'Eb5': require('../../assets/audio/piano/Eb5.aiff'),
  'E5': require('../../assets/audio/piano/E5.aiff'),
  'F5': require('../../assets/audio/piano/F5.aiff'),
  'F#5': require('../../assets/audio/piano/Gb5.aiff'),
  'Gb5': require('../../assets/audio/piano/Gb5.aiff'),
  'G5': require('../../assets/audio/piano/G5.aiff'),
  'G#5': require('../../assets/audio/piano/Ab5.aiff'),
  'Ab5': require('../../assets/audio/piano/Ab5.aiff'),
  'A5': require('../../assets/audio/piano/A5.aiff'),
  'A#5': require('../../assets/audio/piano/Bb5.aiff'),
  'Bb5': require('../../assets/audio/piano/Bb5.aiff'),
  'B5': require('../../assets/audio/piano/B5.aiff'),

  // Octave 6 (only C6 available)
  'C6': require('../../assets/audio/piano/C6.aiff'),
};

/**
 * Get a piano sample by note name
 *
 * @param note - Note name (e.g., "C4", "F#3", "Bb5")
 * @returns The audio asset or undefined if not found
 */
export function getPianoSample(note: string): number | undefined {
  return pianoSamples[note];
}

/**
 * Check if a piano sample exists for the given note
 *
 * @param note - Note name to check
 * @returns true if sample exists
 */
export function hasPianoSample(note: string): boolean {
  return note in pianoSamples;
}

/**
 * Get all available note names
 *
 * @returns Array of available note names (without duplicates for enharmonic equivalents)
 */
export function getAvailableNotes(): string[] {
  // Return unique notes (prefer sharps over flats for consistency)
  return [
    'C3', 'C#3', 'D3', 'D#3', 'E3', 'F3', 'F#3', 'G3', 'G#3', 'A3', 'A#3', 'B3',
    'C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4',
    'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'A#5', 'B5',
    'C6',
  ];
}

/**
 * Get the range of available samples
 */
export const PIANO_SAMPLE_RANGE = {
  lowest: 'C3',
  highest: 'C6',
  lowestMidi: 48,
  highestMidi: 84,
};
