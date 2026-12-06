import type { ProceduralSfxModule } from './types';

export const TYPEWRITER_TICK_SFX: ProceduralSfxModule = {
  kind: 'typewriter_tick',
  title: 'Archival Typewriter Keystrike Clatter',
  category: 'communications',
  description:
    'Rapid burst of mechanical typewriter key strikes and crisp metallic carriage ticks for date stamps and intelligence readouts.',
  themes: ['date_stamp', 'archive', 'telegram', 'typewriter', 'newsroom'],
  defaultFreqHz: 1450,
  defaultDurationSec: 0.28,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.08, duration);
    const base = Math.max(800, Math.min(2800, freq));
    const taps = Math.max(2, Math.min(5, Math.round(dur / 0.065)));

    for (let i = 0; i < taps; i++) {
      const t = now + i * (dur / taps);
      helpers.scheduleFilteredNoise(ctx, {
        duration: 0.025,
        startTime: t,
        filterType: 'bandpass',
        startFreq: base + (i % 3) * 280,
        q: 2.8,
        peakGain: 0.2,
        attackSec: 0.002,
        envelope: (k, count) => Math.pow(1 - k / count, 2.8),
      });
      helpers.schedulePitchBlip(
        ctx,
        'square',
        base * 0.9,
        base * 0.4,
        0.025,
        0.07,
        t
      );
    }
  },
};
