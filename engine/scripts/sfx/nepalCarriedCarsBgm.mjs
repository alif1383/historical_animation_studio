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

const ACT1_END = 10.0;
const AIDE_START = 10.11;
const RULER_START = 15.3;
const ACT2_END = 20.61;
const INFOGRAPHIC_START = 30.49;
const ACT3_END = 32.98;
const PORTER_START = 33.08;
const PORTER_END = 41.16;
const ACT4_END = 41.27;
const HIGHWAY_OPEN = 47.11;
const TOTAL_DURATION_SEC = 53.65;

export function generateNepalCarriedCarsBgm(dur = TOTAL_DURATION_SEC) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float64Array(n);

  // =========================================================================
  // SECTION 1 (0.00s - 10.00s): 120 BPM Himalayan Pentatonic Map Hook
  // Crisp D-pentatonic plucked melody & clockwork pulse building intrigue.
  // =========================================================================
  const s1Beat = 60 / 120; // 0.50s
  const s1Bass = ['D2', 'A2', 'G2', 'A2', 'D2'];
  const s1Penta = [
    ['D4', 'E4', 'Fs4', 'A4'],
    ['A3', 'B3', 'D4', 'E4'],
    ['G3', 'A3', 'B3', 'D4'],
    ['A3', 'D4', 'E4', 'Fs4'],
  ];

  for (let b = 0; b < 20; b++) {
    const t = b * s1Beat;
    if (t >= ACT1_END - 0.3) break;
    const bar = Math.floor(b / 4);
    const root = NOTE_FREQS[s1Bass[bar % s1Bass.length]];
    const motif = s1Penta[bar % s1Penta.length];

    addTickPulse(out, t, 0.08);
    if (b % 2 === 0) {
      addSubPulse(out, t, root, s1Beat * 1.25, 0.19);
    }
    addPizzicatoNote(out, t, NOTE_FREQS[motif[b % 4]], 0.28, 0.13);
    if (t + s1Beat * 0.5 < ACT1_END - 0.3) {
      addTickPulse(out, t + s1Beat * 0.5, 0.048);
      addPizzicatoNote(out, t + s1Beat * 0.5, NOTE_FREQS[motif[(b + 2) % 4]], 0.22, 0.085);
    }
  }

  addStringPad(out, 0.0, NOTE_FREQS.D3, 5.0, 0.048);
  addStringPad(out, 0.0, NOTE_FREQS.A3, 5.0, 0.036);
  addStringPad(out, 5.0, NOTE_FREQS.G3, 4.7, 0.05);
  addStringPad(out, 5.0, NOTE_FREQS.D4, 4.7, 0.036);

  // Snappy snare pickup into Kathmandu Palace
  addMilitarySnare(out, ACT1_END - 0.26, 0.095, 0.85);
  addMilitarySnare(out, ACT1_END - 0.12, 0.12, 1.0);
  addTimpaniHit(out, ACT1_END, NOTE_FREQS.D2, 0.21);

  // =========================================================================
  // SECTION 2 (10.00s - 20.61s): Kathmandu Royal Palace (Aide Panic -> Ruler Smug)
  // 116 BPM urgent staccato under Aide, shifting to cheeky pompous court motif
  // ducked cleanly under Rana Ruler (15.30s - 20.50s) with brass punchline.
  // =========================================================================
  const s2Beat = 60 / 116; // ~0.5172s
  const aideChord = ['A3', 'C4', 'E4', 'A4'];
  const rulerChord = ['D3', 'Fs3', 'A3', 'D4'];

  for (let b = 0; b < 21; b++) {
    const t = ACT1_END + b * s2Beat;
    if (t >= ACT2_END - 0.28) break;
    const isRuler = t >= RULER_START - 0.12;
    const duck = t >= AIDE_START - 0.08 ? 0.64 : 0.85;
    const notes = isRuler ? rulerChord : aideChord;

    if (b % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS[isRuler ? 'D2' : 'A2'], s2Beat * 1.15, 0.17 * duck);
    }
    addTickPulse(out, t, 0.07 * duck);
    addPizzicatoNote(out, t, NOTE_FREQS[notes[b % 4]], 0.22, 0.115 * duck);
    if (t + s2Beat * 0.5 < ACT2_END - 0.28) {
      addPizzicatoNote(out, t + s2Beat * 0.5, NOTE_FREQS[notes[(b + 1) % 4]], 0.18, 0.08 * duck);
    }
    if (!isRuler && b % 2 === 1) {
      addMilitarySnare(out, t, 0.075 * duck, 0.78);
    }
  }

  addStringPad(out, ACT1_END, NOTE_FREQS.A2, 5.1, 0.042);
  addStringPad(out, RULER_START, NOTE_FREQS.D3, 5.1, 0.036);

  // Pompous royal brass flourish on "AND CARRY IT!"
  addBrassHorn(out, 19.32, NOTE_FREQS.D4, 0.24, 0.085);
  addBrassHorn(out, 19.62, NOTE_FREQS.A4, 0.38, 0.095);
  addTimpaniHit(out, ACT2_END - 0.02, NOTE_FREQS.D2, 0.24);

  // =========================================================================
  // SECTION 3 (20.61s - 32.98s): 130 BPM Himalayan Porter March & Scale Surge
  // Driving mountain cadence (snare + timpani footsteps + pentatonic pulse),
  // intensifying at 30.49s for the 32-96 Porters infographic!
  // =========================================================================
  const s3Beat = 60 / 130; // ~0.4615s
  const s3Bass = ['D2', 'G2', 'A2', 'D2', 'C3', 'G2', 'A2', 'D2'];
  const s3Arp = [
    ['D3', 'A3', 'D4', 'E4'],
    ['G3', 'B3', 'D4', 'G4'],
    ['A3', 'E4', 'Fs4', 'A4'],
    ['D3', 'Fs3', 'A3', 'D4'],
  ];

  for (let b = 0; b < 27; b++) {
    const t = ACT2_END + b * s3Beat;
    if (t >= ACT3_END - 0.2) break;
    const bar = Math.floor(b / 4);
    const inInfo = t >= INFOGRAPHIC_START - 0.05;
    const energy = inInfo ? 1.05 : 0.86;
    const root = NOTE_FREQS[s3Bass[bar % s3Bass.length]];
    const arp = s3Arp[bar % s3Arp.length];

    if (b % 2 === 0) {
      addTimpaniHit(out, t, root, 0.21 * energy);
      addSubPulse(out, t, root, s3Beat * 1.15, 0.19 * energy);
    }
    addMilitarySnare(out, t, 0.1 * energy, b % 2 === 0 ? 1.0 : 0.72);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.21, 0.115 * energy);
    if (t + s3Beat * 0.5 < ACT3_END - 0.2) {
      addPizzicatoNote(out, t + s3Beat * 0.5, NOTE_FREQS[arp[(b + 2) % 4]], 0.18, 0.08 * energy);
    }
  }

  addStringPad(out, ACT2_END, NOTE_FREQS.D3, 6.0, 0.055);
  addStringPad(out, ACT2_END + 6.0, NOTE_FREQS.A3, 6.1, 0.06);
  // Crisp brass punch when 32-96 Porters infographic slams in
  addBrassHorn(out, INFOGRAPHIC_START, NOTE_FREQS.D4, 0.45, 0.095);
  addBrassHorn(out, INFOGRAPHIC_START, NOTE_FREQS.A4, 0.45, 0.08);

  // =========================================================================
  // SECTION 4 (32.98s - 41.27s): Exhausted Porter Deadpan Comedy Beat
  // Drops sharply to dry sparse syncopated pizzicato & rim clicks under Porter
  // (33.08s - 41.16s), landing a playful brass sting on "ONE TINY VALLEY!".
  // =========================================================================
  addTickPulse(out, ACT3_END + 0.04, 0.11);

  const dryOffsets = [0.48, 1.12, 1.85, 2.52, 3.24, 3.92, 4.65, 5.38, 6.08, 6.72];
  const dryNotes = ['D3', 'A3', 'G3', 'Fs3', 'E3', 'D3', 'A3', 'B3', 'G3', 'A3'];
  for (let i = 0; i < dryOffsets.length; i++) {
    const t = PORTER_START + dryOffsets[i];
    if (t >= 39.85) break;
    addTickPulse(out, t, 0.052);
    addPizzicatoNote(out, t, NOTE_FREQS[dryNotes[i]], 0.19, 0.075);
    if (i % 2 === 0) {
      addSubPulse(out, t, NOTE_FREQS.D2, 0.3, 0.085);
    }
  }

  // Comedic brass sting on "TINY VALLEY!" (39.98s - 41.16s)
  addTimpaniHit(out, 40.02, NOTE_FREQS.D2, 0.24);
  addBrassHorn(out, 40.02, NOTE_FREQS.A3, 0.22, 0.095);
  addBrassHorn(out, 40.28, NOTE_FREQS.D4, 0.36, 0.11);
  addMilitarySnare(out, ACT4_END - 0.18, 0.11, 0.92);
  addMilitarySnare(out, ACT4_END - 0.08, 0.13, 1.05);

  // =========================================================================
  // SECTION 5 (41.27s - 53.65s): 1948 Archive -> 1956 Tribhuvan Highway Finale
  // Uplifting 124 BPM forward roll building into warm D-major victory brass!
  // Fades cleanly out by TOTAL_DURATION_SEC - 0.15 (53.50s).
  // =========================================================================
  addTimpaniHit(out, ACT4_END, NOTE_FREQS.D2, 0.25);

  const s5Beat = 60 / 124; // ~0.4839s
  const s5Bass = ['D2', 'G2', 'A2', 'D2', 'G2', 'A2', 'D2'];
  const s5Arp = [
    ['D3', 'Fs3', 'A3', 'D4'],
    ['G3', 'B3', 'D4', 'G4'],
    ['A3', 'Cs4', 'E4', 'A4'],
    ['D3', 'Fs3', 'A3', 'D4'],
  ];

  for (let b = 0; b < 25; b++) {
    const t = ACT4_END + b * s5Beat;
    if (t >= dur - 0.85) break;
    const bar = Math.floor(b / 4);
    const afterOpen = t >= HIGHWAY_OPEN - 0.1;
    const boost = afterOpen ? 1.08 : 0.88;
    const root = NOTE_FREQS[s5Bass[bar % s5Bass.length]];
    const arp = s5Arp[bar % s5Arp.length];

    if (b % 2 === 0) {
      addSubPulse(out, t, root, s5Beat * 1.25, 0.18 * boost);
      if (afterOpen) {
        addTimpaniHit(out, t, root, 0.18);
      }
    }
    addTickPulse(out, t, 0.065 * boost);
    addPizzicatoNote(out, t, NOTE_FREQS[arp[b % 4]], 0.25, 0.11 * boost);
    if (t + s5Beat * 0.5 < dur - 0.85) {
      addPizzicatoNote(out, t + s5Beat * 0.5, NOTE_FREQS[arp[(b + 1) % 4]], 0.22, 0.075 * boost);
    }
    if (afterOpen && b % 2 === 1) {
      addMilitarySnare(out, t, 0.095, 0.9);
    }
  }

  // Sweeping triumphant string pads
  addStringPad(out, ACT4_END, NOTE_FREQS.D3, 5.6, 0.065);
  addStringPad(out, ACT4_END, NOTE_FREQS.A3, 5.6, 0.05);
  addStringPad(out, HIGHWAY_OPEN, NOTE_FREQS.G3, 2.8, 0.075);
  addStringPad(out, HIGHWAY_OPEN, NOTE_FREQS.B3, 2.8, 0.058);
  addStringPad(out, HIGHWAY_OPEN + 2.8, NOTE_FREQS.D3, 3.0, 0.08);
  addStringPad(out, HIGHWAY_OPEN + 2.8, NOTE_FREQS.Fs3, 3.0, 0.062);
  addStringPad(out, HIGHWAY_OPEN + 2.8, NOTE_FREQS.A3, 3.0, 0.058);

  // Triumphant Tribhuvan Highway brass melody
  const finaleBrass = [
    [HIGHWAY_OPEN, 'D4', 0.85, 0.1],
    [HIGHWAY_OPEN + 1.45, 'Fs4', 0.85, 0.105],
    [HIGHWAY_OPEN + 2.95, 'G4', 0.9, 0.11],
    [HIGHWAY_OPEN + 4.2, 'A4', 0.9, 0.115],
  ];
  for (const [bt, note, bd, amp] of finaleBrass) {
    addBrassHorn(out, bt, NOTE_FREQS[note], bd, amp);
  }

  // Final resolving D-major cadence fading smoothly before dur - 0.15
  const finalCadence = Number((dur - 0.95).toFixed(2));
  addTimpaniHit(out, finalCadence, NOTE_FREQS.D2, 0.26);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D3, 0.78, 0.115);
  addBrassHorn(out, finalCadence, NOTE_FREQS.A3, 0.78, 0.095);
  addBrassHorn(out, finalCadence, NOTE_FREQS.D4, 0.78, 0.12);
  addBrassHorn(out, finalCadence, NOTE_FREQS.Fs4, 0.78, 0.095);

  applyMasterEnvelope(
    out,
    0.15,
    Number((dur - 0.65).toFixed(2)),
    Number((dur - 0.15).toFixed(2))
  );
  return out;
}

