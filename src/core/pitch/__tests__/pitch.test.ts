/**
 * Pitch/Frequency Module Tests
 */

import {
  frequencyToMidi,
  midiToFrequency,
  midiToNoteName,
  noteNameToMidi,
  frequencyToNoteName,
  noteNameToFrequency,
  getCentsFromNearest,
  getPitchInfo,
  getSemitoneDistance,
  getOctaveDistance,
  toFlatNotation,
  isInVocalRange,
  transposeNote,
  generateScale,
  getIntervalName,
} from '../frequency';

describe('frequencyToMidi', () => {
  it('returns 69 for A4 (440Hz)', () => {
    expect(frequencyToMidi(440)).toBe(69);
  });

  it('returns 60 for middle C (261.63Hz)', () => {
    expect(frequencyToMidi(261.63)).toBe(60);
  });

  it('returns 81 for A5 (880Hz)', () => {
    expect(frequencyToMidi(880)).toBe(81);
  });

  it('handles edge case of 0 frequency', () => {
    expect(frequencyToMidi(0)).toBe(0);
  });

  it('handles negative frequency', () => {
    expect(frequencyToMidi(-100)).toBe(0);
  });
});

describe('midiToFrequency', () => {
  it('returns 440Hz for MIDI 69 (A4)', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440, 1);
  });

  it('returns ~261.63Hz for MIDI 60 (C4)', () => {
    expect(midiToFrequency(60)).toBeCloseTo(261.63, 1);
  });

  it('returns 880Hz for MIDI 81 (A5)', () => {
    expect(midiToFrequency(81)).toBeCloseTo(880, 1);
  });
});

describe('midiToNoteName', () => {
  it('returns C4 for MIDI 60', () => {
    expect(midiToNoteName(60)).toBe('C4');
  });

  it('returns A4 for MIDI 69', () => {
    expect(midiToNoteName(69)).toBe('A4');
  });

  it('returns C#4 for MIDI 61', () => {
    expect(midiToNoteName(61)).toBe('C#4');
  });

  it('handles octave boundaries correctly', () => {
    expect(midiToNoteName(48)).toBe('C3');
    expect(midiToNoteName(72)).toBe('C5');
  });
});

describe('noteNameToMidi', () => {
  it('returns 60 for C4', () => {
    expect(noteNameToMidi('C4')).toBe(60);
  });

  it('returns 69 for A4', () => {
    expect(noteNameToMidi('A4')).toBe(69);
  });

  it('handles sharps correctly', () => {
    expect(noteNameToMidi('C#4')).toBe(61);
    expect(noteNameToMidi('F#4')).toBe(66);
  });

  it('handles flats correctly', () => {
    expect(noteNameToMidi('Db4')).toBe(61);
    expect(noteNameToMidi('Bb4')).toBe(70);
  });

  it('returns 60 for invalid input', () => {
    expect(noteNameToMidi('invalid')).toBe(60);
    expect(noteNameToMidi('')).toBe(60);
  });
});

describe('frequencyToNoteName', () => {
  it('returns A4 for 440Hz', () => {
    expect(frequencyToNoteName(440)).toBe('A4');
  });

  it('returns C4 for ~261.63Hz', () => {
    expect(frequencyToNoteName(261.63)).toBe('C4');
  });

  it('returns default for invalid frequency', () => {
    expect(frequencyToNoteName(0)).toBe('C4');
  });
});

describe('noteNameToFrequency', () => {
  it('returns 440Hz for A4', () => {
    expect(noteNameToFrequency('A4')).toBeCloseTo(440, 1);
  });

  it('returns ~261.63Hz for C4', () => {
    expect(noteNameToFrequency('C4')).toBeCloseTo(261.63, 1);
  });
});

describe('getCentsFromNearest', () => {
  it('returns 0 for exact pitch', () => {
    expect(getCentsFromNearest(440)).toBe(0);
    expect(getCentsFromNearest(261.63)).toBe(0);
  });

  it('returns positive cents for sharp pitch', () => {
    // A4 + ~10 cents
    const sharpA4 = 440 * Math.pow(2, 10 / 1200);
    expect(getCentsFromNearest(sharpA4)).toBeCloseTo(10, 0);
  });

  it('returns negative cents for flat pitch', () => {
    // A4 - ~10 cents
    const flatA4 = 440 * Math.pow(2, -10 / 1200);
    expect(getCentsFromNearest(flatA4)).toBeCloseTo(-10, 0);
  });

  it('handles edge case of 0 frequency', () => {
    expect(getCentsFromNearest(0)).toBe(0);
  });
});

