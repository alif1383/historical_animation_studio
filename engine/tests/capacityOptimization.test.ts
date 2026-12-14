import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');
const PLUGIN_ROOT = path.resolve(ENGINE_ROOT, '..');
const STUDIO_CLI = path.join(ENGINE_ROOT, 'scripts', 'studio-cli.mjs');
const GEN_AUDIO_CLI = path.join(ENGINE_ROOT, 'scripts', 'generate_audio.mjs');
const ENSURE_SCRIPT = path.join(PLUGIN_ROOT, 'scripts', 'ensure_engine.mjs');
const HAS_ENSURE_SCRIPT = fs.existsSync(ENSURE_SCRIPT);

interface VerbatimSubtitleCue {
  id: string;
  startTime: number;
  endTime: number;
  text: string;
  highlight?: boolean;
}

const genAudioMod = (await import(pathToFileURL(GEN_AUDIO_CLI).href)) as {
  buildVerbatimSubtitleCues: (
    transcript: string,
    startTime: number,
    durationSec: number,
    opts?: { idPrefix?: string; maxWords?: number; maxChars?: number }
  ) => VerbatimSubtitleCue[];
};

const ensureMod = HAS_ENSURE_SCRIPT
  ? ((await import(pathToFileURL(ENSURE_SCRIPT).href)) as {
      copyVendorFastSync: (srcVendorDir: string, destVendorDir: string) => boolean;
      resolveEngine: (opts: {
        workspace?: string;
        slot?: string;
        scratchDir?: string;
      }) => {
        engine_dir: string;
        vendor_ready: boolean;
        source: string;
      };
    })
  : null;

