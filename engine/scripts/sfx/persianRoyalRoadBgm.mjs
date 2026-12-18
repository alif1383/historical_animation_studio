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

export function generatePersianRoyalRoadBgm(dur = 51.7) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 9.29s, Act I): 122 BPM Ancient Persian Highway Hook
  // Evocative D-Hijaz / Achaemenid plucked motif (D-Fs-G-A-Bb) + brisk hooves pulse
  // cleanly leaving headroom for `persian-royal-road-vo-1-hook` (0.15-9.21s).
  // =========================================================================
  const s1Beat = 60 / 122;
  const s1Bass = ['D2', 'D2', 'G2', 'A2'];
  const s1Motifs = [
    ['D4', 'Fs4', 'G4', 'A4'],
    ['Bb4', 'A4', 'G4', 'Fs4'],
    ['G4', 'A4', 'Bb4', 'A4'],
    ['A4', 'G4', 'Fs4', 'D4'],
  ];

  for (let b = 0; b < 19; b++) {
    const t = b * s1Beat;
    if (t >= 9.0) break;
    const bar = Math.floor(b / 4);
    const bassFreq = NOTE_FREQS[s1Bass[bar % s1Bass.length]];
    const motif = s1Motifs[bar % s1Motifs.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, bassFreq, s1Beat * 1.35, 0.2);
    }
    if (b % 4 === 0) {
      addTimpaniHit(out, t, bassFreq, 0.17);
    }
    addTickPulse(out, t, 0.06);
    if (t + s1Beat * 0.5 < 9.0) {
      addTickPulse(out, t + s1Beat * 0.5, 0.045);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[motif[b % 4]], 0.3, 0.13);
    if (t + s1Beat * 0.5 < 9.0) {
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[motif[(b + 1) % 4]], 0.24, 0.085);
    }
  }

  addStringPad(out, 0.0, NOTE_FREQS.D3, 4.7, 0.06);
  addStringPad(out, 0.0, NOTE_FREQS.A3, 4.7, 0.045);
  addStringPad(out, 4.7, NOTE_FREQS.G2, 4.5, 0.055);
  addStringPad(out, 4.7, NOTE_FREQS.D3, 4.5, 0.045);

  // Transition pickup into Susa Palace (9.02s - 9.29s)
  addMilitarySnare(out, 9.02, 0.095, 0.8);
  addMilitarySnare(out, 9.16, 0.115, 0.95);
  addTimpaniHit(out, 9.29, NOTE_FREQS.D2, 0.24);

  // =========================================================================
  // SECTION 2 (9.29s - 25.40s, Act II): Susa Palace — 90-Day Slog & Darius Decree
  // 9.29-16.05s: Comedic sluggish 104 BPM foot-march plucks (exhausted courier).
  // 16.05-25.40s: Regal 116 BPM imperial decree brass & timpani ducked under Darius I.
  // =========================================================================
  const s2aStart = 9.29;
  const s2aBeat = 60 / 104;
  const s2aNotes = ['D4', 'C4', 'Bb3', 'A3', 'G3', 'A3', 'Bb3', 'A3'];

  for (let b = 0; b < 12; b++) {
    const t = s2aStart + b * s2aBeat;
    if (t >= 15.85) break;
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[b % 4 === 0 ? 'D2' : 'A2'], s2aBeat * 1.2, 0.18);
    }
    addTickPulse(out, t, 0.055);
    addPizzicatoNote(out, t, NOTE_FREQS[s2aNotes[b % s2aNotes.length]], 0.28, 0.125);
  }
  addStringPad(out, 9.29, NOTE_FREQS.D3, 6.5, 0.048);

  // Dramatic decree impact at Darius close-up (16.05s)
  addTimpaniHit(out, 16.05, NOTE_FREQS.D2, 0.26);
  addBrassHorn(out, 16.07, NOTE_FREQS.D4, 0.55, 0.085);
  addBrassHorn(out, 16.07, NOTE_FREQS.A3, 0.55, 0.07);

  const s2bStart = 16.09;
  const s2bBeat = 60 / 116;
  const s2bBass = ['D2', 'A2', 'Bb2', 'A2'];
  const s2bPlucks = ['D4', 'A4', 'Fs4', 'A4', 'G4', 'A4', 'D5', 'A4'];

  for (let b = 0; b < 18; b++) {
    const t = s2bStart + b * s2bBeat;
    if (t >= 25.15) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s2bBass[bar % s2bBass.length]];
    const duck = 0.62; // Clean headroom for King Darius I dialogue (16.09-25.32s)

    if (b % 4 === 0) {
      addTimpaniHit(out, t, root, 0.21 * duck);
    }
    if (b % 2 === 0) {
      addSubPulse(out, t, root, s2bBeat * 1.3, 0.19 * duck);
    }
    if (b % 4 === 2) {
      addMilitarySnare(out, t, 0.085 * duck, 0.85);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[s2bPlucks[b % s2bPlucks.length]], 0.28, 0.125 * duck);
  }
  addStringPad(out, 16.09, NOTE_FREQS.D3, 4.6, 0.042);
  addStringPad(out, 20.69, NOTE_FREQS.A2, 4.4, 0.042);
  addBrassHorn(out, 23.6, NOTE_FREQS.D4, 0.75, 0.075);
  addBrassHorn(out, 24.4, NOTE_FREQS.Fs4, 0.75, 0.08);

  // =========================================================================
  // SECTION 3 (25.40s - 33.57s, Act III): 134 BPM Galloping Relay Infographic
  // Fast horse-relay snare & triplet hoof-tick momentum (`111 STATIONS`, `7-9 DAYS`).
  // =========================================================================
  const s3Start = 25.4;
  const s3Beat = 60 / 134;
  const s3Bass = ['D2', 'A2', 'G2', 'A2'];
  const s3Arp = [
    ['D4', 'Fs4', 'A4', 'D5'],
    ['A4', 'G4', 'Fs4', 'E4'],
    ['G4', 'Bb4', 'D5', 'A4'],
    ['A4', 'Fs4', 'D4', 'A4'],
  ];

  for (let b = 0; b < 19; b++) {
    const t = s3Start + b * s3Beat;
    if (t >= 33.35) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s3Bass[bar % s3Bass.length]];
    const arp = s3Arp[bar % s3Arp.length];

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.2);
      addSubPulse(out, t, root, s3Beat * 1.15, 0.18);
    }
    addMilitarySnare(out, t, 0.095, b % 2 === 0 ? 0.92 : 0.68);
    // Galloping horse-hoof double-tap
    if (t + s3Beat * 0.66 < 33.35) {
      addTickPulse(out, t + s3Beat * 0.33, 0.065);
      addTickPulse(out, t + s3Beat * 0.66, 0.055);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.24, 0.125);
  }
  addStringPad(out, 25.4, NOTE_FREQS.D3, 4.1, 0.06);
  addStringPad(out, 29.5, NOTE_FREQS.A3, 3.8, 0.055);

  // =========================================================================
  // SECTION 4 (33.57s - 41.27s, Act IV): 118 BPM Outdoor Road & Herodotus Comedy
  // Breezy Mediterranean plucked lyre/pizzicato ducked cleanly under Herodotus
  // (33.65-41.19s), pausing briefly for his "post office" punchline at 38.60s!
  // =========================================================================
  const s4Start = 33.57;
  const s4Beat = 60 / 118;
  const s4Lyre = ['A4', 'G4', 'Fs4', 'E4', 'D4', 'E4', 'Fs4', 'A4'];

  for (let b = 0; b < 15; b++) {
    const t = s4Start + b * s4Beat;
    if (t >= 41.0) break;
    const isPunchline = t >= 38.55;
    const duck = isPunchline ? 0.45 : 0.62;

    if (b % 2 === 0 && !isPunchline) {
      addSubPulse(out, t, NOTE_FREQS[b % 4 === 0 ? 'D2' : 'A2'], s4Beat * 1.15, 0.17 * duck);
    }
    addTickPulse(out, t, 0.06 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[s4Lyre[b % s4Lyre.length]], 0.26, 0.135 * duck);
  }
  // Comedic punchline sting at 38.62s
  addPizzicatoNote(out, 38.62, NOTE_FREQS.D5, 0.22, 0.12);
  addMilitarySnare(out, 41.0, 0.095, 0.85);
  addMilitarySnare(out, 41.14, 0.115, 0.98);
  addTimpaniHit(out, 41.27, NOTE_FREQS.D2, 0.26);

  // =========================================================================
  // SECTION 5 (41.27s - 51.70s, Act V): 128 BPM 2024-2025 Breaking News Finale
  // Sweeping archaeological reveal strings, driving snare & imperial brass fanfare,
  // resolving on a bright D-major chord fading cleanly by 51.58s.
  // =========================================================================
  const s5Start = 41.27;
  const s5Beat = 60 / 128;
  const s5Bass = ['D2', 'A2', 'G2', 'D2', 'A2'];
  const s5Arp = [
    ['D4', 'Fs4', 'A4', 'D5'],
    ['A4', 'E4', 'Fs4', 'A4'],
    ['G4', 'B4', 'D5', 'B4'],
    ['D4', 'A4', 'D5', 'E5'],
  ];

  for (let b = 0; b < 22; b++) {
    const t = s5Start + b * s5Beat;
    if (t >= 50.8) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s5Bass[bar % s5Bass.length]];
    const arp = s5Arp[bar % s5Arp.length];

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.22);
      addSubPulse(out, t, root, s5Beat * 1.25, 0.2);
    }
    addMilitarySnare(out, t, 0.1, b % 2 === 0 ? 0.94 : 0.72);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.26, 0.125);
    if (t + s5Beat * 0.5 < 50.6) {
      addPizzicatoNote(out, t + s5Beat * 0.5, NOTE_FREQS[arp[(b + 1) % 4]], 0.21, 0.085);
    }
  }

  addStringPad(out, 41.27, NOTE_FREQS.D3, 5.0, 0.07);
  addStringPad(out, 41.27, NOTE_FREQS.A3, 5.0, 0.05);
  addStringPad(out, 46.27, NOTE_FREQS.D3, 4.7, 0.08);
  addStringPad(out, 46.27, NOTE_FREQS.Fs3, 4.7, 0.06);

  const finaleBrass = [
    [41.35, 'D4', 0.85],
    [42.3, 'Fs4', 0.8],
    [43.25, 'A4', 0.95],
    [45.1, 'B4', 0.85],
    [47.55, 'A4', 0.9],
    [48.6, 'D5', 1.05],
    [49.85, 'E5', 0.8],
  ];
  for (const [bt, note, bd] of finaleBrass) {
    addBrassHorn(out, bt, NOTE_FREQS[note], bd, 0.1);
  }

  // Triumphant D-major imperial resolution chord at 50.90s -> silent by 51.58s
  addTimpaniHit(out, 50.9, NOTE_FREQS.D2, 0.3);
  addBrassHorn(out, 50.9, NOTE_FREQS.D3, 0.68, 0.12);
  addBrassHorn(out, 50.9, NOTE_FREQS.A3, 0.68, 0.105);
  addBrassHorn(out, 50.9, NOTE_FREQS.D4, 0.68, 0.13);
  addBrassHorn(out, 50.9, NOTE_FREQS.Fs4, 0.68, 0.105);

  applyMasterEnvelope(out, 0.18, dur - 0.62, dur - 0.12);
  return out;
}

