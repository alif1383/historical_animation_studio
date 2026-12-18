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

const ACT1_END = 7.68;
const ACT2_END = 17.02;
const BRICK_SLAM = 20.65;
const ACT3_END = 23.26;
const ACT4_END = 29.09;
const ACT5_END = 37.61;
const REPEAL_HIT = 40.38;
const PLOT_TWIST = 45.8;
const MYTH_SLAM = 48.56;
const TOTAL_DURATION_SEC = 53.6;

export function generateBritainWindowTaxBgm(dur = TOTAL_DURATION_SEC) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 7.68s): 120 BPM Baroque D-Minor Map Hook
  // Crisp clockwork pizzicato & Georgian intrigue under opening hook.
  // =========================================================================
  const s1Beat = 60 / 120; // 0.50s
  const s1Bass = ['D2', 'A2', 'Bb2', 'A2'];
  const s1Motif = [
    ['D4', 'F4', 'A4', 'G4'],
    ['A3', 'Cs4', 'E4', 'A4'],
    ['Bb3', 'D4', 'F4', 'E4'],
    ['A3', 'E4', 'G4', 'F4'],
  ];

  for (let b = 0; b < 16; b++) {
    const t = b * s1Beat;
    if (t >= ACT1_END - 0.25) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s1Bass[bar % s1Bass.length]];
    const notes = s1Motif[bar % s1Motif.length];

    addTickPulse(out, t, 0.08);
    if (b % 2 === 0) {
      addSubPulse(out, t, root, s1Beat * 1.25, 0.19);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[notes[b % 4]], 0.26, 0.13);
    if (t + s1Beat * 0.5 < ACT1_END - 0.25) {
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[notes[(b + 2) % 4]], 0.2, 0.085);
    }
  }
  addStringPad(out, 0.0, NOTE_FREQS.D3, 4.0, 0.048);
  addStringPad(out, 4.0, NOTE_FREQS.A3, 3.5, 0.05);
  addTimpaniHit(out, 4.39, NOTE_FREQS.D2, 0.22); // hook brick-up reveal
  addMilitarySnare(out, ACT1_END - 0.2, 0.1, 0.9);
  addTimpaniHit(out, ACT1_END, NOTE_FREQS.D2, 0.22);

  // =========================================================================
  // SECTION 2 (7.68s - 17.02s): 116 BPM King William III & Parliament Court
  // Stately Baroque strings & ledger-counting staccato.
  // =========================================================================
  const s2Beat = 60 / 116;
  const s2Bass = ['D2', 'G2', 'A2', 'D2', 'F2'];
  const s2Notes = [
    ['D3', 'Fs3', 'A3', 'D4'],
    ['G3', 'B3', 'D4', 'G4'],
    ['A3', 'Cs4', 'E4', 'A4'],
    ['D3', 'A3', 'Fs4', 'D4'],
  ];

  for (let b = 0; b < 19; b++) {
    const t = ACT1_END + b * s2Beat;
    if (t >= ACT2_END - 0.22) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s2Bass[bar % s2Bass.length]];
    const chord = s2Notes[bar % s2Notes.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, root, s2Beat * 1.2, 0.18);
    }
    addTickPulse(out, t, 0.068);
    addPizzicatoNote(out, t, NOTE_FREQS[chord[b % 4]], 0.24, 0.115);
    if (b % 4 === 2) {
      addMilitarySnare(out, t, 0.075, 0.8);
    }
  }
  addStringPad(out, ACT1_END, NOTE_FREQS.D3, 4.6, 0.055);
  addStringPad(out, ACT1_END + 4.6, NOTE_FREQS.A3, 4.4, 0.055);
  addBrassHorn(out, 15.25, NOTE_FREQS.D4, 0.34, 0.09);
  addBrassHorn(out, 15.65, NOTE_FREQS.A4, 0.42, 0.095);
  addTimpaniHit(out, ACT2_END, NOTE_FREQS.D2, 0.23);

  // =========================================================================
  // SECTION 3 (17.02s - 29.09s): Georgian Street Caper (Collector & Homeowner)
  // Ducked playful Baroque staccato under speech; brick-slam sting at 20.65s;
  // sparse cheeky pizzicato under Homeowner's deadpan "tax-free brick wall!".
  // =========================================================================
  const s3Beat = 60 / 118;
  const caperNotes = ['D4', 'F4', 'E4', 'A3', 'Bb3', 'A3', 'G3', 'E3'];

  for (let b = 0; b < 24; b++) {
    const t = ACT2_END + b * s3Beat;
    if (t >= ACT4_END - 0.25) break;
    const afterHomeowner = t >= ACT3_END;
    const duck = afterHomeowner ? 0.56 : 0.64;

    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[afterHomeowner ? 'A2' : 'D2'], 0.34, 0.15 * duck);
    }
    addTickPulse(out, t, 0.058 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[caperNotes[b % caperNotes.length]], 0.2, 0.105 * duck);
    if (!afterHomeowner && b % 2 === 1 && t < BRICK_SLAM - 0.1) {
      addMilitarySnare(out, t, 0.065 * duck, 0.72);
    }
  }
  // Comic brick-up impact & collector double-take sting
  addTimpaniHit(out, BRICK_SLAM, NOTE_FREQS.D2, 0.25);
  addBrassHorn(out, 21.12, NOTE_FREQS.A3, 0.22, 0.085);
  addBrassHorn(out, 21.38, NOTE_FREQS.Ab2 * 2, 0.34, 0.085);
  // Cheeky cadence on "TAX-FREE BRICK WALL!"
  addTimpaniHit(out, 28.42, NOTE_FREQS.D2, 0.22);
  addBrassHorn(out, 28.46, NOTE_FREQS.D4, 0.32, 0.095);

  // =========================================================================
  // SECTION 4 (29.09s - 37.61s): 126 BPM "Tax on Light & Air" Documentary Drive
  // Escalating snare cadence & minor strings through London, Bath & Edinburgh.
  // =========================================================================
  const s4Beat = 60 / 126;
  const s4Bass = ['D2', 'C3', 'Bb2', 'A2'];
  const s4Arp = [
    ['D3', 'F3', 'A3', 'D4'],
    ['C3', 'G3', 'C4', 'E4'],
    ['Bb2', 'F3', 'Bb3', 'D4'],
    ['A2', 'E3', 'A3', 'Cs4'],
  ];

  for (let b = 0; b < 18; b++) {
    const t = ACT4_END + b * s4Beat;
    if (t >= ACT5_END - 0.2) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s4Bass[bar % s4Bass.length]];
    const arp = s4Arp[bar % s4Arp.length];

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.19);
      addSubPulse(out, t, root, s4Beat * 1.15, 0.18);
    }
    addMilitarySnare(out, t, 0.095, b % 2 === 0 ? 1.0 : 0.72);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.22, 0.11);
  }
  addStringPad(out, ACT4_END, NOTE_FREQS.D3, 4.2, 0.06);
  addStringPad(out, ACT4_END + 4.2, NOTE_FREQS.A2, 4.0, 0.065);
  addTimpaniHit(out, ACT5_END, NOTE_FREQS.D2, 0.24);

  // =========================================================================
  // SECTION 5 (37.61s - 53.60s): July 1851 Repeal & "Daylight Robbery" Myth-Bust
  // Triumphant repeal fanfare -> sly scholar pizzicato -> bold 1863 brass finale!
  // =========================================================================
  const s5Beat = 60 / 122;
  const s5Bass = ['D2', 'G2', 'A2', 'D2'];
  const s5Arp = [
    ['D3', 'Fs3', 'A3', 'D4'],
    ['G3', 'B3', 'D4', 'G4'],
    ['A3', 'Cs4', 'E4', 'A4'],
    ['D3', 'Fs3', 'A3', 'D4'],
  ];

  for (let b = 0; b < 32; b++) {
    const t = ACT5_END + b * s5Beat;
    if (t >= dur - 0.85) break;
    const bar = Math.floor(b / 4);
    const inTwist = t >= 42.11 && t < MYTH_SLAM;
    const afterBust = t >= MYTH_SLAM;
    const ampScale = inTwist ? 0.58 : afterBust ? 1.04 : 0.78;
    const root = NOTE_FREQS[s5Bass[bar % s5Bass.length]];
    const arp = s5Arp[bar % s5Arp.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, root, s5Beat * 1.2, 0.17 * ampScale);
      if (afterBust) {
        addTimpaniHit(out, t, root, 0.18);
      }
    }
    addTickPulse(out, t, 0.065 * ampScale);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.24, 0.105 * ampScale);
    if (afterBust && b % 2 === 1) {
      addMilitarySnare(out, t, 0.09, 0.88);
    }
  }

  // Repeal fanfare (July 1851)
  addBrassHorn(out, REPEAL_HIT, NOTE_FREQS.D4, 0.55, 0.095);
  addBrassHorn(out, REPEAL_HIT + 0.55, NOTE_FREQS.Fs4, 0.65, 0.1);
  // Sly plot-twist cue
  addTickPulse(out, PLOT_TWIST, 0.12);
  addPizzicatoNote(out, PLOT_TWIST, NOTE_FREQS.A4, 0.25, 0.13);
  // Bold MYTH BUSTED · 1863 brass punch & warm D-major resolution
  addTimpaniHit(out, MYTH_SLAM, NOTE_FREQS.D2, 0.26);
  addBrassHorn(out, MYTH_SLAM, NOTE_FREQS.D4, 0.65, 0.105);
  addBrassHorn(out, MYTH_SLAM + 0.7, NOTE_FREQS.A4, 0.75, 0.11);
  addStringPad(out, MYTH_SLAM, NOTE_FREQS.D3, 4.1, 0.072);
  addStringPad(out, MYTH_SLAM, NOTE_FREQS.Fs3, 4.1, 0.056);

  const finalCadence = Number((dur - 0.95).toFixed(2));
  addTimpaniHit(out, finalCadence, NOTE_FREQS.D2, 0.25);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D3, 0.78, 0.11);
  addBrassHorn(out, finalCadence, NOTE_FREQS.A3, 0.78, 0.092);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D4, 0.78, 0.115);
  addBrassHorn(out, finalCadence, NOTE_FREQS.Fs4, 0.78, 0.092);

  applyMasterEnvelope(
    out,
    0.15,
    Number((dur - 0.65).toFixed(2)),
    Number((dur - 0.15).toFixed(2))
  );
  return out;
}

