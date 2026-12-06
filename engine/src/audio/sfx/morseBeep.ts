import type { ProceduralSfxModule } from './types';

export const MORSE_BEEP_SFX: ProceduralSfxModule = {
  kind: 'morse_beep',
  title: 'CW Telegraph Morse Code Transmission',
  category: 'communications',
  description:
    'Classic wireless telegraph CW carrier pips (dot-dash-dot pattern) layered with subtle mechanical key relay clicks.',
  themes: ['telegram', 'ww1', 'ww2', 'espionage', 'communications', 'war_room'],
  defaultFreqHz: 780,
  defaultDurationSec: 0.44,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.18, duration);
    const toneFreq = Math.max(440, Math.min(1400, freq));

    // Dot - Dash - Dot rhythmic telegraph pattern scaled to duration
    const unit = dur / 7;
    const pattern: Array<{ offset: number; len: number }> = [
      { offset: 0, len: unit * 0.9 },
      { offset: unit * 1.6, len: unit * 2.5 },
      { offset: unit * 4.8, len: unit * 1.1 },
    ];

    for (const pip of pattern) {
      const t = now + pip.offset;
      helpers.synthesizeToneNote(
        ctx,
        toneFreq,
        Math.max(0.04, pip.len),
        'sine',
        0,
        0.2,
        t
      );
      // Subtle telegraph key click
      helpers.scheduleFilteredNoise(ctx, {
        duration: 0.018,
        startTime: t,
        filterType: 'bandpass',
        startFreq: 2400,
        q: 2.2,
        peakGain: 0.08,
        attackSec: 0.002,
      });
    }
  },
};
