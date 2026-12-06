import type { ProceduralSfxModule } from './types';

export const TENSION_PULSE_SFX: ProceduralSfxModule = {
  kind: 'tension_pulse',
  title: 'Documentary Suspense Bass & String Pulse',
  category: 'musical_cue',
  description:
    'Deep brooding low-string/synth swell with a tense fifth overtone for diplomatic crises, secret plots, and countdown beats.',
  themes: ['suspense', 'geopolitics', 'espionage', 'cold_war', 'crisis', 'documentary'],
  defaultFreqHz: 110,
  defaultDurationSec: 0.9,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.25, duration);
    const base = Math.max(65, Math.min(220, freq));

    // Deep fundamental pulse
    helpers.synthesizeToneNote(
      ctx,
      base,
      dur,
      'triangle',
      0.5,
      0.24,
      now
    );

    // Tense fifth + minor-second upper shimmer
    helpers.synthesizeToneNote(
      ctx,
      base * 1.5,
      dur * 0.88,
      'sine',
      0,
      0.11,
      now + 0.03
    );

    helpers.scheduleFilteredNoise(ctx, {
      duration: dur * 0.85,
      startTime: now,
      filterType: 'lowpass',
      startFreq: base * 2.2,
      peakFreq: { freq: base * 4.0, atRatio: 0.45 },
      endFreq: base * 1.8,
      q: 1.5,
      peakGain: 0.08,
      attackSec: dur * 0.25,
      envelope: (i, count) => Math.sin((i / count) * Math.PI),
    });
  },
};
