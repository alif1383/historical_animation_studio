import path from 'node:path';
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

export function generateKettleWarBgm(dur = 54.67) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  const act2Start = 12.07;
  const act3Start = 20.14;
  const act4Start = 38.87;

  // =========================================================================
  // ACT I (0.00s - 12.07s): Playful 18th-century Baroque D-minor/D-Dorian
  // pizzicato & clockwork pulse (112 BPM) for the absurd soup war & blockade.
  // =========================================================================
  const s1Beat = 60 / 112; // ~0.5357s
  const s1Chords = [
    ['D4', 'F4', 'A4', 'D5'],
    ['G3', 'Bb3', 'D4', 'G4'],
    ['A3', 'E4', 'A4', 'Cs4'],
    ['D4', 'A4', 'F4', 'D4'],
  ];
  const s1Bass = ['D2', 'G2', 'A2', 'D2'];

  addStringPad(out, 0.0, NOTE_FREQS.D3, 6.2, 0.06);
  addStringPad(out, 0.0, NOTE_FREQS.A3, 6.2, 0.045);
  addStringPad(out, 6.2, NOTE_FREQS.G3, 3.0, 0.055);
  addStringPad(out, 9.2, NOTE_FREQS.A3, 2.75, 0.06);

  for (let b = 0; b < 22; b++) {
    const t = b * s1Beat;
    if (t >= act2Start - 0.25) break;
    const bar = Math.floor(b / 4);
    const chord = s1Chords[bar % s1Chords.length];
    const bassKey = s1Bass[bar % s1Bass.length];

    addTickPulse(out, t, 0.075);
    if (t + s1Beat * 0.5 < act2Start - 0.2) {
      addTickPulse(out, t + s1Beat * 0.5, 0.048);
    }

    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[bassKey], s1Beat * 1.1, 0.17);
    }

    addPizzicatoNote(out, t, NOTE_FREQS[chord[b % 4]], 0.3, 0.13);
    if (t + s1Beat * 0.5 < act2Start - 0.2) {
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[chord[(b + 2) % 4]], 0.22, 0.09);
    }

    if (b % 4 === 2) {
      addMilitarySnare(out, t, 0.055, 0.55);
    }
  }

  // Snare pickup into Act II
  addMilitarySnare(out, 11.78, 0.095, 0.8);
  addMilitarySnare(out, 11.94, 0.125, 1.0);

  // =========================================================================
  // ACT II (12.07s - 20.14s): Imperial Viennese march (122 BPM)
  // Crisp snare ticks & regal brass flourishes as Joseph II dispatches Le Louis.
  // =========================================================================
  const s2Beat = 60 / 122; // ~0.4918s
  const s2Roots = ['D2', 'A2', 'F2', 'A2'];

  addStringPad(out, act2Start, NOTE_FREQS.D3, 4.0, 0.065);
  addStringPad(out, act2Start + 4.0, NOTE_FREQS.A3, 3.9, 0.065);

  for (let b = 0; b < 16; b++) {
    const t = act2Start + b * s2Beat;
    if (t >= act3Start - 0.35) break;
    const bar = Math.floor(b / 4);
    const rootKey = s2Roots[bar % s2Roots.length];

    if (b % 2 === 0) {
      addTimpaniHit(out, t, NOTE_FREQS[rootKey], 0.18);
      addSubPulse(out, t, NOTE_FREQS[rootKey], s2Beat * 1.1, 0.18);
    }

    addMilitarySnare(out, t, 0.105, b % 2 === 0 ? 0.95 : 0.68);
    if (b % 4 === 3 && t + s2Beat * 0.5 < act3Start - 0.35) {
      addMilitarySnare(out, t + s2Beat * 0.5, 0.085, 0.78);
      addMilitarySnare(out, t + s2Beat * 0.75, 0.095, 0.88);
    }

    addPizzicatoNote(out, t + s2Beat * 0.5, NOTE_FREQS.A3, 0.25, 0.08);
  }

  const imperialBrass = [
    [act2Start + 0.05, 'D4', 0.85],
    [act2Start + 1.05, 'F4', 0.75],
    [act2Start + 1.95, 'A4', 1.0],
    [act2Start + 3.45, 'G4', 0.75],
    [act2Start + 4.45, 'E4', 0.85],
    [act2Start + 5.65, 'A4', 1.1],
  ];
  for (const [bt, note, bd] of imperialBrass) {
    addBrassHorn(out, bt, NOTE_FREQS[note], bd, 0.105);
  }

  // Rising tension roll into Act III
  addMilitarySnare(out, 19.72, 0.11, 0.85);
  addMilitarySnare(out, 19.88, 0.135, 1.0);
  addMilitarySnare(out, 20.02, 0.15, 1.12);

  // =========================================================================
  // ACT III (20.14s - 38.87s):
  // Part A (20.14s - 31.35s): Naval tension drum roll (128 BPM) + timpani
  // cannonball accent mid-clip 3.
  // Part B (31.35s - 38.87s): Sudden dry comic pizzicato ducked under Captain.
  // =========================================================================
  const s3Beat = 60 / 128; // ~0.46875s
  const s3TensionEnd = 31.25;
  const s3Roots = ['D2', 'G2', 'Bb2', 'A2', 'D2', 'F2'];

  addStringPad(out, act3Start, NOTE_FREQS.D3, 5.4, 0.07);
  addStringPad(out, act3Start + 5.4, NOTE_FREQS.A3, 5.4, 0.065);

  for (let b = 0; b < 24; b++) {
    const t = act3Start + b * s3Beat;
    if (t >= s3TensionEnd) break;
    const bar = Math.floor(b / 4);
    const rootKey = s3Roots[bar % s3Roots.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[rootKey], s3Beat * 1.15, 0.19);
    }
    if (b % 4 === 0) {
      addTimpaniHit(out, t, NOTE_FREQS[rootKey], 0.17);
    }

    addMilitarySnare(out, t, 0.11, b % 2 === 0 ? 0.92 : 0.72);
    if (t + s3Beat * 0.5 < s3TensionEnd) {
      addMilitarySnare(out, t + s3Beat * 0.5, 0.065, 0.62);
    }
    addTickPulse(out, t + s3Beat * 0.25, 0.05);
  }

  // Dramatic cannonball timpani + low brass accents mid-clip 3 (~25.55s live shot, ~30.40s kettle boom)
  addTimpaniHit(out, 25.55, NOTE_FREQS.D2, 0.34);
  addBrassHorn(out, 25.55, NOTE_FREQS.D3, 0.65, 0.12);
  addTimpaniHit(out, 30.4, NOTE_FREQS.D2, 0.36);
  addBrassHorn(out, 30.4, NOTE_FREQS.A3, 0.55, 0.11);

  // Part B: Sudden dry comic pizzicato ducking under Captain (t4Start=31.47 -> t4End=38.69)
  const capNotes = ['D4', 'A3', 'F3', 'E3', 'D3', 'A3', 'Bb3', 'A3'];
  const capBeat = 0.62;
  for (let i = 0; i < 12; i++) {
    const t = 31.55 + i * capBeat;
    if (t >= act4Start - 0.3) break;
    addPizzicatoNote(out, t, NOTE_FREQS[capNotes[i % capNotes.length]], 0.28, 0.075);
    addTickPulse(out, t + capBeat * 0.5, 0.038);
  }

  // =========================================================================
  // ACT IV (38.87s - 54.67s):
  // Part A (38.87s - 42.15s): Brisk mobilization cadence (124 BPM)
  // Part B (42.15s - 49.24s): Pompous courtly treaty strings (1785 Fontainebleau)
  // Part C (49.24s - 54.67s): Ducked under Dutch Envoy + ironic final brass chord
  // =========================================================================
  const s4Beat = 60 / 124; // ~0.4839s
  for (let b = 0; b < 7; b++) {
    const t = act4Start + b * s4Beat;
    if (t >= 42.15) break;
    addTimpaniHit(out, t, NOTE_FREQS[b % 2 === 0 ? 'D2' : 'A2'], 0.2);
    addMilitarySnare(out, t, 0.115, 0.92);
    addMilitarySnare(out, t + s4Beat * 0.5, 0.08, 0.72);
    addBrassHorn(out, t, NOTE_FREQS[b % 2 === 0 ? 'D4' : 'E4'], 0.38, 0.095);
  }

  // Pompous courtly treaty strings & harpsichord minuet cadence (42.15s - 49.24s)
  addStringPad(out, 42.15, NOTE_FREQS.F3, 3.6, 0.07);
  addStringPad(out, 42.15, NOTE_FREQS.C4, 3.6, 0.055);
  addStringPad(out, 45.75, NOTE_FREQS.D3, 3.4, 0.07);
  addStringPad(out, 45.75, NOTE_FREQS.A3, 3.4, 0.055);

  const courtNotes = ['F4', 'A4', 'C5', 'G4', 'Bb4', 'D5', 'E4', 'A4', 'Cs4', 'D4', 'F4', 'A4'];
  const courtBeat = 0.55;
  for (let i = 0; i < 13; i++) {
    const t = 42.2 + i * courtBeat;
    if (t >= 49.15) break;
    addPizzicatoNote(out, t, NOTE_FREQS[courtNotes[i % courtNotes.length]], 0.34, 0.115);
    if (i % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[i < 6 ? 'F2' : 'D2'], 0.65, 0.14);
    }
  }

  // Ducked cleanly under Dutch Envoy outburst (49.36s -> 54.22s)
  addStringPad(out, 49.3, NOTE_FREQS.A3, 4.7, 0.036);
  const envoyNotes = ['D4', 'A3', 'F3', 'G3', 'E3', 'A3', 'D4'];
  for (let i = 0; i < 7; i++) {
    const t = 49.45 + i * 0.68;
    if (t >= 54.05) break;
    addPizzicatoNote(out, t, NOTE_FREQS[envoyNotes[i]], 0.25, 0.065);
  }

  // Ironic final brass chord fading cleanly 0.1s before dur (54.25s -> 54.57s)
  const codaT = Math.max(54.24, dur - 0.43);
  addTimpaniHit(out, codaT, NOTE_FREQS.D2, 0.26);
  addBrassHorn(out, codaT, NOTE_FREQS.D3, 0.34, 0.11);
  addBrassHorn(out, codaT, NOTE_FREQS.A3, 0.34, 0.1);
  addBrassHorn(out, codaT, NOTE_FREQS.D4, 0.34, 0.12);

  applyMasterEnvelope(out, 0.2, dur - 0.32, dur - 0.1);
  return out;
}

