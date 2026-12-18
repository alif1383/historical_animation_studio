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

const ACT1_END = 9.6;
const SULTAN_START = 16.89;
const SULTAN_END = 23.73;
const ACT2_END = 23.81;
const ACT3_END = 32.27;
const CONGRESS_START = 32.33;
const CONGRESS_END = 37.96;
const ACT4_END = 38.04;
const INFOGRAPHIC_START = 47.27;
const TOTAL_DURATION_SEC = 51.98;

export function generateMoroccoUsTreatyBgm(dur = TOTAL_DURATION_SEC) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 9.60s): 118 BPM Atlantic Diplomacy & Moroccan Hijaz
  // D-Hijaz plucked motif (D, Eb, Fs, G, A) with dry comic pause at 7.21s
  // ("One problem: Congress never wrote back.")
  // =========================================================================
  const s1Beat = 60 / 118; // ~0.5085s
  const s1Bass = ['D2', 'A2', 'Eb2', 'D2'];
  const s1Arp = [
    ['D3', 'Fs3', 'A3', 'D4'],
    ['A3', 'G3', 'Fs3', 'Eb3'],
    ['G3', 'Bb3', 'D4', 'A3'],
    ['D3', 'Eb3', 'Fs3', 'A3'],
  ];

  for (let b = 0; b < 19; b++) {
    const t = b * s1Beat;
    if (t >= ACT1_END - 0.3) break;
    const bar = Math.floor(b / 4);
    const inDryPunch = t >= 7.15;
    const duck = inDryPunch ? 0.42 : 1.0;

    const bassNote = s1Bass[bar % s1Bass.length];
    const chord = s1Arp[bar % s1Arp.length];

    addTickPulse(out, t, 0.08 * duck);
    if (!inDryPunch && b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[bassNote], s1Beat * 1.25, 0.19);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[chord[b % 4]], 0.28, 0.13 * duck);
    if (!inDryPunch && t + s1Beat * 0.5 < 7.1) {
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[chord[(b + 1) % 4]], 0.22, 0.085);
    }
  }

  addStringPad(out, 0.0, NOTE_FREQS.D3, 4.6, 0.052);
  addStringPad(out, 0.0, NOTE_FREQS.A3, 4.6, 0.038);
  addStringPad(out, 4.6, NOTE_FREQS.G3, 2.4, 0.048);

  // Dry rim-tap & snare pickup into Act II Marrakesh Palace
  addTickPulse(out, 7.21, 0.12);
  addMilitarySnare(out, ACT1_END - 0.24, 0.09, 0.85);
  addMilitarySnare(out, ACT1_END - 0.11, 0.115, 0.95);
  addTimpaniHit(out, ACT1_END, NOTE_FREQS.D2, 0.21);

  // =========================================================================
  // SECTION 2 (9.60s - 23.81s): 108 BPM Marrakesh Royal Court Wait
  // Ducked 0.58x with dry comic beats under Sultan Mohammed III (16.89-23.73s)
  // =========================================================================
  const s2Beat = 60 / 108; // ~0.5556s
  const s2Bass = ['D2', 'G2', 'A2', 'D2', 'Bb2', 'A2'];
  const s2Motif = [
    ['D3', 'Fs3', 'A3', 'C4'],
    ['G3', 'Bb3', 'D4', 'G3'],
    ['A3', 'G3', 'Fs3', 'Eb3'],
    ['D3', 'A3', 'Fs3', 'D4'],
  ];

  for (let b = 0; b < 26; b++) {
    const t = ACT1_END + b * s2Beat;
    if (t >= ACT2_END - 0.35) break;
    const bar = Math.floor(b / 4);
    const inSultan = t >= SULTAN_START - 0.08 && t <= SULTAN_END;
    const duck = inSultan ? 0.58 : 0.95;

    const bassNote = s2Bass[bar % s2Bass.length];
    const chord = s2Motif[bar % s2Motif.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[bassNote], s2Beat * 1.15, 0.17 * duck);
    }
    addTickPulse(out, t, 0.075 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[chord[b % 4]], 0.24, 0.12 * duck);

    if (!inSultan && t + s2Beat * 0.5 < SULTAN_START - 0.12) {
      addPizzicatoNote(out, t + s2Beat * 0.5, NOTE_FREQS[chord[(b + 2) % 4]], 0.18, 0.08);
    }
    if (b % 4 === 2) {
      addMilitarySnare(out, t, 0.06 * duck, 0.72);
    }
  }

  addStringPad(out, ACT1_END, NOTE_FREQS.D3, 6.8, 0.048);
  addStringPad(out, SULTAN_START + 0.3, NOTE_FREQS.A2, 5.4, 0.03);

  // Cheeky imperial brass sting on Sultan's "merchant ships." punchline
  addTimpaniHit(out, 23.01, NOTE_FREQS.D2, 0.22);
  addBrassHorn(out, 23.01, NOTE_FREQS.D4, 0.2, 0.095);
  addBrassHorn(out, 23.22, NOTE_FREQS.Fs4, 0.2, 0.1);
  addBrassHorn(out, 23.43, NOTE_FREQS.A4, 0.32, 0.115);

  // =========================================================================
  // SECTION 3 (23.81s - 32.27s): 130 BPM Polite Naval Intercept March
  // Jaunty maritime snare cadence & bouncing sea pizzicato off Morocco
  // =========================================================================
  const s3Beat = 60 / 130; // ~0.4615s
  const s3Bass = ['G2', 'D2', 'C3', 'D2', 'G2'];
  const s3Arp = [
    ['G3', 'B3', 'D4', 'G4'],
    ['D3', 'Fs3', 'A3', 'D4'],
    ['C3', 'E3', 'G3', 'C4'],
    ['D3', 'A3', 'Fs3', 'D4'],
  ];

  for (let b = 0; b < 19; b++) {
    const t = ACT2_END + b * s3Beat;
    if (t >= ACT3_END - 0.22) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s3Bass[bar % s3Bass.length]];
    const chord = s3Arp[bar % s3Arp.length];

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.19);
      addSubPulse(out, t, root, s3Beat * 1.1, 0.17);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[chord[b % 4]], 0.22, 0.115);
    if (t + s3Beat * 0.5 < ACT3_END - 0.25) {
      addPizzicatoNote(out, t + s3Beat * 0.5, NOTE_FREQS[chord[(b + 1) % 4]], 0.18, 0.085);
    }
    addMilitarySnare(out, t, 0.095, b % 2 === 0 ? 0.95 : 0.72);
    if (b % 4 === 3 && t + s3Beat * 0.75 < ACT3_END - 0.2) {
      addMilitarySnare(out, t + s3Beat * 0.5, 0.085, 0.82);
      addMilitarySnare(out, t + s3Beat * 0.75, 0.095, 0.92);
    }
  }

  addStringPad(out, ACT2_END, NOTE_FREQS.G3, 4.1, 0.052);
  addStringPad(out, ACT2_END + 4.1, NOTE_FREQS.D3, 3.8, 0.052);
  addBrassHorn(out, 27.22, NOTE_FREQS.G4, 0.45, 0.085);
  addBrassHorn(out, 29.7, NOTE_FREQS.D4, 0.5, 0.085);

  // =========================================================================
  // SECTION 4 (32.27s - 38.04s): 138 BPM Panicked Congress Scramble
  // Frantic comic staccato ducked 0.62x under Congressman dialogue (32.33-37.96s)
  // =========================================================================
  const s4Beat = 60 / 138; // ~0.4348s
  const s4Notes = ['E3', 'G3', 'B3', 'E4', 'D3', 'Fs3', 'A3', 'D4', 'C3', 'E3', 'G3', 'B3', 'A3', 'B3'];

  addTimpaniHit(out, ACT3_END, NOTE_FREQS.E2, 0.21);
  for (let b = 0; b < 13; b++) {
    const t = ACT3_END + b * s4Beat;
    if (t >= ACT4_END - 0.25) break;
    const inCongress = t >= CONGRESS_START && t <= CONGRESS_END;
    const duck = inCongress ? 0.62 : 0.9;

    addTickPulse(out, t, 0.09 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[s4Notes[b % s4Notes.length]], 0.17, 0.125 * duck);
    if (t + s4Beat * 0.5 < ACT4_END - 0.25) {
      addPizzicatoNote(out, t + s4Beat * 0.5, NOTE_FREQS[s4Notes[(b + 3) % s4Notes.length]], 0.15, 0.09 * duck);
    }
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS.E2, 0.3, 0.14 * duck);
    }
    if (b >= 9) {
      addMilitarySnare(out, t, 0.095, 0.95);
    }
  }

  // Urgent crescendo roll into Marrakesh Treaty signing
  addMilitarySnare(out, ACT4_END - 0.22, 0.11, 0.95);
  addMilitarySnare(out, ACT4_END - 0.1, 0.13, 1.05);

  // =========================================================================
  // SECTION 5 (38.04s - 51.98s): 122 BPM Triumphant Marrakesh Treaty Finale
  // Warm D-major strings & celebratory brass surging on "240+ years" (47.27s)
  // =========================================================================
  addTimpaniHit(out, ACT4_END, NOTE_FREQS.D2, 0.25);

  const s5Beat = 60 / 122; // ~0.4918s
  const s5Bass = ['D2', 'G2', 'A2', 'D2', 'G2', 'A2', 'D2'];
  const s5Arp = [
    ['D3', 'Fs3', 'A3', 'D4'],
    ['G3', 'B3', 'D4', 'G4'],
    ['A3', 'Cs4', 'E4', 'A4'],
    ['D3', 'Fs3', 'A3', 'D4'],
  ];

  for (let b = 0; b < 27; b++) {
    const t = ACT4_END + b * s5Beat;
    if (t >= dur - 0.85) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s5Bass[bar % s5Bass.length]];
    const chord = s5Arp[bar % s5Arp.length];
    const lift = t >= INFOGRAPHIC_START ? 1.08 : 0.95;

    if (b % 2 === 0) {
      addSubPulse(out, t, root, s5Beat * 1.25, 0.17 * lift);
    }
    addTickPulse(out, t, 0.06 * lift);
    addPizzicatoNote(out, t, NOTE_FREQS[chord[b % 4]], 0.26, 0.11 * lift);
    if (t + s5Beat * 0.5 < dur - 0.85) {
      addPizzicatoNote(out, t + s5Beat * 0.5, NOTE_FREQS[chord[(b + 1) % 4]], 0.22, 0.08 * lift);
    }
    if (t >= INFOGRAPHIC_START && b % 2 === 1) {
      addMilitarySnare(out, t, 0.085, 0.9);
    }
  }

  // Warm diplomatic strings across Marrakesh signing -> 240+ year infographic
  addStringPad(out, ACT4_END, NOTE_FREQS.D3, 4.6, 0.065);
  addStringPad(out, ACT4_END, NOTE_FREQS.Fs3, 4.6, 0.05);
  addStringPad(out, ACT4_END + 4.6, NOTE_FREQS.G3, 4.5, 0.068);
  addStringPad(out, ACT4_END + 4.6, NOTE_FREQS.B3, 4.5, 0.052);
  addStringPad(out, INFOGRAPHIC_START, NOTE_FREQS.D3, 4.2, 0.075);
  addStringPad(out, INFOGRAPHIC_START, NOTE_FREQS.Fs3, 4.2, 0.06);
  addStringPad(out, INFOGRAPHIC_START, NOTE_FREQS.A3, 4.2, 0.055);

  // Triumphant Treaty & 240-Year Legacy Brass Fanfare
  const finaleBrass = [
    [ACT4_END + 0.06, 'D4', 0.8, 0.09],
    [42.7, 'Fs4', 0.85, 0.095],
    [45.2, 'G4', 0.9, 0.1],
    [INFOGRAPHIC_START, 'A4', 0.95, 0.115],
    [INFOGRAPHIC_START, 'D4', 0.95, 0.095],
    [49.46, 'Fs4', 0.85, 0.105],
  ];
  for (const [bt, note, bd, amp] of finaleBrass) {
    addBrassHorn(out, bt, NOTE_FREQS[note], bd, amp);
  }
  addTimpaniHit(out, INFOGRAPHIC_START, NOTE_FREQS.D2, 0.26);

  // Resolving D-major victory chord fading cleanly by dur - 0.15s
  const finalCadence = Number((dur - 0.95).toFixed(2));
  addTimpaniHit(out, finalCadence, NOTE_FREQS.D2, 0.26);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D3, 0.78, 0.115);
  addBrassHorn(out, finalCadence, NOTE_FREQS.A3, 0.78, 0.095);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D4, 0.78, 0.12);
  addBrassHorn(out, finalCadence, NOTE_FREQS.Fs4, 0.78, 0.092);

  applyMasterEnvelope(
    out,
    0.15,
    Number((dur - 0.65).toFixed(2)),
    Number((dur - 0.15).toFixed(2))
  );
  return out;
}

