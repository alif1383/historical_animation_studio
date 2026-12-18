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

const ACT1_END = 8.7;
const CLERK_START = 8.9;
const CLERK_END = 14.6;
const HUME_START = 19.25;
const HUME_END = 24.49;
const ACT2_END = 24.64;
const ACT3A_END = 30.84;
const ACT3B_END = 37.95;
const ACT4A_END = 43.55;
const TOTAL_DURATION_SEC = 59.55;

export function generateGreatHedgeBgm(dur = TOTAL_DURATION_SEC) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 8.87s): 2,500-Mile Map Hook (112 BPM, D minor / Dorian)
  // Curious, playful documentary pizzicato & clockwork pulse leaving clean
  // vocal headroom for `great-hedge-act1-narrator.wav` (0.20s - 8.62s).
  // =========================================================================
  const s1Beat = 60 / 112; // ~0.5357s
  const s1Bass = ['D2', 'G2', 'C3', 'A2'];
  const s1Arp = [
    ['D3', 'A3', 'F4', 'B4'],
    ['G3', 'B3', 'D4', 'F4'],
    ['C3', 'G3', 'E4', 'G3'],
    ['A2', 'E3', 'C4', 'E3'],
  ];

  for (let b = 0; b < 16; b++) {
    const t = b * s1Beat;
    const bar = Math.floor(b / 4);
    const bassFreq = NOTE_FREQS[s1Bass[bar % s1Bass.length]];
    const arpChord = s1Arp[bar % s1Arp.length];

    addTickPulse(out, t, 0.08);
    if (t + s1Beat * 0.5 < ACT1_END - 0.35) {
      addTickPulse(out, t + s1Beat * 0.5, 0.05);
    }

    if (b % 2 === 0) {
      addSubPulse(out, t, bassFreq, s1Beat * 1.35, 0.2);
    }

    addPizzicatoNote(out, t, NOTE_FREQS[arpChord[b % 4]], 0.32, 0.13);
    addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[arpChord[(b + 1) % 4]], 0.26, 0.085);
  }

  addStringPad(out, 0.0, NOTE_FREQS.D3, 4.5, 0.055);
  addStringPad(out, 0.0, NOTE_FREQS.A3, 4.5, 0.04);
  addStringPad(out, 4.5, NOTE_FREQS.G2, 4.2, 0.055);
  addStringPad(out, 4.5, NOTE_FREQS.D3, 4.2, 0.04);

  // Crisp 2-hit pickup into Act II Victorian Customs Office (8.42s - 8.70s)
  addMilitarySnare(out, ACT1_END - 0.28, 0.1, 0.8);
  addMilitarySnare(out, ACT1_END - 0.13, 0.13, 1.0);
  addTimpaniHit(out, ACT1_END, NOTE_FREQS.A2, 0.21);

  // =========================================================================
  // SECTION 2 (8.87s - 25.08s): Victorian Customs Office & Hume's Eureka (124 BPM)
  // Brisk office staccato, ducked softly (0.65x) under Clerk (9.22-14.92s) and
  // Hume (19.59-24.83s), with a jaunty brass flourish at Hume's eureka line!
  // =========================================================================
  const s2Beat = 60 / 124; // ~0.4839s
  const s2Bass = ['A2', 'D2', 'G2', 'E2', 'A2', 'F2', 'G2', 'A2'];
  const s2Staccato = [
    ['A3', 'C4', 'E4', 'C4'],
    ['D3', 'F3', 'A3', 'F3'],
    ['G3', 'B3', 'D4', 'B3'],
    ['E3', 'Gs3', 'B3', 'E4'],
    ['A3', 'C4', 'E4', 'C4'],
    ['F3', 'A3', 'C4', 'A3'],
    ['G3', 'B3', 'D4', 'F4'],
    ['A3', 'Cs4', 'E4', 'A4'],
  ];

  for (let b = 0; b < 33; b++) {
    const t = ACT1_END + b * s2Beat;
    if (t >= ACT2_END - 0.35) break;
    const bar = Math.floor(b / 4);
    const inClerk = t >= CLERK_START && t <= CLERK_END;
    const inHume = t >= HUME_START && t <= HUME_END;
    const duck = inClerk || inHume ? 0.65 : 1.0;

    const bassNote = s2Bass[bar % s2Bass.length];
    const chord = s2Staccato[bar % s2Staccato.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[bassNote], s2Beat * 1.1, 0.19 * duck);
    }
    addTickPulse(out, t, 0.08 * duck);
    addTickPulse(out, t + s2Beat * 0.5, 0.055 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[chord[b % 4]], 0.25, 0.125 * duck);
    addPizzicatoNote(out, t + s2Beat * 0.5, NOTE_FREQS[chord[(b + 2) % 4]], 0.2, 0.09 * duck);

    if (b % 4 === 2) {
      addMilitarySnare(out, t, 0.075 * duck, 0.72);
    }
  }

  addStringPad(out, ACT1_END, NOTE_FREQS.A2, 6.0, 0.05);
  addStringPad(out, 14.7, NOTE_FREQS.D3, 4.5, 0.06);

  // Jaunty Victorian brass flourish at Hume's "Water the fence!" eureka moment
  addBrassHorn(out, HUME_START - 0.04, NOTE_FREQS.A3, 0.26, 0.075);
  addBrassHorn(out, HUME_START + 0.22, NOTE_FREQS.Cs4, 0.26, 0.08);
  addBrassHorn(out, HUME_START + 0.48, NOTE_FREQS.E4, 0.45, 0.085);
  addBrassHorn(out, HUME_END - 0.8, NOTE_FREQS.E4, 0.32, 0.075);
  addBrassHorn(out, HUME_END - 0.45, NOTE_FREQS.A4, 0.45, 0.09);

  // Snare buildup launching into Act III living barrier montage
  addMilitarySnare(out, ACT2_END - 0.36, 0.11, 0.85);
  addMilitarySnare(out, ACT2_END - 0.22, 0.13, 0.95);
  addMilitarySnare(out, ACT2_END - 0.1, 0.16, 1.1);

  // =========================================================================
  // SECTION 3 (25.08s - 38.68s): Living Wall & 14,000 Guards Patrol (130 BPM)
  // Marching customs-patrol snare cadence, timpani hits, and punchy staccato
  // building into the 14,000+ Great Wall infographic!
  // =========================================================================
  const s3Beat = 60 / 130; // ~0.4615s
  const s3Bass = ['D2', 'C3', 'Bb2', 'A2', 'D2', 'F2', 'G2', 'A2'];
  const s3Arp = [
    ['D3', 'A3', 'F4', 'A3'],
    ['C3', 'G3', 'E4', 'G3'],
    ['Bb2', 'F3', 'D4', 'F3'],
    ['A2', 'E3', 'Cs4', 'E3'],
  ];

  for (let b = 0; b < 29; b++) {
    const t = ACT2_END + b * s3Beat;
    if (t >= ACT3B_END - 0.25) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s3Bass[bar % s3Bass.length]];
    const arp = s3Arp[bar % s3Arp.length];
    const inSecondHalf = t >= ACT3A_END;
    const energy = inSecondHalf ? 1.12 : 0.96;

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.21 * energy);
      addSubPulse(out, t, root, s3Beat * 1.15, 0.18 * energy);
    }

    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.22, 0.115 * energy);
    addPizzicatoNote(out, t + s3Beat * 0.5, NOTE_FREQS[arp[(b + 2) % 4]], 0.18, 0.08 * energy);

    // Driving customs-patrol snare cadence
    addMilitarySnare(out, t, 0.115 * energy, b % 2 === 0 ? 1.0 : 0.76);
    if (b % 4 === 3 && t + s3Beat * 0.75 < ACT3B_END - 0.3) {
      addMilitarySnare(out, t + s3Beat * 0.5, 0.095 * energy, 0.85);
      addMilitarySnare(out, t + s3Beat * 0.75, 0.105 * energy, 0.95);
    }
  }

  addStringPad(out, ACT2_END, NOTE_FREQS.D3, 6.2, 0.065);
  addStringPad(out, ACT3A_END, NOTE_FREQS.D3, 7.0, 0.08);
  addStringPad(out, ACT3A_END, NOTE_FREQS.A3, 7.0, 0.06);

  // Brass swells emphasizing 14,000+ guards & Great Wall comparison
  const s3Brass = [
    [ACT2_END, 'D4', 0.75, 0.09],
    [ACT2_END + 1.84, 'F4', 0.7, 0.09],
    [ACT3A_END, 'D4', 0.85, 0.1],
    [ACT3A_END + 1.86, 'F4', 0.85, 0.1],
    [ACT3A_END + 3.76, 'G4', 0.85, 0.105],
    [ACT3B_END - 1.5, 'A4', 1.1, 0.115],
  ];
  for (const [bt, note, bd, amp] of s3Brass) {
    addBrassHorn(out, bt, NOTE_FREQS[note], bd, amp);
  }

  // Sudden comedic brake right before Reformer speaks
  addTimpaniHit(out, ACT3B_END - 0.2, NOTE_FREQS.A2, 0.18);

  // =========================================================================
  // SECTION 4A (38.68s - 44.53s): Reformer's Deadpan Question
  // Dry minimal comedic pulse (sparse pizzicato + soft wood-tick) leaving wide
  // comedic space under `great-hedge-act4a-reformer.wav` (38.86s - 43.98s).
  // =========================================================================
  const s4aBeat = 60 / 100; // 0.60s dry deadpan pulse
  const dryNotes = ['D3', 'A3', 'F3', 'A3', 'G3', 'E3', 'A2', 'Cs3'];
  for (let b = 0; b < 9; b++) {
    const t = ACT3B_END + b * s4aBeat;
    if (t >= ACT4A_END - 0.55) break;
    addTickPulse(out, t, 0.06);
    addPizzicatoNote(out, t, NOTE_FREQS[dryNotes[b % dryNotes.length]], 0.2, 0.085);
    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS.D2, 0.35, 0.1);
    }
  }

  // Crisp timpani slam at `act4aEnd` (44.53s) launching the 1879 Finale!
  addTimpaniHit(out, ACT4A_END, NOTE_FREQS.D2, 0.3);
  addMilitarySnare(out, ACT4A_END, 0.14, 1.05);

  // =========================================================================
  // SECTION 4B (44.53s - 60.81s): April 1879 Abandonment & Ironic Finale (118 BPM)
  // Sweeping ironic brass & resolving documentary chord fading out cleanly
  // 0.15s before `totalDurationSec` (fadeOutEndSec = 60.66s).
  // =========================================================================
  const s4bBeat = 60 / 118; // ~0.5085s
  const s4bBass = ['D2', 'Bb2', 'C3', 'A2', 'D2', 'G2', 'A2', 'D2'];
  const s4bArp = [
    ['D3', 'A3', 'F4', 'A3'],
    ['Bb2', 'F3', 'D4', 'F3'],
    ['C3', 'G3', 'E4', 'G3'],
    ['A2', 'E3', 'Cs4', 'E3'],
    ['D3', 'A3', 'F4', 'A3'],
    ['G2', 'D3', 'B3', 'D3'],
    ['A2', 'E3', 'Cs4', 'E3'],
    ['D3', 'Fs3', 'A3', 'D4'],
  ];

  for (let b = 0; b < 31; b++) {
    const t = ACT4A_END + b * s4bBeat;
    if (t >= dur - 0.55) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s4bBass[bar % s4bBass.length]];
    const arp = s4bArp[bar % s4bArp.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, root, s4bBeat * 1.25, 0.18);
    }
    addTickPulse(out, t, 0.065);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.28, 0.11);
    addPizzicatoNote(out, t + s4bBeat * 0.5, NOTE_FREQS[arp[(b + 1) % 4]], 0.24, 0.075);

    if (b % 4 === 2) {
      addMilitarySnare(out, t, 0.085, 0.75);
    }
  }

  addStringPad(out, ACT4A_END, NOTE_FREQS.D3, 7.6, 0.07);
  addStringPad(out, ACT4A_END, NOTE_FREQS.A3, 7.6, 0.05);
  addStringPad(out, ACT4A_END + 7.7, NOTE_FREQS.D3, 7.6, 0.075);
  addStringPad(out, ACT4A_END + 7.7, NOTE_FREQS.Fs3, 7.6, 0.055);

  const finaleBrass = [
    [ACT4A_END + 0.05, 'D4', 0.9, 0.1],
    [ACT4A_END + 2.0, 'F4', 0.85, 0.095],
    [ACT4A_END + 4.0, 'E4', 0.95, 0.095],
    [ACT4A_END + 5.9, 'D4', 1.1, 0.1],
    [ACT4A_END + 8.4, 'A3', 0.95, 0.095],
    [ACT4A_END + 10.6, 'B3', 0.95, 0.095],
    [ACT4A_END + 12.6, 'Cs4', 1.0, 0.1],
    [ACT4A_END + 14.1, 'E4', 0.95, 0.105],
  ];
  for (const [bt, note, bd, amp] of finaleBrass) {
    addBrassHorn(out, bt, NOTE_FREQS[note], bd, amp);
  }

  // Final resolving documentary D-major ironic cadence (58.75s -> 59.40s)
  const finalCadence = Number((dur - 0.8).toFixed(2));
  addTimpaniHit(out, finalCadence, NOTE_FREQS.D2, 0.28);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D3, 0.65, 0.12);
  addBrassHorn(out, finalCadence, NOTE_FREQS.A3, 0.65, 0.1);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D4, 0.65, 0.125);
  addBrassHorn(out, finalCadence, NOTE_FREQS.Fs4, 0.65, 0.09);

  // Fade out cleanly 0.15s before totalDurationSec (59.55 - 0.15 = 59.40)
  applyMasterEnvelope(out, 0.18, Number((dur - 0.65).toFixed(2)), Number((dur - 0.15).toFixed(2)));
  return out;
}

