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

export function generateQilinGiraffeBgm(dur = 46.92) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 9.01s, Act I): Treasure Fleet Hook (116 BPM)
  // Adventurous Indian Ocean maritime pentatonic pizzicato (D-E-Fs-A-B)
  // + buoyant sub-bass pulse leaving clean headroom for `vo-1-hook` (0.15-8.83s).
  // =========================================================================
  const s1Beat = 60 / 116; // ~0.5172s
  const s1Bass = ['D2', 'A2', 'B2', 'Fs2'];
  const s1Motifs = [
    ['D4', 'Fs4', 'A4', 'B4'],
    ['A4', 'Fs4', 'E4', 'D4'],
    ['B3', 'D4', 'Fs4', 'A4'],
    ['D5', 'B4', 'A4', 'Fs4'],
  ];

  for (let b = 0; b < 17; b++) {
    const t = b * s1Beat;
    if (t >= 8.75) break;
    const bar = Math.floor(b / 4);
    const bassFreq = NOTE_FREQS[s1Bass[bar % s1Bass.length]];
    const motif = s1Motifs[bar % s1Motifs.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, bassFreq, s1Beat * 1.4, 0.21);
    }
    addTickPulse(out, t, 0.065);
    if (t + s1Beat * 0.5 < 8.75) {
      addTickPulse(out, t + s1Beat * 0.5, 0.045);
    }

    addPizzicatoNote(out, t, NOTE_FREQS[motif[b % 4]], 0.34, 0.13);
    if (t + s1Beat * 0.5 < 8.75) {
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[motif[(b + 1) % 4]], 0.28, 0.09);
    }
  }

  addStringPad(out, 0.0, NOTE_FREQS.D3, 4.6, 0.065);
  addStringPad(out, 0.0, NOTE_FREQS.A3, 4.6, 0.045);
  addStringPad(out, 4.6, NOTE_FREQS.B2, 4.2, 0.06);
  addStringPad(out, 4.6, NOTE_FREQS.Fs3, 4.2, 0.045);

  // Maritime transition pickup into Nanjing arrival (8.70s - 9.01s)
  addMilitarySnare(out, 8.72, 0.1, 0.8);
  addMilitarySnare(out, 8.87, 0.12, 0.95);
  addTimpaniHit(out, 9.01, NOTE_FREQS.D2, 0.24);

  // =========================================================================
  // SECTION 2 (9.01s - 16.88s, Act II): Nanjing Palace Arrival (120 BPM)
  // Ceremonial percussion & bright plucked pentatonic court motif under `vo-2-arrival` (9.15-16.70s).
  // =========================================================================
  const s2Start = 9.01;
  const s2Beat = 60 / 120; // 0.50s
  const s2Bass = ['D2', 'D2', 'E2', 'A2'];
  const s2Motifs = [
    ['D4', 'A4', 'Fs4', 'D5'],
    ['B4', 'A4', 'Fs4', 'E4'],
    ['E4', 'Fs4', 'A4', 'B4'],
    ['A4', 'Fs4', 'E4', 'D4'],
  ];

  for (let b = 0; b < 16; b++) {
    const t = s2Start + b * s2Beat;
    if (t >= 16.65) break;
    const bar = Math.floor(b / 4);
    const bassNote = s2Bass[bar % s2Bass.length];
    const motif = s2Motifs[bar % s2Motifs.length];

    if (b % 4 === 0) {
      addTimpaniHit(out, t, NOTE_FREQS[bassNote], 0.2);
    }
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[bassNote], s2Beat * 1.25, 0.19);
    }
    if (b % 4 === 2) {
      addMilitarySnare(out, t, 0.085, 0.78);
    }

    addTickPulse(out, t, 0.06);
    addPizzicatoNote(out, t, NOTE_FREQS[motif[b % 4]], 0.32, 0.135);
    if (t + s2Beat * 0.5 < 16.65) {
      addPizzicatoNote(out, t + s2Beat * 0.5, NOTE_FREQS[motif[(b + 2) % 4]], 0.25, 0.09);
    }
  }

  addStringPad(out, 9.01, NOTE_FREQS.D3, 4.0, 0.06);
  addStringPad(out, 9.01, NOTE_FREQS.Fs3, 4.0, 0.045);
  addStringPad(out, 13.01, NOTE_FREQS.A2, 3.7, 0.06);
  addStringPad(out, 13.01, NOTE_FREQS.E3, 3.7, 0.045);

  addPizzicatoNote(out, 16.72, NOTE_FREQS.A4, 0.25, 0.12);

  // =========================================================================
  // SECTION 3 (16.88s - 24.04s, Act III): Qilin Inspection & Fanfare (112 BPM)
  // Quirky comedic investigation pizzicato (ducked cleanly under Scholar's speech),
  // blossoming into a bright brass fanfare flourish when he declares "qilin" (~20.6s-23.8s)!
  // =========================================================================
  const s3Start = 16.88;
  const s3Beat = 60 / 112; // ~0.5357s
  const s3Quirk = ['D4', 'E4', 'Fs4', 'B4', 'A4', 'Fs4', 'E4', 'D4'];

  for (let b = 0; b < 13; b++) {
    const t = s3Start + b * s3Beat;
    if (t >= 23.75) break;
    const inScholarCheck = t >= 17.0 && t <= 20.55;
    const duck = inScholarCheck ? 0.58 : 0.78;

    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[b % 4 === 0 ? 'D2' : 'A2'], s3Beat * 1.1, 0.17 * duck);
    }
    addTickPulse(out, t, 0.075 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[s3Quirk[b % s3Quirk.length]], 0.24, 0.145 * duck);
    if (t + s3Beat * 0.5 < 20.5 && b % 2 === 1) {
      addPizzicatoNote(out, t + s3Beat * 0.5, NOTE_FREQS.D5, 0.18, 0.095 * duck);
    }
  }

  // Bright brass fanfare flourish when Scholar declares "That is a sacred qilin..."
  addTimpaniHit(out, 20.65, NOTE_FREQS.D2, 0.22);
  addBrassHorn(out, 20.7, NOTE_FREQS.D4, 0.55, 0.09);
  addBrassHorn(out, 21.25, NOTE_FREQS.Fs4, 0.55, 0.095);
  addBrassHorn(out, 21.8, NOTE_FREQS.A4, 0.85, 0.105);
  addBrassHorn(out, 22.65, NOTE_FREQS.D5, 1.15, 0.115);
  addStringPad(out, 20.65, NOTE_FREQS.D3, 3.2, 0.065);

  // =========================================================================
  // SECTION 4 (24.04s - 37.12s, Act IV-A & IV-B): Ming Court & Emperor (108 BPM)
  // Regal Ming court timpani + warm string pads + sly pluck accents;
  // ducked cleanly under Yongle Emperor's smug dialogue (31.76s - 36.92s).
  // =========================================================================
  const s4Start = 24.04;
  const s4Beat = 60 / 108; // ~0.5556s
  const s4Bass = ['D2', 'B2', 'A2', 'Fs2', 'D2', 'E2'];
  const s4Plucks = [
    ['D4', 'A4', 'B4', 'A4'],
    ['B3', 'Fs4', 'A4', 'Fs4'],
    ['A3', 'E4', 'Fs4', 'E4'],
    ['Fs3', 'D4', 'E4', 'A4'],
  ];

  for (let b = 0; b < 24; b++) {
    const t = s4Start + b * s4Beat;
    if (t >= 36.75) break;
    const bar = Math.floor(b / 4);
    const inEmperorLine = t >= 31.7 && t <= 36.95;
    const duck = inEmperorLine ? 0.56 : 0.82;

    const bassFreq = NOTE_FREQS[s4Bass[bar % s4Bass.length]];
    const plucks = s4Plucks[bar % s4Plucks.length];

    if (b % 4 === 0) {
      addTimpaniHit(out, t, bassFreq, 0.21 * duck);
    }
    if (b % 2 === 0) {
      addSubPulse(out, t, bassFreq, s4Beat * 1.4, 0.19 * duck);
    }
    addTickPulse(out, t, 0.055 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[plucks[b % 4]], 0.3, 0.125 * duck);
    if (b % 4 === 3 && t + s4Beat * 0.5 < 36.6) {
      // Sly courtly pluck accent
      addPizzicatoNote(out, t + s4Beat * 0.5, NOTE_FREQS.D5, 0.22, 0.1 * duck);
    }
  }

  addStringPad(out, 24.04, NOTE_FREQS.D3, 3.8, 0.07);
  addStringPad(out, 24.04, NOTE_FREQS.A3, 3.8, 0.05);
  addStringPad(out, 27.84, NOTE_FREQS.B2, 3.8, 0.065);
  addStringPad(out, 31.7, NOTE_FREQS.D3, 5.1, 0.042);
  addStringPad(out, 31.7, NOTE_FREQS.Fs3, 5.1, 0.032);

  // Snare & timpani pickup launching into Act V Treasure Fleet Finale (36.78s - 37.12s)
  addMilitarySnare(out, 36.78, 0.1, 0.85);
  addMilitarySnare(out, 36.94, 0.12, 1.0);
  addTimpaniHit(out, 37.12, NOTE_FREQS.D2, 0.26);

  // =========================================================================
  // SECTION 5 (37.12s - 46.92s, Act V): Malindi & Imperial PR Finale (128 BPM)
  // Triumphant Treasure Fleet return + grand imperial brass & timpani victory finale,
  // fading out cleanly 0.12s before durationSec (46.80s).
  // =========================================================================
  const s5Start = 37.12;
  const s5Beat = 60 / 128; // 0.46875s
  const s5Bass = ['D2', 'A2', 'B2', 'D2', 'A2'];
  const s5Arp = [
    ['D4', 'Fs4', 'A4', 'D5'],
    ['A4', 'E4', 'Fs4', 'A4'],
    ['B3', 'D4', 'Fs4', 'B4'],
    ['D4', 'A4', 'D5', 'E5'],
  ];

  for (let b = 0; b < 20; b++) {
    const t = s5Start + b * s5Beat;
    if (t >= 46.05) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s5Bass[bar % s5Bass.length]];
    const arp = s5Arp[bar % s5Arp.length];

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.22);
      addSubPulse(out, t, root, s5Beat * 1.25, 0.2);
    }
    addMilitarySnare(out, t, 0.105, b % 2 === 0 ? 0.95 : 0.72);
    if (b % 4 === 3 && t + s5Beat * 0.5 < 45.8) {
      addMilitarySnare(out, t + s5Beat * 0.5, 0.085, 0.85);
    }

    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.28, 0.13);
    if (t + s5Beat * 0.5 < 45.9) {
      addPizzicatoNote(out, t + s5Beat * 0.5, NOTE_FREQS[arp[(b + 1) % 4]], 0.22, 0.09);
    }
  }

  addStringPad(out, 37.12, NOTE_FREQS.D3, 4.8, 0.075);
  addStringPad(out, 37.12, NOTE_FREQS.A3, 4.8, 0.055);
  addStringPad(out, 41.92, NOTE_FREQS.D3, 4.5, 0.085);
  addStringPad(out, 41.92, NOTE_FREQS.Fs3, 4.5, 0.06);

  // Grand imperial brass victory melody
  const finaleBrass = [
    [37.12, 'D4', 0.85],
    [38.06, 'Fs4', 0.8],
    [39.0, 'A4', 0.95],
    [40.4, 'B4', 0.9],
    [41.8, 'A4', 0.85],
    [42.8, 'D5', 1.1],
    [44.2, 'E5', 0.85],
    [45.1, 'D5', 1.0],
  ];
  for (const [bt, note, bd] of finaleBrass) {
    addBrassHorn(out, bt, NOTE_FREQS[note], bd, 0.105);
  }

  // Final decisive D-major imperial resolution chord at 46.15s -> fading cleanly by 46.80s
  addTimpaniHit(out, 46.15, NOTE_FREQS.D2, 0.3);
  addBrassHorn(out, 46.15, NOTE_FREQS.D3, 0.65, 0.125);
  addBrassHorn(out, 46.15, NOTE_FREQS.A3, 0.65, 0.11);
  addBrassHorn(out, 46.15, NOTE_FREQS.D4, 0.65, 0.13);
  addBrassHorn(out, 46.15, NOTE_FREQS.Fs4, 0.65, 0.105);

  applyMasterEnvelope(out, 0.18, dur - 0.62, dur - 0.12);
  return out;
}

