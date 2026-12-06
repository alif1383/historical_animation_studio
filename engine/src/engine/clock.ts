import { TOKENS } from '../theme/tokens';
import type { EasingKind } from './schema';
import { clamp01, round2 } from './svgUtils';

/**
 * Snapshot of the smooth 30 FPS playback clock plus stepped 8 FPS mouth index.
 */
export interface ClockState {
  /** Clamped continuous input time in seconds */
  rawTimeSec: number;
  /** Time quantized to the active frame grid (multiples of 1/fps) */
  quantizedTimeSec: number;
  /** Zero-based frame index at `fps` (default 30 FPS) */
  frameIndex: number;
  /** Active evaluation frame rate (defaults to TOKENS.timing.fps = 30) */
  fps: number;
  /** Stepped 8 FPS mouth-animation frame index for snappy OverSimplified lip-sync */
  mouthFrameIndex: number;
  /** Normalized [0..1) phase within the current 1-second cycle */
  stepPhase: number;
}

/**
 * Evaluates the smooth 30 FPS clock and stepped 8 FPS mouth-animation index at `timeSec`.
 */
export function evaluateClock(
  timeSec: number,
  fps: number = TOKENS.timing.fps,
  durationSec?: number
): ClockState {
  const safeFps = fps > 0 ? fps : TOKENS.timing.fps;
  const maxTime =
    durationSec !== undefined && durationSec > 0 ? durationSec : Infinity;
  const rawTimeSec = Math.max(
    0,
    Math.min(Number.isFinite(timeSec) ? timeSec : 0, maxTime)
  );

  const frameIndex = Math.floor(rawTimeSec * safeFps + 1e-9);
  const quantizedTimeSec = Math.round((frameIndex / safeFps) * 10000) / 10000;
  const mouthFrameIndex = Math.floor(
    rawTimeSec * TOKENS.timing.mouthFps + 1e-9
  );
  const stepPhase = round2((frameIndex % safeFps) / safeFps);

  return {
    rawTimeSec: round2(rawTimeSec),
    quantizedTimeSec,
    frameIndex,
    fps: safeFps,
    mouthFrameIndex,
    stepPhase,
  };
}

/**
 * Applies a named easing curve to a normalized [0..1] progress value.
 */
export function applyEasing(t: number, easing: EasingKind = 'linear'): number {
  const c = clamp01(t);
  switch (easing) {
    case 'linear':
      return c;
    case 'easeOutCubic':
      return 1 - Math.pow(1 - c, 3);
    case 'easeInOutCubic':
      return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
    case 'easeOutBack': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
    }
  }
}

/**
 * Smooth periodic sine oscillation in [-amplitude, +amplitude].
 */
export function oscillate(
  timeSec: number,
  periodSec: number,
  amplitude: number,
  phaseOffsetSec = 0
): number {
  const safePeriod = Math.max(0.01, periodSec);
  const angle = ((timeSec + phaseOffsetSec) / safePeriod) * Math.PI * 2;
  return round2(Math.sin(angle) * amplitude);
}

/**
 * Periodic blink trigger for 2D vector character eyes at `fps`.
 */
export function isBlinkFrame(
  frameIndex: number,
  fps: number = TOKENS.timing.fps,
  intervalSec = 3.2,
  blinkDurationSec = 0.12,
  offsetFrames = 0
): boolean {
  const safeFps = Math.max(1, fps);
  const intervalFrames = Math.max(4, Math.round(intervalSec * safeFps));
  const blinkFrames = Math.max(1, Math.round(blinkDurationSec * safeFps));
  const pos =
    (((frameIndex + offsetFrames) % intervalFrames) + intervalFrames) %
    intervalFrames;
  return pos >= intervalFrames - blinkFrames;
}

/**
 * Normalized looping progress [0..1) over `periodSec`.
 */
export function loopProgress(
  timeSec: number,
  periodSec: number,
  offsetSec = 0
): number {
  const safePeriod = Math.max(0.01, periodSec);
  const mod = (((timeSec + offsetSec) % safePeriod) + safePeriod) % safePeriod;
  return clamp01(round2(mod / safePeriod));
}
