import type { ProceduralSfxModule } from './types';

export const WHOOSH_SFX: ProceduralSfxModule = {
  kind: 'whoosh',
  title: 'Map Transition & Arrow Sweep Whoosh',
  category: 'transition',
  description:
    'Crisp bandpass-filtered air sweep swelling through the center and tapering cleanly for map pans, arrow draws, and scene cuts.',
  themes: ['shorts', 'map', 'transition', 'arrow', 'documentary'],
  defaultFreqHz: 520,
  defaultDurationSec: 0.36,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const dur = Math.max(0.12, duration);
    const center = Math.max(220, Math.min(1800, freq));
    helpers.scheduleFilteredNoise(ctx, {
      duration: dur,
      startTime,
      filterType: 'bandpass',
      startFreq: center * 0.45,
      peakFreq: { freq: center * 2.2, atRatio: 0.38 },
      endFreq: center * 0.55,
      q: 1.5,
      peakGain: 0.24,
      attackSec: dur * 0.28,
      envelope: (i, count) => Math.sin((i / count) * Math.PI),
    });
  },
};
