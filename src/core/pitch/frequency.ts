/**
 * Frequency & Pitch Utilities
 *
 * Pure functions for converting between frequencies, MIDI notes,
 * note names, and calculating musical intervals.
 */

// Standard tuning reference (A4 = 440 Hz)
const A4_FREQUENCY = 440;
const A4_MIDI = 69;

// Note names for display
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Enharmonic equivalents for display
const FLAT_NAMES: Record<string, string> = {
  'C#': 'Db',
  'D#': 'Eb',
  'F#': 'Gb',
  'G#': 'Ab',
  'A#': 'Bb',
};

/**
 * Convert frequency (Hz) to MIDI note number
 * MIDI note 69 = A4 = 440Hz
 *
 * Formula: MIDI = 69 + 12 * log2(freq / 440)
 */
export function frequencyToMidi(frequency: number): number {
  if (frequency <= 0) return 0;
  return Math.round(A4_MIDI + 12 * Math.log2(frequency / A4_FREQUENCY));
}

/**
 * Convert MIDI note number to frequency (Hz)
 *
 * Formula: freq = 440 * 2^((midi - 69) / 12)
 */
export function midiToFrequency(midi: number): number {
  return A4_FREQUENCY * Math.pow(2, (midi - A4_MIDI) / 12);
}

/**
 * Convert MIDI note number to note name (e.g., 60 -> "C4")
 */
export function midiToNoteName(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  const noteIndex = midi % 12;
  return `${NOTE_NAMES[noteIndex]}${octave}`;
}

/**
 * Convert note name to MIDI number (e.g., "C4" -> 60)
 * Supports both sharp and flat notation
 */
export function noteNameToMidi(note: string): number {
  const match = note.match(/^([A-G])([#b]?)(-?\d)$/);
  if (!match) return 60; // Default to middle C

  const [, noteLetter, accidental, octaveStr] = match;
  let noteIndex = NOTE_NAMES.indexOf(noteLetter);

  if (accidental === '#') noteIndex += 1;
  if (accidental === 'b') noteIndex -= 1;

  // Handle wraparound
  if (noteIndex < 0) noteIndex = 11;
  if (noteIndex > 11) noteIndex = 0;

  const octave = parseInt(octaveStr, 10);
  return (octave + 1) * 12 + noteIndex;
}

/**
 * Convert frequency to note name (e.g., 261.63 -> "C4")
 */
export function frequencyToNoteName(frequency: number): string {
  if (frequency <= 0) return 'C4';
  const midi = frequencyToMidi(frequency);
  return midiToNoteName(midi);
}

/**
 * Convert note name to frequency (e.g., "C4" -> 261.63)
 */
export function noteNameToFrequency(note: string): number {
  const midi = noteNameToMidi(note);
  return midiToFrequency(midi);
}

/**
 * Get the cents deviation from the nearest note
 *
 * Positive = sharp, Negative = flat
 * Range: -50 to +50 (beyond that, it's closer to another note)
 */
export function getCentsFromNearest(frequency: number): number {
  if (frequency <= 0) return 0;

  const exactMidi = A4_MIDI + 12 * Math.log2(frequency / A4_FREQUENCY);
  const nearestMidi = Math.round(exactMidi);
  const cents = (exactMidi - nearestMidi) * 100;

  return Math.round(cents);
}

/**
 * Get detailed pitch info from frequency
 */
export interface PitchInfo {
  frequency: number;
  note: string;
  midi: number;
  centsOff: number;
  octave: number;
}

export function getPitchInfo(frequency: number): PitchInfo {
  const midi = frequencyToMidi(frequency);
  const note = midiToNoteName(midi);
  const centsOff = getCentsFromNearest(frequency);
  const octave = Math.floor(midi / 12) - 1;

  return {
    frequency,
    note,
    midi,
    centsOff,
    octave,
  };
}

/**
 * Calculate semitone distance between two notes
 */
export function getSemitoneDistance(note1: string, note2: string): number {
  const midi1 = noteNameToMidi(note1);
  const midi2 = noteNameToMidi(note2);
  return midi2 - midi1;
}

/**
 * Calculate octave distance between two frequencies
 */
export function getOctaveDistance(freq1: number, freq2: number): number {
  if (freq1 <= 0 || freq2 <= 0) return 0;
  return Math.log2(freq2 / freq1);
}

/**
 * Get note name with flat notation (e.g., "C#4" -> "Db4")
 */
export function toFlatNotation(note: string): string {
  const match = note.match(/^([A-G]#)(\d)$/);
  if (!match) return note;
  const [, sharpNote, octave] = match;
  const flatName = FLAT_NAMES[sharpNote];
  return flatName ? `${flatName}${octave}` : note;
}

/**
 * Check if frequency is within vocal range
 */
export function isInVocalRange(
  frequency: number,
  minHz: number = 60,
  maxHz: number = 2000
): boolean {
  return frequency >= minHz && frequency <= maxHz;
}

/**
 * Transpose a note by semitones
 */
export function transposeNote(note: string, semitones: number): string {
  const midi = noteNameToMidi(note);
  return midiToNoteName(midi + semitones);
}

/**
 * Generate a scale starting from a note
 * Uses major scale intervals by default
 */
export function generateScale(
  startNote: string,
  intervals: number[] = [0, 2, 4, 5, 7, 9, 11, 12]
): string[] {
  const startMidi = noteNameToMidi(startNote);
  return intervals.map((interval) => midiToNoteName(startMidi + interval));
}

/**
 * Get the interval name between two notes
 */
export function getIntervalName(semitones: number): string {
  const intervals: Record<number, string> = {
    0: 'Unison',
    1: 'Minor 2nd',
    2: 'Major 2nd',
    3: 'Minor 3rd',
    4: 'Major 3rd',
    5: 'Perfect 4th',
    6: 'Tritone',
    7: 'Perfect 5th',
    8: 'Minor 6th',
    9: 'Major 6th',
    10: 'Minor 7th',
    11: 'Major 7th',
    12: 'Octave',
  };

  const absSemitones = Math.abs(semitones) % 12;
  const octaves = Math.floor(Math.abs(semitones) / 12);

  let name = intervals[absSemitones] || `${absSemitones} semitones`;

  if (octaves > 0 && absSemitones !== 0) {
    name = `${name} + ${octaves} octave${octaves > 1 ? 's' : ''}`;
  } else if (octaves > 0) {
    name = `${octaves} octave${octaves > 1 ? 's' : ''}`;
  }

  return name;
}
