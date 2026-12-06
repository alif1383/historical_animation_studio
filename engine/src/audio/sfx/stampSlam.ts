import type { ProceduralSfxModule } from './types';

export const STAMP_SLAM_SFX: ProceduralSfxModule = {
  kind: 'stamp_slam',
  title: 'Heavy Rubber Stamp Slam & Desk Thud',
  category: 'impact',
  description:
    'Punchy sub-bass desk thud paired with a crisp bandpass-filtered ink-pad slap for "WAR!" stamps, treaties, and red banners.',
  themes: ['stamp', 'declaration', 'war', 'treaty', 'headline', 'shorts'],
  defaultFreqHz: 110,
  defaultDurationSec: 0.34,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.14, duration);
    const base = Math.max(70, Math.min(240, freq));

    // Heavy rubber-stamp impact pitch drop
    helpers.schedulePitchBlip(
      ctx,
      'triangle',
      base * 1.65,
      36,
      Math.min(0.18, dur * 0.65),
      0.38,
      now
    );

    // Secondary sub-desk resonance
    helpers.schedulePitchBlip(
      ctx,
      'sine',
      base * 0.95,
      32,
      Math.min(0.24, dur * 0.8),
      0.28,
      now + 0.005
    );

    // Crisp transient paper/wood slap
    helpers.scheduleFilteredNoise(ctx, {
      duration: Math.min(0.09, dur * 0.35),
      startTime: now,
      filterType: 'bandpass',
      startFreq: 1650,
      endFreq: 420,
      q: 1.4,
      peakGain: 0.3,
      attackSec: 0.004,
      envelope: (i, count) => Math.pow(1 - i / count, 2.2),
    });
  },
};
