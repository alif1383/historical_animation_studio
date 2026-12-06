import path from 'node:path';
import {
  NOTE_FREQS,
  SAMPLE_RATE,
  addBrassHorn,
  addMilitarySnare,
  addMorseTone,
  addPizzicatoNote,
  addStringPad,
  addSubPulse,
  addTickPulse,
  addTimpaniHit,
  applyMasterEnvelope,
  resetSeed,
  writeWav,
} from './shared.mjs';

export function generateZimmermannTelegramBgm(dur = 31.6) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 8.00s): U.S.-Mexico Border Tension (108 BPM, D minor)
  // Tense pizzicato ostinato, crisp documentary clockwork ticks, and warm
  // open midrange leaving headroom for `zimmermann-act1-narrator.wav` (0.20-7.60s).
  // =========================================================================
  const s1Beat = 60 / 108; // ~0.5556s (14 beats = 7.78s -> pickup to 8.00s)
  const s1Progression = ['D2', 'D2', 'Bb2', 'A2'];
  const s1Arp = [
    ['D3', 'A3', 'F4', 'A3'],
    ['D3', 'A3', 'F4', 'A3'],
    ['Bb2', 'F3', 'D4', 'F3'],
    ['A2', 'E3', 'Cs4', 'E3'],
  ];

  for (let b = 0; b < 14; b++) {
    const t = b * s1Beat;
    const bar = Math.floor(b / 4);
    const bassFreq = NOTE_FREQS[s1Progression[bar % s1Progression.length]];
    const arpChord = s1Arp[bar % s1Arp.length];

    // Clockwork documentary ticks on eighth-notes
    addTickPulse(out, t, 0.08);
    if (t + s1Beat * 0.5 < 7.85) {
      addTickPulse(out, t + s1Beat * 0.5, 0.05);
    }

    // Sub-bass pulse on beats 1 and 3
    if (b % 2 === 0) {
      addSubPulse(out, t, bassFreq, s1Beat * 1.4, 0.22);
    }

    // Tense border pizzicato pattern
    addPizzicatoNote(out, t, NOTE_FREQS[arpChord[b % 4]], 0.34, 0.13);
    addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[arpChord[(b + 1) % 4]], 0.28, 0.09);
  }

  addStringPad(out, 0.0, NOTE_FREQS.D3, 4.4, 0.065);
  addStringPad(out, 0.0, NOTE_FREQS.A3, 4.4, 0.045);
  addStringPad(out, 4.4, NOTE_FREQS.Bb2, 3.5, 0.065);
  addStringPad(out, 4.4, NOTE_FREQS.F3, 3.5, 0.045);

  // Crisp 2-hit transition pickup into Room 40 (7.65s - 8.00s)
  addMilitarySnare(out, 7.65, 0.11, 0.8);
  addMilitarySnare(out, 7.84, 0.14, 1.0);
  addTimpaniHit(out, 8.0, NOTE_FREQS.A2, 0.22);

  // =========================================================================
  // SECTION 2 (8.00s - 21.00s): London Room 40 Espionage (122 BPM)
  // Staccato espionage bass & subtle telegraph CW pips; softens dynamically
  // during 14.00s-20.60s under the British officer's urgent dialogue!
  // =========================================================================
  const s2Start = 8.0;
  const s2Beat = 60 / 122; // ~0.4918s (26 beats = 12.787s -> 20.787s)
  const s2Bass = ['A2', 'A2', 'F2', 'G2', 'A2', 'Bb2', 'E2'];
  const s2Staccato = [
    ['A3', 'C4', 'E4', 'C4'],
    ['A3', 'C4', 'E4', 'C4'],
    ['F3', 'A3', 'C4', 'A3'],
    ['G3', 'B3', 'D4', 'B3'],
    ['A3', 'C4', 'E4', 'C4'],
    ['Bb3', 'D4', 'F4', 'D4'],
    ['E3', 'Gs3', 'B3', 'E4'],
  ];

  for (let b = 0; b < 26; b++) {
    const t = s2Start + b * s2Beat;
    const bar = Math.floor(b / 4);
    const inOfficerLine = t >= 14.0 && t <= 20.65;
    const duck = inOfficerLine ? 0.65 : 1.0;

    const bassNote = s2Bass[bar % s2Bass.length];
    const chord = s2Staccato[bar % s2Staccato.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[bassNote], s2Beat * 1.1, 0.2 * duck);
    }
    addTickPulse(out, t, 0.085 * duck);
    addTickPulse(out, t + s2Beat * 0.5, 0.06 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[chord[b % 4]], 0.26, 0.13 * duck);
    addPizzicatoNote(out, t + s2Beat * 0.5, NOTE_FREQS[chord[(b + 2) % 4]], 0.22, 0.095 * duck);

    if (b % 4 === 2) {
      addMilitarySnare(out, t, 0.085 * duck, 0.75);
    }
  }

  // Subtle Room 40 Morse cipher motif (8.2s - 13.6s, before officer speaks)
  const morsePips = [
    [8.3, 0.07], [8.44, 0.14], [8.66, 0.07],
    [10.25, 0.14], [10.48, 0.14], [10.72, 0.07],
    [12.2, 0.07], [12.34, 0.07], [12.48, 0.16],
  ];
  for (const [mt, md] of morsePips) {
    addMorseTone(out, mt, 780, md, 0.075);
  }

  addStringPad(out, 8.0, NOTE_FREQS.A2, 6.0, 0.065);
  addStringPad(out, 14.0, NOTE_FREQS.F2, 3.4, 0.045);
  addStringPad(out, 17.4, NOTE_FREQS.E2, 3.4, 0.055);

  // Accelerating snare roll launching into Act III "WAR!" (20.55s - 21.00s)
  addMilitarySnare(out, 20.58, 0.12, 0.85);
  addMilitarySnare(out, 20.73, 0.14, 0.95);
  addMilitarySnare(out, 20.86, 0.17, 1.15);

  // =========================================================================
  // SECTION 3 (21.00s - 31.60s): Transatlantic War Declaration (134 BPM)
  // Urgent military snare cadence, deep timpani downbeats, and WWI brass fanfare
  // building through `zimmermann-act3-narrator.wav` (21.30-30.97s) to final chord.
  // =========================================================================
  const s3Start = 21.0;
  const s3Beat = 60 / 134; // ~0.4478s (23 beats = 10.30s -> 31.30s)
  const s3Progression = ['D2', 'C3', 'Bb2', 'A2', 'D2', 'D2'];

  for (let b = 0; b < 22; b++) {
    const t = s3Start + b * s3Beat;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s3Progression[bar % s3Progression.length]];

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.24);
      addSubPulse(out, t, root, s3Beat * 1.2, 0.2);
    }

    // Driving wartime snare cadence
    addMilitarySnare(out, t, 0.13, b % 2 === 0 ? 1.0 : 0.78);
    if (b % 4 === 3 && t + s3Beat * 0.5 < 30.8) {
      addMilitarySnare(out, t + s3Beat * 0.5, 0.1, 0.85);
      addMilitarySnare(out, t + s3Beat * 0.75, 0.11, 0.95);
    }
  }

  // Heroic brass swells & tense string bed
  addStringPad(out, 21.0, NOTE_FREQS.D3, 5.2, 0.08);
  addStringPad(out, 21.0, NOTE_FREQS.A3, 5.2, 0.06);
  addStringPad(out, 26.2, NOTE_FREQS.D3, 4.9, 0.085);
  addStringPad(out, 26.2, NOTE_FREQS.F3, 4.9, 0.065);

  const brassMotif = [
    [21.0, 'D4', 0.9], [22.0, 'F4', 0.8], [22.9, 'E4', 0.9], [24.2, 'D4', 1.2],
    [26.2, 'A3', 0.9], [27.2, 'C4', 0.8], [28.1, 'D4', 1.1],
    [29.5, 'F4', 0.7], [30.2, 'A4', 1.0],
  ];
  for (const [bt, note, bd] of brassMotif) {
    addBrassHorn(out, bt, NOTE_FREQS[note], bd, 0.11);
  }

  // Final decisive "WAR!" resolving cadence at 30.85s -> 31.50s
  addTimpaniHit(out, 30.85, NOTE_FREQS.D2, 0.3);
  addBrassHorn(out, 30.85, NOTE_FREQS.D3, 0.7, 0.13);
  addBrassHorn(out, 30.85, NOTE_FREQS.A3, 0.7, 0.11);
  addBrassHorn(out, 30.85, NOTE_FREQS.D4, 0.7, 0.14);

  applyMasterEnvelope(out, 0.18, 30.9, 31.52);
  return out;
}

