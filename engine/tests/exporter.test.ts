import { describe, expect, it } from 'vitest';
import {
  normalizePlaybackSpeed,
  timeStretchPcm,
} from '../src/audio/timeStretch';
import { TOKENS } from '../src/theme/tokens';
import {
  VIDEO_RESOLUTION_PRESETS,
  buildVideoFilename,
  patchMp4Duration,
  prepareSvgForExportCanvas,
} from '../src/engine/videoExporter';
import { parseStudioUrlParams } from '../src/ui/app';

function buildMinimalMoovBoxBuffer(initialDuration: number, timescale = 1000): Uint8Array {
  // Build: [moov [mvhd(v0)] [trak [tkhd(v0)] [mdia [mdhd(v0)]]] [mvex [mehd(v0)]]]
  const mvhd = new Uint8Array(108);
  const mvhdView = new DataView(mvhd.buffer);
  mvhdView.setUint32(0, mvhd.length, false);
  mvhd.set([0x6d, 0x76, 0x68, 0x64], 4); // 'mvhd'
  mvhdView.setUint32(8 + 12, timescale, false);
  mvhdView.setUint32(8 + 16, initialDuration, false);

  const tkhd = new Uint8Array(92);
  const tkhdView = new DataView(tkhd.buffer);
  tkhdView.setUint32(0, tkhd.length, false);
  tkhd.set([0x74, 0x6b, 0x68, 0x64], 4); // 'tkhd'
  tkhdView.setUint32(8 + 20, initialDuration, false);

  const mdhd = new Uint8Array(32);
  const mdhdView = new DataView(mdhd.buffer);
  mdhdView.setUint32(0, mdhd.length, false);
  mdhd.set([0x6d, 0x64, 0x68, 0x64], 4); // 'mdhd'
  mdhdView.setUint32(8 + 12, timescale, false);
  mdhdView.setUint32(8 + 16, initialDuration, false);

  const mdia = new Uint8Array(8 + mdhd.length);
  new DataView(mdia.buffer).setUint32(0, mdia.length, false);
  mdia.set([0x6d, 0x64, 0x69, 0x61], 4);
  mdia.set(mdhd, 8);

  const trak = new Uint8Array(8 + tkhd.length + mdia.length);
  new DataView(trak.buffer).setUint32(0, trak.length, false);
  trak.set([0x74, 0x72, 0x61, 0x6b], 4);
  trak.set(tkhd, 8);
  trak.set(mdia, 8 + tkhd.length);

  const mehd = new Uint8Array(16);
  const mehdView = new DataView(mehd.buffer);
  mehdView.setUint32(0, mehd.length, false);
  mehd.set([0x6d, 0x65, 0x68, 0x64], 4); // 'mehd'
  mehdView.setUint32(8 + 4, initialDuration, false);

  const mvex = new Uint8Array(8 + mehd.length);
  new DataView(mvex.buffer).setUint32(0, mvex.length, false);
  mvex.set([0x6d, 0x76, 0x65, 0x78], 4);
  mvex.set(mehd, 8);

  const moov = new Uint8Array(8 + mvhd.length + trak.length + mvex.length);
  new DataView(moov.buffer).setUint32(0, moov.length, false);
  moov.set([0x6d, 0x6f, 0x6f, 0x76], 4);
  moov.set(mvhd, 8);
  moov.set(trak, 8 + mvhd.length);
  moov.set(mvex, 8 + mvhd.length + trak.length);

  return moov;
}

