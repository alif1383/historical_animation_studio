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

const ACT1_END = 9.03;
const ACT2_END = 18.56;
const ACT3_END = 29.09;
const COURTIER_END = 32.72;
const ACT4_END = 38.21;
const SLAM_TIME = 41.85;
const PUNCHLINE_START = 43.52;
const TOTAL_DURATION_SEC = 47.8;

export function generateSamuraiRomeBgm(dur = TOTAL_DURATION_SEC) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 9.03s): 122 BPM Samurai Pacific Launch Hook
  // Crisp D-In-Sen / D-minor shamisen-like pizzicato & taiko timpani pulse.
  // =========================================================================
  const s1Beat = 60 / 122; // ~0.4918s
  const s1Bass = ['D2', 'A2', 'G2', 'A2'];
  const s1Pent = [
    ['D4', 'E4', 'A4', 'G4'],
    ['A3', 'D4', 'E4', 'A4'],
    ['G3', 'A3', 'D4', 'E4'],
    ['A3', 'E4', 'G4', 'D4'],
  ];

  for (let b = 0; b < 19; b++) {
    const t = b * s1Beat;
    if (t >= ACT1_END - 0.2) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s1Bass[bar % s1Bass.length]];
    const motif = s1Pent[bar % s1Pent.length];

    addTickPulse(out, t, 0.075);
    if (b % 2 === 0) {
      addSubPulse(out, t, root, s1Beat * 1.15, 0.18);
      addTimpaniHit(out, t, root, 0.17);
    } else {
      addMilitarySnare(out, t, 0.075, 0.85);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[motif[b % 4]], 0.24, 0.125);
    if (t + s1Beat * 0.5 < ACT1_END - 0.2) {
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[motif[(b + 2) % 4]], 0.18, 0.085);
    }
  }
  addStringPad(out, 0.0, NOTE_FREQS.D3, 8.7, 0.048);
  addStringPad(out, 0.0, NOTE_FREQS.A3, 8.7, 0.036);
  addTimpaniHit(out, ACT1_END - 0.06, NOTE_FREQS.D2, 0.23);

  // =========================================================================
  // SECTION 2 (9.03s - 18.56s): 118 BPM Sendai Castle Warlord Decree
  // Determined feudal march cadence with plucked pentatonic accents building
  // to the galleon launch & 180 crew reveal.
  // =========================================================================
  const s2Beat = 60 / 118; // ~0.5085s
  const s2Bass = ['D2', 'G2', 'A2', 'D2'];
  const s2Notes = [
    ['D3', 'G3', 'A3', 'D4'],
    ['G3', 'A3', 'D4', 'E4'],
    ['A3', 'D4', 'E4', 'A4'],
    ['D3', 'A3', 'G3', 'D4'],
  ];
  for (let b = 0; b < 19; b++) {
    const t = ACT1_END + b * s2Beat;
    if (t >= ACT2_END - 0.22) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s2Bass[bar % s2Bass.length]];
    const motif = s2Notes[bar % s2Notes.length];
    const boost = t >= 13.8 ? 0.96 : 0.78;

    addTickPulse(out, t, 0.068 * boost);
    if (b % 2 === 0) {
      addSubPulse(out, t, root, s2Beat * 1.1, 0.17 * boost);
      addTimpaniHit(out, t, root, 0.16 * boost);
    } else {
      addMilitarySnare(out, t, 0.082 * boost, 0.82);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[motif[b % 4]], 0.22, 0.11 * boost);
  }
  addBrassHorn(out, 14.0, NOTE_FREQS.D4, 0.48, 0.085);
  addBrassHorn(out, 14.52, NOTE_FREQS.A4, 0.56, 0.095);
  addMilitarySnare(out, ACT2_END - 0.18, 0.1, 0.95);
  addTimpaniHit(out, ACT2_END, NOTE_FREQS.D2, 0.24);

  // =========================================================================
  // SECTION 3 (18.56s - 29.09s): 134 BPM Two-Ocean Voyage Adventure Drive
  // Sweeping maritime gallop across Pacific -> Mexico -> Atlantic -> Madrid -> Rome.
  // =========================================================================
  const s3Beat = 60 / 134; // ~0.4478s
  const s3Bass = ['D2', 'G2', 'A2', 'D2', 'F2', 'G2'];
  const s3Arp = [
    ['D4', 'A3', 'F4', 'A3'],
    ['G4', 'B3', 'D4', 'B3'],
    ['A4', 'E4', 'Cs4', 'E4'],
    ['D4', 'Fs4', 'A4', 'D4'],
  ];
  for (let b = 0; b < 24; b++) {
    const t = ACT2_END + b * s3Beat;
    if (t >= ACT3_END - 0.18) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s3Bass[bar % s3Bass.length]];
    const arp = s3Arp[bar % s3Arp.length];
    const swell = t >= 25.4 ? 1.06 : 0.92;

    if (b % 2 === 0) {
      addSubPulse(out, t, root, s3Beat * 1.15, 0.19 * swell);
      addTimpaniHit(out, t, root, 0.18 * swell);
    }
    addMilitarySnare(out, t, 0.092 * swell, b % 2 === 0 ? 0.96 : 0.72);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.2, 0.115 * swell);
    if (t + s3Beat * 0.5 < ACT3_END - 0.18) {
      addPizzicatoNote(out, t + s3Beat * 0.5, NOTE_FREQS[arp[(b + 2) % 4]], 0.16, 0.08 * swell);
    }
  }
  addStringPad(out, ACT2_END, NOTE_FREQS.D3, 5.2, 0.055);
  addStringPad(out, ACT2_END + 5.2, NOTE_FREQS.A3, 5.0, 0.065);
  addBrassHorn(out, 27.6, NOTE_FREQS.D4, 0.55, 0.095);
  addBrassHorn(out, 28.2, NOTE_FREQS.Fs4, 0.62, 0.105);

  // =========================================================================
  // SECTION 4 (29.09s - 38.21s): Renaissance Rome & Papal Welcome
  // Drops to dry comic courtier pizzicato (29.09-32.72s, heavily ducked under
  // dialogue), then blooms into regal D-major Vatican strings & brass!
  // =========================================================================
  addTickPulse(out, ACT3_END + 0.04, 0.095);
  const s4Beat = 60 / 116; // ~0.5172s
  const s4Notes = ['D4', 'Fs4', 'A4', 'G4', 'Fs4', 'E4', 'D4', 'A3'];
  for (let b = 0; b < 18; b++) {
    const t = ACT3_END + b * s4Beat;
    if (t >= ACT4_END - 0.16) break;
    const inPope = t >= COURTIER_END - 0.05;
    const duck = inPope ? 0.88 : 0.54;
    addTickPulse(out, t, 0.058 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[s4Notes[b % s4Notes.length]], 0.24, 0.105 * duck);
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[inPope ? 'D2' : 'A2'], s4Beat * 1.15, 0.16 * duck);
      if (inPope) addTimpaniHit(out, t, NOTE_FREQS.D2, 0.16);
    }
  }
  addStringPad(out, COURTIER_END, NOTE_FREQS.D3, 5.2, 0.068);
  addStringPad(out, COURTIER_END, NOTE_FREQS.Fs3, 5.2, 0.052);
  addBrassHorn(out, COURTIER_END + 0.18, NOTE_FREQS.D4, 0.65, 0.095);
  addBrassHorn(out, COURTIER_END + 0.85, NOTE_FREQS.A4, 0.72, 0.105);

  // =========================================================================
  // SECTION 5 (38.21s - 47.80s): 1620 Sakoku Twist & Ironic Deadpan Finale
  // Suspensful drop on "The catch?", heavy timpani slam on "borders shut!"
  // (41.85s), sparse dry pizzicato under Hasekura's punchline (43.52-47.25s),
  // closing with a crisp comedic brass sting!
  // =========================================================================
  addTimpaniHit(out, ACT4_END, NOTE_FREQS.A2, 0.22);
  const s5Beat = 60 / 124; // ~0.4839s
  const s5Dark = ['D3', 'F3', 'G3', 'A3', 'Bb3', 'A3', 'G3', 'E3'];
  for (let b = 0; b < 19; b++) {
    const t = ACT4_END + b * s5Beat;
    if (t >= dur - 0.78) break;
    const inPunch = t >= PUNCHLINE_START - 0.05;
    const duck = inPunch ? 0.48 : 0.85;
    addTickPulse(out, t, 0.06 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[s5Dark[b % s5Dark.length]], 0.2, 0.105 * duck);
    if (!inPunch && b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS.D2, s5Beat * 1.1, 0.18 * duck);
    }
    if (!inPunch && b % 2 === 1) {
      addMilitarySnare(out, t, 0.088 * duck, 0.88);
    }
  }
  // Dramatic gate-slam accent right on "JAPAN CLOSED!" (41.85s)
  addTimpaniHit(out, SLAM_TIME, NOTE_FREQS.D2, 0.28);
  addBrassHorn(out, SLAM_TIME, NOTE_FREQS.D3, 0.55, 0.115);
  addBrassHorn(out, SLAM_TIME, NOTE_FREQS.F3, 0.55, 0.095);

  // Crisp ironic comedic cadence button at end
  const finalCadence = Number((dur - 0.68).toFixed(2));
  addTimpaniHit(out, finalCadence, NOTE_FREQS.D2, 0.24);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D4, 0.52, 0.105);
  addBrassHorn(out, finalCadence, NOTE_FREQS.A3, 0.52, 0.09);
  addBrassHorn(out, finalCadence, NOTE_FREQS.F4, 0.52, 0.085);

  applyMasterEnvelope(
    out,
    0.14,
    Number((dur - 0.55).toFixed(2)),
    Number((dur - 0.12).toFixed(2))
  );
  return out;
}

