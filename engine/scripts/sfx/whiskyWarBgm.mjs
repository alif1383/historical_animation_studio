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

const ACT1_DEADLOCK = 8.5;
const ACT1_END = 15.8;
const ACT2_END = 22.11;
const ACT3_END = 31.27;
const INFOGRAPHIC_START = 38.28;
const ACT4_END = 40.35;
const MAP_FINALE_START = 44.69;
const TOTAL_DURATION_SEC = 49.3;

export function generateWhiskyWarBgm(dur = TOTAL_DURATION_SEC) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 15.80s): 122 BPM Arctic Caper & 1973 Border Deadlock
  // Crisp Nordic/Canadian pizzicato bounce & cold glass-like ticks, tightening
  // into minor-tinged deadlock suspense at 8.50s.
  // =========================================================================
  const s1Beat = 60 / 122; // ~0.4918s
  const s1HookBass = ['D2', 'A2', 'G2', 'A2'];
  const s1HookArp = [
    ['D4', 'Fs4', 'A4', 'E4'],
    ['A3', 'E4', 'G4', 'Fs4'],
    ['G3', 'B3', 'D4', 'A4'],
    ['A3', 'D4', 'E4', 'Fs4'],
  ];
  const s1DeadlockArp = [
    ['D3', 'A3', 'C4', 'D4'],
    ['G3', 'A3', 'C4', 'E4'],
    ['A3', 'C4', 'E4', 'G4'],
    ['D3', 'G3', 'A3', 'D4'],
  ];

  for (let b = 0; b < 32; b++) {
    const t = b * s1Beat;
    if (t >= ACT1_END - 0.25) break;
    const bar = Math.floor(b / 4);
    const inDeadlock = t >= ACT1_DEADLOCK;
    const root = NOTE_FREQS[s1HookBass[bar % s1HookBass.length]];
    const motif = (inDeadlock ? s1DeadlockArp : s1HookArp)[bar % 4];

    addTickPulse(out, t, inDeadlock ? 0.09 : 0.075);
    if (b % 2 === 0) {
      addSubPulse(out, t, root, s1Beat * 1.2, inDeadlock ? 0.2 : 0.17);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[motif[b % 4]], 0.26, 0.12);
    if (t + s1Beat * 0.5 < ACT1_END - 0.25) {
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[motif[(b + 2) % 4]], 0.2, 0.08);
    }
    if (inDeadlock && b % 2 === 1) {
      addMilitarySnare(out, t, 0.072, 0.8);
    }
  }

  addStringPad(out, 0.0, NOTE_FREQS.D3, 8.2, 0.045);
  addStringPad(out, 0.0, NOTE_FREQS.A3, 8.2, 0.032);
  addStringPad(out, ACT1_DEADLOCK, NOTE_FREQS.D3, 7.0, 0.052);
  addStringPad(out, ACT1_DEADLOCK, NOTE_FREQS.G3, 7.0, 0.036);

  // Crisp timpani & snare transition into 1984 Canadian landing
  addMilitarySnare(out, ACT1_END - 0.22, 0.095, 0.9);
  addMilitarySnare(out, ACT1_END - 0.1, 0.115, 1.0);
  addTimpaniHit(out, ACT1_END, NOTE_FREQS.D2, 0.22);

  // =========================================================================
  // SECTION 2 (15.80s - 22.11s): 1984 Canadian Landing (Jaunty March, Ducked)
  // Upbeat 126 BPM march cadence ducked gently under Canadian soldier dialogue.
  // =========================================================================
  const s2Beat = 60 / 126; // ~0.4762s
  const s2Notes = ['D3', 'Fs3', 'A3', 'D4'];
  for (let b = 0; b < 14; b++) {
    const t = ACT1_END + b * s2Beat;
    if (t >= ACT2_END - 0.2) break;
    const duck = 0.65;
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS.D2, s2Beat * 1.1, 0.17 * duck);
      addTimpaniHit(out, t, NOTE_FREQS.D2, 0.15 * duck);
    } else {
      addMilitarySnare(out, t, 0.088 * duck, 0.85);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[s2Notes[b % 4]], 0.22, 0.11 * duck);
  }
  // Cheeky horn flourish on "OFFICIALLY OURS, EH!"
  addBrassHorn(out, 21.35, NOTE_FREQS.D4, 0.26, 0.08);
  addBrassHorn(out, 21.65, NOTE_FREQS.A4, 0.34, 0.09);

  // =========================================================================
  // SECTION 3 (22.11s - 31.27s): Danish Minister Deadpan Takeover (Ducked)
  // Drops to dry mischievous pizzicato & clockwork ticks under Danish diplomat,
  // kicking into cheeky Danish flourish as schnapps & flag go up!
  // =========================================================================
  addTickPulse(out, ACT2_END + 0.04, 0.1);
  const s3Beat = 60 / 114; // ~0.5263s
  const s3Dry = ['A3', 'G3', 'Fs3', 'E3', 'D3', 'A3', 'B3', 'A3'];
  for (let b = 0; b < 18; b++) {
    const t = ACT2_END + b * s3Beat;
    if (t >= ACT3_END - 0.22) break;
    const afterSwap = t >= 25.91;
    const duck = afterSwap ? 0.72 : 0.56;
    addTickPulse(out, t, 0.058 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[s3Dry[b % s3Dry.length]], 0.2, 0.095 * duck);
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[afterSwap ? 'G2' : 'A2'], s3Beat * 1.1, 0.14 * duck);
    }
    if (afterSwap && b % 2 === 1) {
      addMilitarySnare(out, t, 0.078 * duck, 0.82);
    }
  }
  addBrassHorn(out, 30.35, NOTE_FREQS.G4, 0.26, 0.085);
  addBrassHorn(out, 30.65, NOTE_FREQS.D4, 0.38, 0.095);

  // =========================================================================
  // SECTION 4 (31.27s - 40.35s): 136 BPM Back-and-Forth Swap Montage & 0 Shots
  // Fast playful comedic tug-of-war rhythm surging into crisp 0-Shots slam!
  // =========================================================================
  const s4Beat = 60 / 136; // ~0.4412s
  const s4Bass = ['D2', 'G2', 'A2', 'D2', 'C3', 'G2'];
  const s4Arp = [
    ['D4', 'A3', 'Fs4', 'A3'],
    ['G4', 'B3', 'D4', 'B3'],
    ['A4', 'E4', 'Cs4', 'E4'],
    ['D4', 'Fs4', 'A4', 'D4'],
  ];

  addTimpaniHit(out, ACT3_END, NOTE_FREQS.D2, 0.23);
  for (let b = 0; b < 21; b++) {
    const t = ACT3_END + b * s4Beat;
    if (t >= ACT4_END - 0.18) break;
    const bar = Math.floor(b / 4);
    const inInfo = t >= INFOGRAPHIC_START - 0.05;
    const energy = inInfo ? 1.05 : 0.88;
    const root = NOTE_FREQS[s4Bass[bar % s4Bass.length]];
    const arp = s4Arp[bar % s4Arp.length];

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.19 * energy);
      addSubPulse(out, t, root, s4Beat * 1.15, 0.18 * energy);
    }
    addMilitarySnare(out, t, 0.095 * energy, b % 2 === 0 ? 0.98 : 0.72);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.2, 0.115 * energy);
    if (t + s4Beat * 0.5 < ACT4_END - 0.18) {
      addPizzicatoNote(out, t + s4Beat * 0.5, NOTE_FREQS[arp[(b + 2) % 4]], 0.16, 0.08 * energy);
    }
  }
  // Punchy brass accent when "ZERO SHOTS!" infographic slams in
  addBrassHorn(out, INFOGRAPHIC_START, NOTE_FREQS.D4, 0.42, 0.095);
  addBrassHorn(out, INFOGRAPHIC_START, NOTE_FREQS.A4, 0.42, 0.085);

  // =========================================================================
  // SECTION 5 (40.35s - 49.30s): June 14, 2022 Ottawa Treaty & Border Finale
  // Warm 124 BPM celebratory diplomatic chords rising into triumphant D-major
  // victory brass as Canada & Denmark gain a shared land border!
  // =========================================================================
  addTimpaniHit(out, ACT4_END, NOTE_FREQS.D2, 0.24);
  const s5Beat = 60 / 124; // ~0.4839s
  const s5Bass = ['D2', 'G2', 'A2', 'D2', 'G2', 'A2'];
  const s5Arp = [
    ['D3', 'Fs3', 'A3', 'D4'],
    ['G3', 'B3', 'D4', 'G4'],
    ['A3', 'Cs4', 'E4', 'A4'],
    ['D3', 'Fs3', 'A3', 'D4'],
  ];

  for (let b = 0; b < 18; b++) {
    const t = ACT4_END + b * s5Beat;
    if (t >= dur - 0.85) break;
    const bar = Math.floor(b / 4);
    const inFinale = t >= MAP_FINALE_START - 0.08;
    const boost = inFinale ? 1.08 : 0.88;
    const root = NOTE_FREQS[s5Bass[bar % s5Bass.length]];
    const arp = s5Arp[bar % s5Arp.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, root, s5Beat * 1.2, 0.18 * boost);
      if (inFinale) addTimpaniHit(out, t, root, 0.18);
    }
    addTickPulse(out, t, 0.062 * boost);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.24, 0.11 * boost);
    if (inFinale && b % 2 === 1) {
      addMilitarySnare(out, t, 0.09, 0.88);
    }
  }

  addStringPad(out, ACT4_END, NOTE_FREQS.D3, 4.3, 0.065);
  addStringPad(out, ACT4_END, NOTE_FREQS.A3, 4.3, 0.05);
  addStringPad(out, MAP_FINALE_START, NOTE_FREQS.G3, 2.2, 0.072);
  addStringPad(out, MAP_FINALE_START + 2.2, NOTE_FREQS.D3, 2.2, 0.08);
  addStringPad(out, MAP_FINALE_START + 2.2, NOTE_FREQS.Fs3, 2.2, 0.062);

  addBrassHorn(out, MAP_FINALE_START, NOTE_FREQS.D4, 0.72, 0.095);
  addBrassHorn(out, MAP_FINALE_START + 1.3, NOTE_FREQS.Fs4, 0.72, 0.105);
  addBrassHorn(out, MAP_FINALE_START + 2.55, NOTE_FREQS.A4, 0.8, 0.11);

  const finalCadence = Number((dur - 0.92).toFixed(2));
  addTimpaniHit(out, finalCadence, NOTE_FREQS.D2, 0.25);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D3, 0.74, 0.11);
  addBrassHorn(out, finalCadence, NOTE_FREQS.A3, 0.74, 0.095);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D4, 0.74, 0.115);
  addBrassHorn(out, finalCadence, NOTE_FREQS.Fs4, 0.74, 0.095);

  applyMasterEnvelope(
    out,
    0.15,
    Number((dur - 0.62).toFixed(2)),
    Number((dur - 0.14).toFixed(2))
  );
  return out;
}