describe('Video Exporter Presets, MP4 Duration Patcher & Studio URL Params', () => {
  it('defines 9:16 vertical default presets (1080x1920, 720x1280) and 16:9 landscape presets', () => {
    expect(VIDEO_RESOLUTION_PRESETS['1080p'].width).toBe(1080);
    expect(VIDEO_RESOLUTION_PRESETS['1080p'].height).toBe(1920);
    expect(VIDEO_RESOLUTION_PRESETS['1080p'].aspectLabel).toBe('9:16');

    expect(VIDEO_RESOLUTION_PRESETS['720p'].width).toBe(720);
    expect(VIDEO_RESOLUTION_PRESETS['720p'].height).toBe(1280);
    expect(VIDEO_RESOLUTION_PRESETS['720p'].aspectLabel).toBe('9:16');

    expect(VIDEO_RESOLUTION_PRESETS['1080p-landscape'].width).toBe(1920);
    expect(VIDEO_RESOLUTION_PRESETS['1080p-landscape'].height).toBe(1080);
    expect(VIDEO_RESOLUTION_PRESETS['1080p-landscape'].aspectLabel).toBe('16:9');

    expect(VIDEO_RESOLUTION_PRESETS['720p-landscape'].width).toBe(1280);
    expect(VIDEO_RESOLUTION_PRESETS['720p-landscape'].height).toBe(720);
    expect(VIDEO_RESOLUTION_PRESETS['720p-landscape'].aspectLabel).toBe('16:9');
  });

  it('builds descriptive export filenames and prepares SVG dimensions for canvas export', () => {
    expect(buildVideoFilename('zimmermann-telegram', null, '1080p')).toBe(
      'history-zimmermann-telegram-1080p-9x16.mp4'
    );
    expect(buildVideoFilename('warsaw-airlift-1944', 'act-3-airlift', '720p-landscape')).toBe(
      'history-warsaw-airlift-1944-act-3-airlift-720p-landscape-16x9.mp4'
    );

    const sized = prepareSvgForExportCanvas(
      '<svg width="540" height="960" viewBox="0 0 540 960"></svg>',
      720,
      1280
    );
    expect(sized).toContain('width="720"');
    expect(sized).toContain('height="1280" preserveAspectRatio="xMidYMid meet"');
  });

  it('patches mvhd, tkhd, mdhd, and mehd durations in ISO BMFF MP4 buffers', () => {
    const raw = buildMinimalMoovBoxBuffer(0, 1000);
    const patched = patchMp4Duration(raw, 24);
    const view = new DataView(patched.buffer, patched.byteOffset, patched.byteLength);

    // mvhd starts at offset 8 -> duration at +8+16 = 24
    expect(view.getUint32(8 + 8 + 16, false)).toBe(24000);
    // trak starts at 8 + 108 = 116 -> tkhd at 124 -> duration at 124 + 8 + 20 = 152
    expect(view.getUint32(124 + 8 + 20, false)).toBe(24000);
    // mdia starts at 124 + 92 = 216 -> mdhd at 224 -> duration at 224 + 8 + 16 = 248
    expect(view.getUint32(224 + 8 + 16, false)).toBe(24000);
    // mvex starts at 8 + 108 + (8 + 92 + 8 + 32) = 256 -> mehd at 264 -> duration at 264 + 8 + 4 = 276
    expect(view.getUint32(264 + 8 + 4, false)).toBe(24000);
  });

  it('parses Studio query parameters for headless rendering & export', () => {
    const params = parseStudioUrlParams('?scene=warsaw-airlift-1944&t=18.5&auto_export=1&resolution=720p');
    expect(params.scene.id).toBe('warsaw-airlift-1944');
    expect(params.initialTimeSec).toBe(18.5);
    expect(params.autoExport).toBe(true);
    expect(params.autoExportResolution).toBe('720p');
    expect(params.autoExportSpeed).toBe(1.25);

    const customSpeed = parseStudioUrlParams('?scene=zimmermann-telegram&auto_export=1&speed=1.0');
    expect(customSpeed.autoExportSpeed).toBe(1);
    const fastSpeed = parseStudioUrlParams('?scene=zimmermann-telegram&auto_export=1&speed=1.5');
    expect(fastSpeed.autoExportSpeed).toBe(1.5);
  });

  it('defaults export speed to 1.25x and preserves original pitch via WSOLA time-stretching', () => {
    expect(TOKENS.timing.defaultExportSpeed).toBe(1.25);
    expect(normalizePlaybackSpeed(undefined)).toBe(1.25);
    expect(normalizePlaybackSpeed(Number.NaN)).toBe(1.25);
    expect(normalizePlaybackSpeed(5.0)).toBe(2.0);
    expect(normalizePlaybackSpeed(0.1)).toBe(0.5);

    // Synthesize a 2.0s stereo 220 Hz sine tone at 48 kHz and speed up by 1.25x
    const sampleRate = 48000;
    const freqHz = 220;
    const durationSec = 2.0;
    const inLen = Math.round(sampleRate * durationSec);
    const left = new Float32Array(inLen);
    const right = new Float32Array(inLen);
    for (let i = 0; i < inLen; i++) {
      const val = 0.8 * Math.sin((2 * Math.PI * freqHz * i) / sampleRate);
      left[i] = val;
      right[i] = val;
    }

    const stretched = timeStretchPcm([left, right], sampleRate, 1.25);
    expect(stretched).toHaveLength(2);
    expect(stretched[0].length).toBe(Math.round(inLen / 1.25)); // 76,800 samples = 1.60s exact
    expect(stretched[1].length).toBe(Math.round(inLen / 1.25));

    // Measure pitch via positive-going zero-crossings in the steady interior [0.2s..1.4s]
    const ch0 = stretched[0];
    const startIdx = Math.round(0.2 * sampleRate);
    const endIdx = Math.round(1.4 * sampleRate);
    let crossings = 0;
    let peak = 0;
    for (let i = startIdx; i < endIdx; i++) {
      const s = ch0[i];
      expect(Number.isFinite(s)).toBe(true);
      if (Math.abs(s) > peak) peak = Math.abs(s);
      if (ch0[i - 1] <= 0 && s > 0) crossings++;
    }
    const measuredHz = crossings / ((endIdx - startIdx) / sampleRate);
    // Original 220 Hz must be preserved within ±2% (naive playbackRate=1.25 would shift to 275 Hz!)
    expect(measuredHz).toBeGreaterThan(215);
    expect(measuredHz).toBeLessThan(225);
    expect(peak).toBeGreaterThan(0.6);
    expect(peak).toBeLessThanOrEqual(1.0);
  });
});