export const PERSIAN_ROYAL_ROAD_BGM_CLIP = {
  id: 'persian-royal-road-bgm',
  filename: 'persian-royal-road-bgm.wav',
  src: '/audio/persian-royal-road-bgm.wav',
  title: 'The Persian Royal Road — 5-Act Achaemenid Relay & Discovery Score',
  category: 'bgm',
  durationSec: 51.7,
  defaultVolume: 0.23,
  targetPeak: 0.84,
  description:
    'Dynamic 5-section Achaemenid Shorts soundtrack in D-Hijaz / D-major: (1) 122 BPM ancient Persian Royal Road plucked hook (0.00-9.29s), (2) 104 BPM comedic 90-day slog shifting to 116 BPM Susa Palace imperial decree ducked under Darius I (9.29-25.40s), (3) 134 BPM galloping horse-relay infographic snare & triplet hoof pulses (25.40-33.57s), (4) 118 BPM Aegean lyre pizzicato ducked under Herodotus with punchline sting (33.57-41.27s), and (5) 128 BPM 2024-2025 archaeology discovery brass & timpani finale resolving cleanly by 51.58s.',
  themes: ['persia', 'ancient', 'iran', 'turkey', 'greece', 'archaeology', 'comedy', 'shorts'],
  synthesize(outDir) {
    resetSeed(0x05002025);
    const out = generatePersianRoyalRoadBgm(51.7);
    return writeWav(
      path.join(outDir, PERSIAN_ROYAL_ROAD_BGM_CLIP.filename),
      out,
      PERSIAN_ROYAL_ROAD_BGM_CLIP.targetPeak
    );
  },
};
