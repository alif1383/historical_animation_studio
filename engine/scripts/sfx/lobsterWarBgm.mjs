import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  NOTE_FREQS,
  SAMPLE_RATE,
  addBrassHorn,
  addMilitarySnare,
  addPizzicatoNote,
  addStringPad,
  addSubPulse,
  addTickPulse,
  addTimpaniHit,
  applyMasterEnvelope,
  resetSeed,
  writeWav,
} from './shared.mjs';

const ACT1_END = 10.14;
const FRANCE_START = 15.39;
const FRANCE_END = 21.13;
const ACT2_END = 21.27;
const ADMIRAL_START = 25.13;
const ADMIRAL_END = 30.03;
const ACT3_END = 30.19;
const ZERO_SHOTS_START = 39.99;
const ACT4_END = 41.84;
const TOTAL_DURATION_SEC = 49.78;

export function generateLobsterWarBgm(dur = TOTAL_DURATION_SEC) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 10.14s): 118 BPM Jaunty Maritime Pizzicato & Clockwork
  // =========================================================================
  const s1Beat = 60 / 118; // ~0.5085s
  const s1Bass = ['G2', 'D2', 'E2', 'C3', 'G2'];
  const s1Arp = [
    ['G3', 'B3', 'D4', 'G4'],
    ['D3', 'Fs3', 'A3', 'D4'],
    ['E3', 'G3', 'B3', 'E4'],
    ['C3', 'E3', 'G3', 'C4'],
  ];

  for (let b = 0; b < 20; b++) {
    const t = b * s1Beat;
    if (t >= ACT1_END - 0.35) break;
    const bar = Math.floor(b / 4);
    const bassFreq = NOTE_FREQS[s1Bass[bar % s1Bass.length]];
    const arpChord = s1Arp[bar % s1Arp.length];

    addTickPulse(out, t, 0.08);
    if (t + s1Beat * 0.5 < ACT1_END - 0.35) {
      addTickPulse(out, t + s1Beat * 0.5, 0.05);
    }

    if (b % 2 === 0) {
      addSubPulse(out, t, bassFreq, s1Beat * 1.3, 0.19);
    }

    addPizzicatoNote(out, t, NOTE_FREQS[arpChord[b % 4]], 0.3, 0.13);
    if (t + s1Beat * 0.5 < ACT1_END - 0.35) {
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[arpChord[(b + 1) % 4]], 0.24, 0.085);
    }
  }

  addStringPad(out, 0.0, NOTE_FREQS.G3, 5.0, 0.05);
  addStringPad(out, 0.0, NOTE_FREQS.D4, 5.0, 0.035);
  addStringPad(out, 5.0, NOTE_FREQS.C3, 4.8, 0.05);
  addStringPad(out, 5.0, NOTE_FREQS.G3, 4.8, 0.035);

  // Subtle snare pickup into Act II Geneva Convention
  addMilitarySnare(out, ACT1_END - 0.28, 0.095, 0.8);
  addMilitarySnare(out, ACT1_END - 0.13, 0.12, 0.95);
  addTimpaniHit(out, ACT1_END, NOTE_FREQS.D2, 0.2);

  // =========================================================================
  // SECTION 2 (10.14s - 21.27s): 110 BPM Cheeky French Diplomatic Staccato
  // Ducked softly (0.65x) under French Diplomat (15.39s - 21.13s).
  // =========================================================================
  const s2Beat = 60 / 110; // ~0.5455s
  const s2Bass = ['A2', 'E2', 'F2', 'E2', 'A2', 'D2'];
  const s2Harpsichord = [
    ['A3', 'C4', 'E4', 'A4'],
    ['E3', 'Gs3', 'B3', 'E4'],
    ['F3', 'A3', 'C4', 'F4'],
    ['E3', 'Gs3', 'B3', 'E4'],
  ];

  for (let b = 0; b < 22; b++) {
    const t = ACT1_END + b * s2Beat;
    if (t >= ACT2_END - 0.3) break;
    const bar = Math.floor(b / 4);
    const inFrance = t >= FRANCE_START - 0.1 && t <= FRANCE_END;
    const duck = inFrance ? 0.65 : 1.0;

    const bassNote = s2Bass[bar % s2Bass.length];
    const chord = s2Harpsichord[bar % s2Harpsichord.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[bassNote], s2Beat * 1.1, 0.18 * duck);
    }

    // Crisp Baroque harpsichord-style double plucks
    addTickPulse(out, t, 0.075 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[chord[b % 4]], 0.22, 0.125 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[chord[(b + 2) % 4]] * 2, 0.16, 0.055 * duck);

    if (t + s2Beat * 0.5 < ACT2_END - 0.3) {
      addTickPulse(out, t + s2Beat * 0.5, 0.05 * duck);
      addPizzicatoNote(out, t + s2Beat * 0.5, NOTE_FREQS[chord[(b + 1) % 4]], 0.18, 0.09 * duck);
    }

    if (b % 4 === 2) {
      addMilitarySnare(out, t, 0.065 * duck, 0.7);
    }
  }

  addStringPad(out, ACT1_END, NOTE_FREQS.A2, 5.0, 0.045);
  addStringPad(out, FRANCE_START, NOTE_FREQS.E3, 5.5, 0.032);

  // Subtle pompous brass trill cue on French Diplomat's punchline
  addBrassHorn(out, FRANCE_END - 0.65, NOTE_FREQS.E4, 0.22, 0.065);
  addBrassHorn(out, FRANCE_END - 0.38, NOTE_FREQS.A4, 0.32, 0.075);

  // =========================================================================
  // SECTION 3 (21.27s - 30.19s): Admiral Paulo's Deadpan Comeback
  // Dry comedic pause + light syncopated pizzicato ducked under Admiral Paulo,
  // plus a punchy brass/timpani comedic sting on "kangaroo is a bird!" (29.15s).
  // =========================================================================
  const s3Beat = 60 / 106; // ~0.5660s
  const s3Notes = ['D3', 'A3', 'F3', 'E3', 'D3', 'C3', 'Bb2', 'A2'];

  // Narrator intro (21.27s - 25.01s): brisk syncopated setup
  for (let b = 0; b < 7; b++) {
    const t = ACT2_END + b * s3Beat;
    if (t >= ADMIRAL_START - 0.25) break;
    addTickPulse(out, t, 0.065);
    addPizzicatoNote(out, t, NOTE_FREQS[s3Notes[b % s3Notes.length]], 0.22, 0.1);
    if (t + s3Beat * 0.5 < ADMIRAL_START - 0.25) {
      addPizzicatoNote(out, t + s3Beat * 0.5, NOTE_FREQS.A3, 0.18, 0.07);
    }
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS.D2, 0.35, 0.14);
    }
  }

  // Dry comedic pause right at Admiral Paulo's entrance (25.01s - 25.45s),
  // then sparse syncopated deadpan pizzicato ducked cleanly underneath.
  const dryStart = ADMIRAL_START + 0.32;
  const dryOffsets = [0.0, 0.56, 1.25, 1.82, 2.52, 3.12];
  const dryPitches = ['D3', 'A3', 'F3', 'C4', 'G3', 'A3'];
  for (let i = 0; i < dryOffsets.length; i++) {
    const t = dryStart + dryOffsets[i];
    if (t >= 29.05) break;
    addTickPulse(out, t, 0.05);
    addPizzicatoNote(out, t, NOTE_FREQS[dryPitches[i]], 0.19, 0.075);
    if (i % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS.D2, 0.28, 0.085);
    }
  }

  // Punchy brass + timpani comedic sting right as "IS A BIRD!" lands (29.15s - 30.03s)
  addTimpaniHit(out, 29.15, NOTE_FREQS.D2, 0.26);
  addBrassHorn(out, 29.15, NOTE_FREQS.D4, 0.18, 0.11);
  addBrassHorn(out, 29.34, NOTE_FREQS.F4, 0.18, 0.115);
  addBrassHorn(out, 29.53, NOTE_FREQS.A4, 0.42, 0.13);
  addMilitarySnare(out, 29.53, 0.11, 0.95);

  // Escalation pickup into Act IV naval standoff (30.00s - 30.19s)
  addMilitarySnare(out, ACT3_END - 0.18, 0.12, 0.95);
  addMilitarySnare(out, ACT3_END - 0.08, 0.14, 1.05);

  // =========================================================================
  // SECTION 4 (30.19s - 41.84s): 134 BPM Dramatic Cold-War Naval March
  // Urgent snare cadence, deep sub-bass/timpani downbeats, tense minor brass fifths,
  // snapping sharply to silence / rim-tap right on "zero shots were fired!" (39.99s).
  // =========================================================================
  const s4Beat = 60 / 134; // ~0.4478s
  const s4Bass = ['D2', 'Bb2', 'G2', 'A2', 'D2', 'C3', 'Bb2', 'A2'];
  const s4Arp = [
    ['D3', 'A3', 'F4', 'A3'],
    ['Bb2', 'F3', 'D4', 'F3'],
    ['G2', 'D3', 'Bb3', 'D3'],
    ['A2', 'E3', 'Cs4', 'E3'],
  ];

  for (let b = 0; b < 24; b++) {
    const t = ACT3_END + b * s4Beat;
    // Snap cleanly to silence right before "YET ZERO SHOTS WERE FIRED!" (39.99s)
    if (t >= ZERO_SHOTS_START - 0.12) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s4Bass[bar % s4Bass.length]];
    const arp = s4Arp[bar % s4Arp.length];
    const duck = 0.88;

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.22 * duck);
      addSubPulse(out, t, root, s4Beat * 1.15, 0.2 * duck);
    }

    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.2, 0.11 * duck);
    if (t + s4Beat * 0.5 < ZERO_SHOTS_START - 0.15) {
      addPizzicatoNote(out, t + s4Beat * 0.5, NOTE_FREQS[arp[(b + 2) % 4]], 0.17, 0.08 * duck);
    }

    // Driving Cold-War naval snare cadence
    addMilitarySnare(out, t, 0.115 * duck, b % 2 === 0 ? 1.0 : 0.78);
    if (b % 4 === 3 && t + s4Beat * 0.75 < ZERO_SHOTS_START - 0.18) {
      addMilitarySnare(out, t + s4Beat * 0.5, 0.095 * duck, 0.85);
      addMilitarySnare(out, t + s4Beat * 0.75, 0.105 * duck, 0.95);
    }
  }

  // Tense minor string pad cutting cleanly before 39.95s
  addStringPad(out, ACT3_END, NOTE_FREQS.D3, 5.2, 0.065);
  addStringPad(out, ACT3_END, NOTE_FREQS.A3, 5.2, 0.05);
  addStringPad(out, ACT3_END + 5.2, NOTE_FREQS.D3, 4.4, 0.075);
  addStringPad(out, ACT3_END + 5.2, NOTE_FREQS.F3, 4.4, 0.055);

  // Tense minor brass fifths (D + A, Bb + F, A + E) stopping before 39.85s
  const s4Brass = [
    [ACT3_END + 0.05, 'D3', 0.75, 0.095],
    [ACT3_END + 0.05, 'A3', 0.75, 0.085],
    [ACT3_END + 1.8, 'Bb2', 0.75, 0.095],
    [ACT3_END + 1.8, 'F3', 0.75, 0.085],
    [ACT3_END + 3.6, 'G3', 0.75, 0.095],
    [ACT3_END + 3.6, 'D4', 0.75, 0.085],
    [ACT3_END + 5.4, 'A3', 0.85, 0.105],
    [ACT3_END + 5.4, 'E4', 0.85, 0.095],
    [ACT3_END + 7.2, 'D4', 0.9, 0.11],
    [ACT3_END + 7.2, 'A4', 0.9, 0.09],
  ];
  for (const [bt, note, bd, amp] of s4Brass) {
    if (bt + bd < ZERO_SHOTS_START - 0.1) {
      addBrassHorn(out, bt, NOTE_FREQS[note], bd, amp);
    }
  }

  // Sharp rim-tap snap into deadpan silence on "YET ZERO SHOTS WERE FIRED!"
  addTickPulse(out, ZERO_SHOTS_START - 0.06, 0.13);
  addMilitarySnare(out, ZERO_SHOTS_START - 0.06, 0.06, 0.55);
  addTickPulse(out, 41.35, 0.09);

  // =========================================================================
  // SECTION 5 (41.84s - 49.78s): Warm Resolving Treaty Chords & Brass Cadence
  // Fades smoothly out by TOTAL_DURATION_SEC - 0.15 (49.63s).
  // =========================================================================
  addTimpaniHit(out, ACT4_END, NOTE_FREQS.D2, 0.24);

  const s5Beat = 60 / 116; // ~0.5172s
  const s5Bass = ['D2', 'G2', 'A2', 'D2'];
  const s5Arp = [
    ['D3', 'Fs3', 'A3', 'D4'],
    ['G3', 'B3', 'D4', 'G4'],
    ['A3', 'Cs4', 'E4', 'A4'],
    ['D3', 'Fs3', 'A3', 'D4'],
  ];

  for (let b = 0; b < 15; b++) {
    const t = ACT4_END + b * s5Beat;
    if (t >= dur - 0.8) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s5Bass[bar % s5Bass.length]];
    const arp = s5Arp[bar % s5Arp.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, root, s5Beat * 1.3, 0.17);
    }
    addTickPulse(out, t, 0.06);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.28, 0.105);
    if (t + s5Beat * 0.5 < dur - 0.8) {
      addPizzicatoNote(out, t + s5Beat * 0.5, NOTE_FREQS[arp[(b + 1) % 4]], 0.24, 0.075);
    }
  }

  // Warm resolving treaty string pads (D major -> G major -> A major -> D major)
  addStringPad(out, ACT4_END, NOTE_FREQS.D3, 3.8, 0.07);
  addStringPad(out, ACT4_END, NOTE_FREQS.Fs3, 3.8, 0.055);
  addStringPad(out, ACT4_END, NOTE_FREQS.A3, 3.8, 0.05);
  addStringPad(out, ACT4_END + 3.8, NOTE_FREQS.G3, 2.0, 0.07);
  addStringPad(out, ACT4_END + 3.8, NOTE_FREQS.B3, 2.0, 0.055);
  addStringPad(out, ACT4_END + 5.8, NOTE_FREQS.D3, 2.0, 0.075);
  addStringPad(out, ACT4_END + 5.8, NOTE_FREQS.Fs3, 2.0, 0.06);
  addStringPad(out, ACT4_END + 5.8, NOTE_FREQS.A3, 2.0, 0.055);

  // Triumphant resolving treaty brass cadence
  const finaleBrass = [
    [ACT4_END + 0.05, 'D4', 0.85, 0.095],
    [ACT4_END + 2.0, 'Fs4', 0.85, 0.095],
    [ACT4_END + 3.9, 'G4', 0.9, 0.1],
    [ACT4_END + 5.6, 'E4', 0.85, 0.095],
  ];
  for (const [bt, note, bd, amp] of finaleBrass) {
    addBrassHorn(out, bt, NOTE_FREQS[note], bd, amp);
  }

  // Final resolving D-major cadence fading smoothly before totalDurationSec - 0.15
  const finalCadence = Number((dur - 0.95).toFixed(2));
  addTimpaniHit(out, finalCadence, NOTE_FREQS.D2, 0.26);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D3, 0.78, 0.115);
  addBrassHorn(out, finalCadence, NOTE_FREQS.A3, 0.78, 0.095);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D4, 0.78, 0.12);
  addBrassHorn(out, finalCadence, NOTE_FREQS.Fs4, 0.78, 0.09);

  applyMasterEnvelope(
    out,
    0.15,
    Number((dur - 0.65).toFixed(2)),
    Number((dur - 0.15).toFixed(2))
  );
  return out;
}

