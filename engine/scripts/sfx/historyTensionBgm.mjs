import path from 'node:path';
import {
  NOTE_FREQS,
  SAMPLE_RATE,
  addBrassHorn,
  addMilitarySnare,
  addStringPad,
  addSubPulse,
  addTickPulse,
  addTimpaniHit,
  resetSeed,
  writeWav,
} from './shared.mjs';

export const HISTORY_TENSION_BGM_CLIP = {
  id: 'history-tension-bgm',
  filename: 'history-tension-bgm.wav',
  durationSec: 24.0,
  title: 'Documentary Tension Pulse & Diplomatic Crisis Score',
  synthesize(outDir) {
    resetSeed(0x1917a101);
    const durSec = 24.0;
    const out = new Float64Array(Math.floor(SAMPLE_RATE * durSec));

    // 120 BPM (0.5s per beat) documentary suspense pulse
    const beat = 0.5;
    const totalBeats = Math.floor(durSec / beat);
    const progression = [
      NOTE_FREQS.D2,
      NOTE_FREQS.D2,
      NOTE_FREQS.Bb2 / 2,
      NOTE_FREQS.A2 / 2,
    ];

    for (let b = 0; b < totalBeats; b++) {
      const t = b * beat;
      const bar = Math.floor(b / 4);
      const bassFreq = progression[bar % progression.length];

      // Clockwork documentary ticks on eighth-notes
      addTickPulse(out, t, 0.085);
      addTickPulse(out, t + beat * 0.5, 0.055);

      // Sub-bass heartbeat on beats 1 and 3
      if (b % 2 === 0) {
        addSubPulse(out, t, bassFreq, 0.42, 0.24);
      }

      // Build military snare & timpani tension after 8s
      if (t >= 8.0 && t < 22.8) {
        if (b % 4 === 0) {
          addTimpaniHit(out, t, bassFreq * 1.0, 0.2);
        }
        if (b % 2 === 1) {
          addMilitarySnare(out, t, 0.11, t >= 16.0 ? 1.2 : 0.85);
        }
        if (t >= 16.0 && b % 4 === 3) {
          addMilitarySnare(out, t + beat * 0.5, 0.09, 0.8);
        }
      }
    }

    // Minor-key rising string pads
    const padChords = [
      { start: 0.0, dur: 4.0, freqs: [NOTE_FREQS.D3, NOTE_FREQS.A3] },
      { start: 4.0, dur: 4.0, freqs: [NOTE_FREQS.D3, NOTE_FREQS.F3, NOTE_FREQS.A3] },
      { start: 8.0, dur: 4.0, freqs: [NOTE_FREQS.Bb2, NOTE_FREQS.F3, NOTE_FREQS.D4] },
      { start: 12.0, dur: 4.0, freqs: [NOTE_FREQS.A2, NOTE_FREQS.E3, NOTE_FREQS.Cs4] },
      { start: 16.0, dur: 4.0, freqs: [NOTE_FREQS.D3, NOTE_FREQS.F3, NOTE_FREQS.A3, NOTE_FREQS.D4] },
      { start: 20.0, dur: 3.6, freqs: [NOTE_FREQS.D3, NOTE_FREQS.A3, NOTE_FREQS.E4] },
    ];
    for (const c of padChords) {
      for (const f of c.freqs) {
        addStringPad(out, c.start, f, c.dur, 0.075);
      }
    }

    // Climactic brass stabs at 16s and 20s
    addBrassHorn(out, 16.0, NOTE_FREQS.D3, 1.5, 0.13);
    addBrassHorn(out, 16.0, NOTE_FREQS.A3, 1.5, 0.11);
    addBrassHorn(out, 20.0, NOTE_FREQS.D4, 2.2, 0.14);

    // Clean fade-out in final 0.5s
    const fadeSamples = Math.floor(0.5 * SAMPLE_RATE);
    for (let i = 0; i < fadeSamples; i++) {
      const idx = out.length - fadeSamples + i;
      if (idx >= 0) {
        out[idx] *= 1 - i / fadeSamples;
      }
    }

    return writeWav(path.join(outDir, HISTORY_TENSION_BGM_CLIP.filename), out, 0.85);
  },
};
