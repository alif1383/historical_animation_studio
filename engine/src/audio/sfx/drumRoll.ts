import type { ProceduralSfxModule } from './types';

export const DRUM_ROLL_SFX: ProceduralSfxModule = {
  kind: 'drum_roll',
  title: 'Military Snare Drum Roll Crescendo',
  category: 'military',
  description:
    'Accelerating snare drum roll swelling to an accented final hit to build suspense before a map reveal or declaration.',
  themes: ['military', 'suspense', 'reveal', 'war', 'parade', 'shorts'],
  defaultFreqHz: 220,
  defaultDurationSec: 0.72,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.24, duration);
    const base = Math.max(140, Math.min(400, freq));
    const hits = Math.max(6, Math.min(18, Math.round(dur * 18)));

    let tOffset = 0;
    const stepBase = (dur * 0.85) / hits;
    for (let i = 0; i < hits; i++) {
      const progress = i / Math.max(1, hits - 1);
      const hitGain = 0.09 + 0.16 * progress;
      const hitTime = now + tOffset;
      helpers.scheduleFilteredNoise(ctx, {
        duration: 0.045,
        startTime: hitTime,
        filterType: 'bandpass',
        startFreq: 1750 + (i % 2) * 320,
        q: 1.9,
        peakGain: hitGain,
        attackSec: 0.004,
        envelope: (k, count) => Math.pow(1 - k / count, 2.2),
      });
      if (i % 3 === 0 || i === hits - 1) {
        helpers.schedulePitchBlip(
          ctx,
          'triangle',
          base,
          base * 0.55,
          0.06,
          hitGain * 0.75,
          hitTime
        );
      }
      tOffset += stepBase * (1.2 - 0.45 * progress);
    }
  },
};
