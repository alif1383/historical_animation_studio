import path from 'node:path';
import { SAMPLE_RATE, resetSeed, whiteNoise, writeWav } from './shared.mjs';

export const BOMBER_SQUADRON_CLIP = {
  id: 'bomber-squadron',
  filename: 'bomber-squadron.wav',
  durationSec: 4.0,
  title: 'WW2 Propeller Bomber Squadron Overflight',
  synthesize(outDir) {
    resetSeed(0x1944d404);
    const durSec = 4.0;
    const out = new Float64Array(Math.floor(SAMPLE_RATE * durSec));

    let phase1 = 0;
    let phase2 = 0;
    let lp = 0;

    for (let i = 0; i < out.length; i++) {
      const t = i / SAMPLE_RATE;
      const norm = t / durSec;
      const env = Math.sin(norm * Math.PI);

      // Subtle Doppler pitch glide across flyover
      const doppler = 1.07 - 0.16 * norm;
      const f1 = 96 * doppler;
      const f2 = 101 * doppler;
      phase1 += (2 * Math.PI * f1) / SAMPLE_RATE;
      phase2 += (2 * Math.PI * f2) / SAMPLE_RATE;

      const bladeChop = 0.65 + 0.35 * Math.sin(2 * Math.PI * 16.5 * t);
      const engines =
        (Math.sin(phase1) * 0.5 +
          Math.sin(2 * phase1) * 0.25 +
          Math.sin(phase2) * 0.4 +
          Math.sin(3 * phase2) * 0.15) *
        bladeChop;

      lp = lp * 0.92 + whiteNoise() * 0.08;
      const propwash = lp * (0.5 + 0.5 * bladeChop) * 0.55;

      out[i] = (engines * 0.45 + propwash) * env * 0.85;
    }

    return writeWav(path.join(outDir, BOMBER_SQUADRON_CLIP.filename), out, 0.85);
  },
};