export const GREAT_HEDGE_BGM_CLIP = {
  id: 'great-hedge-bgm',
  filename: 'great-hedge-bgm.wav',
  src: '/audio/great-hedge-bgm.wav',
  title: 'The Great Hedge of India — 4-Act Colonial Capers & Bureaucracy Score',
  category: 'bgm',
  durationSec: TOTAL_DURATION_SEC,
  defaultVolume: 0.23,
  targetPeak: 0.84,
  description:
    'Dynamic 4-section 1860s-1879 Indian Salt Hedge documentary score: (1) 112 BPM playful D-Dorian pizzicato & clockwork pulse (0.00-8.87s), (2) 124 BPM Victorian office staccato ducked under Clerk & Hume with brass eureka flourish (8.87-25.08s), (3) 130 BPM customs-patrol snare cadence, timpani & brass swelling to 14,000+ guards (25.08-38.68s), (4) dry minimal pulse under Reformer (38.68-44.53s), crisp timpani slam, and sweeping ironic brass finale fading cleanly by 60.66s.',
  themes: ['india', 'british_raj', 'colonial', 'salt_tax', 'shorts', 'bureaucracy', 'documentary'],
  synthesize(outDir) {
    resetSeed(0x1869a07b);
    const out = generateGreatHedgeBgm(TOTAL_DURATION_SEC);
    return writeWav(
      path.join(outDir, GREAT_HEDGE_BGM_CLIP.filename),
      out,
      GREAT_HEDGE_BGM_CLIP.targetPeak
    );
  },
};
