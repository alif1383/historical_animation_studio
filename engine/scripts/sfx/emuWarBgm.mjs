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

const ACT1_CRISIS = 7.76;
const ACT1_END = 15.7;
const ACT2_END = 23.4;
const JAM_BEAT = 27.11;
const CHASE_BEAT = 28.56;
const ACT3_END = 30.55;
const TANK_CLOSEUP = 32.52;
const ACT4_END = 38.43;
const OUTBACK_FINALE = 42.7;
const TOTAL_DURATION_SEC = 47.65;

export function generateEmuWarBgm(dur = TOTAL_DURATION_SEC) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 15.70s): 124 BPM Outback Map Hook & Wheatbelt Crisis
  // Sun-baked buoyant pizzicato bounce tightening into crisis snare at 7.76s.
  // =========================================================================
  const s1Beat = 60 / 124;
  const s1Bass = ['D2', 'A2', 'G2', 'A2'];
  const s1HookArp = [
    ['D4', 'Fs4', 'A4', 'E4'],
    ['A3', 'E4', 'G4', 'Fs4'],
    ['G3', 'B3', 'D4', 'A4'],
    ['A3', 'Cs4', 'E4', 'A4'],
  ];
  const s1CrisisArp = [
    ['D4', 'F4', 'A4', 'G4'],
    ['C4', 'E4', 'G4', 'A4'],
    ['Bb3', 'D4', 'F4', 'A4'],
    ['A3', 'C4', 'E4', 'G4'],
  ];

  for (let b = 0; b < 33; b++) {
    const t = b * s1Beat;
    if (t >= ACT1_END - 0.22) break;
    const bar = Math.floor(b / 4);
    const inCrisis = t >= ACT1_CRISIS;
    const root = NOTE_FREQS[s1Bass[bar % s1Bass.length]];
    const motif = (inCrisis ? s1CrisisArp : s1HookArp)[bar % 4];

    addTickPulse(out, t, inCrisis ? 0.088 : 0.072);
    if (b % 2 === 0) {
      addSubPulse(out, t, root, s1Beat * 1.15, inCrisis ? 0.19 : 0.16);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[motif[b % 4]], 0.24, 0.115);
    if (t + s1Beat * 0.5 < ACT1_END - 0.22) {
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[motif[(b + 2) % 4]], 0.18, 0.078);
    }
    if (inCrisis && b % 2 === 1) {
      addMilitarySnare(out, t, 0.075, 0.85);
    }
  }

  addStringPad(out, 0.0, NOTE_FREQS.D3, 7.6, 0.044);
  addStringPad(out, ACT1_CRISIS, NOTE_FREQS.D3, 7.6, 0.052);
  addStringPad(out, ACT1_CRISIS, NOTE_FREQS.A3, 7.6, 0.036);

  // Snappy military snare pickup into Canberra War Room
  addMilitarySnare(out, ACT1_END - 0.22, 0.095, 0.92);
  addMilitarySnare(out, ACT1_END - 0.1, 0.115, 1.0);
  addTimpaniHit(out, ACT1_END, NOTE_FREQS.D2, 0.22);

  // =========================================================================
  // SECTION 2 (15.70s - 23.40s): 118 BPM Canberra War Room Decree (Ducked)
  // Pompous military march cadence ducked neatly under Sir George Pearce.
  // =========================================================================
  const s2Beat = 60 / 118;
  const s2Bass = ['D2', 'A2', 'G2', 'A2'];
  const s2Arp = ['D3', 'Fs3', 'A3', 'D4'];
  for (let b = 0; b < 16; b++) {
    const t = ACT1_END + b * s2Beat;
    if (t >= ACT2_END - 0.22) break;
    const duck = 0.64;
    const root = NOTE_FREQS[s2Bass[Math.floor(b / 4) % s2Bass.length]];
    if (b % 2 === 0) {
      addSubPulse(out, t, root, s2Beat * 1.1, 0.17 * duck);
      addTimpaniHit(out, t, root, 0.15 * duck);
    } else {
      addMilitarySnare(out, t, 0.09 * duck, 0.88);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[s2Arp[b % 4]], 0.22, 0.105 * duck);
  }
  // Pompous brass sting on "CLEAR THOSE BIRDS OUT!"
  addBrassHorn(out, 22.55, NOTE_FREQS.D4, 0.3, 0.085);
  addBrassHorn(out, 22.88, NOTE_FREQS.A4, 0.38, 0.095);

  // =========================================================================
  // SECTION 3 (23.40s - 30.55s): 136 BPM Walgoolan Dam Ambush & Comic Jam
  // Driving ambush gallop dropping abruptly into dry comic plucks when the
  // Lewis gun jams at 27.11s, then wild outrun chase at 28.56s!
  // =========================================================================
  const s3Beat = 60 / 136;
  const s3Gallop = ['D4', 'A3', 'F4', 'A3', 'G4', 'A3', 'E4', 'A3'];
  addTimpaniHit(out, ACT2_END, NOTE_FREQS.D2, 0.22);

  for (let b = 0; b < 17; b++) {
    const t = ACT2_END + b * s3Beat;
    if (t >= ACT3_END - 0.18) break;
    const inJam = t >= JAM_BEAT - 0.05 && t < CHASE_BEAT - 0.05;
    const inChase = t >= CHASE_BEAT - 0.05;
    if (inJam) {
      // Comedic dry sparse pluck during "THE LEWIS GUN JAMMED!"
      addTickPulse(out, t, 0.06);
      if (b % 2 === 0) {
        addPizzicatoNote(out, t, NOTE_FREQS.Eb3, 0.18, 0.095);
      }
      continue;
    }
    const duck = inChase ? 0.85 : 0.72;
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS.D2, s3Beat * 1.1, 0.17 * duck);
      addTimpaniHit(out, t, NOTE_FREQS.D2, 0.16 * duck);
    }
    addMilitarySnare(out, t, 0.092 * duck, b % 2 === 0 ? 0.96 : 0.72);
    addPizzicatoNote(out, t, NOTE_FREQS[s3Gallop[b % s3Gallop.length]], 0.18, 0.11 * duck);
    if (inChase && t + s3Beat * 0.5 < ACT3_END - 0.18) {
      addPizzicatoNote(out, t + s3Beat * 0.5, NOTE_FREQS.D4, 0.14, 0.085);
    }
  }
  // Low comical trombone-like brass groan right on "JAMMED!"
  addBrassHorn(out, JAM_BEAT + 0.06, NOTE_FREQS.Eb3, 0.34, 0.09);
  addBrassHorn(out, JAM_BEAT + 0.42, NOTE_FREQS.D3, 0.42, 0.085);

  // =========================================================================
  // SECTION 4 (30.55s - 38.43s): 116 BPM Deadpan Guerrilla & Tank Quote (Ducked)
  // Dry, cheeky documentary pulse ducked cleanly under Major Meredith's quote.
  // =========================================================================
  const s4Beat = 60 / 116;
  const s4Dry = ['D3', 'A3', 'G3', 'F3', 'E3', 'A3', 'C4', 'A3'];
  addTickPulse(out, ACT3_END + 0.05, 0.095);
  for (let b = 0; b < 16; b++) {
    const t = ACT3_END + b * s4Beat;
    if (t >= ACT4_END - 0.2) break;
    const inCloseup = t >= TANK_CLOSEUP;
    const duck = inCloseup ? 0.58 : 0.7;
    addTickPulse(out, t, 0.058 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[s4Dry[b % s4Dry.length]], 0.22, 0.095 * duck);
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[inCloseup ? 'A2' : 'D2'], s4Beat * 1.1, 0.14 * duck);
    }
  }
  // Dramatic ironic brass accent on "INVULNERABILITY OF TANKS!"
  addBrassHorn(out, 37.35, NOTE_FREQS.D3, 0.45, 0.085);
  addBrassHorn(out, 37.65, NOTE_FREQS.A3, 0.5, 0.09);

  // =========================================================================
  // SECTION 5 (38.43s - 47.65s): 128 BPM Scoreboard & Triumphant Emu Victory
  // Driving scoreboard build (38.43-42.70s) exploding into ironic celebratory
  // D-major brass fanfare as the emus claim a 1-0 win (42.70-47.65s)!
  // =========================================================================
  addTimpaniHit(out, ACT4_END, NOTE_FREQS.D2, 0.24);
  const s5Beat = 60 / 128;
  const s5Bass = ['D2', 'G2', 'A2', 'D2', 'G2', 'A2'];
  const s5Arp = [
    ['D4', 'Fs4', 'A4', 'D4'],
    ['G3', 'B3', 'D4', 'G4'],
    ['A3', 'Cs4', 'E4', 'A4'],
    ['D4', 'Fs4', 'A4', 'D4'],
  ];

  for (let b = 0; b < 20; b++) {
    const t = ACT4_END + b * s5Beat;
    if (t >= dur - 0.85) break;
    const bar = Math.floor(b / 4);
    const inFinale = t >= OUTBACK_FINALE - 0.06;
    const boost = inFinale ? 1.08 : 0.86;
    const root = NOTE_FREQS[s5Bass[bar % s5Bass.length]];
    const arp = s5Arp[bar % s5Arp.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, root, s5Beat * 1.15, 0.18 * boost);
      addTimpaniHit(out, t, root, 0.17 * boost);
    }
    addMilitarySnare(out, t, 0.085 * boost, b % 2 === 1 ? 0.92 : 0.68);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.22, 0.11 * boost);
  }

  addStringPad(out, ACT4_END, NOTE_FREQS.D3, 4.2, 0.062);
  addStringPad(out, OUTBACK_FINALE, NOTE_FREQS.G3, 2.2, 0.072);
  addStringPad(out, OUTBACK_FINALE + 2.2, NOTE_FREQS.D3, 2.3, 0.082);
  addStringPad(out, OUTBACK_FINALE + 2.2, NOTE_FREQS.Fs3, 2.3, 0.064);

  // Triumphant ironic Emu Victory fanfare!
  addBrassHorn(out, OUTBACK_FINALE, NOTE_FREQS.D4, 0.68, 0.092);
  addBrassHorn(out, OUTBACK_FINALE + 1.35, NOTE_FREQS.Fs4, 0.68, 0.102);
  addBrassHorn(out, OUTBACK_FINALE + 2.7, NOTE_FREQS.A4, 0.78, 0.108);

  const finalCadence = Number((dur - 0.9).toFixed(2));
  addTimpaniHit(out, finalCadence, NOTE_FREQS.D2, 0.25);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D3, 0.72, 0.11);
  addBrassHorn(out, finalCadence, NOTE_FREQS.A3, 0.72, 0.095);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D4, 0.72, 0.115);
  addBrassHorn(out, finalCadence, NOTE_FREQS.Fs4, 0.72, 0.095);

  applyMasterEnvelope(
    out,
    0.15,
    Number((dur - 0.62).toFixed(2)),
    Number((dur - 0.14).toFixed(2))
  );
  return out;
}

