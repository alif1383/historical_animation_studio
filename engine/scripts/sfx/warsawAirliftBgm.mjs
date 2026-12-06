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

export function generateWarsawAirliftBgm(dur = 34.8) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 14.80s): Nocturnal Barracks & Uprising (96 BPM, C minor)
  // Somber minor strings, deep sub-bass heartbeat, and distant muffled snare;
  // softens dynamically during 9.50s-14.40s for the Polish resistance fighter.
  // =========================================================================
  const s1Beat = 60 / 96; // 0.625s (23 beats = 14.375s -> pickup to 14.80s)
  const s1Bass = ['C2', 'C2', 'G2', 'Ab2', 'F2', 'G2'];
  const s1Pads = [
    { t: 0.0, d: 5.0, freqs: [NOTE_FREQS.C3, NOTE_FREQS.G3] },
    { t: 5.0, d: 4.5, freqs: [NOTE_FREQS.F2, NOTE_FREQS.C3, NOTE_FREQS.G3] },
    { t: 9.5, d: 5.0, freqs: [NOTE_FREQS.G2, NOTE_FREQS.D3, NOTE_FREQS.B3] },
  ];

  for (const p of s1Pads) {
    const isSoldierLine = p.t >= 9.0;
    for (const f of p.freqs) {
      addStringPad(out, p.t, f, p.d, isSoldierLine ? 0.05 : 0.075);
    }
  }

  for (let b = 0; b < 23; b++) {
    const t = b * s1Beat;
    const bar = Math.floor(b / 4);
    const inSoldierLine = t >= 9.5 && t <= 14.45;
    const duck = inSoldierLine ? 0.68 : 1.0;

    const bassNote = s1Bass[bar % s1Bass.length];
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[bassNote], s1Beat * 1.7, 0.2 * duck);
    }
    if (b % 4 === 0) {
      addTimpaniHit(out, t, NOTE_FREQS[bassNote], 0.16 * duck);
    }
    if (b % 4 === 2) {
      addMilitarySnare(out, t, 0.075 * duck, 0.65);
    }
    addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS.G3, 0.35, 0.075 * duck);
  }

  // Expectant timpani/snare swell into Infographic Beat (14.42s - 14.80s)
  addMilitarySnare(out, 14.42, 0.11, 0.85);
  addMilitarySnare(out, 14.62, 0.14, 1.05);

  // =========================================================================
  // SECTION 2 (14.80s - 21.50s): Troop Ratio Infographic (118 BPM)
  // Escalating documentary pizzicato arpeggios, crisp clockwork eighth ticks,
  // and pulsing bass emphasizing 28,000 vs 40,000 (`warsaw-act2-narrator.wav`).
  // =========================================================================
  const s2Start = 14.8;
  const s2Beat = 60 / 118; // ~0.5085s (13 beats = 6.61s -> 21.41s)
  const s2Arp = [
    ['C3', 'G3', 'C4', 'G3'],
    ['F3', 'C4', 'F4', 'C4'],
    ['G3', 'D4', 'G4', 'D4'],
    ['C3', 'G3', 'D4', 'G3'],
  ];

  for (let b = 0; b < 13; b++) {
    const t = s2Start + b * s2Beat;
    const bar = Math.floor(b / 4);
    const chord = s2Arp[bar % s2Arp.length];

    addTickPulse(out, t, 0.095);
    addTickPulse(out, t + s2Beat * 0.5, 0.065);
    addSubPulse(out, t, NOTE_FREQS[chord[0]] * 0.5, s2Beat * 0.85, 0.19);
    addPizzicatoNote(out, t, NOTE_FREQS[chord[b % 4]], 0.28, 0.14);
    addPizzicatoNote(out, t + s2Beat * 0.5, NOTE_FREQS[chord[(b + 1) % 4]], 0.22, 0.1);

    if (b % 2 === 1) {
      addMilitarySnare(out, t, 0.1, 0.85);
    }
  }

  addStringPad(out, 14.8, NOTE_FREQS.C3, 3.4, 0.07);
  addStringPad(out, 18.2, NOTE_FREQS.G3, 3.2, 0.075);

  // Rising brass/snare launch into Airlift Flight Map (21.10s - 21.50s)
  addMilitarySnare(out, 21.12, 0.13, 0.9);
  addMilitarySnare(out, 21.32, 0.16, 1.1);

  // =========================================================================
  // SECTION 3 (21.50s - 34.80s): Heroic 1,600-Mile Warsaw Airlift (132 BPM)
  // Sweeping aviation brass horns, driving snare ostinato, and deep timpani
  // honoring long-range Allied aircrews (`warsaw-act3-narrator.wav`: 21.80-34.19s).
  // =========================================================================
  const s3Start = 21.5;
  const s3Beat = 60 / 132; // ~0.4545s (29 beats = 13.18s -> 34.68s)
  const s3Roots = ['C2', 'F2', 'G2', 'C2', 'F2', 'G2', 'C2', 'C2'];

  for (let b = 0; b < 28; b++) {
    const t = s3Start + b * s3Beat;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s3Roots[bar % s3Roots.length]];

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.23);
      addSubPulse(out, t, root, s3Beat * 1.15, 0.2);
    }

    addMilitarySnare(out, t, 0.12, b % 2 === 0 ? 0.95 : 0.72);
    if (b % 4 === 3 && t + s3Beat * 0.5 < 34.0) {
      addMilitarySnare(out, t + s3Beat * 0.5, 0.095, 0.8);
      addMilitarySnare(out, t + s3Beat * 0.75, 0.105, 0.9);
    }
  }

  addStringPad(out, 21.5, NOTE_FREQS.C3, 6.5, 0.075);
  addStringPad(out, 21.5, NOTE_FREQS.G3, 6.5, 0.06);
  addStringPad(out, 28.0, NOTE_FREQS.F2, 3.2, 0.07);
  addStringPad(out, 28.0, NOTE_FREQS.C3, 3.2, 0.06);
  addStringPad(out, 31.2, NOTE_FREQS.C3, 3.3, 0.08);
  addStringPad(out, 31.2, NOTE_FREQS.G3, 3.3, 0.065);

  const airliftBrass = [
    [21.5, 'C4', 1.1], [22.7, 'G4', 1.0], [23.8, 'F4', 0.9], [24.8, 'E4', 1.2],
    [26.2, 'D4', 0.9], [27.2, 'E4', 0.9], [28.2, 'F4', 1.2], [29.6, 'G4', 1.1],
    [30.9, 'A4', 0.9], [31.9, 'G4', 1.0],
  ];
  for (const [bt, note, bd] of airliftBrass) {
    addBrassHorn(out, bt, NOTE_FREQS[note], bd, 0.115);
  }

  // Heroic final resolving cadence (33.9s -> 34.7s)
  addTimpaniHit(out, 33.95, NOTE_FREQS.C2, 0.28);
  addBrassHorn(out, 33.95, NOTE_FREQS.C3, 0.75, 0.12);
  addBrassHorn(out, 33.95, NOTE_FREQS.G3, 0.75, 0.11);
  addBrassHorn(out, 33.95, NOTE_FREQS.C4, 0.75, 0.14);

  applyMasterEnvelope(out, 0.2, 34.05, 34.72);
  return out;
}

