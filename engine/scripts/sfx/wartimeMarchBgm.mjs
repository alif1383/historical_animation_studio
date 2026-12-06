import path from 'node:path';
import {
  NOTE_FREQS,
  SAMPLE_RATE,
  addBrassHorn,
  addMilitarySnare,
  addStringPad,
  addSubPulse,
  addTimpaniHit,
  resetSeed,
  writeWav,
} from './shared.mjs';

export const WARTIME_MARCH_BGM_CLIP = {
  id: 'wartime-march-bgm',
  filename: 'wartime-march-bgm.wav',
  durationSec: 24.0,
  title: 'Wartime Tactical March & Brass Ostinato',
  synthesize(outDir) {
    resetSeed(0x1944b202);
    const durSec = 24.0;
    const out = new Float64Array(Math.floor(SAMPLE_RATE * durSec));

    // 116 BPM march (~0.517s per beat)
    const beat = 60 / 116;
    const totalBeats = Math.floor((durSec - 0.3) / beat);

    for (let b = 0; b < totalBeats; b++) {
      const t = b * beat;
      const bar = Math.floor(b / 4);
      const root = bar % 4 === 2 ? NOTE_FREQS.C3 : bar % 4 === 3 ? NOTE_FREQS.G2 : NOTE_FREQS.D3;

      if (b % 2 === 0) {
        addTimpaniHit(out, t, root * 0.5, 0.22);
        addSubPulse(out, t, root * 0.5, 0.35, 0.18);
      }

      // Snare march cadence: boom - tat - boom - tat-tat
      addMilitarySnare(out, t, 0.13, b % 2 === 0 ? 1.0 : 0.75);
      if (b % 4 === 3) {
        addMilitarySnare(out, t + beat * 0.5, 0.1, 0.85);
        addMilitarySnare(out, t + beat * 0.75, 0.11, 0.95);
      }
    }

    // Heroic minor-key brass melody & string underscore
    const hornPhrases = [
      { t: 0.0, f: NOTE_FREQS.D4, d: 1.4 },
      { t: 1.5, f: NOTE_FREQS.F4, d: 1.0 },
      { t: 2.6, f: NOTE_FREQS.E4, d: 1.2 },
      { t: 4.1, f: NOTE_FREQS.D4, d: 1.8 },
      { t: 8.2, f: NOTE_FREQS.A3, d: 1.4 },
      { t: 9.7, f: NOTE_FREQS.C4, d: 1.0 },
      { t: 10.8, f: NOTE_FREQS.D4, d: 1.6 },
      { t: 16.5, f: NOTE_FREQS.D4, d: 1.2 },
      { t: 17.8, f: NOTE_FREQS.A4, d: 1.6 },
      { t: 19.6, f: NOTE_FREQS.F4, d: 1.4 },
      { t: 21.1, f: NOTE_FREQS.D4, d: 2.2 },
    ];
    for (const h of hornPhrases) {
      addBrassHorn(out, h.t, h.f, h.d, 0.12);
    }

    addStringPad(out, 0.0, NOTE_FREQS.D3, 12.0, 0.07);
    addStringPad(out, 0.0, NOTE_FREQS.A3, 12.0, 0.055);
    addStringPad(out, 12.0, NOTE_FREQS.C3, 6.0, 0.07);
    addStringPad(out, 12.0, NOTE_FREQS.G3, 6.0, 0.055);
    addStringPad(out, 18.0, NOTE_FREQS.D3, 5.5, 0.075);
    addStringPad(out, 18.0, NOTE_FREQS.A3, 5.5, 0.06);

    const fadeSamples = Math.floor(0.5 * SAMPLE_RATE);
    for (let i = 0; i < fadeSamples; i++) {
      const idx = out.length - fadeSamples + i;
      if (idx >= 0) {
        out[idx] *= 1 - i / fadeSamples;
      }
    }

    return writeWav(path.join(outDir, WARTIME_MARCH_BGM_CLIP.filename), out, 0.85);
  },
};
