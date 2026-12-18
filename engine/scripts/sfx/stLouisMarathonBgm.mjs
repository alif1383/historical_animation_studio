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

const ACT1_END = 9.36;
const INFO_START = 15.35;
const ACT2_END = 17.6;
const ACT3_END = 26.39;
const ACT4_ROAD = 29.66;
const ACT4_END = 34.83;
const ACT5_END = 43.39;
const REFORM_START = 46.6;
const TOTAL_DURATION_SEC = 50.2;

export function generateStLouisMarathonBgm(dur = TOTAL_DURATION_SEC) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 9.36s): 130 BPM 1904 World's Fair Olympic Ragtime Hook
  // Jaunty syncopated D-major pizzicato & brass bounce setting up the chaos!
  // =========================================================================
  const s1Beat = 60 / 130;
  const s1Bass = ['D2', 'A2', 'G2', 'A2'];
  const s1Arp = [
    ['D4', 'Fs4', 'A4', 'B4'],
    ['A3', 'Cs4', 'E4', 'G4'],
    ['G3', 'B3', 'D4', 'Fs4'],
    ['A3', 'E4', 'G4', 'A4'],
  ];

  for (let b = 0; b < 21; b++) {
    const t = b * s1Beat;
    if (t >= ACT1_END - 0.2) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s1Bass[bar % s1Bass.length]];
    const motif = s1Arp[bar % s1Arp.length];

    addTickPulse(out, t, 0.072);
    if (b % 2 === 0) {
      addSubPulse(out, t, root, s1Beat * 1.15, 0.175);
      addTimpaniHit(out, t, root, 0.14);
    } else {
      addMilitarySnare(out, t, 0.08, 0.85);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[motif[b % 4]], 0.24, 0.115);
    if (t + s1Beat * 0.5 < ACT1_END - 0.2) {
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[motif[(b + 2) % 4]], 0.18, 0.085);
    }
  }
  addStringPad(out, 0.0, NOTE_FREQS.D3, 9.0, 0.042);
  addBrassHorn(out, 8.75, NOTE_FREQS.D4, 0.42, 0.09);

  // =========================================================================
  // SECTION 2 (9.36s - 17.60s): Blazing 90°F Dusty Road & 32 -> 14 Infographic
  // Heavy slogging 114 BPM desert-dust pulse accelerating on the 32/1/14 stat cut
  // =========================================================================
  addTimpaniHit(out, ACT1_END, NOTE_FREQS.D2, 0.22);
  const s2Beat = 60 / 114;
  const s2Minor = ['D3', 'F3', 'A3', 'G3', 'F3', 'E3', 'D3', 'A3'];
  for (let b = 0; b < 17; b++) {
    const t = ACT1_END + b * s2Beat;
    if (t >= ACT2_END - 0.18) break;
    const inInfo = t >= INFO_START - 0.05;
    const boost = inInfo ? 1.08 : 0.85;
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[inInfo ? 'A2' : 'D2'], s2Beat * 1.2, 0.18 * boost);
      addTimpaniHit(out, t, NOTE_FREQS.D2, 0.16 * boost);
    } else {
      addMilitarySnare(out, t, 0.085 * boost, 0.82);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[s2Minor[b % s2Minor.length]], 0.22, 0.11 * boost);
    addTickPulse(out, t, 0.068 * boost);
  }
  addStringPad(out, ACT1_END, NOTE_FREQS.D3, 5.8, 0.05);
  addBrassHorn(out, INFO_START, NOTE_FREQS.A3, 0.35, 0.085);
  addBrassHorn(out, 16.92, NOTE_FREQS.D4, 0.4, 0.095);

  // =========================================================================
  // SECTION 3 (17.60s - 26.39s): Fred Lorz Car Scandal & Judge Close-Up (Ducked)
  // Cheeky 124 BPM caper staccato ducked cleanly under Judge's booming voice,
  // slamming a comedic brass sting on "DISQUALIFIED!" (25.27s).
  // =========================================================================
  const s3Beat = 60 / 124;
  const s3Notes = ['G3', 'B3', 'D4', 'E4', 'D4', 'B3', 'A3', 'G3'];
  for (let b = 0; b < 19; b++) {
    const t = ACT2_END + b * s3Beat;
    if (t >= ACT3_END - 0.2) break;
    const duck = t >= 23.4 ? 0.56 : 0.68;
    addTickPulse(out, t, 0.06 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[s3Notes[b % s3Notes.length]], 0.2, 0.105 * duck);
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS.G2, s3Beat * 1.1, 0.16 * duck);
    } else {
      addMilitarySnare(out, t, 0.075 * duck, 0.78);
    }
  }
  addTimpaniHit(out, 25.27, NOTE_FREQS.D2, 0.22);
  addBrassHorn(out, 25.3, NOTE_FREQS.A3, 0.32, 0.09);
  addBrassHorn(out, 25.65, NOTE_FREQS.D3, 0.45, 0.1);

  // =========================================================================
  // SECTION 4 (26.39s - 34.83s): Felix Carvajal's Havana -> St. Louis Sprint
  // Bright 134 BPM playful syncopated bounce with cheeky bounce on "4TH!"
  // =========================================================================
  const s4Beat = 60 / 134;
  const s4Arp = [
    ['D4', 'Fs4', 'A4', 'E4'],
    ['G4', 'B3', 'D4', 'A4'],
    ['A4', 'Cs4', 'E4', 'G4'],
    ['D4', 'A3', 'Fs4', 'D4'],
  ];
  for (let b = 0; b < 20; b++) {
    const t = ACT3_END + b * s4Beat;
    if (t >= ACT4_END - 0.18) break;
    const bar = Math.floor(b / 4);
    const onRoad = t >= ACT4_ROAD;
    const arp = s4Arp[bar % s4Arp.length];
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[bar % 2 === 0 ? 'D2' : 'G2'], s4Beat * 1.1, 0.17);
    } else if (onRoad) {
      addMilitarySnare(out, t, 0.082, 0.86);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.22, 0.115);
    if (t + s4Beat * 0.5 < ACT4_END - 0.18) {
      addPizzicatoNote(out, t + s4Beat * 0.5, NOTE_FREQS[arp[(b + 1) % 4]], 0.16, 0.082);
    }
  }
  addBrassHorn(out, 34.25, NOTE_FREQS.D4, 0.32, 0.09);

  // =========================================================================
  // SECTION 5 (34.83s - 43.39s): Thomas Hicks & Deadpan Race Doctor (Ducked)
  // Sparse, dry comedic pizzicato & ticking clockwork ducked under Doctor VO5!
  // =========================================================================
  const s5Beat = 60 / 110;
  const s5Dry = ['A3', 'G3', 'F3', 'E3', 'D3', 'E3', 'F3', 'A3'];
  for (let b = 0; b < 16; b++) {
    const t = ACT4_END + b * s5Beat;
    if (t >= ACT5_END - 0.2) break;
    const duck = 0.58;
    addTickPulse(out, t, 0.062 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[s5Dry[b % s5Dry.length]], 0.2, 0.095 * duck);
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS.D2, s5Beat * 1.15, 0.15 * duck);
    }
  }
  addTimpaniHit(out, 42.45, NOTE_FREQS.D2, 0.21);
  addBrassHorn(out, 42.48, NOTE_FREQS.F3, 0.36, 0.09);

  // =========================================================================
  // SECTION 6 (43.39s - 50.20s): Hallucinating Gold & Olympic Reform Finale
  // Driving 126 BPM snare building into a triumphant D-major Olympic fanfare!
  // =========================================================================
  addTimpaniHit(out, ACT5_END, NOTE_FREQS.D2, 0.23);
  const s6Beat = 60 / 126;
  const s6Bass = ['D2', 'G2', 'A2', 'D2'];
  const s6Arp = ['D4', 'Fs4', 'A4', 'D4'];
  for (let b = 0; b < 14; b++) {
    const t = ACT5_END + b * s6Beat;
    if (t >= dur - 0.8) break;
    const inReform = t >= REFORM_START - 0.05;
    const boost = inReform ? 1.08 : 0.88;
    const root = NOTE_FREQS[s6Bass[Math.floor(b / 4) % s6Bass.length]];
    if (b % 2 === 0) {
      addSubPulse(out, t, root, s6Beat * 1.2, 0.18 * boost);
      addTimpaniHit(out, t, root, 0.17 * boost);
    } else {
      addMilitarySnare(out, t, 0.095 * boost, 0.9);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[s6Arp[b % 4]], 0.22, 0.11 * boost);
  }
  // Olympic Reform triumphant brass chord
  addBrassHorn(out, 47.5, NOTE_FREQS.D4, 1.4, 0.105);
  addBrassHorn(out, 47.5, NOTE_FREQS.Fs4, 1.4, 0.088);
  addBrassHorn(out, 47.5, NOTE_FREQS.A4, 1.4, 0.095);
  addStringPad(out, 46.6, NOTE_FREQS.D3, 3.3, 0.06);
  addStringPad(out, 46.6, NOTE_FREQS.A3, 3.3, 0.048);
  addTimpaniHit(out, 49.45, NOTE_FREQS.D2, 0.24);

  applyMasterEnvelope(out, 0.04, 0.25);
  return out;
}