export const ZIMMERMANN_TELEGRAM_BGM_CLIP = {
  id: 'zimmermann-telegram-bgm',
  filename: 'zimmermann-telegram-bgm.wav',
  src: '/audio/zimmermann-telegram-bgm.wav',
  title: 'Zimmermann Telegram — 3-Act WWI Espionage & War Score',
  category: 'bgm',
  durationSec: 31.6,
  defaultVolume: 0.24,
  targetPeak: 0.84,
  description:
    'Dynamic 3-section WWI Shorts soundtrack: (1) 108 BPM U.S.-Mexico border pizzicato & clockwork pulse (0.0-8.0s), (2) 122 BPM London Room 40 espionage staccato & Morse motif ducked under officer dialogue (8.0-21.0s), (3) 134 BPM transatlantic war declaration snare, timpani & brass climax resolving cleanly by 31.5s (21.0-31.6s).',
  themes: ['ww1', 'espionage', 'telegram', 'zimmermann', 'shorts', 'war_room', 'geopolitics'],
  synthesize(outDir) {
    resetSeed(0x1917d101);
    const out = generateZimmermannTelegramBgm(31.6);
    return writeWav(
      path.join(outDir, ZIMMERMANN_TELEGRAM_BGM_CLIP.filename),
      out,
      ZIMMERMANN_TELEGRAM_BGM_CLIP.targetPeak
    );
  },
};