export const KETTLE_WAR_BGM_CLIP = {
  id: 'kettle-war-bgm',
  filename: 'kettle-war-bgm.wav',
  src: '/audio/kettle-war-bgm.wav',
  title: 'The 1784 Kettle War — 4-Act Baroque Satire & Naval Score',
  category: 'bgm',
  durationSec: 54.67,
  defaultVolume: 0.23,
  targetPeak: 0.84,
  description:
    'Dynamic 4-act historical comedy soundtrack: (1) 112 BPM Baroque D-minor pizzicato & clockwork blockade pulse (0.00-12.07s), (2) 122 BPM imperial Viennese march & brass flourishes (12.07-20.14s), (3) 128 BPM naval tension snare roll & cannonball timpani dropping to dry comic pizzicato under the Captain (20.14-38.87s), (4) 124 BPM mobilization into courtly treaty strings, ducked under the Dutch Envoy, ending on an ironic brass chord (38.87-54.67s).',
  themes: ['18th-century', 'baroque', 'dutch', 'austria', 'naval', 'comedy', 'shorts'],
  synthesize(outDir) {
    resetSeed(0x1784b601);
    const out = generateKettleWarBgm(54.67);
    return writeWav(
      path.join(outDir, KETTLE_WAR_BGM_CLIP.filename),
      out,
      KETTLE_WAR_BGM_CLIP.targetPeak
    );
  },
};