export const ST_LOUIS_MARATHON_BGM_CLIP = {
  id: 'st-louis-marathon-bgm',
  filename: 'st-louis-marathon-bgm.wav',
  src: '/audio/st-louis-marathon-bgm.wav',
  title: 'The Chaotic 1904 Olympic Marathon — 6-Act Ragtime Caper & Reform Score',
  category: 'bgm',
  durationSec: TOTAL_DURATION_SEC,
  defaultVolume: 0.23,
  description:
    'Dynamic 6-section 1904 St. Louis Olympic Marathon comedy & history score: (1) 130 BPM jaunty World Fair ragtime hook (0.00-9.36s), (2) 114 BPM scorching dusty road pulse surging into the 32-1-14 infographic (9.36-17.60s), (3) cheeky 124 BPM caper ducked under the Olympic Judge with DISQUALIFIED brass slam (17.60-26.39s), (4) upbeat 134 BPM Felix Carvajal sprint bounce (26.39-34.83s), (5) sparse deadpan clockwork ducked under the 1904 Race Doctor (34.83-43.39s), and (6) triumphant D-major Olympic reform brass finale resolving cleanly by 50.05s.',
  themes: ['olympics', '1904', 'st-louis', 'marathon', 'usa', 'cuba', 'comedy', 'shorts'],
  synthesize(outDir) {
    resetSeed(19040830);
    return writeWav(
      path.join(outDir, 'st-louis-marathon-bgm.wav'),
      generateStLouisMarathonBgm(TOTAL_DURATION_SEC)
    );
  },
};

const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outDir = path.resolve(path.dirname(__filename), '..', '..', 'public', 'audio');
  const saved = ST_LOUIS_MARATHON_BGM_CLIP.synthesize(outDir);
  console.log(`[sfx-wav] Generated ${saved} (${ST_LOUIS_MARATHON_BGM_CLIP.durationSec.toFixed(2)}s)`);
}
