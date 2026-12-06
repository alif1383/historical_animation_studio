import type { ProceduralSfxModule } from './types';

export const PLANE_PROPELLER_SFX: ProceduralSfxModule = {
  kind: 'plane_propeller',
  title: 'Propeller Bomber Engine Drone & Propwash',
  category: 'aviation',
  description:
    'Pulsed twin-engine radial propeller drone with sweeping lowpass propwash airframe rumble for aerial supply and bombing runs.',
  themes: ['aviation', 'ww2', 'airlift', 'bomber', 'flight_path'],
  defaultFreqHz: 115,
  defaultDurationSec: 0.95,
  synthesize(ctx, freq, duration, startTime, helpers) {
    const now = startTime;
    const dur = Math.max(0.25, duration);
    const base = Math.max(65, Math.min(220, freq));

    // Radial engine sawtooth rumble through sweeping lowpass
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base * 0.92, now);
    osc.frequency.linearRampToValueAtTime(base * 1.08, now + dur * 0.45);
    osc.frequency.linearRampToValueAtTime(base * 0.86, now + dur);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(base * 3.0, now);
    filter.frequency.linearRampToValueAtTime(base * 4.5, now + dur * 0.45);
    filter.frequency.linearRampToValueAtTime(base * 2.4, now + dur);
    filter.Q.setValueAtTime(1.6, now);

    const gain = ctx.createGain();
    const scaledPeak = Math.max(0.0002, 0.16 * helpers.masterVolume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaledPeak, now + Math.min(0.12, dur * 0.25));
    gain.gain.setValueAtTime(scaledPeak * 0.85, now + dur * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    helpers.connectOutput(ctx, gain);
    osc.start(now);
    osc.stop(now + dur + 0.02);

    // Pulsed propeller blade-chop noise
    helpers.scheduleFilteredNoise(ctx, {
      duration: dur,
      startTime: now,
      filterType: 'bandpass',
      startFreq: base * 1.9,
      peakFreq: { freq: base * 3.1, atRatio: 0.45 },
      endFreq: base * 1.6,
      q: 1.2,
      peakGain: 0.22,
      attackSec: Math.min(0.14, dur * 0.25),
      envelope: (i, count, sr) => {
        const t = i / sr;
        const chop = 0.62 + 0.38 * Math.sin(2 * Math.PI * 16 * t);
        const swell = Math.sin((i / count) * Math.PI);
        return chop * swell;
      },
    });
  },
};