export const LOBSTER_WAR_BGM_CLIP = {
  id: 'lobster-war-bgm',
  filename: 'lobster-war-bgm.wav',
  src: '/audio/lobster-war-bgm.wav',
  title: 'The Lobster War (1961-1964) — 5-Act Maritime Comedy & Naval Standoff Score',
  category: 'bgm',
  durationSec: TOTAL_DURATION_SEC,
  defaultVolume: 0.24,
  targetPeak: 0.84,
  description:
    'Dynamic 5-section 1961-1964 Brazil-France Lobster War score: (1) 118 BPM jaunty maritime pizzicato & clockwork pulse (0.00-10.14s), (2) 110 BPM cheeky French diplomatic harpsichord staccato ducked 0.65x under Diplomat (10.14-21.27s), (3) dry comedic pause, syncopated pizzicato under Admiral Paulo, and punchy brass/timpani sting on "kangaroo is a bird!" (21.27-30.19s), (4) 134 BPM Cold-War naval march snapping cleanly to rim-tap silence on "zero shots were fired!" (30.19-41.84s), and (5) warm resolving D-major treaty chords & brass cadence fading out cleanly by 49.63s.',
  themes: ['brazil', 'france', 'cold_war', 'naval', 'maritime', 'shorts', 'diplomacy', 'comedy'],
  synthesize(outDir) {
    resetSeed(0x19611964);
    const out = generateLobsterWarBgm(TOTAL_DURATION_SEC);
    return writeWav(
      path.join(outDir, LOBSTER_WAR_BGM_CLIP.filename),
      out,
      LOBSTER_WAR_BGM_CLIP.targetPeak
    );
  },
};

const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outDir = path.resolve(path.dirname(__filename), '..', '..', 'public', 'audio');
  const saved = LOBSTER_WAR_BGM_CLIP.synthesize(outDir);
  console.log(`[sfx-wav] Generated ${saved} (${LOBSTER_WAR_BGM_CLIP.durationSec.toFixed(2)}s)`);
}