export const WHISKY_WAR_BGM_CLIP = {
  id: 'whisky-war-bgm',
  filename: 'whisky-war-bgm.wav',
  src: '/audio/whisky-war-bgm.wav',
  title: 'The 49-Year Whisky War — 5-Act Arctic Caper & Diplomacy Score',
  category: 'bgm',
  durationSec: TOTAL_DURATION_SEC,
  defaultVolume: 0.23,
  targetPeak: 0.84,
  description:
    'Dynamic 5-section 1973-2022 Canada vs. Denmark Whisky War soundtrack: (1) 122 BPM crisp Arctic pizzicato & 1973 deadlock tension (0.00-15.80s), (2) 126 BPM jaunty Canadian landing march ducked under soldier dialogue (15.80-22.11s), (3) dry mischievous pizzicato under Danish Minister takeover (22.11-31.27s), (4) 136 BPM comic back-and-forth flag-swap tug-of-war into 0-Shots brass punch (31.27-40.35s), and (5) warm 2022 Ottawa treaty & D-major land-border brass finale fading cleanly by 49.16s.',
  themes: ['canada', 'denmark', 'greenland', 'arctic', 'diplomacy', 'comedy', 'shorts'],
  synthesize(outDir) {
    resetSeed(0x19732022);
    const out = generateWhiskyWarBgm(TOTAL_DURATION_SEC);
    return writeWav(
      path.join(outDir, WHISKY_WAR_BGM_CLIP.filename),
      out,
      WHISKY_WAR_BGM_CLIP.targetPeak
    );
  },
};

const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outDir = path.resolve(path.dirname(__filename), '..', '..', 'public', 'audio');
  const saved = WHISKY_WAR_BGM_CLIP.synthesize(outDir);
  console.log(
    `[sfx-wav] Generated ${saved} (${WHISKY_WAR_BGM_CLIP.durationSec.toFixed(2)}s)`
  );
}
