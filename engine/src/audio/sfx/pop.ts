import type { ProceduralSfxModule } from './types';

export const POP_SFX: ProceduralSfxModule = {
  kind: 'pop',
  title: 'Crisp Callout & Speech Bubble Pop',
  category: 'foley',
  description:
    'Snappy upward-chirp bubble pop with a brief bright air click for city pins, speech bubbles, and stat callouts.',
  themes: ['callout', 'ui', 'bubble', 'map_pin', 'infographic', 'shorts'],
  defaultFreqHz: 480,
  defaultDurationSec: 0.16,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.06, Math.min(0.28, duration));
    const base = Math.max(220, Math.min(1200, freq));

    helpers.schedulePitchBlip(
      ctx,
      'sine',
      base * 0.55,
      base * 1.85,
      dur * 0.72,
      0.28,
      now
    );

    helpers.scheduleFilteredNoise(ctx, {
      duration: Math.min(0.04, dur * 0.35),
      startTime: now,
      filterType: 'highpass',
      startFreq: 1800,
      q: 1.1,
      peakGain: 0.12,
      attackSec: 0.003,
      envelope: (i, count) => Math.pow(1 - i / count, 2.5),
    });
  },
};