export const WARSAW_AIRLIFT_BGM_CLIP = {
  id: 'warsaw-airlift-bgm',
  filename: 'warsaw-airlift-bgm.wav',
  src: '/audio/warsaw-airlift-bgm.wav',
  title: 'Warsaw Airlift 1944 — 3-Act WWII Resistance & Aviation Score',
  category: 'bgm',
  durationSec: 34.8,
  defaultVolume: 0.24,
  targetPeak: 0.84,
  description:
    'Dynamic 3-section WWII documentary soundtrack: (1) 96 BPM somber nocturnal minor strings & distant snare ducked under Polish fighter dialogue (0.0-14.8s), (2) 118 BPM escalating troop-ratio pizzicato & clockwork pulse (14.8-21.5s), (3) 132 BPM heroic long-range aviation brass & driving snare ostinato fading cleanly by 34.7s (21.5-34.8s).',
  themes: ['ww2', 'warsaw', 'airlift', 'aviation', 'resistance', 'documentary', 'shorts'],
  synthesize(outDir) {
    resetSeed(0x1944e202);
    const out = generateWarsawAirliftBgm(34.8);
    return writeWav(
      path.join(outDir, WARSAW_AIRLIFT_BGM_CLIP.filename),
      out,
      WARSAW_AIRLIFT_BGM_CLIP.targetPeak
    );
  },
};