export const SAMURAI_ROME_BGM_CLIP = {
  id: 'samurai-rome-bgm',
  filename: 'samurai-rome-bgm.wav',
  src: '/audio/samurai-rome-bgm.wav',
  title: 'The Samurai Who Sailed to Mexico and Rome — 5-Act Oceanic & Comedic Score',
  category: 'bgm',
  durationSec: TOTAL_DURATION_SEC,
  defaultVolume: 0.23,
  targetPeak: 0.84,
  description:
    'Dynamic 5-section 1613-1620 Keicho Embassy score: (1) 122 BPM Japanese pentatonic pizzicato & taiko hook (0.00-9.03s), (2) 118 BPM Sendai Castle decree march (9.03-18.56s), (3) 134 BPM Pacific/Mexico/Atlantic maritime gallop (18.56-29.09s), (4) dry comic Roman courtier pizzicato blooming into regal papal D-major brass (29.09-38.21s), and (5) 1620 sakoku gate-slam & dry deadpan samurai punchline cadence fading cleanly by 47.68s.',
  themes: ['japan', 'samurai', 'mexico', 'spain', 'rome', 'maritime', 'comedy', 'shorts'],
  synthesize(outDir) {
    resetSeed(0x16131620);
    const out = generateSamuraiRomeBgm(TOTAL_DURATION_SEC);
    return writeWav(
      path.join(outDir, SAMURAI_ROME_BGM_CLIP.filename),
      out,
      SAMURAI_ROME_BGM_CLIP.targetPeak
    );
  },
};

const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outDir = path.resolve(path.dirname(__filename), '..', '..', 'public', 'audio');
  const saved = SAMURAI_ROME_BGM_CLIP.synthesize(outDir);
  console.log(
    `[sfx-wav] Generated ${saved} (${SAMURAI_ROME_BGM_CLIP.durationSec.toFixed(2)}s)`
  );
}
