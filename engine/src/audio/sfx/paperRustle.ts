import type { ProceduralSfxModule } from './types';

export const PAPER_RUSTLE_SFX: ProceduralSfxModule = {
  kind: 'paper_rustle',
  title: 'Telegram Dispatch & Paper Unfold Rustle',
  category: 'foley',
  description:
    'Twin crisp high-bandpass paper friction sweeps emulating opening a wax-sealed envelope or turning an archival dossier.',
  themes: ['telegram', 'treaty', 'dossier', 'envelope', 'war_room', 'foley'],
  defaultFreqHz: 1600,
  defaultDurationSec: 0.32,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.12, duration);
    const center = Math.max(900, Math.min(3400, freq));

    helpers.scheduleFilteredNoise(ctx, {
      duration: dur * 0.55,
      startTime: now,
      filterType: 'bandpass',
      startFreq: center * 0.85,
      peakFreq: { freq: center * 1.4, atRatio: 0.5 },
      endFreq: center * 0.9,
      q: 1.6,
      peakGain: 0.18,
      attackSec: dur * 0.12,
      envelope: (i, count) => Math.sin((i / count) * Math.PI),
    });

    helpers.scheduleFilteredNoise(ctx, {
      duration: dur * 0.55,
      startTime: now + dur * 0.42,
      filterType: 'bandpass',
      startFreq: center * 1.05,
      endFreq: center * 1.55,
      q: 1.9,
      peakGain: 0.15,
      attackSec: dur * 0.1,
      envelope: (i, count) => Math.sin((i / count) * Math.PI),
    });
  },
};