export const BRITAIN_WINDOW_TAX_BGM_CLIP = {
  id: 'britain-window-tax-bgm',
  filename: 'britain-window-tax-bgm.wav',
  src: '/audio/britain-window-tax-bgm.wav',
  title: "Britain's Bizarre 1696 Window Tax — 5-Act Baroque Satire & Parliament Score",
  category: 'bgm',
  durationSec: TOTAL_DURATION_SEC,
  defaultVolume: 0.23,
  targetPeak: 0.84,
  description:
    'Dynamic 5-section Georgian Shorts score: (1) 120 BPM Baroque D-minor map hook pizzicato (0.00-7.68s), (2) 116 BPM King William III Parliament strings & brass (7.68-17.02s), (3) cheeky street caper staccato ducked under Tax Collector & Homeowner with brick-slam sting (17.02-29.09s), (4) 126 BPM urgent London/Bath/Edinburgh documentary snare drive (29.09-37.61s), and (5) July 1851 repeal fanfare dropping into sly scholar staccato and bold 1863 myth-busted D-major brass finale fading cleanly by 53.45s.',
  themes: ['britain', 'georgian', 'tax', '1696', 'parliament', 'comedy', 'shorts'],
  synthesize(outDir) {
    resetSeed(0x16961851);
    const out = generateBritainWindowTaxBgm(TOTAL_DURATION_SEC);
    return writeWav(
      path.join(outDir, BRITAIN_WINDOW_TAX_BGM_CLIP.filename),
      out,
      BRITAIN_WINDOW_TAX_BGM_CLIP.targetPeak
    );
  },
};

const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outDir = path.resolve(path.dirname(__filename), '..', '..', 'public', 'audio');
  const saved = BRITAIN_WINDOW_TAX_BGM_CLIP.synthesize(outDir);
  console.log(
    `[sfx-wav] Generated ${saved} (${BRITAIN_WINDOW_TAX_BGM_CLIP.durationSec.toFixed(2)}s)`
  );
}