describe('Capacity & Token-Efficiency Optimization Suite', () => {
  it('generates 100% verbatim uppercase SubtitleCue[] bounded inside [startTime, startTime + durationSec]', () => {
    const transcript =
      '<gasp> In nineteen seventeen, <short pause> British codebreakers intercepted Germany secret telegram!';
    const startTime = 0.25;
    const durationSec = 4.5;
    const cues = genAudioMod.buildVerbatimSubtitleCues(transcript, startTime, durationSec, {
      idPrefix: 'vo-act1',
    });

    expect(cues.length).toBeGreaterThanOrEqual(4);
    expect(cues[0].startTime).toBeGreaterThanOrEqual(startTime - 0.001);
    expect(cues[cues.length - 1].endTime).toBeLessThanOrEqual(startTime + durationSec + 0.01);

    // Monotonic, strictly non-overlapping, 1–3 words per chunk, uppercase, zero non-verbal tags
    for (let i = 0; i < cues.length; i++) {
      const cue = cues[i];
      expect(cue.id).toBe(`vo-act1-s${i + 1}`);
      expect(cue.endTime).toBeGreaterThan(cue.startTime);
      expect(cue.text).toBe(cue.text.toUpperCase());
      expect(cue.text).not.toContain('<');
      expect(cue.text).not.toContain('>');
      const wordCount = cue.text.split(/\s+/).filter(Boolean).length;
      expect(wordCount).toBeGreaterThanOrEqual(1);
      expect(wordCount).toBeLessThanOrEqual(3);
      if (i > 0) {
        expect(cue.startTime).toBeGreaterThanOrEqual(cues[i - 1].endTime - 0.001);
      }
    }

    // Rejoined spoken words match the stripped transcript 100% verbatim in exact order
    const expectedWords = transcript
      .replace(/<[^>]+>/g, ' ')
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .split(/\s+/)
      .map((w: string) => w.toUpperCase());
    const actualWords = cues
      .map((c: VerbatimSubtitleCue) => c.text)
      .join(' ')
      .split(/\s+/);
    expect(actualWords).toEqual(expectedWords);

    // CLI round-trip with generate_audio.mjs info --text ... --json on a bundled WAV
    const sampleWav = path.join(ENGINE_ROOT, 'public', 'audio', 'zimmermann-act1-narrator.wav');
    const cli = spawnSync(
      process.execPath,
      [
        GEN_AUDIO_CLI,
        'info',
        sampleWav,
        '--start-time',
        '0.2',
        '--text',
        'In 1917 Germany made a bold gamble.',
        '--json',
      ],
      { cwd: ENGINE_ROOT, encoding: 'utf8' }
    );
    expect(cli.status).toBe(0);
    const parsed = JSON.parse(cli.stdout) as {
      ok: boolean;
      durationSec: number;
      clip: { src: string; startTime: number; duration: number };
      subtitles: VerbatimSubtitleCue[];
    };
    expect(parsed.ok).toBe(true);
    expect(parsed.durationSec).toBeGreaterThan(1);
    expect(parsed.clip.src).toBe('/audio/zimmermann-act1-narrator.wav');
    expect(parsed.subtitles.length).toBeGreaterThanOrEqual(2);
    expect(parsed.subtitles[0].startTime).toBeCloseTo(0.2, 2);
    expect(parsed.subtitles[parsed.subtitles.length - 1].endTime).toBeLessThanOrEqual(
      0.2 + parsed.durationSec + 0.02
    );
  });

  it('emits compact JSON catalog via studio-cli.mjs context --theme ww1 --json', () => {
    const cli = spawnSync(
      process.execPath,
      [STUDIO_CLI, 'context', '--theme', 'ww1', '--json'],
      { cwd: ENGINE_ROOT, encoding: 'utf8' }
    );
    expect(cli.status).toBe(0);
    const ctx = JSON.parse(cli.stdout) as {
      stage: { width: number; height: number; fps: number; mouthFps: number };
      safeZone: { top: number; bottom: number; right: number; left: number };
      backdrops: string[];
      characters: string[];
      props: string[];
      proceduralSfx: string[];
      flagCount: number;
      flags: string[];
      audioClips: Array<{ id: string; src: string }>;
      voicePresets: Array<{ character: string; voice: string }>;
      scenes: Array<{ id: string; dur: number }>;
    };

    expect(ctx.stage.width).toBe(540);
    expect(ctx.stage.height).toBe(960);
    expect(ctx.stage.fps).toBe(30);
    expect(ctx.stage.mouthFps).toBe(8);
    expect(ctx.safeZone.bottom).toBe(150);
    expect(ctx.backdrops).toContain('battlefield');
    expect(ctx.characters).toContain('soldier');
    expect(ctx.props).toContain('censor_patch');
    expect(ctx.proceduralSfx).toHaveLength(12);
    expect(ctx.flagCount).toBeGreaterThanOrEqual(40);
    expect(ctx.audioClips.length).toBeGreaterThan(0);
    expect(ctx.voicePresets.length).toBeGreaterThan(0);
    expect(ctx.voicePresets.some((p) => p.character === 'shorts_narrator')).toBe(true);
    expect(ctx.voicePresets.every((p) => typeof p.character === 'string' && p.character.length > 0)).toBe(true);
    expect(ctx.scenes.some((s) => s.id === 'zimmermann-telegram')).toBe(true);
  });

  it('passes deterministic scene linting via studio-cli.mjs lint --all --json', () => {
    const cli = spawnSync(process.execPath, [STUDIO_CLI, 'lint', '--all', '--json'], {
      cwd: ENGINE_ROOT,
      encoding: 'utf8',
    });
    expect(cli.status).toBe(0);
    const out = JSON.parse(cli.stdout) as {
      ok: boolean;
      results: Array<{
        ok: boolean;
        sceneId: string;
        errors: string[];
        warnings: string[];
        subtitleCount: number;
      }>;
    };
    expect(out.ok).toBe(true);
    expect(out.results.length).toBeGreaterThanOrEqual(2);
    for (const r of out.results) {
      expect(r.ok, `Lint failed for ${r.sceneId}: ${r.errors.join('; ')}`).toBe(true);
      expect(r.errors).toEqual([]);
      expect(r.subtitleCount).toBeGreaterThan(0);
    }

    const missing = spawnSync(
      process.execPath,
      [STUDIO_CLI, 'lint', '--scene', 'nonexistent-scene-xyz', '--json'],
      { cwd: ENGINE_ROOT, encoding: 'utf8' }
    );
    expect(missing.status).not.toBe(0);
    const missingParsed = JSON.parse(missing.stdout) as { ok: boolean; error: string };
    expect(missingParsed.ok).toBe(false);
    expect(missingParsed.error).toContain('not found');
  });

  it('renders a labeled multi-frame contact-sheet PNG via studio-cli.mjs snapshot --grid 2x2', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ahs-snap-test-'));
    const outPng = path.join(tmpDir, 'sheet-2x2.png');
    try {
      const cli = spawnSync(
        process.execPath,
        [
          STUDIO_CLI,
          'snapshot',
          '--scene',
          'zimmermann-telegram',
          '--grid',
          '2x2',
          '--out',
          outPng,
          '--json',
        ],
        { cwd: ENGINE_ROOT, encoding: 'utf8', timeout: 60000 }
      );
      const parsed = JSON.parse(cli.stdout) as {
        ok: boolean;
        savedPath?: string;
        sizeBytes?: number;
        grid?: string;
        timestamps?: number[];
        error?: string;
      };
      if (!parsed.ok && typeof parsed.error === 'string' && /locate a local Chromium/i.test(parsed.error)) {
        // Gracefully skip assertion only when environment has no headless Chromium/Edge binary
        return;
      }
      expect(cli.status).toBe(0);
      expect(parsed.ok).toBe(true);
      expect(parsed.grid).toBe('2x2');
      expect(parsed.timestamps).toHaveLength(4);
      const tsList = parsed.timestamps || [];
      for (let i = 1; i < tsList.length; i++) {
        expect(tsList[i]).toBeGreaterThan(tsList[i - 1]);
      }
      expect(fs.existsSync(outPng)).toBe(true);
      const buf = fs.readFileSync(outPng);
      expect(buf.length).toBeGreaterThan(10000);
      // PNG file signature: 89 50 4E 47 0D 0A 1A 0A
      expect(buf[0]).toBe(0x89);
      expect(buf[1]).toBe(0x50);
      expect(buf[2]).toBe(0x4e);
      expect(buf[3]).toBe(0x47);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('seeds read-only vendor/ via deletion-safe file hardlinks (same-volume) or copy fallback', () => {
    if (!ensureMod) return;

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ahs-vendor-link-test-'));
    try {
      // 1. Same-volume hardlink test (inside os.tmpdir): 0-byte hardlink & rmSync-safe
      const srcFixture = path.join(tmpRoot, 'src-vendor');
      const dstFixture = path.join(tmpRoot, 'dst-vendor');
      fs.mkdirSync(path.join(srcFixture, 'nested'), { recursive: true });
      fs.writeFileSync(path.join(srcFixture, 'nested', 'lib.js'), 'export const ok = 1;\n', 'utf8');

      expect(ensureMod.copyVendorFastSync(srcFixture, dstFixture)).toBe(true);
      const srcStat = fs.statSync(path.join(srcFixture, 'nested', 'lib.js'));
      const dstStat = fs.statSync(path.join(dstFixture, 'nested', 'lib.js'));
      expect(dstStat.size).toBe(srcStat.size);
      // Removing dstFixture recursively MUST NEVER delete srcFixture files
      fs.rmSync(dstFixture, { recursive: true, force: true });
      expect(fs.existsSync(path.join(srcFixture, 'nested', 'lib.js'))).toBe(true);

      // 2. Full isolated --slot seed + recursive cleanup leaves plugin vendor/ untouched
      const slotDir = path.join(tmpRoot, 'slot-fast');
      const res = ensureMod.resolveEngine({
        workspace: ENGINE_ROOT,
        slot: 'fast-link-test',
        scratchDir: slotDir,
      });

      expect(res.vendor_ready).toBe(true);
      const vendorPath = path.join(slotDir, 'vendor');
      expect(fs.existsSync(path.join(vendorPath, 'typescript', 'lib', 'typescript.js'))).toBe(true);
      expect(fs.lstatSync(vendorPath).isSymbolicLink()).toBe(false);
      fs.rmSync(slotDir, { recursive: true, force: true });
      expect(fs.existsSync(path.join(ENGINE_ROOT, 'vendor', 'typescript', 'lib', 'typescript.js'))).toBe(true);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