export const MOROCCO_US_TREATY_BGM_CLIP = {
  id: 'morocco-us-treaty-bgm',
  filename: 'morocco-us-treaty-bgm.wav',
  src: '/audio/morocco-us-treaty-bgm.wav',
  title: 'Morocco & U.S. Treaty (1777-1787) — 5-Act Atlantic Diplomacy & Comedic Caper Score',
  category: 'bgm',
  durationSec: TOTAL_DURATION_SEC,
  defaultVolume: 0.23,
  targetPeak: 0.84,
  description:
    'Dynamic 5-section 1777-1787 Morocco-U.S. Treaty Shorts soundtrack: (1) 118 BPM D-Hijaz Atlantic maritime pizzicato dropping dry on "Congress never wrote back" (0.00-9.60s), (2) 108 BPM Marrakesh royal court plucked motif ducked 0.58x under Sultan Mohammed III with imperial brass punchline (9.60-23.81s), (3) 130 BPM jaunty maritime snare cadence for the polite Betsey capture (23.81-32.27s), (4) 138 BPM frantic comedic scramble ducked 0.62x under the panicked Congressman (32.27-38.04s), and (5) warm 122 BPM D-major Marrakesh Treaty strings & 240-year brass finale fading cleanly by 51.83s.',
  themes: ['morocco', 'usa', '1777', 'diplomacy', 'maritime', 'treaty', 'comedy', 'shorts'],
  synthesize(outDir) {
    resetSeed(0x17771787);
    const out = generateMoroccoUsTreatyBgm(TOTAL_DURATION_SEC);
    return writeWav(
      path.join(outDir, MOROCCO_US_TREATY_BGM_CLIP.filename),
      out,
      MOROCCO_US_TREATY_BGM_CLIP.targetPeak
    );
  },
};

const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outDir = path.resolve(path.dirname(__filename), '..', '..', 'public', 'audio');
  const saved = MOROCCO_US_TREATY_BGM_CLIP.synthesize(outDir);
  console.log(`[sfx-wav] Generated ${saved} (${MOROCCO_US_TREATY_BGM_CLIP.durationSec.toFixed(2)}s)`);
}
