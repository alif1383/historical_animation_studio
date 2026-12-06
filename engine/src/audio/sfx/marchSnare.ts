import type { ProceduralSfxModule } from './types';

export const MARCH_SNARE_SFX: ProceduralSfxModule = {
  kind: 'march_snare',
  title: 'Infantry March Snare & Bass Cadence',
  category: 'military',
  description:
    'Crisp four-beat military field-drum cadence pairing tight snare wire snaps with a resonant parade bass drum thump.',
  themes: ['march', 'infantry', 'parade', 'ww1', 'ww2', 'army'],
  defaultFreqHz: 190,
  defaultDurationSec: 0.62,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.24, duration);
    const base = Math.max(120, Math.min(340, freq));
    const beats = [0, dur * 0.28, dur * 0.56, dur * 0.74];

    for (let i = 0; i < beats.length; i++) {
      const t = now + beats[i];
      const accent = i === 0 || i === 2 ? 1.0 : 0.72;

      helpers.scheduleFilteredNoise(ctx, {
        duration: 0.07,
        startTime: t,
        filterType: 'bandpass',
        startFreq: 2100,
        endFreq: 1300,
        q: 1.7,
        peakGain: 0.24 * accent,
        attackSec: 0.004,
        envelope: (k, count) => Math.pow(1 - k / count, 2.1),
      });

      if (i === 0 || i === 2) {
        helpers.schedulePitchBlip(
          ctx,
          'sine',
          base * 0.7,
          48,
          0.11,
          0.26 * accent,
          t
        );
      }
    }
  },
};
