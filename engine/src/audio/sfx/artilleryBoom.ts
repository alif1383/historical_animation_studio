import type { ProceduralSfxModule } from './types';

export const ARTILLERY_BOOM_SFX: ProceduralSfxModule = {
  kind: 'artillery_boom',
  title: 'Artillery Shell Detonation & Shockwave',
  category: 'combat',
  description:
    'Sharp high-pressure shell crack followed by a deep sub-bass concussive shockwave and lowpass battlefield rumble.',
  themes: ['combat', 'explosion', 'ww1', 'ww2', 'artillery', 'battle'],
  defaultFreqHz: 90,
  defaultDurationSec: 0.85,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.25, duration);
    const base = Math.max(55, Math.min(180, freq));

    // Initial detonation crack
    helpers.scheduleFilteredNoise(ctx, {
      duration: Math.min(0.08, dur * 0.18),
      startTime: now,
      filterType: 'bandpass',
      startFreq: 1950,
      endFreq: 480,
      q: 1.0,
      peakGain: 0.34,
      attackSec: 0.004,
      envelope: (i, count) => Math.pow(1 - i / count, 2.4),
    });

    // Sub-bass shockwave thump
    helpers.schedulePitchBlip(
      ctx,
      'sine',
      base * 1.35,
      30,
      Math.min(0.45, dur * 0.6),
      0.38,
      now
    );

    // Rolling battlefield rumble tail
    helpers.scheduleFilteredNoise(ctx, {
      duration: dur,
      startTime: now + 0.015,
      filterType: 'lowpass',
      startFreq: 420,
      endFreq: 75,
      q: 0.8,
      peakGain: 0.28,
      attackSec: 0.015,
      envelope: (i, count) => Math.pow(1 - i / count, 1.5),
    });
  },
};
