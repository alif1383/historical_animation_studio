import type { ProceduralSfxModule } from './types';

export const VICTORY_BRASS_SFX: ProceduralSfxModule = {
  kind: 'victory_brass',
  title: 'Heroic Historical Brass Fanfare',
  category: 'musical_cue',
  description:
    'Warm brass horn triad swell stepping from root through fifth to octave for breakthroughs, treaties, and victory endings.',
  themes: ['victory', 'fanfare', 'treaty', 'heroic', 'finale', 'documentary'],
  defaultFreqHz: 293.66,
  defaultDurationSec: 0.9,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.3, duration);
    const base = Math.max(160, Math.min(520, freq));

    const notes: Array<{ ratio: number; offset: number; gain: number }> = [
      { ratio: 1.0, offset: 0, gain: 0.17 },
      { ratio: 1.25, offset: dur * 0.14, gain: 0.15 },
      { ratio: 1.5, offset: dur * 0.28, gain: 0.19 },
    ];

    for (const note of notes) {
      const remaining = Math.max(0.18, dur - note.offset);
      helpers.scheduleBrassTone(
        ctx,
        base * note.ratio,
        remaining,
        note.gain,
        now + note.offset
      );
    }
  },
};
