import path from 'node:path';
import { SAMPLE_RATE, resetSeed, whiteNoise, writeWav } from './shared.mjs';

export const ARTILLERY_IMPACT_CLIP = {
  id: 'artillery-impact',
  filename: 'artillery-impact.wav',
  durationSec: 1.8,
  title: 'Incoming Shell Whistle & Artillery Shockwave',
  synthesize(outDir) {
    resetSeed(0x1916e505);
    const durSec = 1.8;
    const out = new Float64Array(Math.floor(SAMPLE_RATE * durSec));

    const impactSec = 0.42;
    let whistlePhase = 0;
    let boomPhase = 0;
    let lp = 0;

    for (let i = 0; i < out.length; i++) {
      const t = i / SAMPLE_RATE;

      if (t < impactSec) {
        const frac = t / impactSec;
        const wf = 1450 - 920 * frac;
        whistlePhase += (2 * Math.PI * wf) / SAMPLE_RATE;
        out[i] += Math.sin(whistlePhase) * Math.pow(frac, 1.4) * 0.22;
      } else {
        const dt = t - impactSec;
        const boomFreq = 115 * Math.exp(-dt * 7.5) + 32;
        boomPhase += (2 * Math.PI * boomFreq) / SAMPLE_RATE;
        const sub = Math.sin(boomPhase) * Math.exp(-dt * 3.8) * 0.65;

        const crack = whiteNoise() * Math.exp(-dt * 28) * 0.55;
        lp = lp * 0.94 + whiteNoise() * 0.06;
        const rumble = lp * Math.exp(-dt * 2.1) * 1.4;

        out[i] += sub + crack + rumble;
      }
    }

    return writeWav(path.join(outDir, ARTILLERY_IMPACT_CLIP.filename), out, 0.88);
  },
};