describe('getPitchInfo', () => {
  it('returns complete pitch information', () => {
    const info = getPitchInfo(440);
    expect(info.frequency).toBe(440);
    expect(info.note).toBe('A4');
    expect(info.midi).toBe(69);
    expect(info.centsOff).toBe(0);
    expect(info.octave).toBe(4);
  });

  it('includes cents offset for slightly off pitch', () => {
    const slightlySharp = 445; // About 20 cents sharp
    const info = getPitchInfo(slightlySharp);
    expect(info.centsOff).toBeGreaterThan(0);
    expect(Math.abs(info.centsOff)).toBeLessThan(50);
  });
});

describe('getSemitoneDistance', () => {
  it('returns 0 for same note', () => {
    expect(getSemitoneDistance('C4', 'C4')).toBe(0);
  });

  it('returns 12 for octave', () => {
    expect(getSemitoneDistance('C4', 'C5')).toBe(12);
  });

  it('returns 7 for perfect fifth', () => {
    expect(getSemitoneDistance('C4', 'G4')).toBe(7);
  });

  it('handles descending intervals', () => {
    expect(getSemitoneDistance('G4', 'C4')).toBe(-7);
  });
});

describe('getOctaveDistance', () => {
  it('returns 0 for same frequency', () => {
    expect(getOctaveDistance(440, 440)).toBe(0);
  });

  it('returns 1 for one octave up', () => {
    expect(getOctaveDistance(220, 440)).toBeCloseTo(1, 5);
  });

  it('returns -1 for one octave down', () => {
    expect(getOctaveDistance(440, 220)).toBeCloseTo(-1, 5);
  });

  it('handles invalid frequencies', () => {
    expect(getOctaveDistance(0, 440)).toBe(0);
    expect(getOctaveDistance(440, 0)).toBe(0);
  });
});

describe('toFlatNotation', () => {
  it('converts sharp notes to flats', () => {
    expect(toFlatNotation('C#4')).toBe('Db4');
    expect(toFlatNotation('D#4')).toBe('Eb4');
    expect(toFlatNotation('A#4')).toBe('Bb4');
  });

  it('leaves natural notes unchanged', () => {
    expect(toFlatNotation('C4')).toBe('C4');
    expect(toFlatNotation('A4')).toBe('A4');
  });

  it('handles invalid input', () => {
    expect(toFlatNotation('invalid')).toBe('invalid');
  });
});

describe('isInVocalRange', () => {
  it('returns true for typical vocal frequencies', () => {
    expect(isInVocalRange(130)).toBe(true); // C3
    expect(isInVocalRange(440)).toBe(true); // A4
    expect(isInVocalRange(880)).toBe(true); // A5
  });

  it('returns false for frequencies below range', () => {
    expect(isInVocalRange(30)).toBe(false);
    expect(isInVocalRange(59)).toBe(false);
  });

  it('returns false for frequencies above range', () => {
    expect(isInVocalRange(2001)).toBe(false);
    expect(isInVocalRange(3000)).toBe(false);
  });

  it('respects custom range', () => {
    expect(isInVocalRange(100, 80, 200)).toBe(true);
    expect(isInVocalRange(100, 150, 200)).toBe(false);
  });
});

describe('transposeNote', () => {
  it('transposes up by semitones', () => {
    expect(transposeNote('C4', 1)).toBe('C#4');
    expect(transposeNote('C4', 12)).toBe('C5');
  });

  it('transposes down by semitones', () => {
    expect(transposeNote('C4', -1)).toBe('B3');
    expect(transposeNote('C4', -12)).toBe('C3');
  });

  it('handles zero transposition', () => {
    expect(transposeNote('C4', 0)).toBe('C4');
  });
});

describe('generateScale', () => {
  it('generates major scale by default', () => {
    const scale = generateScale('C4');
    expect(scale).toContain('C4');
    expect(scale).toContain('D4');
    expect(scale).toContain('E4');
    expect(scale).toContain('G4');
    expect(scale).toContain('C5');
  });

  it('generates scale with custom intervals', () => {
    // Pentatonic scale intervals
    const scale = generateScale('C4', [0, 2, 4, 7, 9]);
    expect(scale.length).toBe(5);
    expect(scale[0]).toBe('C4');
    expect(scale[4]).toBe('A4');
  });
});

describe('getIntervalName', () => {
  it('returns correct names for common intervals', () => {
    expect(getIntervalName(0)).toBe('Unison');
    expect(getIntervalName(5)).toBe('Perfect 4th');
    expect(getIntervalName(7)).toBe('Perfect 5th');
    expect(getIntervalName(12)).toBe('1 octave');
  });

  it('handles compound intervals', () => {
    expect(getIntervalName(14)).toContain('1 octave');
    expect(getIntervalName(24)).toBe('2 octaves');
  });

  it('handles negative intervals', () => {
    expect(getIntervalName(-7)).toContain('Perfect 5th');
  });
});
