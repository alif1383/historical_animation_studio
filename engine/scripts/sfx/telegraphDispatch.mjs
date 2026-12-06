import path from 'node:path';
import {
  SAMPLE_RATE,
  addMorseTone,
  addTickPulse,
  resetSeed,
  whiteNoise,
  writeWav,
} from './shared.mjs';

export const TELEGRAPH_DISPATCH_CLIP = {
  id: 'telegraph-dispatch',
  filename: 'telegraph-dispatch.wav',
  durationSec: 2.2,
  title: 'Intercepted Morse Telegraph & Wax-Sealed Paper Unfold',
  synthesize(outDir) {
    resetSeed(0x1917c303);
    const durSec = 2.2;
    const out = new Float64Array(Math.floor(SAMPLE_RATE * durSec));

    // Classic wireless Morse sequence (~780 Hz): Z (- - . .) W (. - -)
    const pips = [
      { t: 0.08, d: 0.16 },
      { t: 0.3, d: 0.16 },
      { t: 0.52, d: 0.065 },
      { t: 0.64, d: 0.065 },
      { t: 0.88, d: 0.065 },
      { t: 1.0, d: 0.16 },
      { t: 1.22, d: 0.16 },
      { t: 1.48, d: 0.07 },
      { t: 1.6, d: 0.18 },
    ];
    for (const p of pips) {
      addMorseTone(out, p.t, 780, p.d, 0.24);
      addTickPulse(out, p.t, 0.09);
    }

    // Subtle radio static bed + crisp paper fold in final 0.5s
    let prev = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / SAMPLE_RATE;
      const n = whiteNoise();
      const hp = n - prev * 0.7;
      prev = n;
      out[i] += hp * 0.02;

      if (t >= 1.65 && t <= 2.15) {
        const local = (t - 1.65) / 0.5;
        const env = Math.sin(local * Math.PI);
        out[i] += hp * env * 0.16;
      }
    }

    return writeWav(path.join(outDir, TELEGRAPH_DISPATCH_CLIP.filename), out, 0.86);
  },
};
