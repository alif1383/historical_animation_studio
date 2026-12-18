import { TOKENS } from '../theme/tokens';

export const MIN_PLAYBACK_SPEED = 0.5;
export const MAX_PLAYBACK_SPEED = 2.0;

/**
 * Normalizes a requested export playback speed into a safe `[0.5, 2.0]` range,
 * falling back to `TOKENS.timing.defaultExportSpeed` (`1.25`) when omitted or invalid.
 */
export function normalizePlaybackSpeed(
  speed: number | undefined,
  fallback: number = TOKENS.timing.defaultExportSpeed
): number {
  const safeFallback =
    Number.isFinite(fallback) && fallback > 0
      ? Math.max(MIN_PLAYBACK_SPEED, Math.min(MAX_PLAYBACK_SPEED, fallback))
      : TOKENS.timing.defaultExportSpeed;
  if (typeof speed !== 'number' || !Number.isFinite(speed) || speed <= 0) {
    return safeFallback;
  }
  const clamped = Math.max(MIN_PLAYBACK_SPEED, Math.min(MAX_PLAYBACK_SPEED, speed));
  return Math.round(clamped * 1000) / 1000;
}

/**
 * Pitch-preserving WSOLA (Waveform Similarity Overlap-Add) time-stretcher for multi-channel PCM.
 * Speeds up (`speed > 1`, e.g., `1.25x`) or slows down (`speed < 1`) voiceovers and BGM
 * while preserving original vocal pitch and stereo phase alignment.
 */
export function timeStretchPcm(
  channels: readonly Float32Array[],
  sampleRate: number,
  speed: number
): Float32Array[] {
  if (channels.length === 0) return [];
  const inLen = channels[0].length;
  if (inLen === 0) return channels.map(() => new Float32Array(0));

  const rate = normalizePlaybackSpeed(speed, 1.0);
  if (Math.abs(rate - 1.0) < 1e-4) {
    return channels.map((ch) => ch.slice());
  }

  const outLen = Math.max(1, Math.round(inLen / rate));
  const numCh = channels.length;

  // Window ~40ms (even length for exact 50% Hann overlap) & ±15ms pitch-period search tolerance
  const rawWin = Math.max(256, Math.round(sampleRate * 0.04));
  const winSize = Math.min(inLen, rawWin & ~1);
  if (winSize < 64 || inLen <= winSize + 8) {
    // Ultra-short clip fallback: linear resample
    return channels.map((ch) => {
      const out = new Float32Array(outLen);
      for (let i = 0; i < outLen; i++) {
        const pos = Math.min(inLen - 1, i * rate);
        const lo = Math.floor(pos);
        const hi = Math.min(inLen - 1, lo + 1);
        const frac = pos - lo;
        out[i] = ch[lo] * (1 - frac) + ch[hi] * frac;
      }
      return out;
    });
  }

  const hopSyn = winSize >> 1;
  const searchRadius = Math.max(16, Math.min(hopSyn, Math.round(sampleRate * 0.015)));
  const corrLen = hopSyn;

  // Periodic Hann window (exact COLA unity sum at 50% overlap)
  const hann = new Float32Array(winSize);
  for (let i = 0; i < winSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / winSize));
  }

  // Mono mixdown reference keeps L/R stereo channels phase-locked
  const mono = new Float32Array(inLen);
  if (numCh === 1) {
    mono.set(channels[0]);
  } else {
    const invCh = 1 / numCh;
    for (let c = 0; c < numCh; c++) {
      const ch = channels[c];
      for (let i = 0; i < inLen; i++) {
        mono[i] += ch[i] * invCh;
      }
    }
  }

  const outputs = Array.from({ length: numCh }, () => new Float32Array(outLen));
  const weightSum = new Float32Array(outLen);
  const maxStart = inLen - winSize;

  const findBestOffset = (nominalPos: number, naturalPos: number): number => {
    const minPos = Math.max(0, nominalPos - searchRadius);
    const maxPos = Math.min(maxStart, nominalPos + searchRadius);
    if (minPos >= maxPos || naturalPos < 0 || naturalPos + corrLen > inLen) {
      return Math.max(0, Math.min(maxStart, nominalPos));
    }

    const scoreAt = (candPos: number, stride: number): number => {
      let dot = 0;
      let normA = 1e-9;
      let normB = 1e-9;
      for (let i = 0; i < corrLen; i += stride) {
        const a = mono[naturalPos + i];
        const b = mono[candPos + i];
        dot += a * b;
        normA += a * a;
        normB += b * b;
      }
      return dot / Math.sqrt(normA * normB);
    };

    // Coarse search (step 4, strided correlation) followed by fine sample-level refinement
    const coarseStep = 4;
    let bestCoarse = Math.max(minPos, Math.min(maxPos, nominalPos));
    let bestScore = -Infinity;
    for (let pos = minPos; pos <= maxPos; pos += coarseStep) {
      const s = scoreAt(pos, 2);
      if (s > bestScore) {
        bestScore = s;
        bestCoarse = pos;
      }
    }

    const fineMin = Math.max(minPos, bestCoarse - coarseStep);
    const fineMax = Math.min(maxPos, bestCoarse + coarseStep);
    let bestPos = bestCoarse;
    bestScore = -Infinity;
    for (let pos = fineMin; pos <= fineMax; pos++) {
      const s = scoreAt(pos, 1);
      if (s > bestScore) {
        bestScore = s;
        bestPos = pos;
      }
    }
    return bestPos;
  };

  let prevSelectedPos = 0;
  let frameIndex = 0;

  for (let outPos = 0; outPos < outLen; outPos += hopSyn, frameIndex++) {
    const nominalPos = Math.min(maxStart, Math.round(outPos * rate));
    const chosenPos =
      frameIndex === 0
        ? 0
        : findBestOffset(nominalPos, Math.min(maxStart, prevSelectedPos + hopSyn));
    prevSelectedPos = chosenPos;

    const copyLen = Math.min(winSize, outLen - outPos, inLen - chosenPos);
    for (let i = 0; i < copyLen; i++) {
      // Avoid artificial fade-in on frame 0's leading half
      const w = frameIndex === 0 && i < hopSyn ? 1.0 : hann[i];
      weightSum[outPos + i] += w;
      for (let c = 0; c < numCh; c++) {
        outputs[c][outPos + i] += channels[c][chosenPos + i] * w;
      }
    }
  }

  for (let i = 0; i < outLen; i++) {
    const w = weightSum[i];
    if (w > 1e-6) {
      const invW = 1 / w;
      for (let c = 0; c < numCh; c++) {
        const sample = outputs[c][i] * invW;
        outputs[c][i] = sample > 1 ? 1 : sample < -1 ? -1 : sample;
      }
    }
  }

  return outputs;
}