export const QILIN_GIRAFFE_BGM_CLIP = {
  id: 'qilin-giraffe-bgm',
  filename: 'qilin-giraffe-bgm.wav',
  src: '/audio/qilin-giraffe-bgm.wav',
  title: 'The 1414 Ming Unicorn Giraffe — 5-Act Maritime & Imperial Court Score',
  category: 'bgm',
  durationSec: 46.92,
  defaultVolume: 0.23,
  targetPeak: 0.84,
  description:
    'Dynamic 5-section Ming Shorts soundtrack in D-major / A-pentatonic: (1) 116 BPM Indian Ocean Treasure Fleet maritime pizzicato (0.00-9.01s), (2) 120 BPM ceremonial Nanjing arrival percussion & plucked motif (9.01-16.88s), (3) 112 BPM quirky comedic qilin inspection ducked under Scholar speech with brass fanfare flourish (16.88-24.04s), (4) 108 BPM regal Ming court timpani & pads ducked under Yongle Emperor dialogue (24.04-37.12s), and (5) 128 BPM triumphant imperial brass & timpani victory finale resolving cleanly by 46.80s (37.12-46.92s).',
  themes: ['ming', 'china', 'africa', 'maritime', 'comedy', 'imperial', 'shorts'],
  synthesize(outDir) {
    resetSeed(0x14140920);
    const out = generateQilinGiraffeBgm(46.92);
    return writeWav(
      path.join(outDir, QILIN_GIRAFFE_BGM_CLIP.filename),
      out,
      QILIN_GIRAFFE_BGM_CLIP.targetPeak
    );
  },
};