export const EMU_WAR_BGM_CLIP = {
  id: 'emu-war-bgm',
  filename: 'emu-war-bgm.wav',
  src: '/audio/emu-war-bgm.wav',
  title: 'The 1932 Great Emu War — 5-Act Outback Caper & Comedy March Score',
  category: 'bgm',
  durationSec: TOTAL_DURATION_SEC,
  defaultVolume: 0.23,
  targetPeak: 0.84,
  description:
    'Dynamic 5-section 1932 Australian Emu War soundtrack: (1) 124 BPM sun-baked outback map pizzicato & Campion crisis build (0.00-15.70s), (2) 118 BPM pompous Canberra war-room march ducked under Sir George Pearce (15.70-23.40s), (3) 136 BPM Walgoolan dam ambush gallop dropping into comic silence & low brass groan when the Lewis gun jams at 27.11s (23.40-30.55s), (4) 116 BPM dry deadpan pulse under Major Meredith tank quote (30.55-38.43s), and (5) 128 BPM scoreboard & triumphant D-major Emu Victory brass finale fading cleanly by 47.51s.',
  themes: ['australia', 'emu_war', '1932', 'military', 'comedy', 'shorts'],
  synthesize(outDir) {
    resetSeed(0x1932e001);
    const out = generateEmuWarBgm(TOTAL_DURATION_SEC);
    return writeWav(
      path.join(outDir, EMU_WAR_BGM_CLIP.filename),
      out,
      EMU_WAR_BGM_CLIP.targetPeak
    );
  },
};

const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outDir = path.resolve(path.dirname(__filename), '..', '..', 'public', 'audio');
  const saved = EMU_WAR_BGM_CLIP.synthesize(outDir);
  console.log(
    `[sfx-wav] Generated ${saved} (${EMU_WAR_BGM_CLIP.durationSec.toFixed(2)}s)`
  );
}