export const NEPAL_CARRIED_CARS_BGM_CLIP = {
  id: 'nepal-carried-cars-bgm',
  filename: 'nepal-carried-cars-bgm.wav',
  src: '/audio/nepal-carried-cars-bgm.wav',
  title: 'When Nepal Carried Cars Over the Himalayas — 5-Act Himalayan Caper Score',
  category: 'bgm',
  durationSec: TOTAL_DURATION_SEC,
  defaultVolume: 0.23,
  targetPeak: 0.84,
  description:
    'Dynamic 5-section 1922-1956 Nepal Himalayan Car-Carry score: (1) 120 BPM D-pentatonic Himalayan map pizzicato (0.00-10.00s), (2) 116 BPM royal palace staccato ducked under Aide & smug Rana Ruler with brass punchline (10.00-20.61s), (3) 130 BPM driving mountain porter march surging into the 32-96 Porters infographic (20.61-32.98s), (4) sparse deadpan comedic pizzicato under Exhausted Porter (32.98-41.27s), and (5) warm 1956 Tribhuvan Highway D-major brass finale fading cleanly by 53.50s.',
  themes: ['nepal', 'himalayas', 'cars', '1920s', 'comedy', 'geography', 'shorts'],
  synthesize(outDir) {
    resetSeed(0x19221956);
    const out = generateNepalCarriedCarsBgm(TOTAL_DURATION_SEC);
    return writeWav(
      path.join(outDir, NEPAL_CARRIED_CARS_BGM_CLIP.filename),
      out,
      NEPAL_CARRIED_CARS_BGM_CLIP.targetPeak
    );
  },
};

const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outDir = path.resolve(path.dirname(__filename), '..', '..', 'public', 'audio');
  const saved = NEPAL_CARRIED_CARS_BGM_CLIP.synthesize(outDir);
  console.log(
    `[sfx-wav] Generated ${saved} (${NEPAL_CARRIED_CARS_BGM_CLIP.durationSec.toFixed(2)}s)`
  );
}
